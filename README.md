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
- **A fill of the machine.** Follow protons through injection, ramp, collisions, dump and ramp down, with their energy, speed and the dipole field. Select a stage to jump to it.
- **Laid out like a control room screen.** The panels follow the public [LHC status display](https://op-webtools.web.cern.ch/vistar/?usr=LHC1): beam mode at the top, energy and bunches over the fill, comments, and a beam status table for both beams. All values are simulated.
- **All scales.** Zoom from the whole ring down to a single magnet in the tunnel.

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
  js/machine.js         Tunnel, magnets and markers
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

The ring follows the lattice in the LHC design paper. It is drawn level, while the real one slopes by 1.4%. The four experiments land within 45 m of their real positions. The tunnel and magnets are simplified, and beam motion is slowed down by the factor shown on screen.

Each detector's README lists its sources and what is simplified.

## Sources

- L. Evans and P. Bryant (eds.), *LHC Machine*, JINST 3 (2008) S08001
- The papers and geometry files listed in the README of each detector

## License

[MIT](LICENSE). Three.js is loaded separately under its own MIT license. The GitHub logo belongs to GitHub, is not covered by this license and is only used to link to the repository.
