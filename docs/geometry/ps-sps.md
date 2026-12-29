# Magnets and cavities of the PS and the SPS in this model

Units: 1 scene unit = 1 m. `sM` is the distance along the beam to the centre of a device, from the start of the sequence file of its ring. Names such as `ps.main.074` belong to this model and are not CERN equipment names. The list is made in [js/injectors/catalog.js](../../js/injectors/catalog.js), the models that are cut open in [js/injectors/detail.js](../../js/injectors/detail.js).

"Published" means read from the source named. "Worked out" means it follows from published values. "Estimate" means it was judged from photographs and drawings, and must not be quoted as a dimension.

## ps-main

100 magnets, `ps.main.001` to `ps.main.100`, in the order of the ring.

| Quantity | Value | Kind | Source |
|---|---|---|---|
| Order and types T, U, R, S | see `TYPES` in `js/survey.js` | Published | CERN Optics Repository, PS |
| Length along the beam | 4.403185 m | Published | same |
| Gap between two magnets | 1.6 m, and 3 m after every fifth one | Published | same |
| Ten iron blocks, five of each kind | 10 | Published | Model of the PS main magnet, M. Juchno |
| Side of the iron: inner for T and U, outer for R and S | – | Worked out | Beams leave the ring to the outside only where T and U stand |
| Length of a block, distance between blocks | 402 mm, 420.5 mm | Estimate | The source gives blocks of about 417 mm. The drawn blocks are shorter so that the slits can be seen |
| Outline of iron, poles and coils | – | Estimate | Drawings in the same source |

## ps-rf

11 ferrite cavities (`ps.rf.NNN`) and 7 copper tanks (`ps.tank.NNN`). NNN is the number of the straight section. Positions are published in the optics repository. The outer shapes are estimates from photographs, and the inside is not shown. The model does not say which tank takes part in which splitting.

## sps-bend

744 magnets, `sps.bend.001` to `sps.bend.744`: 360 of type A (MBA) and 384 of type B (MBB).

| Quantity | Value | Kind | Source |
|---|---|---|---|
| Position, length 6.26 m, type | – | Published | CERN Optics Repository, SPS |
| Bend per magnet | 360° / 744 = 0.48° | Worked out | |
| Height of the gap | 39 mm (A), 52 mm (B) | Published | JAI course on magnets, 2019 and 2023 |
| Width of the gap | 152 mm (A), 129 mm (B) | Estimate | No source found that could be opened |
| Outline of iron, size and number of conductors | – | Estimate | Photographs and drawings in the same course |

## sps-quad

216 magnets, `sps.quad.001` to `sps.quad.216`, 32 m apart. The first and every second one after it focus sideways (variant F), the others up and down (variant D), as in the sequence file. The drawn iron is 2.84 m long; `lengthM` is 3.085 m from the sequence file. The shape of the poles and coils is an estimate.

## sps-rf

20 sections in 6 cavities of 3, 3, 4, 3, 3 and 4 sections, `sps.rf.01.section.01` to `sps.rf.06.section.04`. Sections whose centres are less than 4.6 m apart belong to one cavity. The feed lines use the same rule. The 800 MHz cavities (`SPS.landau`) are not part of this list.

| Quantity | Value | Kind | Source |
|---|---|---|---|
| Length of a section, number of cells | 4.114 m, 11 cells of 374 mm | Published | P. Kramer and C. Vollinger, CERN-2018-003-CP |
| Inner diameter of the tank | 0.75 m | Published | same |
| The field turns by a quarter of a swing from cell to cell | π/2 | Published | same |
| Drift tubes on horizontal stems | – | Published | same |
| Outline of the tubes, thickness of the stems, supports | – | Estimate | Drawings in the same paper |

## Sources

- [CERN Optics Repository](https://acc-models.web.cern.ch/acc-models/), PS and SPS sequence files
- [Model of the PS main magnet](https://indico.cern.ch/event/176553/contributions/1438524/attachments/229243/320745/MJUCHNO_PS_magnet_model.pdf)
- JAI course on magnets, [2019](https://indico.cern.ch/event/774280/contributions/3217276/attachments/1775524/2886650/JAI_course_Jan_2019_handouts.pdf) and [2023](https://indico.cern.ch/event/1230947/contributions/5179774/attachments/2573874/4438082/JAI_course_Jan_2023_handouts.pdf)
- P. Kramer and C. Vollinger, [Studies for the SPS travelling wave cavities upgrade](https://e-publishing.cern.ch/index.php/CYRCP/article/download/726/547), CERN-2018-003-CP, 2018
