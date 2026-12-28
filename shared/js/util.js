// Shared constants and small helpers
import './page.js'; // every module that looks up an element imports this file, so the markup is in place first

export const PI = Math.PI, TAU = PI * 2, D2R = PI / 180, OCT = PI / 4;
export const { sin, cos, tan, abs, min, max, hypot } = Math;
export const $ = id => document.getElementById(id);
// World axes: z = beam, y = up, x = horizontal.  Part-local axes: x = radial, y = tangential, z = beam

export const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
