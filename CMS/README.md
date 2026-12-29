# CMS Detector, 1:1 Model

[![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-2f6f9f)](https://protocol314.github.io/LHC/CMS/)
[![Three.js 0.170.0](https://img.shields.io/badge/three.js-0.170.0-000000?logo=threedotjs)](https://github.com/mrdoob/three.js/releases/tag/r170)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](../LICENSE)

English | [한국어](README.KO.md)

[![Cutaway 3D model of the CMS detector](assets/og-image.jpg)](https://protocol314.github.io/LHC/CMS/)

An interactive, full-scale 3D model of the CMS detector at CERN's Large Hadron Collider, built with Three.js. One scene unit is one metre. At 21.6 m long and 15 m wide it is smaller than ATLAS, but twice as heavy: a thick iron yoke surrounds a 3.8 T solenoid.

This is an independent project. It is not affiliated with or endorsed by CERN or the CMS Collaboration. It is part of a [1:1 model of the whole LHC](../README.md).

## Run it

Open the [live version](https://protocol314.github.io/LHC/CMS/), or [serve the repository locally](../README.md#run-it) and open <http://localhost:8000/CMS/>.

The controls, section cuts and walk mode are the same on every detector page. The [ATLAS README](../ATLAS/README.md#controls) describes them.

## What is modelled

The model shows the Run 3 configuration.

- **Tracker:** pixel detector, inner and outer strip tracker, strip end caps
- **Calorimeters:** crystal calorimeter (EB, EE), hadron calorimeters (HB, HE, HO), forward calorimeter (HF)
- **Magnet and yoke:** superconducting solenoid, five barrel wheels, end-cap discs
- **Muon chambers:** DT, CSC, RPC and GEM
- **Surroundings:** beam pipe, forward shielding, supports, rack galleries, cavern UXC55

## Accuracy

The dimensions come from the CMS Collaboration's own Run 3 geometry files. Only the dimensions were used. No code or files were copied.

- Bolts, cables, cooling pipes and readout crates are simplified, and their positions are approximate.
- The cavern floor and the height of the rack galleries come from the geometry files. Their railings, posts and racks are simplified.

To change a dimension, edit the matching file in `js/detector/`. Values that several files share are in `js/dims.js`, and patterns with real dimensions are in `js/patterns.js`.

## Source

- [cms-sw/cmssw](https://github.com/cms-sw/cmssw), `Geometry/*CommonData`

## License

[MIT](../LICENSE). Three.js is loaded separately under its own MIT license.
