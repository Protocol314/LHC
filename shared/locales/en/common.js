// English texts used by the ring page and by the detector pages
export default {
  lang: { choose: 'Language' },
  ui: {
    hide: 'Hide UI', hideTitle: 'Hide all panels (H)', show: 'Show UI', showTitle: 'Show all panels (H)', labels: 'Labels', views: 'Views', display: 'Display',
    loading: 'Building the model', shaders: 'Preparing shaders', building: 'Building: {name}', words: 'Words used here', scale: '1 unit = 1 m, full scale', more: 'Show more', less: 'Show less', close: 'Close', text: 'Read this page as text',
  },
  share: {
    button: 'Share this scene', address: 'Address of this scene', copied: 'Copied. The address opens this scene, paused.', copy: 'Copying is not allowed here. Select the address and copy it.',
    limits: 'The link keeps the last view you chose by name. A view turned by hand, or a place you walked to, is not kept.', local: 'This page runs on your own computer, so the address does not open on another one.',
    refused: 'This link holds no scene that this page can show. You see the start view instead, paused.', ignored: 'This link asks for something this page does not have. That part was left out.',
  },
  sketch: { tracks: 'Tracks are only a sketch' },
  source: { published: 'published', calculated: 'calculated', estimated: 'estimate', illustrative: 'sketch', more: 'Where this value comes from', read: 'Source' },
  word: {
    bunch: { name: 'Bunch', text: 'A group of about a hundred billion particles that fly close together. The beam is a row of such groups.' },
    injection: { name: 'Injection', text: 'Particles from a smaller machine are brought onto the path of the next, larger one.' },
    cavity: { name: 'Accelerating cavity', text: 'A metal chamber with an electric field that swings back and forth. It pushes particles forward and so gives them energy.' },
    dipole: { name: 'Dipole magnet', text: 'A magnet with two poles. It bends the beam, but does not make it faster.' },
    quadrupole: { name: 'Quadrupole magnet', text: 'A magnet with four poles. It works like a lens and keeps the beam narrow.' },
    transfer: { name: 'Transfer line', text: 'A tunnel with a beam pipe and magnets that leads particles once from one machine to the next.' },
    dump: { name: 'Beam dump', text: 'A large graphite block that takes up a beam that is no longer needed. Fast magnets steer the beam there.' },
    detector: { name: 'Detector', text: 'A machine around a collision point that records what flies out of the collisions.' },
  },
  part: {
    covered: 'Hidden from this view', unnamed: 'No label to show in this view',
    components: 'Components', panel: 'Section and info', panelLabel: 'Section and information', section: 'Section cut', cutType: 'Cut type', none: 'None', wedge: 'Wedge', side: 'Side', cross: 'Cross',
    dimensions: 'Dimension lines', sharp: 'High-resolution rendering', reset: 'Reset view and settings', back: 'Back to the LHC ring',
    nothing: 'Nothing selected', nothingWalk: 'Click a part or a name in the list to see its specifications and opacity. Click the floor or a walkway to go there.', nothingOrbit: 'Click the model or a name in the list to see its specifications and opacity. Double-click the model to orbit around that point.',
    opacity: 'Opacity', uncut: 'Keep this part uncut', only: 'Show only this', all: 'Show all', zoom: 'Zoom to part', showPart: 'Show {name}', clear: 'Switched on, but its opacity is 0%', selected: 'Selected: {name}',
    azimuth: 'Start azimuth', opening: 'Opening angle', from: 'Cut from z', full: 'Full length', planeX: 'Plane x', planeZ: 'Plane z', degrees: '{n} degrees', metres: '{n} metres', percent: '{n} percent',
  },
  walk: {
    mode: 'Camera mode', orbit: 'Orbit', walk: 'Walk', down: 'Down', downTitle: 'Down one level (Q)', up: 'Up', upTitle: 'Up one level (E)', move: 'Move', left: 'Left', forward: 'Forward', backward: 'Back', right: 'Right',
    floor: 'Cavern floor', deck: 'Walkway {n} of {all}', drag: 'Drag to look around', click: 'Click the view to look around', mouse: 'Move the mouse to look around',
    kWalk: 'walk', kRun: 'run', kLevel: 'level', kViews: 'views', kHide: 'hide UI', kCursor: 'cursor',
  },
  demo: {
    title: 'Signals by particle', electron: 'Electron', photon: 'Photon', muon: 'Muon', badge: 'Teaching example', end: 'End', ended: 'The lesson has ended', walk: 'Leave the walk and show it', shown: '{n} hidden parts are shown during the lesson',
    step: 'Signal {i} of {n}', prev: 'Previous', next: 'Next', play: 'Play the path', stop: 'Stop', gone: 'This signal is hidden, because the part is switched off or cut away.', again: 'Show again', via: 'Field and material on the way', from: 'Explained with',
    kind: { track: 'Points of a track', emDeposit: 'Energy deposit', muonStation: 'Muon station' },
    note: {
      electron: 'The size of the curve gives the momentum and its direction the sign of the charge. It does not tell an electron from a muon. The full energy deposit at the end of the track does.',
      photon: 'A photon has no charge, so it leaves no track and flies straight. In some collisions it turns into an electron and a positron inside the material, and then two tracks begin there. This example shows one that did not.',
      muon: 'A muon loses a little energy in every layer, in the calorimeters too, but it is not stopped there. That is why the chambers behind the thick material record it.',
    },
    drift: { name: 'Section of the drift chamber: electrons freed by the track drift to the end plate', plate: 'End plate', middle: 'Central electrode', electrons: 'Freed electrons drift outwards' },
    compareTitle: 'The four detectors compared', compareHow: '{name}: where it goes, and what records it. The names lead to the other detectors.',
    compare: {
      electron: { ATLAS: 'Outwards. Silicon and straw tubes, then liquid argon and lead', CMS: 'Outwards. All-silicon tracker, then crystals', ALICE: 'Outwards. Silicon and a large gas chamber, then lead and scintillator', LHCb: 'Forwards. Silicon and fibres around the magnet, then lead and scintillator' },
      photon: { ATLAS: 'Outwards. Only liquid argon and lead', CMS: 'Outwards. Only crystals', ALICE: 'Outwards. Lead and scintillator, or the crystals of PHOS', LHCb: 'Forwards. Only lead and scintillator' },
      muon: { ATLAS: 'Outwards. Tracker, then chambers in the field of the toroids', CMS: 'Outwards. Tracker, then chambers between the iron of the yoke', ALICE: 'To one side, behind an absorber. Chambers around a dipole', LHCb: 'Forwards. Tracker, then chambers between iron walls' },
    },
  },
};
