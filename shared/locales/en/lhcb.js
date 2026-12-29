// English texts of the LHCb page
export default {
  page: {
    title: 'LHCb Detector, 1:1 Model',
    canvas: '3D model of the LHCb detector. Drag to rotate, scroll to zoom, right-drag to pan',
    name: 'LHCb Detector',
    size: '21 m long, 10 m high, 5,600 t',
  },
  view: {
    overview: 'Overview',
    exterior: 'Exterior',
    beamView: 'Beam view',
    sideSection: 'Side section',
    vertexLocator: 'Vertex locator',
    magnetAndTrackers: 'Magnet and trackers',
    rich2: 'RICH 2',
    calorimetersAndMuons: 'Calorimeters and muons',
  },
  dim: {
    length: 'Length 21 m',
    height: 'Height 10 m',
    magnet: 'Magnet 11 m',
  },
  group: {
    trk: 'Tracking',
    pid: 'Particle identification',
    cal: 'Calorimeters',
    muo: 'Muon system',
    mag: 'Magnets',
    inf: 'Beam line and structure',
  },
  part: {
    beam: {
      name: 'Beam pipe',
      text: 'The vacuum tube that carries the beams. It widens like a cone, always pointing at the collision point, and is made of beryllium up to the calorimeters. Particles in LHCb fly close to the beam, so every gram of pipe matters.',
      spec: [['Beryllium section', '12 m, three pieces'], ['Inner radius', '25 mm at z 2.4 m, 119 mm at 11.9 m'], ['Wall', '1 to 2.4 mm beryllium'], ['After the calorimeters', 'steel, 4 mm']],
    },
    nsh: {
      name: 'Neutron shield',
      text: 'Plastic plates that slow down neutrons flying back from the calorimeters. They protect the photomultipliers of the fibre tracker from radiation damage.',
      spec: [['Material', 'polyethylene with boron'], ['Large plates', '5 × 5 m'], ['Inner plates', '2 × 2 m, 10 cm thick']],
    },
    ecal: {
      name: 'Electromagnetic calorimeter',
      text: 'Stops electrons and photons and measures their energy. Thin layers of lead and plastic scintillator alternate, and fibres carry the light to phototubes at the back. The cells become smaller towards the beam, where most particles arrive.',
      spec: [['Size', '7.8 × 6.3 m'], ['Layers', '2 mm lead, 4 mm scintillator'], ['Cells', '4, 6 and 12 cm wide'], ['Thickness', '25 radiation lengths']],
    },
    hcal: {
      name: 'Hadronic calorimeter',
      text: 'Measures the energy of protons, neutrons, pions and other particles made of quarks. Its iron plates and scintillator tiles lie along the beam, not across it as in most calorimeters.',
      spec: [['Size', '8.4 × 6.8 m'], ['Modules', '52, stacked in two halves'], ['Layers', 'iron and 3 mm scintillator tiles'], ['Cells', '13 and 26 cm wide']],
    },
    comp: {
      name: 'Compensator magnets',
      text: 'Small magnets that undo what the LHCb dipole does to the beams. Together with the large dipole they form a closed bump, so the beams leave LHCb on their normal path.',
      spec: [['Magnets', '3, one long and two short'], ['Lengths', '3.4 m and 0.8 m'], ['Yoke', '0.8 × 0.6 m']],
    },
    conc: {
      name: 'Concrete structures',
      text: 'Thick concrete around the collision point and a table that carries RICH 2 and the fibre tracker, because the beam runs 6.3 m above the hall floor.',
      spec: [['Beam height above floor', '6.3 m'], ['Table', '10 × 4.7 m'], ['Roof over the vertex locator', '1.5 m thick']],
    },
    support: {
      name: 'Supports and walkways',
      text: 'A steel gantry spans the calorimeters and the muon system, and the calorimeters and chambers roll sideways for access. The walkways on both sides are simplified. The human figures are 1.75 m tall.',
      spec: [['Gantry', '13 m high'], ['Walkways', '3 levels on both sides (simplified)'], ['Human figures', '1.75 m']],
    },
    cavern: {
      name: 'Cavern (UX85)',
      text: 'The hall near Ferney-Voltaire in France, dug for the DELPHI experiment. The collision point was moved 11 m to the edge of the hall, to make room for a detector that looks in one direction only. Walls between you and the detector are hidden automatically.',
      spec: [['Depth', 'about 100 m'], ['Width', '21.4 m along the beam'], ['Length', '70 m, 40 m shown'], ['Access shaft', '10.1 m wide']],
    },
    dip: {
      name: 'Dipole magnet',
      text: 'Bends charged particles sideways, so that the curve of a track gives its momentum. Two aluminium coils, folded down at the sides, sit in a window of steel plates. The polarity is swapped regularly to cancel small differences between left and right.',
      spec: [['Bending power', '4 T·m'], ['Weight', '1,600 t, coils 54 t'], ['Size', '11 × 8 × 5 m'], ['Power', '4.2 MW, water-cooled'], ['Yoke', '27 plates per block, 10 cm thick']],
    },
    muon: {
      name: 'Muon chambers',
      text: 'Four walls of gas chambers behind the calorimeters. Only muons get this far, because almost everything else has stopped in the iron. Many of the rare decays that LHCb looks for end in two muons.',
      spec: [['Chambers', '1,104 in 4 stations'], ['Type', 'multiwire, four gas gaps each'], ['Stations', 'M2 to M5'], ['Chamber size', 'smaller towards the beam']],
    },
    mfil: {
      name: 'Iron filters',
      text: 'Walls of iron blocks between the muon stations. Together with the calorimeters they stop everything but muons. A muon needs at least about 6 GeV to pass all of them.',
      spec: [['Walls', 'three of 11.4 × 10 m, each 80 cm thick'], ['Last wall', '7.2 × 4.1 m, behind M5'], ['Blocks', 'up to 1.6 × 0.8 × 0.8 m']],
    },
    rich1: {
      name: 'RICH 1',
      text: 'Fast particles in this gas give off light in rings, and the size of a ring gives the speed. Curved mirrors in the path of the particles and flat mirrors outside it lead the light up and down to photon detectors, which sit in thick iron boxes against the field of the magnet.',
      spec: [['Gas', 'C₄F₁₀'], ['Momentum range', '2 to 60 GeV'], ['Curved mirrors', '4, radius 3.65 m, carbon fibre'], ['Flat mirrors', '16'], ['Magnetic shield', 'iron, 10 cm thick']],
    },
    rich2: {
      name: 'RICH 2',
      text: 'The second RICH covers the faster particles that fly closest to the beam. Its light goes sideways: 56 hexagonal curved mirrors and 40 flat ones send it to photon detectors at the left and right, out of the way of the particles.',
      spec: [['Gas', 'CF₄, about 100 m³'], ['Momentum range', '15 to 100 GeV'], ['Curved mirrors', '56 hexagons, radius 8.6 m'], ['Flat mirrors', '40'], ['Height', '7.2 m']],
    },
    ut: {
      name: 'Upstream tracker (UT)',
      text: 'Four layers of silicon strips just before the magnet, installed in early 2023. The two middle layers are tilted by 5 degrees, which gives the height of a hit as well. A track seen here and in the vertex locator tells the software where to look behind the magnet.',
      spec: [['Staves', '68 in 4 layers'], ['Sensors', '968'], ['Strips', '537,000, 93 or 187 µm apart'], ['Stereo angle', '±5°'], ['Box', '2.0 × 2.0 × 0.43 m']],
    },
    scifi: {
      name: 'SciFi tracker',
      text: 'Three stations of plastic fibres, each as thin as a quarter of a millimetre, that glow where a particle passes. Together with the tracker before the magnet they measure how much a track was bent, and so its momentum. The light is read out at the top and bottom, far from the beam.',
      spec: [['Fibres', 'more than 10,000 km, 0.25 mm thick'], ['Area', '340 m² in 12 layers'], ['Modules', '128, each 0.5 × 4.85 m'], ['Resolution', 'better than 0.1 mm'], ['Readout', 'silicon photomultipliers at −40 °C']],
    },
    velo: {
      name: 'Vertex locator (VELO)',
      text: 'Pixel detectors that come within 5.1 mm of the beams, closer than anything else at the LHC. They move in only when the beams are stable. The two halves fit into each other around the collision point and find particles that decay after a few millimetres.',
      spec: [['Modules', '52, each with 12 pixel chips'], ['Pixels', '41 million of 55 × 55 µm'], ['Distance to the beam', '5.1 mm closed, 3 cm open'], ['Cooling', 'liquid CO₂ at −30 °C'], ['New in', '2022']],
    },
    tank: {
      name: 'VELO vacuum vessel',
      text: 'Steel vessel around the vertex locator. Its thin curved exit window lets particles pass into the first RICH detector. The hoods on both sides cover the bellows and cable connections and are simplified.',
      spec: [['Main vessel', '1.44 m long, 0.96 m across'], ['Exit window', '2 mm aluminium, curved'], ['Pressure inside', 'about 10⁻⁹ mbar around the beam']],
    },
  },
  signal: {
    electron: {
      velo: 'Thin silicon modules stand a few millimetres from the beam. They show where the track begins.',
      ut: 'Four layers of silicon strips record the track in front of the magnet.',
      scifi: 'Three stations of thin fibres record the track behind the magnet. The change of direction gives the momentum.',
      ecal: 'The electron makes a shower between lead and scintillator plates and stops. A track that points to this deposit is the sign of an electron.',
      via: 'The dipole bends the electron sideways. RICH 1 and RICH 2 measure rings of light whose size depends on the speed. With the momentum they tell charged particles apart, above all pions, kaons and protons. No measured rings are shown here.',
    },
    photon: {
      ecal: 'The first and only signal: a shower in the calorimeter, with no track that leads to it.',
      via: 'The photon passes the trackers without a signal and is not bent by the dipole. It gives no ring in RICH 1 and RICH 2, because only charged particles do.',
    },
    muon: {
      velo: 'The silicon modules next to the beam record the start of the track.',
      ut: 'The strips follow the muon to the front of the magnet.',
      scifi: 'The fibres record it behind the magnet. As with the electron, the bend gives the momentum.',
      muon: 'Four stations stand between thick iron walls. Only a muon passes through all of them.',
      via: 'The dipole bends the muon sideways. RICH 1 and RICH 2 help to identify charged particles, but no measured rings are shown here. The muon then crosses both calorimeters and the iron walls.',
    },
  },
};
