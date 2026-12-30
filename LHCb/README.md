# LHCb Detector, 1:1 Model

[![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-2f6f9f)](https://protocol314.github.io/LHC/LHCb/)
[![Three.js 0.170.0](https://img.shields.io/badge/three.js-0.170.0-000000?logo=threedotjs)](https://github.com/mrdoob/three.js/releases/tag/r170)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](../LICENSE)

English | [한국어](README.KO.md)

[![Cutaway 3D model of the LHCb detector](assets/og-image.jpg)](https://protocol314.github.io/LHC/LHCb/)

An interactive, full-scale 3D model of the LHCb detector at CERN's Large Hadron Collider, built with Three.js. One scene unit is one metre. It looks at one side of the collision only, because particles with beauty quarks fly out close to the beam. The detector is 21 m long and stands at the edge of its cavern.

This is an independent project. It is not affiliated with or endorsed by CERN or the LHCb Collaboration. It is part of a [1:1 model of the whole LHC](../README.md).

The page is in English and Korean. **EN** and **KO** at the top switch the language.

## Run it

Open the [live version](https://protocol314.github.io/LHC/LHCb/), or [serve the repository locally](../README.md#run-it) and open <http://localhost:8000/LHCb/>.

The controls, section cuts and walk mode are the same on every detector page. The [ATLAS README](../ATLAS/README.md#controls) describes them.

## What is modelled

The model shows the Run 3 configuration.

- **Tracking:** vertex locator (VELO), upstream tracker (UT), SciFi tracker
- **Particle identification:** RICH 1, RICH 2
- **Calorimeters:** neutron shield, electromagnetic and hadronic calorimeter
- **Muon system:** 1,104 chambers in stations M2 to M5, iron filters
- **Magnets:** dipole, three compensators
- **Surroundings:** beam pipe, VELO vacuum vessel, concrete structures, gantry, walkways, cavern UX85

## Accuracy

The dimensions come from the LHCb Collaboration's own Run 3 geometry. Only the dimensions were used. No code or files were copied.

- The gantry, the supports, the covers of the VELO vessel and the walkways are simplified. The walkway heights are model values.
- The pocket for the coil in the magnet yoke is slightly steeper than in the source, so that yoke and coil do not overlap.
- The beam slopes by 3.6 mrad against the floor of the real cavern. The model leaves that out.

To change a dimension, edit the matching file in `js/detector/`. Values that several files share are in `js/dims.js`, and patterns with real dimensions are in `js/patterns.js`.

## Source

- [lhcb/Detector](https://gitlab.cern.ch/lhcb/Detector), `compact/components`

## License

[MIT](../LICENSE). Three.js is loaded separately under its own MIT license.
