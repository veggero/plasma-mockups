// The four materials side by side, each on the same piece of the wallpaper, named below.
// layout "row" (4 x 1) or "grid" (2 x 2, for phones)
import { dolphin, menu, pointer, bento, MENU } from "./figures.js?v=1797878007";

const W = 240, H = 300, L = 40, G = 16;
const wall = "background: var(--page-wall) -747px -190px / 1280px 800px";
const card = (x, y, w, inner) => `<div class="card" style="left: ${x}px; top: ${y}px; width: ${w}px">${inner}</div>`;
const item = (icon, name, cls = "") => `<div class="k-item ${cls}"${cls ? " data-highlight" : ""}><k-icon name="${icon}" size="22"></k-icon>${name}</div>`;
const TILES = [
  ["Pastel", card(28, 46, 184, `<div class="section">Places</div>` + [["user-home", "Home"], ["user-desktop", "Desktop"], ["folder-documents", "Documents"],
    ["folder-download", "Downloads"], ["folder-music", "Music"], ["folder-pictures", "Pictures"]].map(([i, n]) => item(i, n)).join(""))],
  ["Frost", `<div class="frost">${menu(20, 52)}</div>`],
  ["Veil", dolphin({ x: 16, y: 30, w: 208, h: 244, places: 208 }) + menu(46, 150, "", MENU.slice(2, 5), 180)],
  ["Glaze", card(28, 56, 184, `<div class="row"><span class="k-button default"><k-icon name="document-save" size="16"></k-icon>Save</span><span class="k-button hover" data-highlight><k-icon name="dialog-cancel" size="16"></k-icon>Cancel</span></div>`
    + item("folder-music", "Music", "hover") + item("folder-pictures", "Pictures", "selected")
    + `<div class="toggles"><span class="k-switch on">Wi-Fi</span><span class="k-check on">Notify</span></div>`) + pointer(170, 92)],
];
export function hero(layout) {
  const cols = layout === "grid" ? 2 : 4;
  document.documentElement.style.cssText += `; --cols: ${cols}`;
  return bento(TILES.map(([name, html], i) => ({ x: (i % cols) * (W + G), y: Math.floor(i / cols) * (H + L + G), w: W, h: H, html, cls: "t-" + name.toLowerCase(), style: { cssText: wall } }))
    .concat(TILES.map(([name], i) => ({ x: (i % cols) * (W + G), y: Math.floor(i / cols) * (H + L + G) + H, w: W, h: L, html: `<span class="name">${name}</span>`, cls: "label" }))),
    () => document.querySelectorAll(".t-frost .tk-veil").forEach(v => v.remove()));
}
