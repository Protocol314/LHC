// Solid patterns for the internal structure of ALICE parts (dimensions in metres)
import { addPatterns } from '../../shared/js/patterns.js';

addPatterns({
  /* Pixel chips of 30 x 15 mm. Along the beam (staves) and across it (muon tracker ladders) */
  chip: `if(abs(N.x)>.7){ float a=max(st(Q.z/.0301,.02),st(Q.y/.0152+.5,.03)); c*=1.-.55*a; c*=mix(.94,1.05,oc(Q.z/.0012,.5,5.)); }`,
  chipT: `if(abs(N.z)>.7){ c*=1.-.55*st(Q.y/.03015,.02); c*=mix(.94,1.05,oc(Q.y/.0012,.5,5.)); }`,
  weave: `float a=sF((Q.x+Q.y)/.02+Q.z/.02,.5,fwidth(Q.z/.02)*2.); c*=mix(.9,1.06,a);`,
  /* TPC field cage: 165 copper-coloured strips of 13 mm at 15 mm pitch */
  strips: `float a=st(Q.z/.015,.87); vec3 k=mix(vec3(.62,.55,.36),vec3(.80,.78,.72),a); c=cap?c*.8:mix(c,k,.85);`,
  /* Readout chamber, inner side: pad rows. Outer side: connectors and boards */
  roc: `if(abs(N.z)>.7){ float r=Q.x, a=oc(r/.0075,.88,4.); c*=mix(.72,1.05,a); c*=1.-.5*max(edge(abs(r-1.684),.004),edge(abs(r-2.053),.004)); }`,
  rocBack: `if(abs(N.z)>.7){ vec2 g=vec2(Q.x/.095,Q.y/.075); vec2 f=abs(fract(g)-.5); float b=step(f.x,.36)*step(f.y,.30); vec3 k=mix(vec3(.13,.30,.20),vec3(.09,.22,.15),step(.5,h31(floor(vec3(g,2.))))); c=mix(c,k,b*step(1.0,Q.x)); }`,
  /* TRD chamber, inside to outside: fibre radiator, xenon gas, honeycomb readout. Layers repeat every 126 mm */
  trd: `float u=mod(Q.x-2.914,.126); if(abs(N.x)>.7){ float a=max(st(Q.y/.18+.5,.03),st(Q.z/.09,.02)); c=mix(vec3(.16,.36,.25),vec3(.80,.78,.70),a*.6); c*=mix(.9,1.1,step(.6,h31(floor(vec3(Q.y/.045,Q.z/.045,3.))))); }
    else { vec3 rad=vec3(.20,.21,.23), gas=vec3(.62,.80,.84), ro_=vec3(.72,.63,.40); float f=fwidth(Q.x); vec3 k=mix(rad,gas,smoothstep(.048-f,.048+f,u)); k=mix(k,ro_,smoothstep(.085-f,.085+f,u)); if(cap) k*=mix(1.,.9+.2*vnoise(Q*90.),step(u,.048)); else k=mix(k,vec3(.70,.72,.72),.55); c=k; }`,
  /* TOF strip: ten 0.25 mm gas gaps between glass plates, seen from the side */
  mrpc: `if(abs(N.x)<.6){ float a=oc((Q.x+.016)/.0013,.6,5.); float g=step(abs(Q.x),.011); c=mix(c,mix(vec3(.25,.45,.45),vec3(.75,.9,.88),a),g); } else { float a=max(st(Q.y/.025,.05),st(Q.z/.035+.5,.04)); c*=1.-.45*a; }`,
  /* EMCal: 77 layers of 1.44 mm lead and 1.76 mm scintillator, towers of 6 x 6 cm */
  emc: `if(abs(N.x)>.7){ float w=.0613, d=min(abs(abs(Q.y/w-floor(Q.y/w+.5)))*w,abs(Q.z)); c*=1.-.6*edge(d,.0012); }
    else { float a=oc((Q.x-.010)/.00340,.53,4.); vec3 k=mix(vec3(.42,.44,.47),vec3(.86,.90,.80),a); c=mix(c,k,cap?1.:.55); if(abs(N.y)>.7) c*=1.-.5*edge(abs(Q.z),.001); else c*=1.-.5*edge(abs(Q.y/.0613-floor(Q.y/.0613+.5))*.0613,.001); }`,
  /* PHOS: lead tungstate crystals of 22 x 22 x 180 mm */
  pwo: `float w=.02255, a=0.; if(abs(N.y)<.7) a=max(a,1.-st(Q.y/w+.5-.03,.94)); if(abs(N.z)<.7) a=max(a,1.-st(Q.z/w-.03,.94)); c*=1.-.6*a; c*=.94+.12*vnoise(Q*9.);`,
  pads: `if(abs(N.x)>.7){ float a=max(st(Q.y/.0084,.06),st(Q.z/.0080,.06)); c*=1.-.4*a; }`,
  tile: `if(abs(N.x)>.7){ float a=max(st(Q.y/.422,.02),st(Q.z/.66,.012)); c*=1.-.5*a; }`,
  /* Magnet coil: 168 aluminium turns with cooling water at both edges */
  coil: `float a=st(Q.z/.07+.07,.86); vec2 q=abs(Q.xy); float r=max(max(q.x,q.y),(q.x+q.y)*.70711); vec3 k=mix(vec3(.16,.17,.18),c,a); float b=edge(abs(r-6.375),.004); if(cap){ k=mix(k,vec3(.18,.32,.42),.8*max(edge(abs(r-5.95),.010),edge(abs(r-6.80),.010))*a); } c=k*(1.-.3*b); ro=.42;`,
  /* Painted iron, with joints between the plates */
  yoke: `vec2 q=abs(Q.xy); float r=max(max(q.x,q.y),(q.x+q.y)*.70711); if(cap||abs(N.z)>.7){ if(cap) c=mix(c,vec3(dot(c,vec3(.33))),.45)*.80; float d=abs(fract((r-7.035)/.0967)-.5); c*=1.-.45*step(7.03,r)*edge((.5-d)*.0967,.0022); c*=.95+.1*vnoise(Q*vec3(3.,3.,30.)); }
    else { c*=.92+.15*vnoise(Q*1.7); c*=1.-.5*st(Q.z/1.55,.004); }`,
  door: `if(cap){ c=mix(c,vec3(dot(c,vec3(.33))),.45)*.80; c*=1.-.4*st((abs(Q.z)-6.155)/.0991,.03); } else c*=.92+.15*vnoise(Q*1.7);`,
  iron: `if(cap){ c*=.93+.12*vnoise(Q*vec3(2.,2.,40.)); } else c*=.93+.14*vnoise(Q*1.7);`,
  /* Dipole yoke: joints between the horizontal and vertical blocks */
  dip: `if(cap){ c=mix(c,vec3(dot(c,vec3(.33))),.45)*.85; c*=.95+.1*vnoise(Q*vec3(3.,3.,30.)); } else c*=.93+.14*vnoise(Q*1.7); if(abs(N.y)<.7) c*=1.-.6*edge(abs(abs(Q.y)-3.0455),.004);`,
  /* Dipole coil: 5 x 24 pancakes of hollow aluminium conductor */
  winding: `float r=length(Q.xy); if(cap) c*=.72+.3*vnoise(Q*20.); c*=.95+.08*vnoise(Q*4.);`,
  /* Lead and tungsten bricks of the shielding */
  lead: `c*=.90+.18*vnoise(Q*6.); if(cap) c*=1.-.25*st(Q.z/.30,.010);`,
  conc: `float n=vnoise(Q*4.)*.5+vnoise(Q*23.)*.5; c*=.80+.38*n; ro=.9;`,
  graph: `c*=.85+.3*vnoise(Q*14.); if(cap) c*=1.-.3*st(Q.z/.25,.012);`,
  /* Muon tracking: pad planes of stations 1 and 2, slats of stations 3 to 5 */
  quad: `if(abs(N.z)>.7){ vec2 q=abs(Q.xy); float r=length(q), k=r<.5?.0168:r<.75?.0336:.0504; float a=max(st(q.x/k,.06),st(q.y/k,.06)); c*=1.-.30*a; float b=step(.62,h31(vec3(floor(q/.056),1.)))*step(.3,r); vec2 f=abs(fract(q/.056)-.5); c=mix(c,vec3(.10,.22,.16),b*step(f.x,.17)*step(f.y,.40)*(1.-smoothstep(.2,.9,fwidth(q.x)/.02))); }`,
  slat: `if(abs(N.z)>.7){ float a=st(Q.x/.04,.10); c=mix(c,vec3(.75,.70,.52),a*.35); c*=mix(.85,1.1,step(.45,h31(vec3(floor(Q.x/.04),3.,floor(Q.z*50.))))); }`,
  comb: `if(cap){ float a=st(Q.x/.0065,.2); c*=mix(.72,1.05,a); } else c*=1.-.3*st(Q.x/.40-.03125,.006);`,
  /* Resistive plate chambers: strips on the faces, layers in the section */
  rpc: `if(cap){ float l=abs(Q.z); c*=mix(.8,1.,oc(Q.x/.01,.5,4.)); } else if(abs(N.z)>.7) c*=1.-.28*st(Q.y/.17,.03)-.12*st(Q.x/.0425,.12);`,
  rack: `if(abs(N.x)>.7){ float v=Q.y/.178; c*=mix(.55,1.15,st(v,.88)); }`,
  /* Hall walls. The openings to the shaft and to the LHC tunnel are left out */
  hall: `if(length(Q.xz-vec2(0.,23.))<11.4||(Q.z<-18.9&&length(Q.xy-vec2(.7,.4))<2.2&&Q.y>-1.)) discard;
    float n=vnoise(Q*.35)*.5+vnoise(Q*1.3)*.3+vnoise(Q*6.)*.2; c*=.72+.5*n; float a=abs(N.z)>.7?Q.x:Q.z; float s=max(st(a/3.,.008),st(Q.y/3.,.008)); c*=1.-.35*s; ro=.9;`,
  shaft: `if(Q.z<17.&&abs(Q.x)<10.7&&(Q.y<5.||length(vec2(Q.x,Q.y-5.))<10.7)) discard;
    float n=vnoise(Q*.35)*.6+vnoise(Q*2.3)*.4; c*=.74+.45*n; float s=max(st(Q.y/3.,.008),st(atan(Q.x,Q.z-23.)*11.4/3.,.008)); c*=1.-.35*s; ro=.9;`,
});
