// English texts of the ALICE page
export default {
  page: {
    title: 'ALICE Detector, 1:1 Model',
    canvas: '3D model of the ALICE detector. Drag to rotate, scroll to zoom, right-drag to pan',
    name: 'ALICE Detector',
    size: '26 m long, 16 m wide, 10,000 t',
  },
  view: {
    overview: 'Overview',
    exterior: 'Exterior',
    beamView: 'Beam view',
    sideSection: 'Side section',
    muonArm: 'Muon arm',
    centralDetectors: 'Central detectors',
    innerTracker: 'Inner tracker',
    calorimeters: 'Calorimeters',
  },
  dim: {
    length: 'Length 26 m',
    height: 'Height 15.8 m',
    magnet: 'Magnet 14.3 m',
  },
  group: {
    trk: 'Tracking and trigger',
    pid: 'Particle identification',
    cal: 'Calorimeters',
    mu: 'Muon arm',
    mag: 'Magnets',
    inf: 'Beam line and structure',
  },
  part: {
    beam: {
      name: 'Beam pipe',
      text: 'The vacuum tube that carries the beams. Its beryllium centre is narrower than in ATLAS and CMS, so the first silicon layer sits only 23 mm from the beam. On the muon side the pipe widens inside the absorbers.',
      spec: [['Inner radius (centre)', '18.2 mm'], ['Beryllium wall', '0.8 mm'], ['Beryllium section', '88.8 cm long'], ['Radius at the muon filter', 'about 215 mm']],
    },
    emcal: {
      name: 'Sampling calorimeters (EMCal, DCal)',
      text: 'Lead and plastic scintillator in 77 layers measure electrons, photons and jets. The large part covers the upper side, the smaller DCal lies opposite, so that pairs of jets flying back to back are caught.',
      spec: [['Supermodules', '20'], ['Towers', '17,664, each 6 × 6 cm'], ['Layers', '77 of 1.44 mm lead and 1.76 mm scintillator'], ['EMCal', '80° < φ < 187°, |η| < 0.7'], ['DCal', '260° < φ < 327°']],
    },
    phos: {
      name: 'Photon spectrometer (PHOS)',
      text: 'Lead tungstate crystals below the beam measure photons very precisely, including the glow of the hot matter itself. The crystals work at −25 °C, where they give more light. A wire chamber (CPV) in front marks charged particles.',
      spec: [['Crystals', '12,544'], ['Crystal', '22 × 22 × 180 mm'], ['Distance from the beam', '4.60 m'], ['Modules', '3 full and 1 half'], ['Operating temperature', '−25 °C']],
    },
    conc: {
      name: 'Concrete shielding',
      text: 'Walls and a roof of concrete blocks around the beam pipe on the side opposite the muon arm. They keep radiation from the machine away from the detector and the access shaft.',
      spec: [['Length', '10.4 m'], ['Wall thickness', '1.6 m'], ['Inside', '4.7 m wide']],
    },
    support: {
      name: 'Supports and walkways',
      text: 'Concrete blocks carry the dipole, the iron wall and the chambers, because the beam runs 7 m above the hall floor. The magnet stands in a pit. The walkways on both sides are simplified. The human figures are 1.75 m tall.',
      spec: [['Beam height above floor', '7.1 m'], ['Depth of the pit', '1.15 m'], ['Walkways', '3 levels on both sides (simplified)'], ['Human figures', '1.75 m']],
    },
    cavern: {
      name: 'Cavern (UX25)',
      text: 'The hall under Saint-Genis-Pouilly in France, dug for the L3 experiment. ALICE is reached through the shaft at one end. Walls between you and the detector are hidden automatically.',
      spec: [['Depth', '56 m'], ['Width', '21.4 m'], ['Length', '36 m without the shaft'], ['Access shaft', '22.8 m wide']],
    },
    its: {
      name: 'Inner tracking system (ITS2)',
      text: 'Seven cylinders of silicon pixel chips around the beam pipe, installed in 2021. Each chip senses and reads out in one piece of silicon only 50 µm thick, so that even slow particles pass almost undisturbed.',
      spec: [['Pixels', '12.5 billion on 24,120 chips'], ['Silicon area', '10 m²'], ['Layer radii', '23, 31, 39, 196, 245, 344, 393 mm'], ['Pixel size', '27 × 29 µm'], ['Length', '27 cm (inner) to 147.5 cm (outer)']],
    },
    mft: {
      name: 'Muon forward tracker (MFT)',
      text: 'Five discs of silicon pixels between the collision point and the absorber. They measure muons before the absorber scatters them, which shows whether a muon was born in the collision or a few millimetres away.',
      spec: [['Chips', '936'], ['Discs', '5, each with two sensitive sides'], ['Disc positions', 'z −46.0, −49.3, −53.1, −68.4, −76.8 cm'], ['Coverage', '−3.6 < η < −2.5']],
    },
    tpc: {
      name: 'Time projection chamber (TPC)',
      text: 'The largest detector of its kind. Particles leave trails of electrons in the gas. The central electrode, at 100 kV, pushes them to both ends, where chambers record where and when they arrive. This gives up to 152 points on every track.',
      spec: [['Gas volume', '88 m³, neon, CO₂, nitrogen'], ['Length', '5 m, two halves of 2.5 m'], ['Central electrode', '100 kV'], ['Readout', '72 GEM chambers, 524,160 pads'], ['Longest drift time', 'about 100 µs']],
    },
    fit: {
      name: 'Fast interaction trigger (FIT)',
      text: 'Small fast detectors close to the beam on both sides. They tell when a collision happened to within 20 trillionths of a second, how central it was, and at which point along the beam. Two outer pairs of scintillators sit 17 and 20 m away.',
      spec: [['FT0 modules', '24 at z +3.35 m, 28 at z −0.82 m'], ['FT0 time resolution', 'about 17 ps'], ['FV0', 'scintillator ring, 1.44 m across, 40 cells'], ['FDD', 'z +17.0 m and −19.5 m']],
    },
    l3: {
      name: 'L3 magnet',
      text: 'The red octagonal magnet was built in the 1980s for the L3 experiment at LEP, the machine that used the tunnel before the LHC. Its gentle field lets even slow particles reach the detectors.',
      spec: [['Field', '0.5 T'], ['Weight', 'about 7,800 t'], ['Coil', '168 turns of aluminium, water-cooled'], ['Current', '30 kA'], ['Length', '14.3 m with doors']],
    },
    dip: {
      name: 'Dipole magnet',
      text: 'Bends the muons that come through the absorber, so that their momentum can be measured. It is one of the largest magnets that work at room temperature. Two saddle-shaped coils sit in an iron yoke that opens towards the back.',
      spec: [['Field', '0.67 T'], ['Bending power', '3 T·m'], ['Weight', 'about 850 t'], ['Size', '5 m long, 6.9 m wide, 9 m high'], ['Power', '4 MW']],
    },
    comp: {
      name: 'Compensator magnet',
      text: 'The dipole of the muon arm also bends the LHC beams a little. Three smaller magnets cancel that kick. This one stands inside the concrete shielding on the other side of ALICE.',
      spec: [['Position', 'z +10.74 m'], ['Yoke', '2.5 m long, 1.16 × 0.90 m'], ['Gap', '8 cm']],
    },
    abs: {
      name: 'Front absorber',
      text: 'A cone of graphite, concrete and steel, 4 m long, that stops almost every particle except muons. Lead, tungsten and plastic around it keep stray particles out of the central detectors.',
      spec: [['Length', '4.1 m'], ['Opening', '2° to 10° around the beam'], ['Core', 'graphite, concrete, steel'], ['Weight', 'about 35 t']],
    },
    sab: {
      name: 'Beam shield',
      text: 'Tungsten and lead around the beam pipe along the whole muon arm. Without it, particles that hit the pipe wall would flood the tracking chambers.',
      spec: [['Length', '13.8 m'], ['Materials', 'tungsten, lead, steel'], ['Outer radius', '0.18 to 0.48 m'], ['End block', '2.4 × 2.4 m of iron']],
    },
    mch: {
      name: 'Muon tracking chambers (MCH)',
      text: 'Ten chambers in five stations record where each muon passes: two stations before the dipole, one inside and two behind it. The wire chambers get larger with distance, from 2 m to more than 5 m across.',
      spec: [['Chambers', '10 in 5 stations'], ['Area', 'about 100 m²'], ['Channels', 'about 1.1 million'], ['Resolution', 'better than 0.1 mm'], ['Stations 3–5', '140 slats, up to 2.4 m long']],
    },
    filter: {
      name: 'Muon filter',
      text: 'A solid iron wall. Whatever still accompanies the muons after the front absorber stops here.',
      spec: [['Size', '5.5 × 6.2 × 1.2 m'], ['Weight', 'about 300 t'], ['Hole for the beam', '1.0 m across']],
    },
    mid: {
      name: 'Muon identifier (MID)',
      text: 'Four planes of flat gas chambers behind the iron wall. Only muons get this far, so a hit in at least three planes marks a track as a muon.',
      spec: [['Chambers', '72 resistive plate chambers'], ['Planes', '4 in 2 stations'], ['Area', 'about 140 m²'], ['Channels', '20,992'], ['Chamber', 'up to 2.7 m long']],
    },
    trd: {
      name: 'Transition radiation detector (TRD)',
      text: 'Fast electrons give off X-rays when they pass through fibre mats. Six layers of xenon-filled chambers catch them, which separates electrons from the far more common pions.',
      spec: [['Chambers', '522 in 18 sectors'], ['Channels', '1.15 million'], ['Layers', '6'], ['Gas', 'xenon and CO₂'], ['Sector', '7.0 m long']],
    },
    tof: {
      name: 'Time of flight (TOF)',
      text: 'Measures the time a particle needs from the collision to this layer. With the momentum from the TPC, the speed gives the mass and so tells pions, kaons and protons apart. Each strip is a stack of thin glass plates with ten gas gaps.',
      spec: [['Strips', '1,593 glass resistive plate chambers'], ['Channels', '152,928'], ['Area', '141 m²'], ['Strip', '122 cm long, 10 gas gaps of 0.25 mm'], ['Time resolution', 'about 56 ps']],
    },
    frame: {
      name: 'Space frame',
      text: 'An 18-sided steel structure that holds the TPC, TRD and TOF. It stands on two rails that run through the magnet, so the inner detectors can be slid out for work.',
      spec: [['Outer diameter', '8.45 m'], ['Length', '7.5 m'], ['Sectors', '18'], ['Rails', '2, supported inside the magnet (simplified)']],
    },
    hmpid: {
      name: 'Ring imaging detector (HMPID)',
      text: 'Seven modules on one side identify fast particles. A particle crossing a layer of liquid gives off a cone of light. The size of the ring it draws on a layer of caesium iodide gives the speed.',
      spec: [['Modules', '7'], ['Active area', '10 m²'], ['Radiator', 'liquid C₆F₁₄, 15 mm'], ['Photocathode', 'caesium iodide'], ['Channels', '161,280']],
    },
  },
  signal: {
    electron: {
      its: 'Seven layers of silicon pixels record the start of the track, very close to the collision.',
      tpc: 'The electron frees many electrons in the gas. They drift to the nearer end plate, and their place and time of arrival give the whole track. The marks stand for a few of up to 152 points.',
      emcal: 'The electron makes a shower between lead and scintillator plates and stops. The light gives the energy. The calorimeter covers only a part of the circle.',
      via: 'The large red L3 magnet surrounds everything here. Its field is weaker than in ATLAS and CMS, so slow particles can be followed, too. On the way the electron passes two more detectors that help to identify it.',
    },
    photon: {
      emcal: 'The first and only signal: a shower in one of the calorimeter modules, with no track that leads to it. Between the modules there are gaps.',
      via: 'The photon passes the silicon, the gas and two more detectors without a signal of its own.',
    },
    muon: {
      mft: 'Five silicon discs in front of the absorber see the muon close to the collision, together with all other charged particles.',
      mch: 'Behind the absorber mostly muons are left. Five stations of chambers follow them before, inside and behind the dipole.',
      mid: 'Two stations behind an iron wall. What still arrives here is very likely a muon.',
      via: 'Muons are measured on one side only. The front absorber stops most other particles, the dipole bends the muons, and the iron filter stops the rest.',
    },
  },
};
