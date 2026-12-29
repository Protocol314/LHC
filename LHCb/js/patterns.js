// Solid patterns for the internal structure of LHCb parts (dimensions in metres)
import { addPatterns } from '../../shared/js/patterns.js';

addPatterns({
  /* VELO tile: three chips in a row. The sensor lies along local x */
  tile: `if(abs(N.z)>.7){ c*=1.-.6*st(Q.x/.01419,.02); c*=mix(.94,1.05,oc(Q.x/.00055,.5,5.)); }`,
  weave: `float a=sF((Q.x+Q.y)/.02+Q.z/.02,.5,fwidth(Q.z/.02)*2.); c*=mix(.9,1.06,a);`,
  /* UT stave: silicon sensors of about 10 x 10 cm with their readout hybrids */
  stave: `if(abs(N.z)>.7){ float v=Q.y/.0956+.5, k=step(abs(Q.y),.717), f=fract(v); vec3 p=mix(vec3(.42,.30,.16),c,step(.17,f)); c=mix(vec3(.55,.40,.20),p,k); c*=1.-.5*edge(min(f,1.-f)*.0956,.0008)*k; }`,
  /* Magnet yoke: 27 steel plates of 10 cm, stacked along the beam */
  yoke: `float a=st(Q.y/.1,.03); if(cap){ c=mix(c,vec3(dot(c,vec3(.33))),.5)*.85; c*=1.-.5*a; } else { c*=.93+.12*vnoise(Q*1.7); if(abs(N.y)<.7) c*=1.-.45*a; }`,
  pillar: `float a=st(Q.z/.1,.03); if(cap){ c=mix(c,vec3(dot(c,vec3(.33))),.5)*.85; c*=1.-.5*a; } else { c*=.93+.12*vnoise(Q*1.7); if(abs(N.z)<.7) c*=1.-.45*a; }`,
  /* Coil: 15 flat aluminium pancakes on top of each other, folded down at both sides */
  coil: `float d=2.134-max(0.,abs(Q.x)-1.14782-.29842*(Q.z+2.2745))-Q.y, a=st(d/.05437,.05)*step(.004,d)*step(d,.811); if(cap){ c=vec3(.50,.51,.51)*(.92+.1*vnoise(Q*9.)); c*=1.-.55*a; } else { c*=.94+.1*vnoise(Q*4.); c*=1.-.4*a; }`,
  /* Fibre module: eight mats of 13 cm side by side, honeycomb around a thin layer of fibres */
  fibre: `if(abs(N.z)>.7){ float m=abs(Q.x)/.066; c*=1.-.22*st(Q.x/.13175+.5,.016); c*=.97+.05*step(.5,h31(vec3(floor(Q.x/.13175+.5),1.,2.))); } else if(cap){ float f=1.-smoothstep(.0008,.0012,abs(Q.z)); c=mix(vec3(.72,.66,.50)*(.8+.3*vnoise(Q*160.)),vec3(.16,.42,.30),f); c=mix(c,vec3(.12),step(.0204,abs(Q.z))); }`,
  /* Photon detector plane: square multi-anode tubes in blocks */
  pmt: `if(N.z<-.7){ vec2 g=Q.xy/.0275, e=abs(fract(g)-.5), h=abs(fract(Q.xy/.11)-.5); float a=max(edge((.5-max(e.x,e.y))*.0275,.0012),edge((.5-max(h.x,h.y))*.11,.0025)); vec3 p=mix(vec3(.24,.20,.13),vec3(.36,.29,.17),h31(vec3(floor(g),4.))); c=mix(p,vec3(.10,.11,.12),a); ro=mix(.18,.6,a); }`,
  comb: `if(cap){ c*=mix(.72,1.05,st((Q.x+Q.y)/.0065,.2)); }`,
  /* ECAL: 2 mm lead and 4 mm scintillator in the front half, light guides and tubes behind. Cells get smaller towards the beam */
  ecal: `vec2 q=abs(Q.xy); float w=(q.x<.9754&&q.y<.7315)?.04064:(q.x<1.9507&&q.y<1.2192)?.06096:.12192; vec2 f=abs(fract(Q.xy/w)-.5), m=abs(fract(Q.xy/.12192)-.5);
    float cell=edge((.5-max(f.x,f.y))*w,.0007), mod_=edge((.5-max(m.x,m.y))*.12192,.0015);
    if(abs(N.z)>.7){ if(cap){ c=vec3(.66,.73,.64); vec2 h=abs(fract(Q.xy/.01016)-.5); c*=1.-.25*step(.40,max(h.x,h.y))*(1.-smoothstep(.2,.6,fwidth(Q.x)/.01)); } c*=1.-.6*max(cell*.8,mod_); }
    else { float s=mod(Q.z-12.56,.006)/.006, a=oc((Q.z-12.56)/.006,.36,4.); vec3 k=mix(vec3(.66,.72,.62),vec3(.34,.37,.41),a); float d=Q.z-12.56, b=step(0.,d)*step(d,.42); c=mix(c,mix(vec3(.30,.31,.32),k,b),cap?1.:.6); float j=abs(N.x)>.7?f.y:f.x; c*=1.-.5*edge((.5-j)*w,.0007); }`,
  /* HCAL: iron and scintillator tiles that lie along the beam. 26 modules on top of each other in each half */
  hcal: `vec2 q=abs(Q.xy); float w=(q.x<2.1008&&q.y<1.8375)?.1313:.2626; vec2 f=abs(fract(Q.xy/w)-.5); float m=abs(fract(Q.y/.2625)-.5);
    if(abs(N.x)>.7){ if(cap){ float r=floor(Q.y/.2625), a=st(Q.z/.394+.5*mod(r,2.),.5); c=mix(vec3(.40,.42,.44),vec3(.60,.66,.57),a*.75); } c*=1.-.6*edge((.5-m)*.2625,.002); }
    else { float a=oc(Q.x/.010,.3,4.); vec3 k=mix(vec3(.40,.42,.44),vec3(.60,.66,.57),a); c=mix(c,k,cap?1.:.25); if(abs(N.z)>.7) c*=1.-.5*max(edge((.5-max(f.x,f.y))*w,.0012),edge((.5-m)*.2625,.002)); }`,
  /* Iron wall of the muon system: blocks of 1.6 x 0.8 m, laid like bricks */
  blocks: `float r=floor(Q.y/.83); float u=Q.x/1.605+.5*mod(r,2.); c*=.86+.22*h31(vec3(floor(u),r,floor(Q.z)))*.6+.10*vnoise(Q*3.); if(cap) c*=.95; float g=max(edge((.5-abs(fract(Q.y/.83)-.5))*.83,.006),abs(N.x)>.7?0.:edge((.5-abs(fract(u)-.5))*1.605,.004)); c*=1.-.6*g;`,
  iron: `if(cap){ c*=.93+.12*vnoise(Q*vec3(2.,2.,40.)); } else c*=.93+.14*vnoise(Q*1.7);`,
  /* Muon chamber: aluminium frame around the panel. In the section, four gas gaps between foam panels */
  mwpc: `if(cap){ float d=abs(fract((Q.z+.02812)/.01406)-.5); float g=step(abs(Q.z),.0281)*(1.-smoothstep(.17,.19,d)); c=mix(vec3(.80,.70,.42),vec3(.55,.72,.76),g); } else if(abs(N.z)>.7) c*=.95+.07*vnoise(Q*5.);`,
  poly: `c*=.95+.08*vnoise(Q*5.); float a=max(st(Q.x/1.0,.004),st(Q.y/1.0+.5,.004)); c*=1.-.3*a;`,
  lead: `c*=.90+.18*vnoise(Q*6.);`,
  rack: `if(abs(N.x)>.7){ float v=Q.y/.178; c*=mix(.55,1.15,st(v,.88)); }`,
  /* Hall walls. The openings to the alcove, the tunnel and the shaft are left out */
  hall: `if((Q.z<3.3&&Q.x>-6.33&&Q.x<3.97&&Q.y<4.)||(Q.z>18.&&length(Q.xy-vec2(-.704,.3))<2.2)||(Q.z<4.&&abs(Q.x-20.)<5.04&&(Q.y<-1.3||length(Q.xy-vec2(20.,-1.3))<5.04))) discard;
    float n=vnoise(Q*.35)*.5+vnoise(Q*1.3)*.3+vnoise(Q*6.)*.2; c*=.72+.5*n; float s=max(st(Q.x/3.,.008),abs(N.x)>.7?st(Q.z/3.,.008):st(atan(Q.y-1.57,Q.z-11.2)*3.4,.008)); c*=1.-.35*s; ro=.9;`,
  /* The three below end where they reach the hall */
  alcove: `if(Q.z>3.19||(Q.z<.15&&length(Q.xy-vec2(-.704,.3))<2.99)||(Q.z>.15&&(Q.y>-1.1?length(Q.zy-vec2(11.2,1.57))<10.7:Q.z>.84+(-1.1-Q.y)*.406))) discard;
    float n=vnoise(Q*.35)*.5+vnoise(Q*1.3)*.3+vnoise(Q*6.)*.2; c*=.72+.5*n; ro=.9;`,
  bore: `if((abs(Q.z+1.75)<.01&&length(Q.xy-vec2(-.704,.3))<2.19)||(Q.z>.13&&Q.z<.15)||(Q.z>21.&&(Q.y>-1.1?length(Q.zy-vec2(11.2,1.57))<10.7:Q.z<21.56-(-1.1-Q.y)*.406))) discard;
    float n=vnoise(Q*.35)*.5+vnoise(Q*1.3)*.3+vnoise(Q*6.)*.2; c*=.72+.5*n; ro=.9;`,
  shaft: `if((Q.z>.3&&(Q.y>-1.1?length(Q.zy-vec2(11.2,1.57))<10.7:Q.z>.84+(-1.1-Q.y)*.406))||(length(Q.xz-vec2(20.,-15.8))<5.04&&Q.y<5.)||(Q.z>-15.8&&abs(Q.x-20.)<5.03&&(Q.y<-1.3||length(Q.xy-vec2(20.,-1.3))<5.03))) discard;
    float n=vnoise(Q*.35)*.6+vnoise(Q*2.3)*.4; c*=.74+.45*n; c*=1.-.35*st(Q.y/3.,.008); ro=.9;`,
});
