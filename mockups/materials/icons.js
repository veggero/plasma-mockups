// What the figures of the Iconography section share: one board of the given height, with rows of icons.
import { bento } from "./figures.js?v=1798127249";
export const WIDTH = 440;
const icon = (name, s) => `<k-icon name="${name}" size="${s}"></k-icon>`;
const one = (html, label) => `<div class="one">${html}${label ? `<span>${label}</span>` : ""}</div>`;
// on the pixel grid (px) or just in its frame, with the box of the drawing when the margins kx, ky are given
export const grid = (name, s, z, { kx, ky = kx, label, px = true } = {}) => one(`<div class="grid${px ? " px" : ""}" style="--s: ${s}; --z: ${z}; --kx: ${kx}; --ky: ${ky}">${icon(name, s)}${kx === undefined ? "" : `<span class="key"></span>`}</div>`, label);
export const big = (name, s, z, label, attrs = "") => one(`<div class="big" ${attrs} style="--s: ${s}; --z: ${z}">${icon(name, s)}</div>`, label);
export const board = (h, rows, after) => bento([{ x: 0, y: 0, w: WIDTH, h, cls: "board", html: `<div class="rows">${rows.map(r => `<div class="set${r.mid ? " mid" : ""}">${r.join("")}</div>`).join("")}</div>` }], after);
