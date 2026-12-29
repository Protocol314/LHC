// English texts used by the ring page and by the detector pages
export default {
  lang: { choose: 'Language' },
  ui: {
    hide: 'Hide UI', hideTitle: 'Hide all panels (H)', show: 'Show UI', showTitle: 'Show all panels (H)', labels: 'Labels', views: 'Views', display: 'Display',
    loading: 'Building the model', shaders: 'Preparing shaders', building: 'Building: {name}', words: 'Words used here', scale: '1 unit = 1 m, full scale',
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
};
