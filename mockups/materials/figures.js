// Figures for materials.html, rendered by tools/render.py --style tokamak into renders-tokamak/materials/.
// Dolphin as mockups/apps/dolphin/icons.html draws it, and its context menu (as plasma/desktop-context-menu.html).

// The renderer screenshots once window.kitReady resolves; a figure finishes its own work after the kit has settled,
// so kitReady is made to wait for done() too. (Runs before kit.js defines kitReady: this module has no imports.)
let ready, done;
const finished = new Promise(r => done = r);
Object.defineProperty(window, "kitReady", { configurable: true, get: () => ready,
  set: p => { window.kitSettled = p; ready = p.then(() => finished); } });
export const settled = async () => { while (!window.kitSettled) await new Promise(r => setTimeout(r, 20)); await window.kitSettled; };
export { done };

const FOLDERS = [["user-desktop", "Desktop"], ["folder-documents", "Documents"], ["folder-download", "Downloads"], ["folder-music", "Music"],
  ["folder-pictures", "Pictures"], ["folder-publicshare", "Public"], ["folder-templates", "Templates"], ["folder-videos", "Videos"]];
const PLACES = [["user-home", "Home"], ["user-desktop", "Desktop"], ["folder-documents", "Documents"], ["folder-download", "Downloads"],
  ["folder-music", "Music"], ["folder-pictures", "Pictures"], ["folder-videos", "Videos"], ["user-trash-full", "Trash"]];
const tool = (n, c = "") => `<span class="k-toolbutton icon-only ${c}"><k-icon name="${n}" size="22"></k-icon></span>`;
export const dolphin = ({ x, y, w, h, places = 202, hover = "", tools = true }) => `<k-window class="dolphin qtwidgets" title="Home — Dolphin" icon="org.kde.dolphin" x="${x}" y="${y}" w="${w}" h="${h}">
  ${tools ? `<div class="k-toolbar cs-header">${tool("go-previous", "disabled popup")}${tool("go-next", "disabled popup")}${tool("view-list-icons")}
    <span class="urlnav"><k-icon name="arrow-right" size="16"></k-icon><b>Home</b></span>${tool("search")}${tool("application-menu")}</div>` : ""}
  <div class="body">
    <div class="places" style="width: ${places}px"><div class="section">Places</div>
      ${PLACES.map(([i, n], k) => `<div class="k-item${k ? "" : " selected"}${n === hover ? " hover" : ""}"${n === hover ? " data-highlight" : ""}><k-icon name="${i}" size="22"></k-icon>${n}</div>`).join("")}</div>
    <div class="view"><div class="icons">${FOLDERS.map(([i, n], k) => `<div class="k-item${k === 1 ? " selected current" : ""}"><k-icon name="${i}" size="64"></k-icon><span class="name">${n}</span></div>`).join("")}</div></div>
  </div></k-window>`;
const MENU = [["tab-new", "Open in New Tab"], 0, ["edit-cut", "Cut"], ["edit-copy", "Copy"], ["edit-rename", "Rename…"],
  ["user-trash", "Move to Trash"], 0, ["document-properties", "Properties"]];
export { MENU };
export const menu = (x, y, hover = "", items = MENU, w = 200) => `<div class="k-menu ctx" style="left: ${x}px; top: ${y}px; width: ${w}px; z-index: 4">${items.map(m => !m ? `<div class="k-menu-separator"></div>`
  : `<div class="k-menuitem${m[1] === hover ? " hover" : ""}"${m[1] === hover ? " data-highlight" : ""}><k-icon name="${m[0]}" size="16"></k-icon>${m[1]}</div>`).join("")}</div>`;

