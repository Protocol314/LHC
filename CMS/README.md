# CMS Detector, 1:1 Model

[![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-2f6f9f)](https://protocol314.github.io/LHC/CMS/)
[![Three.js 0.170.0](https://img.shields.io/badge/three.js-0.170.0-000000?logo=threedotjs)](https://github.com/mrdoob/three.js/releases/tag/r170)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](../LICENSE)

English | [한국어](README.KO.md)

[![Cutaway 3D model of the CMS detector](assets/og-image.jpg)](https://protocol314.github.io/LHC/CMS/)

An interactive, full-scale 3D model of the CMS detector at CERN's Large Hadron Collider, built with Three.js. One scene unit is one metre. At 21.6 m long and 15 m wide it is smaller than ATLAS, but twice as heavy: a thick iron yoke surrounds a 3.8 T solenoid.

This is an independent project. It is not affiliated with or endorsed by CERN or the CMS Collaboration. It is part of a [1:1 model of the whole LHC](../README.md).

The page is in English and Korean. **EN** and **KO** at the top switch the language.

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

## Real events

**Real events** in the right panel shows twelve collisions that CMS recorded in 2010, with two muons each. Pick one, compare charge, energy and momentum of the two, and follow how the mass of the pair is worked out. The panel lists the published mass, the mass calculated from the table and the difference separately.

The data come from [record 700](https://opendata.cern.ch/record/700) of CERN Open Data (T. McCauley, 2014, CC0 1.0). [data/dimuons-v1](data/dimuons-v1/README.md) describes how the twelve were chosen and how to make the file again. The small drawing shows only the directions of the muons. The file holds no hits, so none are drawn in the model.

## Accuracy

The dimensions come from the CMS Collaboration's own Run 3 geometry files. Only the dimensions were used. No code or files were copied.

- Bolts, cables, cooling pipes and readout crates are simplified, and their positions are approximate.
- The cavern floor and the height of the rack galleries come from the geometry files. Their railings, posts and racks are simplified.

To change a dimension, edit the matching file in `js/detector/`. Values that several files share are in `js/dims.js`, and patterns with real dimensions are in `js/patterns.js`.

## Source

- [cms-sw/cmssw](https://github.com/cms-sw/cmssw), `Geometry/*CommonData`

## License

[MIT](../LICENSE). Three.js is loaded separately under its own MIT license. The events in `data/` are CC0 1.0.
