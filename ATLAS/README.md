# ATLAS Detector, 1:1 Model

[![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-2f6f9f)](https://protocol314.github.io/LHC/ATLAS/)
[![Three.js 0.170.0](https://img.shields.io/badge/three.js-0.170.0-000000?logo=threedotjs)](https://github.com/mrdoob/three.js/releases/tag/r170)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

English | [한국어](README.KO.md)

[![Cutaway 3D model of the ATLAS detector](assets/og-image.jpg)](https://protocol314.github.io/LHC/ATLAS/)

An interactive, full-scale 3D model of the ATLAS detector at CERN's Large Hadron Collider, built with Three.js. One scene unit is one metre. All geometry is generated in code from published dimensions, so there are no model files or textures to download.

This is an independent project. It is not affiliated with or endorsed by CERN or the ATLAS Collaboration. It is part of a [1:1 model of the whole LHC](../README.md).

## Run it

Open the [live version](https://protocol314.github.io/LHC/ATLAS/), or run it locally.

The page uses JavaScript modules, which browsers block when `index.html` is opened directly from disk. It also uses files from the `shared` folder next to `ATLAS`. Serve the top folder of the repository (`LHC`) over HTTP:

```sh
python -m http.server 8000
```

Then open <http://localhost:8000/ATLAS/>. Any static file server or static host works, and there is no build step.

You need a browser with WebGL 2 and an internet connection, because Three.js 0.170.0 is loaded from the jsDelivr CDN.

## Controls

| Action | Result |
|---|---|
| Drag | Rotate |
| Scroll | Zoom towards the pointer |
| Right-drag | Pan |
| Click a part or its name | Show specifications and opacity |
| Double-click the model | Orbit around that point |
| Double-click a name in the list | Fly to that part |

The right panel holds the section cuts:

- **Wedge** removes a sector with an adjustable start azimuth, opening angle and starting z.
- **Side** cuts along the beam.
- **Cross** cuts across the beam.

**Reset view and settings** in the same panel restores the starting view, section cut, visibility, opacity and display options.

Cut faces are filled and show the internal structure, such as the accordion absorbers, straws and drift tubes. A selected part can be made transparent, left uncut or shown on its own.

Choose **Hide UI** in the bottom panel, or press **H**, to hide all panels and see only the model. **Show UI** or **H** brings them back.

### Signals by particle

Pick **Electron**, **Photon** or **Muon** at the top of the right panel. The view moves to a section where the path can be followed, and **Next** goes from signal to signal. **End** brings back the camera, section cut, visibility and opacity from before. Each path was drawn once with a simplified magnetic field and checked against the parts of the model. It is a teaching example, not a recorded particle. The other three detector pages have the same lessons.

### Walk mode

Choose **Walk** in the bottom panel to see the cavern from eye height (1.65 m) on the floor or on one of the six walkway levels along each side. The view buttons still work: each one sets its section cut and takes you to a spot on the floor or a walkway where you can see it at full size.

| Action | Result |
|---|---|
| W A S D or arrow keys | Walk |
| Shift | Run |
| Move the mouse | Look around |
| 1 to 8 | Switch view |
| Scroll or pinch | Zoom |
| E / Q, or **Up** / **Down** | Change level |
| Click | Select the part under the centre dot, or go to that spot on the floor or a walkway |
| Esc | Free the cursor to use the panels. Press it again to leave walk mode |

The pointer is captured while you look around, as in a first-person game. After freeing the cursor, click the view to continue. In browsers that do not allow capturing, moving the cursor over the view turns it, and it keeps turning near the edges.

Walls, supports, railings and the muon wheels block your way. Supports and wheels that a section cut removes do not, so with a **Side** cut you can walk right up to the cut face. The walkways themselves are never cut in this mode. On touch screens, drag to look and use the arrow buttons to walk.

The walkway heights and the floor level are model values, not official ones.

## What is modelled

- **Inner detector:** Pixel (including the IBL), SCT, TRT
- **Magnets:** central solenoid, barrel toroid, end-cap toroids
- **Calorimeters:** LAr barrel, EMEC, HEC, FCal, tile barrel and extended barrels, cryostats
- **Muon spectrometer:** barrel and end-cap MDT, RPC, TGC, New Small Wheel
- **Surroundings:** beam pipe, forward shielding, supports, walkways, cavern

## Project structure

```text
ATLAS/
  index.html            Title, link preview and import map
  assets/og-image.jpg   Link preview image
  js/
    main.js             Entry point
    config.js           Views, cuts, labels, walkways and obstacles
    dims.js             Dimensions used by several files
    patterns.js         GLSL patterns for the internal structure of ATLAS parts
    detector/           One file per detector group
shared/                 Used by every detector page
  css/style.css         Styles
  js/
    app.js              Start-up
    site.js             Holds the settings of the detector being shown
    page.js             Panels and controls markup
    boot.js             Start-up error messages
    util.js             Constants and helpers
    solid.js            Closed-solid geometry builder and placement
    patterns.js         GLSL helpers and common patterns
    material.js         PBR material and filled section caps
    scene.js            Renderer, camera, controls, lights
    i18n.js             Languages, texts from shared/locales/
    lessons/            Signals by particle: data rules, drawing, panel
    evidence.js         Where the numbers come from
    words.js            Short explanations of eight terms
    keys.js             Which key presses belong to the page
    systems.js          Subsystem registry
    state.js            Section cut, visibility, opacity
    camera.js           Animated camera moves
    picking.js          Pointer input
    walk.js             Eye-level walk mode
    ui.js               Panels and view buttons
    labels.js           Labels and dimension lines
    people.js           Human figures for scale
    postfx.js           Ambient occlusion and tone mapping
    render.js           Shader preparation, resolution control and render loop
```

To change a dimension, edit the matching file in `js/detector/`. The tile, LAr, EMEC and HEC patterns in `js/patterns.js` contain real dimensions too and must be changed with them. Label positions, views and walking obstacles are in `js/config.js`.

## Accuracy

Most dimensions come from the ATLAS papers listed below. Small parts such as bolts, ribs, cables and crates are simplified, and their positions are approximate.

Official sources disagree on a few values:

| Quantity | Used here | Also published |
|---|---|---|
| Overall length | 46 m (atlas.cern) | 44 m (2008 and Run 3 papers) |
| Central solenoid length | 5.3 m (2008 and Run 3 papers, text) | 5.8 m (2008 paper, table 2.1) |
| Tile barrel length | 5.8 m (2008 paper) | 5.6 m (atlas.cern) |
| Cavern length | 53 m (CERN Courier) | 50 m (2008 paper) |

These values have not been confirmed against an official source:

- LAr barrel cryostat diameter and length
- FCal inner radius
- New Small Wheel radii and exact z range
- Position of the middle pixel discs (580 mm)
- Radii of the two middle SCT layers
- Pixel staves per layer and the SCT barrel/end-cap module split (only the totals match)
- Shielding dimensions other than the JN monobloc diameter and the TAS aperture and length

The smaller extra MDT chambers at z = 10.28 m are not modelled.

## Sources

- ATLAS Collaboration, *The ATLAS Experiment at the CERN Large Hadron Collider*, JINST 3 (2008) S08003: chapters [1](https://jinst.sissa.it/LHC/ATLAS/ch01.pdf), [2](https://jinst.sissa.it/LHC/ATLAS/ch02.pdf), [3](https://jinst.sissa.it/LHC/ATLAS/ch03.pdf), [5](https://jinst.sissa.it/LHC/ATLAS/ch05.pdf), [6](https://jinst.sissa.it/LHC/ATLAS/ch06.pdf), [9](https://jinst.sissa.it/LHC/ATLAS/ch09.pdf)
- ATLAS Collaboration, Run 3 detector paper, [arXiv:2305.16623](https://arxiv.org/abs/2305.16623)
- ATLAS Collaboration, liquid argon calorimeter readiness, [arXiv:0912.2642](https://arxiv.org/abs/0912.2642)
- ATLAS Collaboration, inner detector commissioning, [arXiv:1004.5293](https://arxiv.org/abs/1004.5293)
- [atlas.cern](https://atlas.cern/Discover/Detector), detector pages
- CERN Courier, [Constructing ATLAS: a modern "ship in a bottle"](https://cerncourier.com/a/constructing-atlas-a-modern-ship-in-a-bottle/)

## License

[MIT](LICENSE). Three.js is loaded separately under its own MIT license.
