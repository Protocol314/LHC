// English texts of the CMS page
export default {
  page: {
    title: 'CMS Detector, 1:1 Model',
    canvas: '3D model of the CMS detector. Drag to rotate, scroll to zoom, right-drag to pan',
    name: 'CMS Detector',
    size: '21.6 m long, 15 m wide, 14,000 t',
  },
  view: {
    overview: 'Overview',
    exterior: 'Exterior',
    beamView: 'Beam view',
    sideSection: 'Side section',
    muonChambers: 'Muon chambers',
    calorimeters: 'Calorimeters',
    tracker: 'Tracker',
    coilAndYoke: 'Coil and yoke',
  },
  dim: {
    length: 'Length 21.6 m',
    diameter: 'Diameter 15 m',
    solenoidCoil: 'Solenoid coil 12.5 m',
  },
  group: {
    trk: 'Tracker',
    cal: 'Calorimeters',
    mag: 'Magnet and yoke',
    mu: 'Muon chambers',
    inf: 'Beam line and structure',
  },
  part: {
    beam: {
      name: 'Beam pipe',
      text: 'The vacuum tube that carries the proton beams. The thin beryllium centre lets particles through almost undisturbed. Further out the pipe widens like a cone, so that particles cross its wall at a steep angle.',
      spec: [['Inner radius (centre)', '21.7 mm'], ['Beryllium wall', '0.8 mm'], ['Inner radius at 10.5 m', '73 mm'], ['Widest part', '200 mm at 17–18 m']],
    },
    eb: {
      name: 'Crystal calorimeter, barrel (EB)',
      text: 'Transparent lead tungstate crystals, almost all metal by weight, stop electrons and photons and turn their energy into light. Every crystal points close to the collision point, tilted by 3 degrees so that no particle slips through a gap.',
      spec: [['Crystals', '61,200'], ['Supermodules', '36, 1,700 crystals each'], ['Crystal', '22 × 22 × 230 mm'], ['Front face radius', '1.29 m'], ['Coverage', '|η| < 1.479']],
    },
    ee: {
      name: 'Crystal calorimeter, end caps (EE)',
      text: 'Two D-shaped halves per side hold crystals in blocks of 5 × 5. In front of them the preshower, two sheets of lead with silicon strips behind, tells single photons from pairs that arrive close together.',
      spec: [['Crystals', '14,648'], ['Crystal', '28.6 × 28.6 × 220 mm'], ['Radius', '0.32–1.5 m'], ['Preshower sensors', '4,288 silicon, 61 × 61 mm'], ['Coverage', '1.479 < |η| < 3.0']],
    },
    hb: {
      name: 'Hadron calorimeter, barrel (HB)',
      text: 'Flat brass plates alternate with plastic scintillator tiles. Protons, neutrons and pions break up in the brass, and the tiles measure the shower they make.',
      spec: [['Radius', '1.78–2.88 m'], ['Wedges', '18 per half barrel'], ['Brass plates', '9 × 50.5 mm, 6 × 56.5 mm'], ['Scintillator layers', '17'], ['Coverage', '|η| < 1.39']],
    },
    he: {
      name: 'Hadron calorimeter, end caps (HE)',
      text: 'Brass discs with scintillator tiles in between, bolted to the iron end-cap yoke. HE sits in the full magnetic field, which is one reason for choosing non-magnetic brass. Much of that brass came from old naval shell casings.',
      spec: [['z position', '±3.90–5.54 m'], ['Brass plates', '78 mm'], ['Scintillator gaps', '9 mm'], ['Outer radius', '2.64 m'], ['Coverage', '1.3 < |η| < 3.0']],
    },
    hf: {
      name: 'Forward calorimeter (HF)',
      text: 'Steel blocks threaded with about a thousand kilometres of quartz fibre catch particles that fly close to the beam. Fast shower particles make Cherenkov light in the fibres. HF also measures the luminosity.',
      spec: [['z position', '±11.15–12.80 m'], ['Radius', '0.125–1.60 m'], ['Absorber', 'steel, 1.65 m deep'], ['Wedges', '18 per side'], ['Coverage', '2.9 < |η| < 5.2']],
    },
    shield: {
      name: 'Forward shielding',
      text: 'Steel and concrete around the beam pipe, against particles that scatter back from the machine. Its halves swing aside on hinges when CMS is opened, so it is also called the rotating shielding.',
      spec: [['z position', '±13–21.7 m'], ['Outer radius', 'up to 1.79 m'], ['TAS aperture radius', '17 mm'], ['TAS length', '1.8 m, copper']],
    },
    support: {
      name: 'Supports and galleries',
      text: 'Steel feet carry each barrel wheel, and the end-cap discs stand on carts. For access the pieces ride on air pads. The galleries on both sides hold the readout and control racks. The human figures are 1.75 m tall.',
      spec: [['Barrel feet', '2 per wheel'], ['Beam height above floor', '8.8 m'], ['Rack galleries', '2 sides, 21.6 m long, 10 m high'], ['Human figures', '1.75 m']],
    },
    cavern: {
      name: 'Cavern (UXC55)',
      text: 'The hall below Cessy in France, 100 m underground. CMS was built and tested at the surface and lowered through the shaft in 15 pieces. Walls between you and the detector are hidden automatically.',
      spec: [['Length', '53 m'], ['Width', '26.6 m'], ['Height', '24 m'], ['Access shaft', '20.4 m wide'], ['Heaviest piece lowered', 'about 2,000 t']],
    },
    sol: {
      name: 'Superconducting solenoid',
      text: 'The magnet that gives CMS its name. The niobium-titanium cable is wound in four layers inside high-purity aluminium and cooled to 4.5 K. The tracker and most of the calorimeters fit inside its bore.',
      spec: [['Field', '3.8 T'], ['Coil length', '12.5 m'], ['Coil inner diameter', '6.3 m'], ['Current', '18,164 A'], ['Stored energy', '2.2 GJ'], ['Turns', '2,168 in 4 layers']],
    },
    yb: {
      name: 'Iron yoke, barrel (YB)',
      text: 'Five iron wheels guide the magnetic field back outside the solenoid and hold the muon chambers. The central wheel carries the solenoid. The others slide along the beam when CMS is opened.',
      spec: [['Wheels', '5, each 2.54 m wide'], ['Flat-to-flat diameter', '13.99 m'], ['Iron layers', '3, plus the tail catcher'], ['Layer thickness', '0.29 / 0.62 / 0.62 m'], ['Whole yoke', 'about 12,500 t']],
    },
    ye: {
      name: 'Iron yoke, end caps (YE)',
      text: 'Iron discs close the magnetic circuit at both ends. The first three on each side are up to 60 cm thick. The fourth, a steel shell filled with special concrete, was added in 2013–2014 to protect the outermost chambers.',
      spec: [['Discs', '3 iron + 1 shielding, per side'], ['Thickness', '592 / 592 / 232 / 125 mm'], ['Flat-to-flat diameter', '13.91 m'], ['Force on the first disc', 'about 10,000 t towards the centre'], ['Outer end', '±10.8 m']],
    },
    dt: {
      name: 'Drift tube chambers (DT)',
      text: 'Four stations of chambers sit between the iron layers of the barrel. Each chamber has two or three packs of four tube layers. A muon frees electrons in the gas, and their drift time gives its position.',
      spec: [['Chambers', '250 in 4 stations'], ['Cell', '42 × 13 mm'], ['Layers', '12 per chamber, 8 in station 4'], ['Chamber length', '2.5 m'], ['Coverage', '|η| < 1.2']],
    },
    ho: {
      name: 'Hadron calorimeter, outer (HO)',
      text: 'Scintillator tiles just outside the solenoid catch the last part of the most energetic showers. The coil itself acts as extra absorber. The central wheel has two layers with an iron plate between them.',
      spec: [['Scintillator', '10 mm thick'], ['Layers', '2 in the central wheel, 1 elsewhere'], ['Trays', '6 per sector'], ['Coverage', '|η| < 1.26']],
    },
    csc: {
      name: 'Cathode strip chambers (CSC)',
      text: 'Trapezoid chambers with six gas layers each, mounted on both sides of the end-cap iron. Wires run one way and strips the other, so a single chamber measures a point precisely even in a strong, uneven field.',
      spec: [['Chambers', '540, 270 per side'], ['Gas layers', '6'], ['Stations', '4 per side'], ['Largest chamber', '3.4 × 1.5 m'], ['Coverage', '0.9 < |η| < 2.4']],
    },
    rpc: {
      name: 'Resistive plate chambers (RPC)',
      text: 'Thin gas gaps between plastic plates, attached to the drift tubes and to the end-cap discs. They are less precise than the other chambers but respond within nanoseconds, which tells the trigger which bunch crossing a muon came from.',
      spec: [['Chambers', '480 barrel, 576 end cap'], ['Gas gap', '2 × 2 mm'], ['Time resolution', 'about 2 ns'], ['Coverage', '|η| < 1.9']],
    },
    gem: {
      name: 'GEM detector (GE1/1)',
      text: 'Gas electron multiplier chambers added before Run 3. Three foils with millions of tiny holes amplify the signal. Together with the strip chambers behind them, they measure how much a muon bends where tracks are densest.',
      spec: [['Super-chambers', '36 per side, two detectors each'], ['z position', '±5.69 m'], ['Radius', '1.27–2.55 m'], ['Coverage', '1.55 < |η| < 2.18'], ['Installed', '2019–2020']],
    },
    pixel: {
      name: 'Pixel detector',
      text: 'The silicon detector closest to the collision point. Four barrel layers and three discs on each side take the first points of every track. The present version was installed in 2017, with a new innermost layer in 2021.',
      spec: [['Barrel radii', '29 / 68 / 109 / 160 mm'], ['Barrel modules', '96 / 224 / 352 / 512'], ['Disc centres', '±291, 396, 516 mm'], ['Disc modules', '672'], ['Pixel size', '100 × 150 µm']],
    },
    tib: {
      name: 'Strip tracker, inner (TIB, TID)',
      text: 'Four barrel layers of silicon strip modules, closed by three small discs on each side. The modules sit on carbon fibre cylinders inside the outer barrel.',
      spec: [['Barrel layers', '4, r 255 / 339 / 419 / 498 mm'], ['Barrel length', '1.43 m'], ['Discs', '3 per side, z 0.79–1.05 m'], ['Sensor thickness', '320 µm']],
    },
    tob: {
      name: 'Strip tracker, outer barrel (TOB)',
      text: 'Six layers of long rods carry the outer barrel modules. With the full 3.8 T field, their long lever arm gives precise momentum measurements.',
      spec: [['Layers', '6, r 0.61–1.08 m'], ['Rods', '688'], ['Length', '2.2 m'], ['Sensor thickness', '500 µm'], ['Whole strip tracker', '15,148 modules, 198 m²']],
    },
    tec: {
      name: 'Strip tracker, end caps (TEC)',
      text: 'Nine carbon fibre discs on each side, each fitted with 16 petals of wedge-shaped silicon modules. The discs further out drop their inner rings because the pixel services need the room.',
      spec: [['Discs', '9 per side'], ['Petals', '16 per disc'], ['Module rings', 'up to 7'], ['Radius', '0.23–1.10 m'], ['Modules', '6,400']],
    },
  },
  event: {
    title: 'Real events', intro: 'Two muons from real collisions, recorded by CMS in 2010. Compare them and work out the mass of the pair.', badge: 'measured data', open: 'Open the 12 events', end: 'Close', cancel: 'Cancel', retry: 'Try again',
    loading: 'Loading the events', ready: 'The events are open', unavailable: 'The events could not be loaded. The model works without them.', ended: 'The events are closed', changed: 'Now event {event}',
    scope: 'The events are from CMS in 2010, at a collision energy of 7 TeV. The model shows the detector of Run 3, which started in 2022.',
    pick: 'Event and its published mass', range: '{from} to {to} GeV',
    picture: 'Directions of the two muons, with the axes x, y and z',
    pictureText: 'Both arrows have the length 1, so they show only directions. The size of the momentum is in the table. z runs along the beam, y up and x towards the centre of the ring. Dashed lines lead down or up to the level of the beam. The axes of the 3D model are not lined up with this drawing.',
    table: 'The two muons as in the file, with c = 1 for energies and masses', quantity: 'Quantity', row: { charge: 'Charge (e)', type: 'Type', energy: 'Energy E (GeV)', px: 'px (GeV/c)', py: 'py (GeV/c)', pz: 'pz (GeV/c)', pt: 'pT (GeV/c)', eta: 'η', phi: 'φ (rad)' },
    massPublished: 'Published mass', massOwn: 'Mass from the table', massDifference: 'Difference', differenceText: 'The difference comes from the rounding of the numbers in the file. It does not show how exactly CMS measures.',
    how: 'How the mass is worked out', howText: 'Add the energies and each part of the momenta. With c = 1, the square of the mass is the square of the energy minus the square of the momentum.',
    from: 'Run {run}, event {event}, row {row} of the file',
    where: 'Where the values come from', whereText: 'The tracker measures how a path bends, which gives momentum and charge. The muon chambers show that the particle is a muon. For type G, the paths in both were fitted together. For type T, a path in the tracker was matched to a signal in the muon chambers. The energy follows from the momentum and the mass of a muon. The file does not say which sensors gave a signal.',
    toTracker: 'Show the tracker', toMuons: 'Show the muon chambers',
    limits: 'These twelve were chosen for comparison, four from each range of mass. Their numbers do not show how often such events happen, and a single event does not prove which particle was there.',
    record: 'CERN Open Data, record 700', credit: 'T. McCauley (2014), DOI 10.7483/OPENDATA.CMS.CB8H.MFFA, CC0 1.0', ispy: 'Event display of CMS', ispyText: 'It shows other events of CMS. It does not open the one chosen here.',
  },
  signal: {
    electron: {
      pixel: 'Four layers of silicon pixels give the first points of the track, close to the collision.',
      tib: 'Four layers of silicon strips continue the track. It is already bent by the strong field of the solenoid.',
      tob: 'Six more layers of strips give a long track, and with it the momentum.',
      eb: 'The electron stops in a crystal, and the crystal lights up. The light gives the energy. A track that points to this deposit is the sign of an electron.',
      via: 'The solenoid lies outside the calorimeters. Its field fills the whole tracker, so the track bends from the start.',
    },
    photon: {
      eb: 'The first and only signal: light in the crystals, with no track that leads to them. It looks like the deposit of an electron.',
      via: 'The photon passes all layers of the tracker without a signal and flies straight on through the field.',
    },
    muon: {
      pixel: 'The muon leaves its first points in the pixel layers, like any charged particle.',
      tib: 'The inner strips follow the bend inside the solenoid.',
      tob: 'The outer strips complete the track inside the coil. It is the most precise measurement of the momentum for most muons.',
      dt: 'Four stations of drift tubes lie between the iron layers. The field in the iron points the other way, so the muon bends back, and the path looks like a stretched S.',
      via: 'The muon crosses the crystals, the brass and the coil. The iron yoke leads the field of the solenoid back, in the opposite direction.',
    },
  },
};
