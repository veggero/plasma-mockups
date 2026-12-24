// The windows of the materials bentos (win.html): small, whole windows drawn from kit pieces.
import { dolphin, settled, done } from "./figures.js?v=1798125208";

const M = 28;
const ico = (n, s = 22) => `<k-icon name="${n}" size="${s}"></k-icon>`;
const deleg = (i, n, sel) => `<div class="k-delegate${sel ? " selected solid" : ""}">${ico(i)}<span class="label">${n}</span></div>`;
const combo = t => `<span class="k-combobox"><span class="label">${t}</span><span class="k-arrow-down"></span></span>`;
const spin = t => `<span class="k-spinbox"><span>${t}</span><span class="arrows"><span class="up"></span><span class="down"></span></span></span>`;
const field = (t, cls = "") => `<span class="k-textfield ${cls}"><span class="grow">${t}</span></span>`;
const window_ = (title, icon, body, w, h, extra = "") => `<k-window class="pw" title="${title}" icon="${icon}" x="${M}" y="${M}" w="${w}" h="${h}" ${extra}>${body}</k-window>`;

const KINDS = {
  // pastel: content, side bars
  files: (w, h) => dolphin({ x: M, y: M, w, h, places: 150, tools: false }),
  about: (w, h) => window_("Info Center", "hwinfo", `<div class="main">
    <div class="distro">${ico("distributor-logo-ubuntu", 80)}<div><div class="name">Ubuntu 26.04</div><a>https://www.ubuntu.com/</a></div></div>
    <div class="facts"><span class="muted">KDE Plasma Version:</span><span>6.8.80</span><span class="muted">KDE Frameworks Version:</span><span>6.34.0</span>
      <span class="muted">Qt Version:</span><span>6.12.0</span><span class="muted">Graphics Platform:</span><span>Wayland</span></div></div>`, w, h),
  music: (w, h) => window_("Albums — Elisa", "elisa", `<div class="row2"><div class="side">
    ${deleg("view-media-playlist", "Now Playing")}${deleg("view-media-album-cover", "Albums", 1)}${deleg("view-media-artist", "Artists")}${deleg("view-media-track", "Tracks")}${deleg("view-media-genre", "Genres")}</div>
    <div class="main"><div class="album">${ico("media-default-album", 64)}<div><h1>Harbour Songs</h1><div class="muted">The Lighthouse Keepers</div></div></div>
    <div class="tracks"><div><span class="muted">1</span><span>Morning Light</span><span class="muted">0:25</span></div><div><span class="muted">2</span><span>Salt and Rope</span><span class="muted">0:30</span></div>
    <div><span class="muted">3</span><span>Long Way Home</span><span class="muted">0:22</span></div></div></div></div>`, w, h),
  notes: (w, h) => window_("notes.txt — KWrite", "kwrite", `<div class="text">Plasma 6.9
  - check the panel on a second screen
  - try the new wallpapers
  - send the screenshots

Saturday
  - bread, olive oil, lemons</div>`, w, h),
  // wells: fields, combo boxes, spin boxes, slider tracks, grouped cards, a text area
  display: (w, h) => window_("Display Configuration — System Settings", "preferences-desktop-display-randr", `<div class="main" style="padding: 16px 18px">
    <div class="k-formcard"><div class="form">
      <span>Resolution:</span>${combo("1280 × 800 (16:10)")}
      <span>Scale:</span><span class="scale"><span class="k-slider" style="--value:20%"><span class="handle"></span></span>${spin("100%")}</span>
      <span>Refresh rate:</span>${combo("60.00 Hz")}</div></div></div>`, w, h),
  keyboard: (w, h) => window_("Keyboard", "input-keyboard", `<div class="main" style="padding: 16px 18px">
    <div class="k-formcard"><div class="form">
      <span>Delay:</span><span>${spin("600 ms")}</span>
      <span>Rate:</span><span>${spin("25.0 repeats/s")}</span>
      <span>Test area:</span>${field('<span class="placeholder">Type here to test settings</span>')}</div></div></div>`, w, h),
  search: (w, h) => window_("Info Center", "hwinfo", `<div class="search"><span class="k-textfield">${ico("search", 16)}<span class="grow placeholder">Search…</span></span></div>
    <div class="k-section-header"><span class="label">Basic Information</span></div>${deleg("ktip", "About this System", 1)}${deleg("utilities-system-monitor", "System Monitor")}${deleg("battery", "Energy")}`, w, h),
  report: (w, h) => window_("Crash Handler", "tools-report-bug", `<div class="report"><div class="label">Title:</div>${field("Dolphin closed while renaming a file", "grow")}
    <div class="label" style="margin-top: 12px">What were you doing when the application crashed?</div>
    <div class="k-textfield area">I renamed a folder on a network share and pressed Enter. Dolphin closed straight away.</div></div>
    <div class="buttons"><span class="k-button">${ico("dialog-cancel", 16)}Cancel</span><span class="k-button default">${ico("document-send", 16)}Send</span></div>`, w, h),
};
export async function win() {
  const kind = new URLSearchParams(location.search).get("kind") || "files";
  document.getElementById("stage").innerHTML = KINDS[kind](innerWidth - 2 * M, innerHeight - 2 * M);
  await settled(); done();
}
