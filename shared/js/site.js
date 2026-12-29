// Settings of the detector being shown. start() in app.js fills them in; ATLAS/js/config.js is a complete example.
//   id, groups, cut, bounds, views      name, component groups, first section cut, slider ranges, view buttons
//   labels, dims, outer, extent, phiZ   labels and dimension lines
//   walk                                floor, walkways and obstacles for eye-level mode
//   proof                               optional, rows of the specifications with their records in evidence.js
//   lessons                             optional, signals by particle, see lessons/model.js
//   events                              optional, real events: { ids, setup(), open(id), current() }, see CMS/js/events/index.js
//   oneSided                            optional, true when the two ends differ, so labels do not follow the camera to the other end
//   frame(camera, walking)              optional, shows or hides parts before each frame
export const site = {};
