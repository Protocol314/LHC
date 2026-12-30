# Large Hadron Collider, 1:1 Model

[![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-2f6f9f)](https://protocol314.github.io/LHC/)
[![Three.js 0.170.0](https://img.shields.io/badge/three.js-0.170.0-000000?logo=threedotjs)](https://github.com/mrdoob/three.js/releases/tag/r170)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

English | [한국어](README.KO.md)

[![Map of the Large Hadron Collider with the SPS and PS rings, over pictures of its four big detectors](assets/og-image.jpg)](https://protocol314.github.io/LHC/)

Interactive, full-scale 3D models of CERN's Large Hadron Collider and its four big experiments, built with Three.js. One scene unit is one metre on every page. All geometry is generated in code from published dimensions, so there are no model files or textures to download.

This is an independent project. It is not affiliated with or endorsed by CERN or the experiments.

The site is in English and Korean. It opens in English, and **EN** and **KO** at the top switch the language.

## Film

[![Play the one-minute film: the cut-open ATLAS detector in its cavern](docs/video/lhc-intro.jpg)](https://protocol314.github.io/LHC/docs/video/lhc-intro.mp4)

One minute through the model: injectors, ring, a drone flight to each detector, collisions and beam dump. Select the picture to play it with sound. The model itself is silent. The music and effects were made for the film.

## Pages

| | |
|---|---|
| [![ATLAS](ATLAS/assets/og-image.jpg)](https://protocol314.github.io/LHC/ATLAS/) | [![CMS](CMS/assets/og-image.jpg)](https://protocol314.github.io/LHC/CMS/) |
| [ATLAS](https://protocol314.github.io/LHC/ATLAS/) · [README](ATLAS/README.md) | [CMS](https://protocol314.github.io/LHC/CMS/) · [README](CMS/README.md) |
| [![ALICE](ALICE/assets/og-image.jpg)](https://protocol314.github.io/LHC/ALICE/) | [![LHCb](LHCb/assets/og-image.jpg)](https://protocol314.github.io/LHC/LHCb/) |
| [ALICE](https://protocol314.github.io/LHC/ALICE/) · [README](ALICE/README.md) | [LHCb](https://protocol314.github.io/LHC/LHCb/) · [README](LHCb/README.md) |

## The ring page

[![The ring page with its panels](docs/images/ring-en.jpg)](https://protocol314.github.io/LHC/)

The start page shows the whole 26.7 km ring and follows a fill of protons, laid out like a [status display](https://op-webtools.web.cern.ch/vistar/?usr=LHC1) of the LHC. Select a name or a rectangle, or zoom in, to go anywhere from the ring down to a single bolt.

| | |
|---|---|
| ![LHC tunnel with a blue dipole magnet](docs/images/tunnel.jpg) | ![Cut-open cavity of the SPS](docs/images/sps-cavity.jpg) |
| **LHC tunnel.** Magnets, helium line and cables all the way round | **Inside the magnets.** PS and SPS devices cut open, with arrows for what they do to the beam |
| ![Accelerating cavities at Point 4](docs/images/cavities.jpg) | ![Shafts, cavern and buildings at Point 1](docs/images/shafts.jpg) |
| **Straight sections.** Cavities, collimators, injection and beam dump | **Shafts and halls.** Caverns, lifts and buildings above the ring |
| ![Antiproton rings AD and ELENA](docs/images/antiprotons.jpg) | ![PS with the Booster, LEIR and the halls around it](docs/images/ps-area.jpg) |
| **Other experiments.** Antiprotons, ISOLDE, n_TOF, AWAKE and more | **Injectors.** Linac4, Booster, PS and SPS at their true places |

- **Follow the protons** goes along with the beam from Linac4 to the LHC, with energy, speed and magnetic field.
- **Guided tour in 6 steps** explains the ring with a question at each step.
- **Surface** and **Depth section** show how deep every machine lies.
- Notes next to the values say whether they are published, calculated or estimated.

| Action | Result |
|---|---|
| Drag, right-drag | Rotate, pan |
| Scroll or pinch | Zoom towards the pointer |
| Space | Play or pause |
| Esc | Close the open panel or card |
| H | Hide or show the panels |

## The detector pages

Click a part for its specifications, cut the detector open in three ways, or choose **Walk** to see it at eye height. **Signals by particle** shows how an electron, a photon and a muon are detected, and the [CMS page](https://protocol314.github.io/LHC/CMS/) has twelve real collisions from CERN Open Data. The [ATLAS README](ATLAS/README.md#controls) lists all controls.

**Share this scene** on every page copies an address that opens the same scene. The pages also work on phones and tablets, where the panels open as a sheet from the bottom.

## Run it

Open the [live version](https://protocol314.github.io/LHC/), or serve this folder over HTTP and open <http://localhost:8000/>. There is no build step.

```sh
python -m http.server 8000
```

You need a browser with WebGL 2 and an internet connection, because Three.js 0.170.0 comes from the jsDelivr CDN. Without WebGL 2 the pages link to a [text version](https://protocol314.github.io/LHC/text/en.html).

For computers without internet, `node tools/build-offline.mjs` writes a package with Three.js inside to `dist/offline/`, about 2.6 MB. It needs the internet once. Follow `START.en.txt` in that folder.

## Accuracy

| Part | Based on | Simplified or assumed |
|---|---|---|
| Ring | Magnet lattice in the LHC design paper | Drawn level, the real one slopes by 1.4%. The experiments are within 45 m of their real places |
| LHC tunnel | Published cross-section, to a few centimetres | Colours, cables, bolts and lamps |
| Straight sections | Run 3 sequence files | End magnets moved by 4.8 m. Beam instruments and small correctors are left out |
| Shafts, caverns, buildings | LHC Design Report and site maps, to a few metres | Ground between the shafts, details of the buildings |
| Injectors | CERN survey and sequence files, Linac4 design report | Size of the PS and Booster tunnels, shapes and colours |
| TT10, TI 2, TI 8 | The same files, magnet by magnet | Led over to the rings by up to 25 cm. Chambers at the junctions |
| Other experiments | Survey files, outlines from site maps | Heights, and most things inside the halls. 38 of 1,324 magnets are left out for lack of room |
| Simulation | Run 3 energies, 2,460 bunches as in 2025 | Number of laps, pace of each step and filling pattern |
| Detectors | Papers and geometry files of the experiments | See the README of each detector |

Details: [ring page and sources](docs/geometry/ring.md) · [PS and SPS](docs/geometry/ps-sps.md) · [transfer lines](docs/geometry/transfers.md) · [other experiments](docs/geometry/areas.md)

## Project structure

```text
index.html, js/, css/       Ring page
  js/areas/                 Tunnels, magnets and halls of the other experiments
  js/experiments/           LHCf and AWAKE
  js/injectors/             PS and SPS devices cut open
  js/physics/               Energy, speed, field and bunches, without any drawing
  js/transfers/             TT10, TI 2 and TI 8
ATLAS/ CMS/ ALICE/ LHCb/    Detector pages
shared/                     Code, styles and texts (locales/en, locales/ko) of all pages
text/                       Text version, written by tools/build-text.mjs
tools/                      Offline package, text version, CMS events
tests/                      Run with node --test
docs/geometry/              Where the dimensions come from
docs/video/                 The one-minute film
docs/qa/                    Dated records of what was checked
```

The first lines of each JavaScript file say what it does.

## Sources

The main ones are *LHC Machine*, JINST 3 (2008) S08001, the LHC Design Report and the [CERN Optics Repository](https://acc-models.web.cern.ch/acc-models/). [The full list](docs/geometry/ring.md#sources) is in the documents, and each detector's README lists its own.

## License

[MIT](LICENSE). Three.js is loaded separately under its own MIT license. The events in `CMS/data/` are CC0 1.0. The GitHub logo belongs to GitHub, is not covered by this license and is only used to link to the repository.