// the pointer: Breeze's default cursor (breeze/cursors/Breeze/Breeze/cursors_scalable/default/default.svg, 32 units
// drawn at its nominal 24px), tip at (x, y); pointAt puts it over everything on the page, glazes and veils included
const BREEZE_ARROW = `<filter id="ptr-blur" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation=".657"/></filter>
  <path d="m3.93 3.75a.9.9 0 0 0 -.362.072.93.93 0 0 0 -.568.73l.002 16.497a1 1 0 0 0 1.299.865l3.076-1.273 1.697 2.27a2.265 2.265 0 0 0 4.092-1.696l-.402-2.805 3.074-1.275q.135-.068.248-.18a1 1 0 0 0 .059-1.35l-11.663-11.665a.92.92 0 0 0 -.552-.189" filter="url(#ptr-blur)" opacity=".2"/>
  <path d="m3.93 2.75a.9.9 0 0 0 -.362.072.93.93 0 0 0 -.568.73l.002 16.497a1 1 0 0 0 1.299.865l3.076-1.273 1.697 2.27a2.265 2.265 0 0 0 4.092-1.696l-.402-2.805 3.074-1.275q.135-.068.248-.18a1 1 0 0 0 .059-1.35l-11.663-11.665a.92.92 0 0 0 -.552-.189" fill="#fff"/>
  <path d="m4 3.873-.004 15.977 3.352-1.766 2.271 2.73a1.402 1.402 0 0 0 2.389-.988l-.326-3.539 3.619-1.119z"/>`;
export const pointer = (x, y) => `<svg class="pointer" viewBox="0 0 32 32" style="position: absolute; left: ${x - 3}px; top: ${y - 3}px; width: 24px; height: 24px; z-index: 2147483647; pointer-events: none">${BREEZE_ARROW}</svg>`;
export const pointAt = (x, y) => document.body.insertAdjacentHTML("beforeend", pointer(x + scrollX, y + scrollY));

// A bento: tiles at x y w h, each a region (from at[0], at[1]) of a 2x render in renders-tokamak-2x/ (img), or of
// a mockup page on its own wallpaper (page, for pages that have no backdrop blur), or kit markup on a stage.
// The renderer waits for every image and page in it.
const SIZE = { "apps/dolphin/icons": [824, 625], "apps/kate/editor": [1164, 792], "apps/okular/contents": [1164, 792], "apps/systemsettings/home": [994, 742] };
export async function bento(tiles, after = () => {}) {
  const root = document.getElementById("bento"), imgs = [], frames = [], dark = new URLSearchParams(location.search).get("scheme") === "dark";
  for (const t of tiles) {
    const d = document.createElement("div");
    d.className = "tile " + (t.img || t.page || t.kind ? "" : "k-stage ") + (t.cls || "");
    Object.assign(d.style, t.style || {}, { left: t.x + "px", top: t.y + "px", width: t.w + "px", height: t.h + "px" });
    if (t.img) {
      const i = new Image();
      i.src = `../../${t.from || "renders-tokamak-2x"}/${t.img}${dark ? "-dark" : ""}.png`;
      Object.assign(i.style, { left: -t.at[0] + "px", top: -t.at[1] + "px" });
      d.append(i); imgs.push(i);
    } else if (t.page || t.kind) {
      // win: the page's window resized to w x h (kit.js ?win), on a stage 32px larger all round
      if (t.kind) { t.page = "materials/win"; t.size = [t.w, t.h]; }
      const [W, H] = t.size || (t.win ? t.win.map(v => v + 64) : SIZE[t.page] || [1280, 800]), f = document.createElement("iframe"), at = t.at || [0, 0];
      f.src = `../${t.page}.html?` + new URLSearchParams({ style: "tokamak", scheme: dark ? "dark" : "light", wall: t.wall || "next", ...(t.win ? { win: t.win.join("x") } : {}), ...(t.kind ? { kind: t.kind } : {}) });
      Object.assign(f.style, { width: W + "px", height: H + "px", left: -at[0] + "px", top: -at[1] + "px" });
      d.append(f); frames.push(f);
    } else d.innerHTML = t.html;
    root.append(d);
  }
  await Promise.all(imgs.map(i => i.decode().then(() => i.style.width = i.naturalWidth / 2 + "px")));
  await settled();
  for (const f of frames) {
    for (let i = 0; i < 500 && !f.contentWindow?.kitReady; i++) await new Promise(r => setTimeout(r, 20));
    await f.contentWindow.kitReady;
    f.contentDocument.querySelectorAll(".p-watermark").forEach(w => w.remove());   // the preview banner isn't part of the shell
  }
  await after();
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  done();
}
