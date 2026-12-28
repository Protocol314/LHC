// Screen-space ambient occlusion and tone mapping
import * as THREE from 'three';

const mkRT = (o) => new THREE.WebGLRenderTarget(4, 4, o);
export const rtS = mkRT({ type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
export const rtA = mkRT({ type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
export const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsScene = new THREE.Scene(), fsTri = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)));
fsTri.frustumCulled = false; fsScene.add(fsTri);
const fsV = `varying vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
export const aoMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, vertexShader: fsV,
  uniforms: { tC: { value: rtS.texture }, pl: { value: [0,1,2].map(() => new THREE.Vector4()) }, tD: { value: rtS.depthTexture }, PI_: { value: new THREE.Matrix4() }, PM: { value: new THREE.Matrix4() }, res: { value: new THREE.Vector2() } },
  fragmentShader: `varying vec2 vUv; uniform sampler2D tC; uniform highp sampler2D tD; uniform mat4 PI_,PM; uniform vec2 res; uniform vec4 pl[3];
  vec3 vp(vec2 u){ vec4 c=PI_*vec4(vec3(u,textureLod(tD,u,0.).x)*2.-1.,1.); vec3 P=c.xyz/c.w;
    if(textureLod(tC,u,0.).a<.5){ float t=1.; for(int i=0;i<3;i++){ float s=dot(P,pl[i].xyz); if(s>1e-7) t=min(t,-pl[i].w/s); } P*=max(t,1e-4); }
    return P; }
  void main(){ if(textureLod(tD,vUv,0.).x>=1.){ gl_FragColor=vec4(1.,1e3,0.,1.); return; }
    vec3 p=vp(vUv); vec2 e=1./res; vec3 l=p-vp(vUv-vec2(e.x,0.)), r=vp(vUv+vec2(e.x,0.))-p, d=p-vp(vUv-vec2(0.,e.y)), u=vp(vUv+vec2(0.,e.y))-p;
    vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r, abs(d.z)<abs(u.z)?d:u));
    float R=clamp(-p.z*.045,.0015,1.3), pr=min(R*PM[1][1]/(-p.z)*.5,.12), no=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), oc=0.;
    for(int i=0;i<16;i++){ float f=(float(i)+no)/16., a=float(i)*2.39996+no*6.2831853; vec3 v=vp(vUv+vec2(cos(a)*res.y/res.x,sin(a))*f*pr)-p;
      float q=dot(v,v), w=max(0.,1.-q/(R*R)); oc+=w*max(0.,dot(v,n)/sqrt(q+1e-9)-.12); }
    gl_FragColor=vec4(clamp(1.-oc*2.1/16.,0.,1.),-p.z,0.,1.); }` });
export const outMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: fsV,
  uniforms: { tC: { value: rtS.texture }, tA: { value: rtA.texture }, res: { value: new THREE.Vector2() } },
  fragmentShader: `varying vec2 vUv; uniform sampler2D tC,tA; uniform vec2 res;
  void main(){ vec2 e=1./res; float z=textureLod(tA,vUv,0.).g,s=0.,w=0.;
    for(int i=0;i<16;i++){ vec2 u=vUv+(vec2(float(i%4),float(i/4))-1.5)*e; vec2 q=textureLod(tA,u,0.).rg; float k=1./(1.+abs(q.g-z)/(z*.004)); s+=q.r*k; w+=k; }
    float ao=s/w; vec3 c=texture2D(tC,vUv).rgb; c*=mix(vec3(.10,.095,.09),vec3(1.),ao);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.; }` });
