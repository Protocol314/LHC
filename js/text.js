// Everything the visitor can select: the eight points, the views and their descriptions
export const PAGES = { atlas: 'ATLAS/', alice: 'ALICE/', cms: 'CMS/' }; // detector pages that exist. Add lhcb here when it is ready
export const DETECTORS = ['atlas', 'alice', 'cms', 'lhcb'];
/* key, point number (0 = not a point), name, short description, text, facts */
export const PLACES = [
  ['atlas', 1, 'ATLAS', 'General purpose', 'One of the two large general-purpose detectors. A thin solenoid bends particles in the middle, and eight huge coils bend muons in the open air around it.', [['Size', '46 × 25 m'], ['Weight', 'about 7,000 t'], ['Depth', '92.5 m']]],
  ['alice', 2, 'ALICE', 'Heavy ions', 'Studies the hot, dense matter made when lead nuclei collide. The red magnet comes from the earlier L3 experiment, and a separate arm tracks muons on one side. Beam 1 enters the ring near here.', [['Size', '26 × 16 × 16 m'], ['Weight', 'about 10,000 t'], ['Depth', '56 m']]],
  ['point3', 3, 'Cleaning', 'Momentum', 'Collimators close in on the beams here and catch protons whose momentum has drifted too far from the rest.', []],
  ['point4', 4, 'Acceleration', 'Radio frequency', 'Superconducting cavities push the protons forward once per turn. Each turn of the ramp adds about 0.5 MeV.', [['Cavities', '8 per beam'], ['Frequency', '400 MHz']]],
  ['cms', 5, 'CMS', 'General purpose', 'The second general-purpose detector. It is smaller than ATLAS but twice as heavy, because a thick iron yoke surrounds its powerful solenoid.', [['Size', '21.6 × 15 × 15 m'], ['Weight', '14,000 t'], ['Solenoid', '3.8 T']]],
  ['point6', 6, 'Beam dump', 'Extraction', 'Fast magnets send both beams out of the ring in one turn. They end in graphite blocks at the end of two straight tunnels.', [['Length', '975 m from magnets to block']]],
  ['point7', 7, 'Cleaning', 'Halo', 'Collimators remove protons that stray sideways from the core of the beams, before they can reach a superconducting magnet.', []],
  ['lhcb', 8, 'LHCb', 'Beauty quarks', 'Looks at one side of the collision only, because the particles it studies fly out close to the beam. Beam 2 enters the ring near here.', [['Size', '21 × 10 × 13 m'], ['Weight', '5,600 t'], ['Depth', 'about 100 m']]],
  ['ring', 0, 'The whole ring', '', 'Eight curved arcs joined by eight straight sections, so it is not quite a circle. Select a rectangle to see the experiment there.', [['Circumference', '26,659 m'], ['Dipole magnets', '1,232'], ['Design energy', '7 TeV per beam']]],
  ['tunnel', 0, 'In the tunnel', '', 'The blue dipole magnets bend the beams. Both beam pipes run inside the same magnet, 194 mm apart, in liquid helium at 1.9 K.', [['Dipole length', '14.3 m'], ['Magnet diameter', '0.91 m'], ['Tunnel diameter', '3.7 m']]],
];
export const place = key => PLACES.find(p => p[0] === key);
