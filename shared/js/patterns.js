// GLSL noise, anti-aliased stripes and the solid patterns every page uses. Detectors add their own with addPatterns

export const GLSL_LIB = /* glsl */`
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vnoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float sF(float x,float w,float f){f=max(f,1e-5);float a=x-.5*f,b=x+.5*f;
  return clamp((floor(b)*w+min(fract(b),w)-floor(a)*w-min(fract(a),w))/f,0.,1.);}
float st(float x,float w){return sF(x,w,fwidth(x));}
/* Stripes grouped in powers of two by screen scale: the true pitch appears up close */
float oc(float x,float w,float px){float f=fwidth(x),k=max(0.,log2(max(f,1e-6)*px)),k0=floor(k),s=exp2(k0);
  return mix(sF(x/s,w,f/s),sF(x/(s*2.),w,f/(s*2.)),smoothstep(0.,1.,k-k0));}
float tw(float x){return abs(fract(x)-.5)*4.-1.;}
float edge(float d,float w){float f=fwidth(d);return 1.-smoothstep(w,w+f,d);}
/* x: across the tubes, y: layer direction (grid units); returns coordinates from the cell centre */
vec2 hexc(vec2 g){g.x+=.5*mod(floor(g.y),2.);return fract(g)-.5;}
`;
export const PATTERN = {
  none: ``,
  concrete: `float n=vnoise(Q*.35)*.5+vnoise(Q*1.3)*.3+vnoise(Q*6.)*.2; c*=.72+.5*n;
    vec3 a=abs(N); float u=a.z>.6?Q.x:Q.z, v=a.y>.6?Q.x:Q.y;
    float s=max(st(u/3.,.008),st(v/3.,.008)); c*=1.-.35*s; if(a.y<.5) c*=.86+.2*vnoise(vec3(u*1.7,v*.12,3.)); ro=.9;`,
  floor: `float n=vnoise(Q*.5)*.5+vnoise(Q*2.7)*.3+vnoise(Q*11.)*.2; c*=.75+.45*n; float s=max(st(Q.x/3.,.006),st(Q.z/3.,.006)); c*=1.-.4*s; ro=.45+.3*n;`,
  grating: `float a=max(st(Q.z/.04,.25),st(Q.x/.1,.12)); c*=mix(.35,1.,a);`,
};
/** Add detector-specific patterns. Call it before the first material is made */
export const addPatterns = o => { Object.assign(PATTERN, o); };
