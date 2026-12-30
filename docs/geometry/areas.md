# The experiments before the LHC in this model

The LHC takes only a small part of the protons that CERN accelerates. This page says where the lines and halls of the other experiments in [js/areas](../../js/areas) come from, and what is only an example.

## What comes from CERN's files

The way of every line and the place and length of every magnet were worked out from the public survey and sequence files of CERN. [js/areas/table.js](../../js/areas/table.js) holds the result in the coordinates of this model.

| Lines | Repository |
|---|---|
| Linac4 to the Booster, `lt` | [acc-models-linac4](https://gitlab.cern.ch/acc-models/acc-models-linac4) |
| Booster to the PS and ISOLDE, TT2, n_TOF, the line to the antiproton target, TT20, AWAKE | [acc-models-tls](https://gitlab.cern.ch/acc-models/acc-models-tls) |
| East Area (T9, T10), North Area (H2, H4, H6, M2) | [acc-models-ea](https://gitlab.cern.ch/acc-models/acc-models-ea) and the files of the transfer lines |
| AD | [acc-models-ad](https://gitlab.cern.ch/acc-models/acc-models-ad) |
| ELENA and its lines to the experiments | [acc-models-elena](https://gitlab.cern.ch/acc-models/acc-models-elena) |
| HiRadMat | [acc-models-sps](https://gitlab.cern.ch/acc-models/acc-models-sps) |

The outlines of the halls were read from CERN's site maps.

| Thing | Length in the model |
|---|---|
| Linac4 to the Booster | 177.8 m |
| AD ring | 182.4 m |
| ELENA ring | 30.4 m |
| Booster to the ISOLDE target GPS | 147 m |
| M2, from its target to the hall | 1,155 m |

A line that leaves another one begins where the two beam pipes part. Before that place both share the same pipe and magnets, which are drawn once.

## What is worked out or assumed

| Thing | Value | Kind |
|---|---|---|
| Width and height of the tunnels | 3 to 5 m wide, 3 to 4 m high | Estimate |
| Height of the floors of the halls | From the height of the beam, 1 to 2.5 m below it | Estimate |
| Walls of the halls | Cut off 3 to 4 m above the floor, to show the inside | Drawing |
| Line from the AD to ELENA | A smooth curve between the two rings | No survey of it was found. The place is an assumption |
| Lines inside the ISOLDE hall | Two targets, magnets that separate the masses, one common line and six places for experiments | Example, the order follows the real hall |
| Outline of the East Area | Follows the wall of the PS instead of crossing it | The outline on the map is a rectangle |
| Room between the Booster and the PS | Follows the lines in it, 2.2 to 2.4 m from the pipes | Assumption |
| Two corners of the ISOLDE hall, far end of the target hall | 4 m further out, and wider | So that all lines run inside |
| Entrance of EHN2 | 3.65 m longer than on the map | So that no magnet of M2 stands in the wall |
| Ends of the lines | Led onto the pipe that they leave or join, over the last few metres and by up to 0.75 m | The files of two machines do not meet exactly |
| Hall of the lead ions | One room with one floor, also for the lines that pass through it | Assumption |
| Tunnel to the antiproton target | A box 4.4 m wide | So that the shielding of the target fits in |
| Test line of HiRadMat | Ends at its dump, after 6 m of the 14 m in the file | The rest would run through the dump |
| Chambers where a line leaves a tunnel | As wide as both tunnels need | Assumption |
| Height of the ground | Known at the shafts of the LHC, taken from the floor for five halls, and interpolated in between ([js/terrain.js](../../js/terrain.js)) | Estimate |
| Two walls of the AD hall | 4.5 m further out than on the map | The surveyed ring would touch them otherwise |
| Last four magnets of the line to HiRadMat | Drawn on a straight line | Their angles are not in the file |
| Direction of the long pipe of n_TOF | 10° from the protons, to the left | The angle is published, the side is an assumption |
| Shapes and colours of the magnets | Bending magnets, quadrupoles, sextupoles, steering magnets, septa and kickers, cavities, solenoids, absorbers and monitors each have one shape | Example |
| Antimatter experiments, detector tests, spectrometer, plasma cell, mass separators, shielding, racks, cranes | Simplified | Example |

About 40 of more than 1,000 magnets are left out ([js/areas/placed.js](../../js/areas/placed.js)). They would stand in a magnet of another line, in a ring or in a wall, mostly where two lines still share one pipe. In the real machine one magnet serves both lines there.

Every tunnel is cut open on the side of the viewer, and is closed for a viewer inside. This is a drawing choice.

The rooms decide where a wall stands. Where a line enters a hall or joins another tunnel, the wall between them is left out ([js/areas/rooms.js](../../js/areas/rooms.js)). TI 2 and the line to HiRadMat run about 3 m apart in these files, so the model shows them in one wide tunnel.

## Published values on the screen

- ELENA slows antiprotons from 5.3 MeV to 0.1 MeV: [CERN](https://home.cern/news/news/physics/new-ring-slow-down-antimatter-0).
- The first experiment of n_TOF is 185 m from the target, and the second one 20 m above it: [arXiv:2106.11242](https://arxiv.org/abs/2106.11242). Another paper gives 19 m for the second.
- HiRadMat takes protons of 440 GeV and has two test stands: [CERN](https://hiradmat.web.cern.ch/hiradmat-facility).

## When the parts appear

Below 0.65 m per pixel the lines and halls near the centre of the view are built and shown. Further out, lines and boxes on the map stand for them, with a grey rectangle on each facility that can be selected. Above 9 m per pixel one rectangle stands for everything around the PS. After zooming, the point that the view turns around moves along the line of sight to the height of the machine under the pointer, because the machines before the LHC lie up to 80 m above it.
