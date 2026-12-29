// Neutron shield, electromagnetic and hadronic calorimeter
import { S, rect, circle } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, build } from '../../../shared/js/systems.js';
import { HALF, ECALZ, HCALZ, FLOOR } from '../dims.js';

/* Right half of a wall with a rectangular opening for the beam pipe. The left half is the same, turned by 180 degrees */
const half = (w, h, a, b) => [[.002,b],[a,b],[a,-b],[.002,-b],[.002,-h],[w,-h],[w,h],[.002,h]];

build('Neutron shield', () => {
  const s = system('nsh','cal','Neutron shield',0xd8d6cc,'z 11.9–12.3 m',[6,4,8.4, 0,0,12.1],
    'Plastic plates that slow down neutrons flying back from the calorimeters. They protect the photomultipliers of the fibre tracker from radiation damage.',
    [['Material','polyethylene with boron'],['Large plates','5 × 5 m'],['Inner plates','2 × 2 m, 10 cm thick']]);
  const pe = makeMat(s, 0xd8d6cc, .02, .6,'poly'), st = makeMat(s, 0x8c9296, .6, .45), h = [circle(.165,48)];
  put(s, S().extrude(rect(2,2),11.935,12.035,'z',h).extrude(rect(5,5),12.039,12.089,'z',h).extrude(rect(5,5),12.131,12.181,'z',h).extrude(rect(2,2),12.185,12.285,'z',h), pe);
  put(s, S().extrude(rect(9,7.7),12.093,12.127,'z',h), st);
});

build('Electromagnetic calorimeter', () => {
  const s = system('ecal','cal','Electromagnetic calorimeter',0x5f9e6e,'z 12.52–13.35 m',[9,5.4,6.6, 0,0,12.9],
    'Stops electrons and photons and measures their energy. Thin layers of lead and plastic scintillator alternate, and fibres carry the light to phototubes at the back. The cells become smaller towards the beam, where most particles arrive.',
    [['Size','7.8 × 6.3 m'],['Layers','2 mm lead, 4 mm scintillator'],['Cells','4, 6 and 12 cm wide'],['Thickness','25 radiation lengths']]);
  put(s, S().extrude(half(3.9008,3.1694,.2438,.2438),...ECALZ), makeMat(s, 0x7fa886, .1, .5,'ecal'), HALF);
});

build('Hadronic calorimeter', () => {
  const s = system('hcal','cal','Hadronic calorimeter',0xb08a4e,'z 13.39–15.05 m',[9.5,5.6,8, 0,0,14.2],
    'Measures the energy of protons, neutrons, pions and other particles made of quarks. Its iron plates and scintillator tiles lie along the beam, not across it as in most calorimeters.',
    [['Size','8.4 × 6.8 m'],['Modules','52, stacked in two halves'],['Layers','iron and 3 mm scintillator tiles'],['Cells','13 and 26 cm wide']]);
  put(s, S().extrude(half(4.2016,3.4125,.261,.2575),...HCALZ), makeMat(s, 0x9a8460, .3, .5,'hcal'), HALF);
  /* Carriages under both calorimeters (simplified) */
  const st = makeMat(s, 0x59626a, .6, .45), f = S();
  for (const q of [-1,1]) for (const [z0, z1, y] of [[ECALZ[0],ECALZ[1],-3.173],[...HCALZ,-3.416]]) { const X = (a, b) => [q*a, q*b].sort((u, v) => u-v); f.box(...X(.01,4.25),y-.30,y,z0,z1); for (const x of [.6,2.3,4.0]) f.box(...X(x-.15,x+.15),FLOOR+.253,y-.303,z0+.1,z1-.1); f.box(...X(.01,4.25),FLOOR,FLOOR+.25,z0,z1); }
  put(s, f, st);
});
