# Large Hadron Collider, 1:1 Model

[![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-2f6f9f)](https://protocol314.github.io/LHC/)
[![Three.js 0.170.0](https://img.shields.io/badge/three.js-0.170.0-000000?logo=threedotjs)](https://github.com/mrdoob/three.js/releases/tag/r170)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

English | [한국어](README.KO.md)

[![The ring of the Large Hadron Collider with cutaway models of its four big experiments](assets/og-image.jpg)](https://protocol314.github.io/LHC/)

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

## The ring page

- **True shape.** The ring is not a circle. It is built magnet by magnet from the published lattice: eight arcs joined by eight 528 m straight sections. **Compare with a perfect circle** in the right panel shows the difference.
- **The injectors.** Linac4, the Booster, the PS and the SPS lie at their true places and heights, joined by the lines that carry the protons, including TI 2 and TI 8 down to the LHC. They are drawn as lines for now.
- **A fill of the machine.** Follow protons through injection, ramp, collisions, dump and ramp down, with their energy, speed and the dipole field. Select a stage to jump to it.
- **Laid out like a control room screen.** The panels follow the public [LHC status display](https://op-webtools.web.cern.ch/vistar/?usr=LHC1): beam mode at the top, energy and bunches over the fill, comments, and a beam status table for both beams. All values are simulated.
- **The tunnel at eye height.** **Tunnel** puts you beside the magnets: dipoles and quadrupoles, the bellows between them, the helium line with its valves and connections, cable trays, pipes, lamps and concrete. Everything sits where the published cross-section of the tunnel shows it, all the way round. Zoom out to see the tunnel cut open.
- **The straight sections.** Select a point on the left to stand next to its equipment: injection magnets at Points 2 and 8, collimators at Points 3 and 7, accelerating cavities at Point 4, and the extraction magnets and dump blocks of Point 6. The two beam pipes move apart and together as they do in the machine.
- **All scales.** Zoom from the whole ring down to a single bolt.

The rectangles cover the real 528 m straight sections, but their width is not to scale. A detector a few tens of metres long would be invisible next to a 27 km ring.

| Action | Result |
|---|---|
| Drag | Rotate |
| Scroll or pinch | Zoom towards the pointer |
| Right-drag | Pan |
| Click a rectangle or a name | Fly there and show the facts |
| Space | Play or pause |
| H | Hide or show the panels |

## The detector pages

All four work the same way. Click a part to see its specifications, cut the detector open along three kinds of section, or choose **Walk** to see it at eye height from the cavern floor and the walkways. The [ATLAS README](ATLAS/README.md#controls) lists all controls.

## Project structure

```text
index.html, js/, css/   Ring page
  js/ring.js            Shape of the ring from the lattice
  js/injectors.js       Linac4, Booster, PS, SPS and transfer lines
  js/tunnel.js          Tunnel, magnets, helium line, cables and lamps
  js/layout.js          What stands where in the straight sections
  js/straights.js       Cavities, collimators, injection, beam dump and other equipment
  js/surface.js         Tunnel material: concrete, paint, steel and lamp light
  js/machine.js         People and the lines that stand in for the tunnel from afar
  js/beams.js           Beams and the stages of a fill
  js/previews.js        Simplified detectors
  js/text.js            Descriptions and facts
ATLAS/ CMS/ ALICE/ LHCb/
  js/config.js          Views, cuts, labels, walkways and obstacles
  js/dims.js            Dimensions used by several files
  js/patterns.js        GLSL patterns for internal structure
  js/detector/          One file per detector group
shared/                 Code and styles used by every detector page
```

The ring page also uses `shared/css/style.css` and a few helpers from `shared/js/`. The [ATLAS README](ATLAS/README.md#project-structure) describes each file in `shared/`.

## Accuracy

The ring follows the lattice in the LHC design paper. It is drawn level, while the real one slopes by 1.4%. The four experiments land within 45 m of their real positions. The injectors come from CERN's public optics and survey files, which share one coordinate system. The ends of TI 2 and TI 8 meet the modelled ring within 3 m, and the last 900 m of each line absorbs that difference. The PS survey file is turned by 90° so that the PS meets the lines from the Booster and to the SPS. The bend between Linac4 and the Booster is approximate. Heights are measured from the plane of the LHC. The tunnel follows the cross-section in the design paper, read off the drawing to within a few centimetres. Colours, cables, bolts and the spacing of lamps and brackets are representative. In the straight sections, the main magnets, cavities, collimators, kickers and septa stand where the Run 3 sequence files put them. The magnets at both ends are moved in by 4.8 m to fit the modelled arcs. The shapes follow published drawings and dimensions where these exist, and the rest is representative. That includes the colours, for example green for warm bending magnets. Beam instruments and small corrector magnets are left out, and so are the klystrons and the larger cavern at Point 4. The dump lines run 10 cm higher than calculated, to clear the magnets below them. Beam motion is slowed down by the factor shown on screen.

Each detector's README lists its sources and what is simplified.

## Sources

- L. Evans and P. Bryant (eds.), *LHC Machine*, JINST 3 (2008) S08001, with the [tunnel cross-section in chapter 7](https://jinst.sissa.it/LHC/LHCmachine/ch07.pdf)
- [LHC sequence files](https://acc-models.web.cern.ch/acc-models/lhc/), CERN Optics Repository, version YETS 2021-2022: positions and beam separation in the straight sections
- LHC Machine, chapters [3](https://jinst.sissa.it/LHC/LHCmachine/ch03.pdf), [4](https://jinst.sissa.it/LHC/LHCmachine/ch04.pdf), [10](https://jinst.sissa.it/LHC/LHCmachine/ch10.pdf) and [11](https://jinst.sissa.it/LHC/LHCmachine/ch11.pdf): warm magnets, cavities, beam dump and injection
- [LHC Collimation Project: collimator list](https://lhc-collimation-project.web.cern.ch/collimator_list.php): angles of the collimators
- J. Maestre et al., [Design and behaviour of the Large Hadron Collider external beam dumps](https://arxiv.org/abs/2110.08783), 2021
- K. Artoos et al., [Transport and installation of cryo-magnets in CERN's Large Hadron Collider tunnel](https://accelconf.web.cern.ch/e04/PAPERS/WEPLT022.PDF), EPAC 2004
- J. C. Brunet et al., [Mechanical design and layout of the LHC standard half-cell](https://epaper.kek.jp/pac97/papers/pdf/3P013.PDF), PAC 1997
- [CERN Optics Repository](https://acc-models.web.cern.ch/acc-models/): survey of the PS, Booster, TI 2, TI 8 and Linac4, and magnet sequences of the SPS, TT2 and TT10
- [CERN: Accelerators](https://home.cern/science/accelerators): energies, lengths and dates of the injectors
- The papers and geometry files listed in the README of each detector

## License

[MIT](LICENSE). Three.js is loaded separately under its own MIT license. The GitHub logo belongs to GitHub, is not covered by this license and is only used to link to the repository.
