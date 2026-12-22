// The four materials side by side, each on the same piece of the wallpaper, named below.
// layout "row" (4 x 1) or "grid" (2 x 2, for phones)
import { dolphin, menu, pointAt, bento, MENU } from "./figures.js?v=1797941121";

const W = 240, H = 300, L = 40, G = 16;
const wall = "background: var(--page-wall) -747px -190px / 1280px 800px";
const card = (x, y, w, inner) => `<div class="card" style="left: ${x}px; top: ${y}px; width: ${w}px">${inner}</div>`;
const item = (icon, name, cls = "") => `<div class="k-item ${cls}"${cls ? " data-highlight" : ""}><k-icon name="${icon}" size="22"></k-icon>${name}</div>`;
const TILES = [
  ["Pastel", card(28, 46, 184, `<div class="section">Places</div>` + [["user-home", "Home"], ["user-desktop", "Desktop"], ["folder-documents", "Documents"],
    ["folder-download", "Downloads"], ["folder-music", "Music"], ["folder-pictures", "Pictures"]].map(([i, n]) => item(i, n)).join(""))],
  ["Frost", `<div class="frost">${menu(20, 52)}</div>`],
  // the glaze falls off with distance: the pointer is on Music, the rows next to it catch less and less of it
  ["Glaze", card(28, 40, 184, [["folder-documents", "Documents"], ["folder-music", "Music", "hot"], ["folder-download", "Downloads"], ["folder-pictures", "Pictures"],
    ["folder-videos", "Videos"], ["user-trash-full", "Trash"]].map(([i, n, c]) => `<div class="k-item ${c || ""}"><k-icon name="${i}" size="22"></k-icon>${n}</div>`).join("")
    + `<div class="row bottom"><span class="k-button"><k-icon name="list-add" size="16"></k-icon>Add</span><span class="k-button"><k-icon name="list-remove" size="16"></k-icon>Remove</span></div>`)],
  ["Veil", dolphin({ x: 16, y: 30, w: 208, h: 244, places: 208 }) + menu(108, 159, "", MENU.slice(2, 5), 118).replace("width: 118px", "width: 118px; min-width: 0")],
];
export function hero(layout) {
  const cols = layout === "grid" ? 2 : 4;
  document.documentElement.style.cssText += `; --cols: ${cols}`;
  return bento(TILES.map(([name, html], i) => ({ x: (i % cols) * (W + G), y: Math.floor(i / cols) * (H + L + G), w: W, h: H, html, cls: "t-" + name.toLowerCase(), style: { cssText: wall } }))
    .concat(TILES.map(([name], i) => ({ x: (i % cols) * (W + G), y: Math.floor(i / cols) * (H + L + G) + H, w: W, h: L, html: `<span class="name">${name}</span>`, cls: "label" }))),
    async () => {
      document.querySelectorAll(".t-frost .tk-veil").forEach(v => v.remove());
      // the Veil card at half strength: half the blur, half the desaturation
      document.querySelectorAll(".t-veil .tk-veil").forEach(v => v.style.backdropFilter = v.style.backdropFilter
        .replace(/blur\(([\d.]+)px\)/, (_, b) => `blur(${b / 2}px)`)
        .replace(/saturate\(([\d.]+)%\)/, (_, s) => `saturate(${(100 - (100 - s) / 2).toFixed(2)}%)`));
      // the kit's own glaze, with the pointer at rest on Music
      const t = document.querySelector(".t-glaze"), r = t.querySelector(".hot").getBoundingClientRect();
      const x = r.left + r.width * .62, y = r.top + 19;
      dispatchEvent(new PointerEvent("pointermove", { clientX: x, clientY: y, pointerType: "mouse", bubbles: true }));
      await new Promise(r => setTimeout(r, 500));
      pointAt(x, y);
      // the faint rims a little stronger, so they read at this size
      document.querySelectorAll(".tk-glaze").forEach(g => { const v = parseFloat(g.style.getPropertyValue("--prox-rim"));
        if (v < 1) g.style.setProperty("--prox-rim", Math.min(1, v * 1.6).toFixed(3)); });
    });
}
