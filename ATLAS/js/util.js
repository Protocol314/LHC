// Shared constants and small helpers

export const PI = Math.PI, TAU = PI * 2, D2R = PI / 180, OCT = PI / 4;
export const { sin, cos, tan, abs, min, max, hypot } = Math;
export const $ = id => document.getElementById(id);
export const FLOOR = -13.4;              // cavern floor height (m)
export const DECKS = [-9,-5,-1,3,7,11];    // walkway heights (m)
// World axes: z = beam, y = up, x = horizontal.  Part-local axes: x = radial, y = tangential, z = beam

export const LG = k => OCT*k, SM = k => OCT*(k+.5), K8 = [0,1,2,3,4,5,6,7];
export const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
