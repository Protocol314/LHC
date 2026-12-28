// GLSL noise, anti-aliased stripes and per-material solid patterns (some contain real dimensions in metres)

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
  /* Tile calorimeter: 3 mm scintillating tiles staggered between steel plates, 18 mm period, 11 radial rows */
  tile: `float row=(Q.x-2.285)/.14364; float rw=floor(row);
    float s=oc(Q.z/.018+.5*mod(rw,2.),.24,5.);
    vec3 st_=c*.55, sc=vec3(.62,.80,.70);
    if(abs(N.z)<.7){ c=mix(st_,sc,s); ro=mix(.45,.3,s); me=mix(cap?.35:.7,0.,s);}
    else { c*=.8; vec2 b=vec2(fract(row),abs(Q.y)); c*=1.-.25*edge(abs(fract(Q.y/.05)-.5)*.05,.002); }
    float d=min(fract(row),1.-fract(row))*.14364; c*=1.-.55*edge(d,.0025);
    float cell=min(abs(row-3.),abs(row-9.))*.14364; c*=1.-.6*edge(cell,.006);`,
  /* LAr barrel accordion: 1024 absorbers per half-barrel, zigzag in the r-phi plane */
  accB: `float ph=atan(Q.y,Q.x),r=length(Q.xy); float t=tw((r-1.47)/.066);
    float x=1024./6.2831853*(ph+.0115*t/r);
    if(abs(N.x)<.8||cap){ float a=oc(x,.42,5.); float e=oc(x+.29,.1,5.);
      c=mix(vec3(.10,.085,.07),c,a); c=mix(c,vec3(.80,.36,.16),e*(1.-a)); me=mix(.1,cap?.35:.7,a); ro=.42;
      c*=1.-.35*edge(min(abs(r-1.59),abs(r-1.915)),.0015);}
    else { c*=.75; }`,
  accE: `float ph=atan(Q.y,Q.x),r=length(Q.xy); float t=tw((Q.z-3.67)/.072);
    float x=(r<Q.z/6.05?256.:768.)/6.2831853*(ph+.013*t/max(r,.3));
    float a=oc(x,.42,5.),e=oc(x+.29,.1,5.);
    float zz=0.; if(abs(N.z)<.6){ zz=oc(Q.z/.0045,.5,5.); a=mix(a,zz,.85); }
    c=mix(vec3(.10,.085,.07),c,a); c=mix(c,vec3(.80,.36,.16),e*(1.-a)); me=mix(.1,cap?.35:.7,a); ro=.42;`,
  /* HEC: 25/50 mm copper plates with 8.5 mm gaps */
  hec1: `if(abs(N.z)<.7){ float a=st((Q.z-4.2875)/.0335,.746); c=mix(vec3(.05,.045,.04),c,a); me*=mix(.2,1.,a);} else { vec2 b=vec2(mod(Q.x,.26)-.13,mod(Q.y+.1,.2)-.1); c*=1.-.5*edge(length(b),.012);} `,
  hec2: `if(abs(N.z)<.7){ float a=st((Q.z-5.12)/.0585,.855); c=mix(vec3(.05,.045,.04),c,a); me*=mix(.2,1.,a);} else { vec2 b=vec2(mod(Q.x,.26)-.13,mod(Q.y+.1,.2)-.1); c*=1.-.5*edge(length(b),.012);} `,
  /* FCal: rod electrodes on a hexagonal grid in a metal matrix */
  fcal: `if(abs(N.z)>.6){ vec2 g=vec2(Q.x/.0086,Q.y/.00745); vec2 f=hexc(g)*vec2(1.,.866); float aa=fwidth(g.x)+fwidth(g.y); float d=length(f);
      float o=smoothstep(.30-aa*.5,.30+aa*.5,d),i=smoothstep(.36-aa*.5,.36+aa*.5,d); float fd=smoothstep(.6,2.,aa);
      vec3 k=mix(c*1.25,vec3(.03),o); k=mix(k,c*.75,i); c=mix(k,c*.82,fd);}
    else { c*=1.-.45*oc(Q.x/.0086,.25,6.); }`,
  coilZ: `if(cap||abs(N.z)<.5){ float a=oc(Q.z/.0046,.8,5.); c*=mix(.35,1.,a);} `,
  turns: `if(abs(N.y)<.7){float a=oc(Q.y/.012,.85,5.); c*=mix(.4,1.,a);} `,
  /* TRT: 4 mm straws */
  trtB: `if(abs(N.z)>.6){ vec2 g=vec2(Q.y/.0068,Q.x/.0068); vec2 f=hexc(g); float aa=fwidth(g.x)+fwidth(g.y),d=length(f);
      float w=smoothstep(.31-aa*.5,.31+aa*.5,d); float ww=smoothstep(.27-aa*.5,.27+aa*.5,d); float fd=smoothstep(.6,1.8,aa);
      vec3 k=mix(vec3(.10,.07,.04),c*1.5,ww); k=mix(k,c*.45,w); c=mix(k,c*.7,fd);}
    else { float a=oc((abs(N.y)>.5?Q.x:Q.y)/.0068,.6,5.); c*=mix(.5,1.15,a);} me=0.;`,
  trtE: `float ph=atan(Q.y,Q.x),r=length(Q.xy); float zz=oc(Q.z/.008,.55,5.);
    if(abs(N.z)>.6){ float a=oc(768./6.2831853*ph+.5*floor(Q.z/.008),.62,5.); c*=mix(.4,1.2,a);}
    else c*=mix(.45,1.15,zz); me=0.;`,
  silicon: `float a=oc(Q.y/.0008,.5,5.); c*=mix(.86,1.08,a); float fr=st(Q.z/.0635,.025); c=mix(c,vec3(.55,.42,.2),fr*.6);`,
  /* Barrel toroid vacuum vessels: orange bands */
  bands: `float u=abs(Q.z)>11.35?Q.x:Q.z; if(!cap){ float a=st(u/.62,.27); c=mix(c,vec3(.78,.21,.045),a*.92); me=mix(me,.0,a); ro=mix(ro,.5,a);
      float w=min(fract(u/3.1),1.-fract(u/3.1))*3.1; c*=1.-.3*edge(w,.008);} `,
  /* MDT drift tubes: 30 mm diameter, 26 mm layer spacing */
  mdtB: `float a=Q.z/.03,b=abs(Q.x)/.026; vec3 sa=vec3(0,0,1); vec3 sb=vec3(1,0,0);MDT`,
  mdtE: `float a=Q.x/.03,b=abs(Q.z)/.026; vec3 sa=vec3(1,0,0); vec3 sb=vec3(0,0,1);MDT`,
  rpc: `float a=oc(Q.z/.032,.9,6.); if(!cap)c*=mix(.86,1.,a); float s=min(fract(Q.y/1.1+.5),1.-fract(Q.y/1.1+.5))*1.1; c*=1.-.5*edge(s,.006);
    if(cap){ float l=fract(abs(Q.x)/.02); c=mix(c,vec3(.75,.55,.30),step(.5,l)*.6);} `,
  tgc: `float s=min(fract(Q.x/.62),1.-fract(Q.x/.62))*.62; c*=1.-.45*edge(s,.006); float a=st(Q.y/.31,.03); c*=1.-.25*a;`,
  mm: `float a=oc(Q.x/.03,.7,6.); c*=mix(.85,1.05,a); float s=min(fract(Q.x/.75),1.-fract(Q.x/.75))*.75; c*=1.-.55*edge(s,.008);`,
  layers: `if(cap) c*=mix(.8,1.,st(Q.x/.12,.92));`,
  concrete: `float n=vnoise(Q*.35)*.5+vnoise(Q*1.3)*.3+vnoise(Q*6.)*.2; c*=.72+.5*n;
    vec3 a=abs(N); float u=a.z>.6?Q.x:Q.z, v=a.y>.6?Q.x:Q.y;
    float s=max(st(u/3.,.008),st(v/3.,.008)); c*=1.-.35*s; if(a.y<.5) c*=.86+.2*vnoise(vec3(u*1.7,v*.12,3.)); ro=.9;`,
  floor: `float n=vnoise(Q*.5)*.5+vnoise(Q*2.7)*.3+vnoise(Q*11.)*.2; c*=.75+.45*n; float s=max(st(Q.x/3.,.006),st(Q.z/3.,.006)); c*=1.-.4*s; ro=.45+.3*n;`,
  grating: `float a=max(st(Q.z/.04,.25),st(Q.x/.1,.12)); c*=mix(.35,1.,a);`,
};
const MDT = `
    float rw=floor(b),aa=fwidth(a)+fwidth(b); float fade=1.-smoothstep(.15,.6,aa);
    if(abs(N.y)>.5){ vec2 f=vec2(fract(a+.5*mod(rw,2.))-.5,(fract(b)-.5)*.8667); float d=length(f);
      float o=smoothstep(.485-aa*.5,.485+aa*.5,d), i=smoothstep(.43-aa*.5,.43+aa*.5,d), w=1.-smoothstep(.02,.02+aa,d);
      vec3 gas=cap?vec3(.035,.05,.065):vec3(.42,.42,.40); vec3 k=mix(gas,c*1.15,i); k=mix(k,vec3(.03),o); k=mix(k,vec3(.8,.6,.3),w);
      c=mix(c*.55,k,fade); if(cap)me=.2; }
    else if(abs(dot(N,sb))>.5){ float f=fract(a)-.5; dn=sa*f*1.7*fade; c*=1.-.6*pow(abs(f*2.),8.)*fade; }
    else { c*=1.-.35*(1.-st(b,.9))*fade; }`;
for (const k of ['mdtB', 'mdtE']) PATTERN[k] = PATTERN[k].replace('MDT', MDT);
