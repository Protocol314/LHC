# ALICE Detector, 1:1 Model

[![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-2f6f9f)](https://protocol314.github.io/LHC/ALICE/)
[![Three.js 0.170.0](https://img.shields.io/badge/three.js-0.170.0-000000?logo=threedotjs)](https://github.com/mrdoob/three.js/releases/tag/r170)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](../LICENSE)

English | [한국어](README.KO.md)

[![Cutaway 3D model of the ALICE detector](assets/og-image.jpg)](https://protocol314.github.io/LHC/ALICE/)

An interactive, full-scale 3D model of the ALICE detector at CERN's Large Hadron Collider, built with Three.js. One scene unit is one metre. It studies the hot, dense matter made when lead nuclei collide. The red magnet was built for the earlier L3 experiment, and a separate arm tracks muons on one side.

This is an independent project. It is not affiliated with or endorsed by CERN or the ALICE Collaboration. It is part of a [1:1 model of the whole LHC](../README.md).

The page is in English and Korean. **EN** and **KO** at the top switch the language.

## Run it

Open the [live version](https://protocol314.github.io/LHC/ALICE/), or [serve the repository locally](../README.md#run-it) and open <http://localhost:8000/ALICE/>.

The controls, section cuts and walk mode are the same on every detector page. The [ATLAS README](../ATLAS/README.md#controls) describes them.

## What is modelled

The model shows the Run 3 configuration.

- **Tracking and trigger:** ITS2, MFT, time projection chamber, FIT
- **Particle identification:** TRD, time of flight, HMPID
- **Calorimeters:** EMCal, DCal, PHOS
- **Muon arm:** front absorber, beam shield, tracking chambers, iron wall, muon identifier
- **Magnets:** L3 magnet, dipole, compensator
- **Surroundings:** beam pipe, space frame, concrete shielding, supports, walkways, cavern UX25

## Accuracy

The dimensions come from the ALICE Collaboration's own Run 3 geometry code. Only the dimensions were used. No code or files were copied.

- Cables, cooling pipes, bolts and the rails of the space frame are simplified.
- The walkways on both sides and their heights are model values, not official ones.

To change a dimension, edit the matching file in `js/detector/`. Values that several files share are in `js/dims.js`, and patterns with real dimensions are in `js/patterns.js`.

## Source

- [AliceO2Group/AliceO2](https://github.com/AliceO2Group/AliceO2), `Detectors/`

## License

[MIT](../LICENSE). Three.js is loaded separately under its own MIT license.
