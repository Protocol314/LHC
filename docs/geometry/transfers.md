# The transfer lines TT10, TI 2 and TI 8 in this model

Units: 1 scene unit = 1 m, angles in mrad. "Published" means read from the source named. "Worked out" means it follows from published values. "Estimate" means it was judged for this model and must not be quoted as a dimension.

The way of the lines is computed in [js/transfers/geometry.js](../../js/transfers/geometry.js) from the magnets in [js/transfers/table.js](../../js/transfers/table.js). The junctions are in [js/transfers/junctions.js](../../js/transfers/junctions.js).

## Two distances

| Name | Meaning |
|---|---|
| `s` (`sModelM`) | Distance along the earlier path in `js/physics/paths.js`. Every reading, every bunch and every time of the simulation uses it, and it did not change |
| `arc` (`arcM`) | Length of the way that is drawn now |

| Line | Last `s` | Length drawn | Largest distance from the earlier path |
|---|---:|---:|---:|
| TT10, with TT2 | 1,165.355 m | 1,164.865 m | 1.32 m |
| TI 2 | 3,188.058 m | 3,188.739 m | 0.25 m |
| TI 8 | 2,693.613 m | 2,696.973 m | 0.97 m |

The earlier path was a smooth curve through about 20 points per line. The new one follows every magnet, so it differs between those points. A distance in the source file is turned into `s` by one factor per line.

## Magnets and way

| Quantity | Kind | Source |
|---|---|---|
| Place, length and bend of every magnet of TI 2 and TI 8, sideways and up or down | Published | Survey files `ti2.tfs` and `ti8.tfs`, CERN Optics Repository |
| Magnets of TT2 and TT10 | Published | Sequence files of TT2 and TT10, optics "Protons, 26 GeV/c", same repository |
| Kick of the four last magnets of TT10 (`MSI`), 14 mrad each | Worked out | Chosen so that the end of the line meets the SPS |
| Shift of the last 900 m of TI 2 and TI 8 by up to 2.6 m and 2.3 m | Worked out | The modelled ring differs that much from the survey at Points 2 and 8 |
| Shift of the start of TT10 by 1.1 m, fading out along the line | Worked out | Difference between the PS survey and the line |

The first 305 m of the line `tt10` are called TT2 at CERN. The name of the line on screen covers both parts.

## The six junctions

The survey gives the axis of the line, which does not end exactly on the axis of the modelled ring. A cubic curve leads place and direction over to the ring. "Gap" is what the survey leaves before that step.

| Junction | Beam pipe it meets | Gap sideways | Gap in height | Change of direction | Led over along |
|---|---|---:|---:|---:|---:|
| PS to TT10 | PS | 0.000 m | 0.000 m | 4.1 mrad | 12 m |
| TT10 to SPS | SPS | 0.086 m | 0.001 m | 1.3 mrad | 60 m |
| SPS to TI 2 | SPS | 0.003 m | −0.179 m | 1.1 mrad | 120 m |
| TI 2 to Point 2 | Pipe of beam 1 | 0.101 m | −0.010 m | 0.1 mrad | 90 m |
| SPS to TI 8 | SPS | 0.001 m | 0.248 m | 1.1 mrad | 120 m |
| TI 8 to Point 8 | Pipe of beam 2 | 0.075 m | −0.031 m | 0.0 mrad | 90 m |

Heights: ring minus line. The gaps at the SPS arise because the modelled SPS is level, while the survey has its own small slope there. Part of a gap can also be real, because a beam leaves the axis of the ring before it leaves its pipe. The led-over parts are therefore not survey data.

At Points 2 and 8 the pipe of one beam lies 97 mm from the middle between both pipes, on the outer side. Point 8 stands for the collision point of LHCb, 11.25 m from the middle of the section.

## Tunnels

| Quantity | Value | Kind | Source |
|---|---|---|---|
| Width of the TI 2 and TI 8 tunnels | 3 m | Published | LHC Design Report, volume 2, chapter 2 |
| Width of the TT10 tunnel | 3.5 m | Estimate | |
| Height of the beam above the floor | 1.1 m, 1.2 m in TT10 | Estimate | It rises or falls over 60 m to meet the floor of the rings |
| Place of the beam in the cross-section, lamps, cables, water pipes | – | Estimate | |
| Wider part of the ring tunnel at a junction | 13 to 84 m long, 5.4 to 7 m from the beam to the wall | Estimate | It reaches from where the line needs the room to where a second tunnel fits beside the first |

In reality the caverns UJ22 and UJ88 connect TI 2 and TI 8 to the LHC. Their shape is not modelled.

## Equipment

| Quantity | Kind |
|---|---|
| Place and length | Published, as above |
| Cross-section of the reused SPS magnets (`MBB`, `MBE`, `MBIDH`), 800 × 448 mm | Published, see [ps-sps.md](ps-sps.md) |
| All other cross-sections, coils, stands and colours | Estimate |

| Line | In the source | Drawn | Left out |
|---|---:|---:|---|
| TT10 | 110 | 101 | 9 magnets beside the PS and the SPS |
| TI 2 | 405 | 368 | 37, beside the SPS and the LHC |
| TI 8 | 484 | 440 | 44, beside the SPS and the LHC |

Left out means that a magnet of the ring or the helium line of the LHC stands in the same place in this model. The five septum and four kicker magnets at each entrance of the LHC are drawn once, by [js/straights.js](../../js/straights.js). Vacuum pumps, valves between sections of TT10, cables between magnets and safety equipment are not drawn.

The lines from Linac3 and LEIR cross TT2 beside the PS. The model shows this place as one hall, and the tunnel of TT10 begins at the wall of that hall. See [areas.md](areas.md).

The first two magnets that bend TT2 upwards had the wrong sign in an earlier version, so the line ran about 1 m too low. With the right sign it lies at the height that CERN's survey gives for the lines to n_TOF and to the antiproton target, which leave from it. The path behind the readings of the simulation was not changed and stays up to 1.3 m below the drawn line.

## Switching a line off

`DETAIL` in `js/transfers/junctions.js` lists the lines with their own tunnel. If a line is set to `false`, its tunnel, its openings, its label target and its corrected way go, and the closed walls, the earlier path and the earlier pipe come back. The address `?plain=ti8` does the same for one visit.
