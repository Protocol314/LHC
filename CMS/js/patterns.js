// Solid patterns for the internal structure of CMS parts (dimensions in metres)
import { addPatterns } from '../../shared/js/patterns.js';

/* Drift tube superlayer: 4 layers of 42 x 13 mm cells, half a cell of shift between layers. a = across the cells, N.b = open end */
const DT = (a, end) => `
    float b=(Q.x+.0267)/.01335, rw=floor(b), a=${a}/.042+.5*mod(rw,2.), aa=fwidth(a)+fwidth(b), fade=1.-smoothstep(.12,.5,aa);
    if(abs(N.x)>.7){ c*=1.-.10*st(${a}/.336,.02); }
    else if(${end}){ vec2 f=vec2(fract(a),fract(b)); float wall=max(edge(min(f.x,1.-f.x)*.042,.0009),edge(min(f.y,1.-f.y)*.01335,.0012));
      float w=1.-smoothstep(.03,.03+aa,length((f-.5)*vec2(3.1,1.)));
      vec3 k=mix(vec3(.05,.055,.06),c,wall); k=mix(k,vec3(.85,.65,.3),w); c=mix(c*.5,k,fade); if(cap) me=.2; }
    else c*=mix(.8,1.,st(b,.9));`;

addPatterns({
  silicon: `float a=oc(Q.y/.0012,.5,5.); c*=mix(.86,1.08,a);`,
  petal: `float a=st(atan(Q.y,Q.x)/.0873,.05); c*=1.-.4*a; c*=1.-.35*st(length(Q.xy)/.115,.06);`,
  /* Lead tungstate crystals. x runs along the crystal */
  xtal: `float h=.0111+.0019*clamp(Q.x/.23,0.,1.), d=1.; if(abs(N.y)<.7) d=min(d,h-abs(Q.y)); if(abs(N.z)<.7) d=min(d,h-abs(Q.z)); if(abs(N.x)>.7) d=h-max(abs(Q.y),abs(Q.z));
    float f=fwidth(d); c*=1.-.72*edge(d,.0009)*(1.-smoothstep(.004,.02,f)); c*=.94+.12*vnoise(Q*9.);`,
  xtalE: `float h=.01428+.0007*clamp(Q.x/.22,0.,1.), d=1.; if(abs(N.y)<.7) d=min(d,h-abs(Q.y)); if(abs(N.z)<.7) d=min(d,h-abs(Q.z)); if(abs(N.x)>.7) d=h-max(abs(Q.y),abs(Q.z));
    float f=fwidth(d); c*=1.-.72*edge(d,.0010)*(1.-smoothstep(.004,.02,f)); c*=.94+.12*vnoise(Q*9.);`,
  /* Trigger tower electronics behind the crystals */
  tower: `float s=max(st(Q.z/.112,.05),st(atan(Q.y,Q.x)/.0873+.5,.04)); c=mix(c,vec3(.55,.56,.57),s); if(!cap) c*=mix(.8,1.1,st(Q.z/.028,.5));`,
  /* Scintillator tiles: towers of 0.087 in pseudorapidity and 5 degrees in azimuth */
  tileH: `float r=length(Q.xy), t=asinh(abs(Q.z)/max(r,.1))/.087, d=min(fract(t),1.-fract(t))*r*cosh(t*.087)*.087; c*=1.-.6*edge(d,.003);`,
  tileE: `float r=length(Q.xy), t=asinh(4.6/max(r,.1))/.087, d=min(fract(t),1.-fract(t))*.087*r; c*=1.-.6*edge(d,.004); c*=1.-.5*edge(abs(Q.y),.002);`,
  brass: `if(!cap) c*=1.-.12*st(Q.z/.42,.02); c*=.94+.12*vnoise(Q*5.);`,
  /* HF: 0.6 mm quartz fibres in grooves of a 5 mm grid, along the beam */
  fibre: `if(abs(N.z)>.6){ vec2 g=fract(Q.xy/.005)-.5; float aa=fwidth(Q.x)/.005+fwidth(Q.y)/.005, f=1.-smoothstep(.09,.09+aa,length(g)); c=mix(c,vec3(.93,.95,.86),f*(1.-smoothstep(.6,2.,aa))); c*=1.-.2*st(Q.x/.005,.06)*(1.-smoothstep(.4,1.5,aa)); }
    else { c=mix(c,vec3(.85,.88,.8),oc((abs(N.y)>.5?Q.x:Q.y)/.005,.14,5.)*(cap?.8:.25)); }`,
  bundle: `float a=oc(atan(Q.y,Q.x)*length(Q.xy)/.012,.55,5.); c*=mix(.72,1.1,a);`,
  /* Coil: 4 layers, 64 x 21.6 mm conductor. Pure aluminium with the superconducting cable in the middle, alloy on both sides */
  coil: `float r=length(Q.xy), u=fract((Q.z+6.25)/.02294), v=(r-3.185)/.06125, w=fract(v); if(v>0.&&v<4.&&(cap||abs(N.z)>.5)){
      float aa=fwidth(Q.z)/.02294+fwidth(r)/.02294, fd=1.-smoothstep(.25,1.2,aa); float ins=max(edge(min(u,1.-u)*.02294,.0006),edge(min(w,1.-w)*.06125,.0006));
      float hsc=step(abs(w-.5),.245), cab=step(abs(w-.5),.168)*step(abs(u-.5),.051+.3*aa); vec3 k=mix(vec3(.50,.53,.56),vec3(.74,.75,.75),hsc); k=mix(k,vec3(.52,.27,.13),cab); k=mix(k,vec3(.62,.50,.28),ins); c=mix(vec3(.62,.61,.58),k,fd); me=.3; }`,
  /* Painted steel: colour on the outside, slightly darker with a machined look inside */
  yoke: `if(cap){ c=mix(c,vec3(dot(c,vec3(.33))),.45)*.80; c*=.96+.08*vnoise(Q*vec3(2.,40.,2.)); } else { c*=.93+.14*vnoise(Q*1.7); }`,
  /* Barrel layers: joints between the plates and between the parts of a wheel (x = radius) */
  yokeB: `float a=abs(Q.x-4.705); a=min(a,min(abs(Q.x-5.435),abs(Q.x-5.885))); a=min(a,min(abs(Q.x-6.46),abs(Q.x-6.91)));
    if(cap){ c=mix(c,vec3(dot(c,vec3(.33))),.45)*.80; c*=.96+.08*vnoise(Q*vec3(2.,40.,2.)); } else c*=.93+.14*vnoise(Q*1.7); if(abs(N.x)<.8) c*=1.-.6*edge(a,.0025);`,
  disc: `if(cap){ c=mix(c,vec3(dot(c,vec3(.33))),.45)*.80; } else if(abs(N.z)>.7){ float a=atan(Q.y,Q.x)/.5236+.5, r=length(Q.xy), d=min(fract(a),1.-fract(a))*.5236*r; c*=1.-.6*edge(d,.006); c*=1.-.5*edge(abs(r-3.95),.006); c*=.93+.14*vnoise(Q*1.7); }`,
  dtP: DT('Q.y', 'abs(N.z)>.5'),
  dtT: DT('Q.z', 'abs(N.y)>.5'),
  honey: `if(cap||abs(N.x)<.5){ float a=st(Q.x/.0195,.2); c*=mix(.72,1.,a); }`,
  /* CSC: six 9.5 mm gas gaps between seven honeycomb panels */
  csc: `if(abs(N.z)<.6){ float u=fract((Q.z+.0889)/.0254), g=1.-st((Q.z+.0889)/.0254-.31,.374); float f=fwidth(Q.z)/.0254; vec3 k=mix(vec3(.05,.05,.055),c,step(.374,abs(u-.5)*2.)); if(cap) c=mix(k,c*.72,smoothstep(.3,1.2,f)); else c*=mix(.75,1.,step(.374,abs(u-.5)*2.)); }
    else { float s=st(Q.x/.62+.5,.012); c*=1.-.35*s; c*=mix(.95,1.03,oc(Q.y/.016,.6,6.)); }`,
  rpc: `if(cap){ float l=fract(abs(Q.x)/.009); c=mix(c,vec3(.70,.50,.28),step(.55,l)*.5); } else { c*=1.-.3*st(Q.z/.838+.5,.010); c*=1.-.4*edge(abs(Q.y),.004); }`,
  rpcE: `if(!cap){ c*=1.-.35*st(Q.x/.58,.012); }`,
  gem: `c*=1.-.3*st(Q.x/.16,.03); c*=mix(.94,1.04,oc(Q.y/.006,.5,6.));`,
  layers: `if(cap) c*=mix(.8,1.,st(Q.x/.12,.92));`,
  rack: `if(abs(N.x)>.7){ float v=(Q.y)/.178; c*=mix(.55,1.15,st(v,.88)); c*=1.-.35*st(Q.z/.10,.10)*step(.35,h31(vec3(floor(v),floor(Q.z/.6),1.))); }`,
  /* Cavern wall: the shaft opening is left out */
  hall: `if(Q.y>4.&&length(Q.xz-vec2(0.,-13.8575))<10.1925) discard;
    float n=vnoise(Q*.35)*.5+vnoise(Q*1.3)*.3+vnoise(Q*6.)*.2; c*=.72+.5*n; float s=max(st(Q.z/3.,.008),st(atan(Q.y,Q.x)*14./3.,.008)); if(abs(N.z)>.7) s=max(st(Q.x/3.,.008),st(Q.y/3.,.008)); c*=1.-.35*s; ro=.9;`,
  shaft: `if(Q.y<30.&&(Q.x*Q.x/176.9+Q.y*Q.y/238.1)<1.) discard;
    float n=vnoise(Q*.35)*.6+vnoise(Q*2.3)*.4; c*=.74+.45*n; float s=max(st(Q.y/3.,.008),st(atan(Q.x,Q.z+13.8575)*10.2/3.,.008)); c*=1.-.35*s; ro=.9;`,
  plate: `float n=vnoise(Q*.8)*.6+vnoise(Q*7.)*.4; c*=.8+.35*n; float s=max(st(Q.x/2.475,.004),st(Q.z/2.6,.004)); c*=1.-.45*s; ro=.35+.3*n;`,
});
