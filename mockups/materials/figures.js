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
export const dolphin = ({ x, y, w, h, places = 202 }) => `<k-window class="dolphin qtwidgets" title="Home — Dolphin" icon="org.kde.dolphin" x="${x}" y="${y}" w="${w}" h="${h}">
  <div class="k-toolbar cs-header">${tool("go-previous", "disabled popup")}${tool("go-next", "disabled popup")}${tool("view-list-icons")}
    <span class="urlnav"><k-icon name="arrow-right" size="16"></k-icon><b>Home</b></span>${tool("search")}${tool("application-menu")}</div>
  <div class="body">
    <div class="places" style="width: ${places}px"><div class="section">Places</div>
      ${PLACES.map(([i, n], k) => `<div class="k-item${k ? "" : " selected"}"><k-icon name="${i}" size="22"></k-icon>${n}</div>`).join("")}</div>
    <div class="view"><div class="icons">${FOLDERS.map(([i, n], k) => `<div class="k-item${k === 1 ? " selected current" : ""}"><k-icon name="${i}" size="64"></k-icon><span class="name">${n}</span></div>`).join("")}</div></div>
  </div></k-window>`;
const MENU = [["tab-new", "Open in New Tab"], 0, ["edit-cut", "Cut"], ["edit-copy", "Copy"], ["edit-rename", "Rename…"],
  ["user-trash", "Move to Trash"], 0, ["document-properties", "Properties"]];
export const menu = (x, y, hover = "") => `<div class="k-menu ctx" style="left: ${x}px; top: ${y}px; width: 200px; z-index: 4">${MENU.map(m => !m ? `<div class="k-menu-separator"></div>`
  : `<div class="k-menuitem${m[1] === hover ? " hover" : ""}"${m[1] === hover ? " data-highlight" : ""}><k-icon name="${m[0]}" size="16"></k-icon>${m[1]}</div>`).join("")}</div>`;
