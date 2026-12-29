// English texts of the ATLAS page
export default {
  page: {
    title: 'ATLAS Detector, 1:1 Model',
    canvas: '3D model of the ATLAS detector. Drag to rotate, scroll to zoom, right-drag to pan',
    name: 'ATLAS Detector',
    size: '46 m long, 25 m across, about 7,000 t',
  },
  view: {
    overview: 'Overview',
    exterior: 'Exterior',
    beamView: 'Beam view',
    sideSection: 'Side section',
    toroids: 'Toroids',
    calorimeters: 'Calorimeters',
    innerDetector: 'Inner detector',
    muonWheels: 'Muon wheels',
  },
  dim: {
    length: 'Length 46 m',
    diameter: 'Diameter 25 m',
    barrelToroid: 'Barrel toroid 25.3 m',
  },
  group: {
    id: 'Inner detector',
    mag: 'Magnets',
    cal: 'Calorimeters',
    mu: 'Muon spectrometer',
    inf: 'Beam line and structure',
  },
  evidence: {
    disc1: 'The published table gives the space filled by the discs, 495 to 650 mm. This is where it begins.',
    disc2: 'No published position was found for the middle disc. Its place between the other two is an estimate.',
    disc3: 'The published table gives the space filled by the discs, 495 to 650 mm. This is where it ends.',
  },
  part: {
    beam: {
      name: 'Beam pipe',
      text: 'The ultra-high-vacuum tube that carries the proton beams. Around the collision point it is beryllium, which hardly disturbs the particles flying out.',
      spec: [['Inner radius', '23.5 mm'], ['Beryllium section', '7.1 m (±3.55 m)'], ['Beryllium wall', '0.87 mm average'], ['Modelled length', '46 m']],
    },
    emb: {
      name: 'EM barrel (LAr)',
      text: 'Accordion-folded lead absorbers with liquid argon in the gaps measure the energy of electrons and photons. The folds leave no cracks in azimuth.',
      spec: [['Radius', '1.4–2.0 m'], ['Length', '3.2 m per half-barrel'], ['Absorbers', '1,024 per half-barrel'], ['Modules', '16 per half-barrel'], ['Thickness', 'at least 22 X₀']],
    },
    emec: {
      name: 'EM end-cap (EMEC)',
      text: 'Lead and liquid argon as in the barrel, but with the accordion plates set radially like wheel spokes. The inner and outer wheels meet at |η| = 2.5.',
      spec: [['z position', '3.66–4.29 m'], ['Thickness', '63 cm'], ['Inner / outer radius', '0.33 / 2.10 m'], ['Absorbers', '768 outer, 256 inner'], ['Modules', '8 per side']],
    },
    hec: {
      name: 'Hadronic end-cap (HEC)',
      text: 'A hadronic calorimeter of alternating copper plates and liquid argon gaps. Each end-cap has two wheels, one behind the other.',
      spec: [['z position', '4.30–6.11 m'], ['Outer radius', '2.03 m'], ['Inner radius', '0.372 → 0.475 m'], ['Modules', '32 per wheel'], ['Copper plates', '25 mm, then 50 mm'], ['Liquid argon gap', '8.5 mm']],
    },
    fcal: {
      name: 'Forward (FCal)',
      text: 'Built for the intense radiation next to the beam. Each hole in a metal matrix holds a rod electrode, with a liquid argon gap narrower than 1 mm.',
      spec: [['z position', '4.70–6.09 m'], ['Radius', '72–455 mm'], ['Structure', '1 copper + 2 tungsten'], ['Depth', 'about 10 λ']],
    },
    cryo: {
      name: 'LAr cryostats',
      text: 'Double-walled vacuum vessels that keep the liquid argon at about 88.5 K. There is one for the barrel and one for each end-cap.',
      spec: [['Barrel diameter', '4.5 m'], ['Barrel length', '6.8 m'], ['End-cap diameter', '4.5 m'], ['End-cap length', '3.17 m'], ['Temperature', 'about 88.5 K'], ['Vessel material', 'aluminium']],
    },
    tileb: {
      name: 'Tile barrel',
      text: 'A hadronic calorimeter with plastic scintillating tiles staggered between steel plates. The outer girder also returns the solenoid flux.',
      spec: [['Radius', '2.28–4.25 m'], ['Length', '5.8 m'], ['Modules', '64 (5.6° each)'], ['Tile thickness', '3 mm'], ['Radial rows', '11']],
    },
    tilee: {
      name: 'Tile extended barrel',
      text: 'The tile calorimeter around each end-cap cryostat. Inner detector and LAr cables leave through the gap next to the barrel.',
      spec: [['Radius', '2.28–4.25 m'], ['Length', '2.6 m per side'], ['z position', '±3.53–6.13 m'], ['Modules', '64 per side'], ['Gap to barrel', 'about 0.6 m']],
    },
    shield: {
      name: 'Forward shielding',
      text: 'Keeps neutrons and gamma rays produced around the beam pipe out of the muon chambers. It is layered from iron, borated polyethylene and steel.',
      spec: [['Sections', 'JD, JT, JF, JN'], ['z position', '±7–23 m'], ['Materials', 'iron, brass, polyethylene'], ['JN monobloc diameter', '2.95 m'], ['TAS aperture radius', '17 mm']],
    },
    support: {
      name: 'Supports and walkways',
      text: 'The feet and rails that carry the two lowest barrel toroid coils, plus the access walkways. The human figures are 1.75 m tall.',
      spec: [['Feet', '9 pairs'], ['Floor (model)', '13.4 m below beam'], ['Human figures', '1.75 m']],
    },
    cavern: {
      name: 'Cavern (UX15)',
      text: 'The concrete hall 92.5 m underground that houses the detector. Walls between you and the detector are hidden automatically.',
      spec: [['Length', '53 m'], ['Width', '30 m'], ['Height', '35 m'], ['Depth', '92.5 m underground']],
    },
    pixel: {
      name: 'Pixel',
      text: 'The silicon detector closest to the collision point. Four barrel layers, including the IBL, and three discs on each side record the first points of a track.',
      spec: [['Barrel r', '33.5 / 50.5 / 88.5 / 122.5 mm'], ['Staves', '14 / 22 / 38 / 52'], ['Disc z', '±495, 580, 650 mm'], ['Pixels', 'about 92 million']],
    },
    sct: {
      name: 'SCT',
      text: 'A tracker built from 4,088 silicon strip modules. Four barrel layers and nine discs on each side measure how a track curves.',
      spec: [['Barrel r', '299 / 371 / 443 / 514 mm'], ['Barrel modules', '2,112'], ['End-cap modules', '1,976'], ['Strip pitch', '80 µm']],
    },
    trt: {
      name: 'TRT',
      text: 'About 300,000 straw tubes, each 4 mm across. They typically give 36 hits per track and identify electrons by transition radiation.',
      spec: [['Barrel radius', '0.56–1.07 m'], ['Barrel modules', '3 layers × 32'], ['End-cap wheels', '20 per side'], ['Straw diameter', '4 mm']],
    },
    sol: {
      name: 'Central solenoid',
      text: 'A superconducting coil around the inner detector that produces a 2 T field. It shares a vacuum vessel with the LAr barrel to keep material in front of the calorimeter low.',
      spec: [['Length', '5.3 m'], ['Inner / outer diameter', '2.46 / 2.56 m'], ['Field', '2 T'], ['Current', '7.73 kA'], ['Turns', '1,154']],
    },
    bt: {
      name: 'Barrel toroid',
      text: 'Eight racetrack coils, each over 25 m long, create a doughnut-shaped field outside the calorimeters. Every coil has its own vacuum vessel, and 16 rings of struts hold them together.',
      spec: [['Length', '25.3 m'], ['Inner / outer diameter', '9.4 / 20.1 m'], ['Coils', '8, 120 turns each'], ['Current', '20.5 kA'], ['Field', '0.5 T (peak 3.9 T)'], ['Weight', '830 t']],
    },
    ect: {
      name: 'End-cap toroids',
      text: 'Magnets inserted into both ends of the barrel toroid. Eight coils share one cryostat and are rotated 22.5° so they interleave with the barrel coils.',
      spec: [['Axial length', '5.0 m'], ['Inner / outer diameter', '1.65 / 10.7 m'], ['Coils', '8 per side, 116 turns each'], ['Current', '20.5 kA'], ['Peak field', '4.1 T'], ['Weight', '239 t per side']],
    },
    mdtb: {
      name: 'Barrel MDT',
      text: 'Precision chambers made of stacked 30 mm aluminium drift tubes. Three stations in and around the toroid field measure how muon tracks bend.',
      spec: [['Layer radii', 'about 5 / 7.5 / 10 m'], ['Sectors', '8 large + 8 small'], ['Tube diameter', '29.97 mm'], ['Resolution', 'about 80 µm per tube'], ['Gas', '93% Ar, 7% CO₂, 3 bar']],
    },
    mdte: {
      name: 'End-cap MDT',
      text: 'Giant wheels of chambers for muons leaving close to the beam direction. They stand beyond the end-cap toroids and near the cavern end walls.',
      spec: [['Middle wheel', 'z ±13.88 / 14.29 m'], ['Outer wheel', 'z ±21.42 / 21.84 m'], ['Extra chambers', 'z ±11.32 m (large)'], ['Wheel diameter', 'about 25 m'], ['Sectors', '8 large + 8 small']],
    },
    rpc: {
      name: 'RPC (barrel trigger)',
      text: 'Barrel trigger chambers whose thin gas gap gives nanosecond signals. They sit on both sides of the middle MDT layer and next to the outer one.',
      spec: [['Large sector r', '6.80 / 7.48 / 9.83 m'], ['Small sector r', '7.82 / 8.37 / 10.23 m'], ['Gas gap', '2 mm'], ['Time resolution', 'about 1.5 ns'], ['Coverage', '|η| < 1.05']],
    },
    nsw: {
      name: 'New Small Wheel (NSW)',
      text: 'The inner wheel installed for Run 3. Layers of sTGC and Micromegas chambers handle both triggering and tracking at high background rates.',
      spec: [['z position', 'about ±7.0–7.8 m'], ['Radius', '0.92–4.65 m (model)'], ['Sectors', '8 large + 8 small'], ['Active layers', '8 sTGC + 8 MM'], ['Coverage', '1.3 < |η| < 2.7']],
    },
    tgc: {
      name: 'TGC (end-cap trigger)',
      text: 'End-cap trigger chambers. Closely spaced wires make them fast, and they form three wheels in front of and behind the middle MDT wheel.',
      spec: [['Wheel z', '±13.44 / 14.73 / 15.15 m'], ['Outer radius', '10.68 / 11.92 / 11.92 m'], ['Wire pitch', '1.8 mm'], ['Coverage', '1.05 < |η| < 2.7']],
    },
  },
  signal: {
    electron: {
      pixel: 'Four layers of silicon pixels record where the electron passed. The first is only a few centimetres from the collision, so the start of the track is well known.',
      sct: 'Four double layers of silicon strips add precise points further out. The track bends in the field of the solenoid.',
      trt: 'Many thin straw tubes follow the track. Electrons also give off X-rays between the straws, and these stronger signals help to recognise them.',
      emb: 'The electron starts a shower of particles in the lead and stops. The liquid argon measures the energy. A track that points to this deposit is the sign of an electron.',
      via: 'The central solenoid bends the track inside it. The toroids are further out, and the electron does not reach them.',
    },
    photon: {
      emb: 'The first and only signal: a shower in the lead and liquid argon, with no track that leads to it.',
      via: 'The photon passes the three trackers without a signal, and the field of the solenoid does not bend it.',
    },
    muon: {
      pixel: 'The muon leaves points in the pixel layers, like any charged particle.',
      sct: 'The strips follow it through the field of the solenoid.',
      trt: 'The straw tubes add many points. The momentum is measured here for the first time.',
      mdtb: 'Three layers of drift tubes lie in the field of the barrel toroid. It bends the muon a second time, now along the beam direction, so its momentum is measured again.',
      via: 'Two separate fields act on the muon. The solenoid bends it around the beam axis, the eight coils of the barrel toroid bend it along the axis. In between it crosses both calorimeters.',
    },
  },
};
