# Large Hadron Collider, 1:1 Model

[![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-2f6f9f)](https://protocol314.github.io/LHC/)
[![Three.js 0.170.0](https://img.shields.io/badge/three.js-0.170.0-000000?logo=threedotjs)](https://github.com/mrdoob/three.js/releases/tag/r170)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

English | [한국어](README.KO.md)

[![Map of the Large Hadron Collider with the SPS and PS rings, over pictures of its four big detectors](assets/og-image.jpg)](https://protocol314.github.io/LHC/)

Interactive, full-scale 3D models of CERN's Large Hadron Collider and its four big experiments, built with Three.js. One scene unit is one metre on every page. All geometry is generated in code from published dimensions, so there are no model files or textures to download.

This is an independent project. It is not affiliated with or endorsed by CERN or the experiments.

## Pages

The main page shows the whole 26.7 km ring. Zoom in, or select one of the four rectangles, to see a simplified detector at its true size and place. From there you can open its full model.

| | |
|---|---|
| [![ATLAS](ATLAS/assets/og-image.jpg)](https://protocol314.github.io/LHC/ATLAS/) | [![CMS](CMS/assets/og-image.jpg)](https://protocol314.github.io/LHC/CMS/) |
| [ATLAS](https://protocol314.github.io/LHC/ATLAS/) · [README](ATLAS/README.md) | [CMS](https://protocol314.github.io/LHC/CMS/) · [README](CMS/README.md) |
| [![ALICE](ALICE/assets/og-image.jpg)](https://protocol314.github.io/LHC/ALICE/) | [![LHCb](LHCb/assets/og-image.jpg)](https://protocol314.github.io/LHC/LHCb/) |
| [ALICE](https://protocol314.github.io/LHC/ALICE/) · [README](ALICE/README.md) | [LHCb](https://protocol314.github.io/LHC/LHCb/) · [README](LHCb/README.md) |

## Run it

Open the [live version](https://protocol314.github.io/LHC/), or run it locally. The pages use JavaScript modules, which browsers block when a file is opened directly from disk, so serve this folder over HTTP:

```sh
python -m http.server 8000
```

Then open <http://localhost:8000/>. Any static file server or static host works, and there is no build step.

You need a browser with WebGL 2 and an internet connection, because Three.js 0.170.0 is loaded from the jsDelivr CDN.

### Without internet

```sh
node tools/build-offline.mjs
```

This writes a package of all five pages with Three.js inside to `dist/offline/`, about 2.4 MB. It needs the internet once, and checks each file of Three.js against the hash written in the pages. Copy the folder to the classroom computers and follow `START.en.txt`. The pages then load nothing from outside.

If a browser cannot show the 3D models, the pages give the reason and link to a [text version](https://protocol314.github.io/LHC/text/en.html).

## The ring page

- **Three ways in.** **Follow the protons** sends the view along with a shot from Linac4, **Explore facilities** leaves the way to you, and **Explore detectors** lists the four experiments. Drag or scroll at any time to look around: the simulation keeps its place, and **Follow the beam again** takes you back to it.
- **A guided tour in six steps.** From the shape of the ring to the collisions, with a question at each step. It moves only when you press **Next**.
- **Where a number comes from.** Small notes next to the values say whether they are published, calculated, estimated or only a sketch, with the source.
- **How a particle becomes a signal.** On each detector page, pick an electron, a photon or a muon under **Signals by particle** and go from signal to signal. The paths are teaching examples, not measured data.
- **Real events.** The [CMS page](https://protocol314.github.io/LHC/CMS/) opens twelve collisions recorded in 2010, from CERN Open Data. Compare the two muons of each and work out their mass.
- **True shape.** The ring is not a circle. It is built magnet by magnet from the published lattice: eight arcs joined by eight 528 m straight sections. **Compare with a perfect circle** in the right panel shows the difference.
- **The injectors.** Linac4, the Booster, the PS and the SPS lie at their true places and heights, joined by the lines that carry the protons, including TI 2 and TI 8 down to the LHC. Pick one in the list on the left to stand in its tunnel, next to its magnets or cavities. The lines TT10, TI 2 and TI 8 have tunnels of their own. Click their names on the map, or pick them under **Injectors**, to see where each one leaves a machine, how its magnets guide the beam, and where it enters the next machine.
- **A fill of the machine.** Follow protons through injection, ramp, collisions, dump and ramp down, with their energy, speed and the dipole field. The dots show which of the 3,564 places for bunches are taken. Cavities speed the protons up, dipoles bend their way, and quadrupoles keep the beam narrow. Select a stage to jump to it.
- **From Linac4 to the LHC.** Choose **Injector chain** at the bottom and the view follows one shot of protons from machine to machine. Three bunches from the Booster become 36 in the PS, four such batches meet in the SPS, and 144 bunches leave for the LHC, first for beam 1, then for beam 2. The first step is run by hydrogen ions, which lose their electrons on the way into the Booster. Drag or zoom to look around on your own.
- **Inside the magnets.** Open PS or SPS and choose **Look inside**. A PS magnet, a dipole, a quadrupole and a cavity of the SPS open up, all seen from the same distance with a 1 m scale, so you can compare their sizes. Arrows show what each one does to the beam. **Bunches** stops the simulation at the moments when bunches split in the PS and when new batches arrive in the SPS, for beam 1 or beam 2.
- **Laid out like a control room screen.** The panels follow the public [LHC status display](https://op-webtools.web.cern.ch/vistar/?usr=LHC1): beam mode at the top, energy and bunches over the fill, comments, and a beam status table for both beams. All values are simulated.
- **The tunnel at eye height.** **Tunnel** puts you beside the magnets: dipoles and quadrupoles, the bellows between them, the helium line with its valves and connections, cable trays, pipes, lamps and concrete. Everything sits where the published cross-section of the tunnel shows it, all the way round. Zoom out to see the tunnel cut open.
- **The straight sections.** Select a point on the left to stand next to its equipment: injection magnets at Points 2 and 8, collimators at Points 3 and 7, accelerating cavities at Point 4, and the extraction magnets and dump blocks of Point 6. The two beam pipes move apart and together as they do in the machine.
- **Above and below ground.** **Shafts and halls** in the description of a point shows what surrounds it: the shafts with their lifts, the caverns, the galleries beside the tunnel and the buildings on the surface, 43 to 135 m above the beams.
- **Lead ions and other experiments.** The description of the injectors, opened with **Injectors** at the top, leads to Linac3 and LEIR, where the lead ions start, and to the other experiments that share the machines: the North Area, AWAKE, HiRadMat, the East Area, n_TOF, ISOLDE and the antiproton rings. On the map each of them has a grey rectangle. Select it, or zoom in with the wheel, to see its tunnel, magnets and hall from close by.
- **Two smaller experiments.** The description of ATLAS leads to LHCf, which has a detector 140 m away on each side of the collision point. The map of the other experiments leads to AWAKE. Each has a short lesson with a drawing and questions. The marks show where the places are on the map. They do not show the size of the detectors, and their heights are assumed.
- **Surface.** Shows or hides the ground and the buildings on it. The ground is see-through and has a contour line every 10 m. In the views of the shafts and halls it is on from the start.
- **Depth section.** Opens a strip below the model with the height of the ground and of the machines: the LHC unrolled once around, or the machines and halls before it side by side. Every name shows its depth and takes you there. The depths of the points come from their shafts, the others are estimates.
- **All scales.** Zoom from the whole ring down to a single bolt.
- **Simple view.** Folds away the links and the beam status table, so that more of the screen is left for the ring.

The rectangles cover the real 528 m straight sections, but their width is not to scale. A detector a few tens of metres long would be invisible next to a 27 km ring.

| Action | Result |
|---|---|
| Drag | Rotate |
| Scroll or pinch | Zoom towards the pointer |
| Right-drag | Pan |
| Click a rectangle or a name | Fly there and show the facts |
| Space | Play or pause |
| Esc | Close the open panel or card |
| H | Hide or show the panels |

## The detector pages

All four work the same way. Click a part to see its specifications, cut the detector open along three kinds of section, or choose **Walk** to see it at eye height from the cavern floor and the walkways. The [ATLAS README](ATLAS/README.md#controls) lists all controls.

## Phones and tablets

On screens up to 1,000 px wide, the panels open one at a time as a sheet from the bottom, over half of the picture. **Show more** opens the sheet fully. The beam, its energy and the number of bunches stay visible while the sheet is closed. On a phone, a detector page labels only the selected part.

## Share a scene

**Share this scene** copies an address that opens the same scene, paused: the view, stage, beam and moment on the ring page, or the selected part, cut, visible parts and opacity on a detector page. A view turned by hand, or a place you walked to, is not kept. An address that a page cannot read opens the start view with a note.

## Languages

Every page is in English and Korean. Switch with **EN** and **KO** at the top. The view, the cut and the simulation stay as they are. The browser remembers the choice, and a link with `?lang=ko` or `?lang=en` opens a page in that language.

## Project structure

```text
index.html, js/, css/   Ring page
  js/ring.js            Shape of the ring from the lattice
  js/injectors.js       Linac4, Booster, PS, SPS and transfer lines
  js/survey.js          Where every magnet and cavity of the injectors stands
  js/chain.js           Tunnels, magnets and cavities of the injectors
  js/injectors/         Magnets and cavities cut open, and the moments to stop at
  js/transfers/         Way, tunnels and magnets of TT10, TI 2 and TI 8, and the places where they meet the rings
  js/experiments/       LHCf and AWAKE: list of scenes, marks on the map and lessons
  js/tunnel.js          Tunnel, magnets, helium line, cables and lamps
  js/layout.js          What stands where in the straight sections
  js/straights.js       Cavities, collimators, injection, beam dump and other equipment
  js/surface.js         Tunnel material: concrete, paint, steel and lamp light
  js/machine.js         People and the lines that stand in for the tunnel from afar
  js/sites.js           Sizes and places of shafts, caverns and buildings
  js/works.js           Shafts, caverns, galleries and buildings
  js/terrain.js         Height of the ground and depth of every machine
  js/ground.js          The ground as a see-through sheet
  js/section.js         Depth section
  js/ions.js            Linac3, LEIR and the line between them
  js/areas.js           Lines and halls of the other experiments on the map
  js/areas/             Their tunnels, magnets and halls from close by, and the views of them
  js/relay.js           One shot of protons on its way through the injectors
  js/beams.js           Beams and the stages of a fill
  js/physics/           Energy, speed, field, distances and bunch slots as plain functions, without any drawing
  js/previews.js        Simplified detectors
  js/guide.js           The six steps of the guided tour
  js/table.js           The five steps of a simulation as a table
  js/text.js            The places, and which of their facts carry a source
ATLAS/ CMS/ ALICE/ LHCb/
  js/config.js          Views, cuts, labels, walkways and obstacles
  js/dims.js            Dimensions used by several files
  js/patterns.js        GLSL patterns for internal structure
  js/detector/          One file per detector group
CMS/data/               Twelve real events and where they come from
shared/                 Code and styles used by all pages
  locales/              All texts in English and Korean
  js/i18n.js            Languages
  js/evidence.js        Where the numbers come from
  js/scene-link.js      Scenes as addresses, and the checks on them
  js/quality.js         Resolution that follows the speed of the computer
  js/sheet.js           Panels on phones and tablets
text/                   Text version of the pages, written by tools/build-text.mjs
tools/                  Scripts for the offline package, the text version and the CMS events
tests/                  Tests of the calculations, the drawn bunches, the texts, the tour, the scene addresses and the offline package
docs/geometry/          Where the dimensions come from, and which ones are estimates
docs/qa/                What was checked, how, and what was not
```

The ring page also uses `shared/css/style.css` and a few helpers from `shared/js/`. The [ATLAS README](ATLAS/README.md#project-structure) describes each file in `shared/`.

## Accuracy

The ring follows the lattice in the LHC design paper. It is drawn level, while the real one slopes by 1.4%. The four experiments land within 45 m of their real positions. The injectors come from CERN's public optics and survey files, which share one coordinate system. The ends of TI 2 and TI 8 meet the modelled ring within 3 m, and the last 900 m of each line absorbs that difference. The PS survey file is turned by 90° so that the PS meets the lines from the Booster and to the SPS. The bend between Linac4 and the Booster is approximate. Heights are measured from the plane of the LHC.

The magnets, cavities, kickers and septa of the SPS, the PS and the Booster stand where CERN's sequence files put them, and those of Linac4 follow its design report. The tunnel of the SPS and the section of Linac4 use published dimensions. For the PS only the height of the beam is published, so the room around it is estimated from a drawing, and the Booster tunnel is an estimate as well. The shapes are simplified from photographs and drawings, and the colours are approximate. Small instruments are left out. The insides of the magnets that open up are partly estimates. [The list of dimensions](docs/geometry/ps-sps.md) says which ones.

TT10, TI 2 and TI 8 follow the same survey and sequence files, magnet by magnet. Over the last 12 to 120 m before a ring they are led over to its beam pipe, by at most 25 cm. The tunnels of TI 2 and TI 8 are 3 m wide, as published. The width of the TT10 tunnel, the wider chambers at the six junctions, and the shapes and colours of the magnets are estimates. In the narrow part next to a ring some small magnets and monitors are left out. TT10 here includes the first part of the way, which CERN calls TT2. [The list for the transfer lines](docs/geometry/transfers.md) gives the details.

The injector simulation shows the standard beam of recent years: three bunches per Booster shot, split into 36 in the PS, with four batches per SPS cycle as in 2025. The distances between bunches and batches are the real ones, and energy, speed, turns per second and dipole field are calculated from each other. The number of laps is far lower than in reality, and each step has its own pace on screen. How the energy rises within a step is simplified. Next to the magnets the beam is drawn as a steady stream at walking pace, which does not show the number of bunches.

The injectors are described by the kinetic energy T, the LHC by the total energy E = T + 0.938 GeV, as is usual at CERN. The panel gives both. Turns per second and dipole field belong to a ring, so the transfer lines have none.

The fill is an example for teaching. Each beam takes 17 trains of 144 bunches and one of 12, which makes the 2,460 bunches of 2025. The LHC reached that number with 20 injections in a different pattern. Energies follow Run 3 with 6.8 TeV per beam and collisions at 13.6 TeV, while the design value is 7 TeV per beam. The width of the graphs shows progress through each step, not time.

The LHC tunnel follows the cross-section in the design paper, read off the drawing to within a few centimetres. Colours, cables, bolts and the spacing of lamps and brackets are representative. In the straight sections, the main magnets, cavities, collimators, kickers and septa stand where the Run 3 sequence files put them. The magnets at both ends are moved in by 4.8 m to fit the modelled arcs. The shapes follow published drawings and dimensions where these exist, and the rest is representative. That includes the colours, for example green for warm bending magnets. Beam instruments and small corrector magnets are left out, and so are the klystrons at Point 4. The dump lines run 10 cm higher than calculated, to clear the magnets below them. Beam motion is slowed down by the factor shown on screen.

Widths, depths and heights of the shafts, caverns and surface buildings come from the tables of the LHC Design Report. Their places are read off its layout drawings, to within a few metres, and for Point 1 off CERN's site maps. As a check, every shaft that belongs under a building lies under that building. The height of the surface is worked out from the depths of the shafts. At Point 3 the tunnel from the main shaft to the LHC is assumed to be level. The surface is drawn flat, and buildings added after the report are missing. Walls that face the viewer are left out, so that the caverns can be seen into. All cavern walls disappear next to the magnets and the detectors. Vaults, windows, doors and lift towers are representative.

The magnets of LEIR and of the line from Linac3 stand where CERN's survey files put them, and Linac3 follows its layout drawing. The shapes and colours, the side on which the LEIR magnets open, the shielding blocks and the power supplies are representative. The lines to the other experiments follow the survey files as well. The outlines of their halls come from the site maps, their heights are estimates, and most things inside the halls are examples. [docs/geometry/areas.md](docs/geometry/areas.md) lists what is surveyed and what is not. The two halls of the North Area are placed by the end of the muon line.

Each detector's README lists its sources and what is simplified.

## Sources

- L. Evans and P. Bryant (eds.), *LHC Machine*, JINST 3 (2008) S08001, with the [tunnel cross-section in chapter 7](https://jinst.sissa.it/LHC/LHCmachine/ch07.pdf)
- [LHC sequence files](https://acc-models.web.cern.ch/acc-models/lhc/), CERN Optics Repository, version YETS 2021-2022: positions and beam separation in the straight sections
- LHC Machine, chapters [3](https://jinst.sissa.it/LHC/LHCmachine/ch03.pdf), [4](https://jinst.sissa.it/LHC/LHCmachine/ch04.pdf), [10](https://jinst.sissa.it/LHC/LHCmachine/ch10.pdf) and [11](https://jinst.sissa.it/LHC/LHCmachine/ch11.pdf): warm magnets, cavities, beam dump and injection
- [LHC Collimation Project: collimator list](https://lhc-collimation-project.web.cern.ch/collimator_list.php): angles of the collimators
- J. Maestre et al., [Design and behaviour of the Large Hadron Collider external beam dumps](https://arxiv.org/abs/2110.08783), 2021
- K. Artoos et al., [Transport and installation of cryo-magnets in CERN's Large Hadron Collider tunnel](https://accelconf.web.cern.ch/e04/PAPERS/WEPLT022.PDF), EPAC 2004
- J. C. Brunet et al., [Mechanical design and layout of the LHC standard half-cell](https://epaper.kek.jp/pac97/papers/pdf/3P013.PDF), PAC 1997
- [CERN Optics Repository](https://acc-models.web.cern.ch/acc-models/): survey of the PS, Booster, LEIR, TI 2, TI 8, Linac4 and the lines to the experiments, and magnet sequences of the SPS, TT2 and TT10
- M. Vretenar (ed.), [Linac4 design report](https://e-publishing.cern.ch/index.php/CYRM/issue/download/121/96), CERN: layout, cavities and tunnel section of Linac4
- M. J. Mueller and G. R. Stevenson, [Shielding design of an underground experimental area at Point 5 of the SPS](https://core.ac.uk/download/85211769.pdf): dimensions of the SPS tunnel
- [JAI course on magnets](https://indico.cern.ch/event/1230947/contributions/5179774/attachments/2573874/4438082/JAI_course_Jan_2023_handouts.pdf), 2023, and [2019](https://indico.cern.ch/event/774280/contributions/3217276/attachments/1775524/2886650/JAI_course_Jan_2019_handouts.pdf): magnets of the SPS
- P. Kramer and C. Vollinger, [Studies for the SPS travelling wave cavities upgrade](https://e-publishing.cern.ch/index.php/CYRCP/article/download/726/547), 2018: inside of the SPS cavities
- [Model of the PS main magnet](https://indico.cern.ch/event/176553/contributions/1438524/attachments/229243/320745/MJUCHNO_PS_magnet_model.pdf) and [PS tunnel section](https://accelconf.web.cern.ch/IPAC2013/papers/wepea057.pdf)
- [Magnets of the Booster](https://indico.cern.ch/event/458040/contributions/1970953/attachments/1182098/1711855/BHZ_MAIN_INJ_EXT_and_Trims_LIU.pdf), LIU project
- [CERN: Exploring potential performance increases](https://home.cern/accelerator-report-exploring-potential-performance-increases), 2024: how the PS splits the bunches
- [LHC Programme Coordination: ramp-up in 2025](https://lpc.web.cern.ch/Run3/RampUpConditions_2025.html): 2,460 bunches per beam in trains of 4 × 36
- [CERN: Accelerators](https://home.cern/science/accelerators): energies, lengths and dates of the injectors
- CERN: [LHCf](https://home.cern/science/experiments/lhcf), [LHCf continues to investigate cosmic rays](https://home.cern/lhcf-continues-investigate-cosmic-rays), [AWAKE](https://home.cern/science/accelerators/awake/)
- LHC Design Report, volume 2, [The site, buildings and underground structures](https://etpwww.etp.kit.edu/~rabbertz/Office/Physics_Talks/QNP06_200606/Publications/LHC_TDR_Vol_2_Chapter_2.pdf): shafts, caverns, galleries, buildings and the width of the TI 2 and TI 8 tunnels
- W. Riegler, [Dimensions of the LEP and LHC caverns and shafts](https://indico.cern.ch/event/1196927/contributions/5031783/attachments/2507604/4309124/LHC%20LEP%20Dimensions%20%28Caverns,%20Shafts%29.pdf), 2022
- [CERN site maps](https://indico.cern.ch/event/687144/attachments/1656434/2651770/CERN_site_maps_merged.pdf), 2017: outlines of the buildings at Point 1 and of the experimental halls
- [LEIR in short](https://indico.cern.ch/event/685495/contributions/2811216/attachments/1568356/2718070/LEIR_in_short.pdf) and [The Low Energy Ion Ring](https://home.cern/science/accelerators/low-energy-ion-ring), CERN: energies of the lead ions
- [CERN: Giant magnet goes underground](https://home.cern/giant-magnet-goes-underground-at-cern/), 2007: weight of the largest piece of CMS
- The papers and geometry files listed in the README of each detector

## License

[MIT](LICENSE). Three.js is loaded separately under its own MIT license. The events in `CMS/data/` are CC0 1.0. The GitHub logo belongs to GitHub, is not covered by this license and is only used to link to the repository.
