// Plasma shell elements. Each element renders the markup that kit/plasma.css styles, so a page
// can describe a configuration in a few lines and every page shares one implementation.
//
//   <p-screen watermark>               desktop with wallpaper (size from --screen-w/h)
//     <p-panel location="bottom" floating length="fill|fit" thickness="46"
//              expanded="kickoff|tray|clock|<tray item name>"
//              tasks="systemsettings:active, org.kde.dolphin:running, org.kde.discover"
//              tray="audio-volume-high, network-wireless-100, ..." clock="3:27 PM|12/11/26"
//              labels (task manager with labels) pager="2" (desktops)></p-panel>
//   </p-screen>

import "./kit.js?v=1797855744";

// Default panel contents (plasma-desktop layout-templates/org.kde.plasma.desktop.defaultPanel).
// Task launchers are the defaults from plasma-desktop's icontasks config (Discover, Dolphin, browser).
export const DEFAULTS = {
  // as on the test rigs (reference/plasma/*.png): Discover, Dolphin and the default browser pinned
  tasks: "plasmadiscover, org.kde.dolphin, google-chrome",
  // Visible tray items in the references, left to right (blueman is the rig's Blueman applet)
  tray: "klipper, audio-volume-high, blueman, bluetooth, brightness, network-wireless, battery",
  clock: "3:27 PM|12/11/26",
};

// tray item name -> icon (Breeze status icons used by the real applets)
const TRAY_ICONS = {
  klipper: "klipper-symbolic",
  "audio-volume-high": "audio-volume-high",
  "bluetooth-active": "network-bluetooth-activated",
  bluetooth: "network-bluetooth",   // bluedevil: on, nothing connected
  brightness: "brightness-high",
  "network-wireless-100": "network-wireless-100",
  "network-wired": "network-wired-activated",
  "battery-good-charging": "battery-080-charging",
  battery: "battery-080-charging",
  blueman: "blueman-tray-symbolic",
  // plasma-nm: connected, 75% signal (the rigs' Wi-Fi)
  "network-wireless": "network-wireless-connected-75",
  "battery-good": "battery-080",
  notifications: "notifications",
  "notifications-unread": "notification-active",
  "media-player": "media-playback-playing",
  "disks": "device-notifier",
  "vault": "plasmavault",
  "updates": "update-low",
};

function parseList(s) {
  return (s || "").split(",").map(x => x.trim()).filter(Boolean);
}

class PScreen extends HTMLElement {
  connectedCallback() {
    if (this._done) return; this._done = true;
    this.classList.add("p-screen");
    if (this.hasAttribute("watermark")) {
      const wm = document.createElement("div");
      wm.className = "p-watermark";
      wm.innerHTML = `<div class="big">KDE Plasma 6.9 Dev</div><div>Visit bugs.kde.org to report issues</div>`;
      this.prepend(wm);
    }
  }
}
customElements.define("p-screen", PScreen);

// Hovered task icons use QIcon::Active, which KIconEffect paints with ToGamma 0.7
// (gamma 1 / (2 * 0.7 + 0.5); measured on reference/plasma/taskmanager-tooltip.png).
function ensureIconFilters() {
  if (document.getElementById("p-icon-active")) return;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.style.position = "absolute";
  svg.innerHTML = `<filter id="p-icon-active" color-interpolation-filters="sRGB"><feComponentTransfer>
    ${["R", "G", "B"].map(c => `<feFunc${c} type="gamma" amplitude="1" exponent="0.526" offset="0"/>`).join("")}</feComponentTransfer></filter>`;
  document.body.appendChild(svg);
}

// old tray item names some pages still pass in expanded="…"
const TRAY_ALIASES = { "network-wireless-100": "network-wireless", "battery-good-charging": "battery", "bluetooth-active": "bluetooth" };

class PPanel extends HTMLElement {
  connectedCallback() {
    if (this._done) return; this._done = true;
    ensureIconFilters();
    const a = n => this.getAttribute(n);
    const loc = a("location") || "bottom";
    const vertical = loc === "left" || loc === "right";
    const expanded = TRAY_ALIASES[a("expanded")] || a("expanded") || "";
    this.classList.add("p-panel", "p-surface", loc);
    if (this.hasAttribute("floating")) this.classList.add("floating");
    // defloated: a floating panel that a window touches. It grows to the screen edges and turns
    // opaque (adaptive opacity), but the applets keep their floating positions.
    if (this.hasAttribute("defloated")) this.classList.add("defloated", "opaque");
    if (this.hasAttribute("opaque")) this.classList.add("opaque");
    // editing: the panel in edit mode (highlighted margins, a drop placeholder after Kickoff, the
    // margins separator before the tray, the panel's configure button at the end). edithover names
    // the applet under the pointer.
    const editing = this.hasAttribute("editing");
    if (editing) this.classList.add("editing");
    if (a("length") === "fit") this.classList.add("fit");
    if (a("thickness")) this.style.setProperty("--thickness", a("thickness") + "px");
    const thickness = parseInt(a("thickness") || getComputedStyle(document.documentElement).getPropertyValue("--panel-thickness"));
    const taskIcon = thickness >= 40 ? 32 : thickness >= 30 ? 22 : 16;
    const labels = this.hasAttribute("labels");
    if (labels) this.classList.add("labels");

    // task flags: running, active, hover, attention, minimized, group
    const tasks = parseList(a("tasks") ?? DEFAULTS.tasks).map(t => {
      const li = t.indexOf(":label=");
      const label = li >= 0 ? t.slice(li + 7) : "";
      const [icon, ...flags] = (li >= 0 ? t.slice(0, li) : t).split(":");
      // with labels, launchers (no label) stay icon-only
      const kind = labels ? (label ? "labeled" : "launcher") : "";
      return `<span class="p-task ${flags.join(" ")} ${kind}">
        <k-icon name="${icon}" size="${taskIcon}"></k-icon>${label ? `<span class="label ellipsis">${label}</span>` : ""}</span>`;
    }).join("");
    const trayItems = parseList(a("tray") ?? DEFAULTS.tray);
    // the arrow flips while the tray popup is open, whether on the grid or on one item's page
    const trayOpen = expanded === "tray" || trayItems.includes(expanded);
    // the expander arrow is a tray-sized icon (systemtray ExpanderArrow.qml)
    const tray = trayItems.map(t => `<span class="item ${expanded === t ? "expanded" : ""}"><k-icon name="${TRAY_ICONS[t] || t}" size="22"></k-icon></span>`).join("")
      + `<span class="item arrow"><k-icon name="${({ bottom: ["arrow-up", "arrow-down"], top: ["arrow-down", "arrow-up"], left: ["arrow-right", "arrow-left"], right: ["arrow-left", "arrow-right"] })[loc][trayOpen ? 1 : 0]}" size="22"></k-icon></span>`;
    const [time, date] = (a("clock") ?? DEFAULTS.clock).split("|");
    const pager = a("pager") ? `<span class="p-applet p-pager">${Array.from({ length: +a("pager") }, (_, i) => `<span class="desk ${i === 0 ? "current" : ""}"></span>`).join("")}</span>` : "";
    const kickoffIcon = Math.round(thickness - 14);
    this.innerHTML = `<div class="applets">
        <span class="p-applet p-kickoff ${expanded === "kickoff" ? "expanded" : ""}"><k-icon name="start-here-kde-symbolic" size="${kickoffIcon}"></k-icon></span>
        ${editing ? `<span class="p-edit-drop"></span>` : ""}${pager}
        <span class="p-tasks">${tasks}</span>
        <span class="spacer"></span>${editing ? `<span class="p-marginsep"></span>` : ""}
        <span class="p-applet p-tray ${expanded === "tray" ? "expanded" : ""}">${tray}</span>
        <span class="p-applet p-clock ${expanded === "clock" ? "expanded" : ""}"><span class="time">${time}</span>${date ? `<span class="date">${date}</span>` : ""}</span>
        <span class="p-applet p-showdesktop ${a("edithover") === "showdesktop" ? "edit-hover" : ""}"><k-icon name="user-desktop" size="22"></k-icon></span>
        ${editing ? `<span class="p-applet p-edit-config"><k-icon name="configure-symbolic" size="16"></k-icon></span>` : ""}
      </div>`;
  }
}
customElements.define("p-panel", PPanel);

// ---- Popups ------------------------------------------------------------------------------------
import { APPS, KICKOFF_FAVORITES, CATEGORIES, USER, RIG, avatarColor, initials } from "./data.js?v=1797855744";

const icon = (name, size = 16) => `<k-icon name="${name}" size="${size}"></k-icon>`;
// PlasmaComponents3.ToolButton: flat buttons default to a smallMedium (22px) icon
// (libplasma plasmacomponents3/private/ButtonContent.qml defaultIconSize)
const tb = (name, label = "", cls = "", size = 22) => `<span class="p-toolbutton ${label ? "" : "icon-only"} ${cls}">${icon(name, size)}${label ? `<span>${label}</span>` : ""}</span>`;
const headTools = () => tb("configure") + tb("window-pin");
const heading = (title, extra = "") => `<div class="p-heading"><span class="title">${title}</span>${extra}${headTools()}</div>`;
// PlasmaExtras.ListSectionHeader: bold label at 75% opacity, then a widgets/line separator
const sectionHeader = label => `<div class="p-section-header"><span class="label">${label}</span><span class="line"></span></div>`;
// "marks" attribute: "side:all=on, item:0=dim" -> PlasmaExtras.Highlight with active true (on) or false (dim)
function parseMarks(s) {
  const m = {};
  for (const part of (s || "").split(",").map(x => x.trim()).filter(Boolean)) { const [k, v] = part.split("="); m[k] = v || "on"; }
  return m;
}
const markCls = v => v === "dim" ? "hover inactive" : v ? "hover" : "";
// data-highlight tells the live glaze (kit.js) which marks aren't the pointer: the current category is a selection,
// the current result is keyboard focus (the item Enter would activate)
const markAttr = (v, kind) => v ? ` data-highlight="${kind}"` : "";
// Qt Text { wrapMode: Text.Wrap; maximumLineCount: 2; elide: Text.ElideRight }: words fill the first
// line, the rest goes on the second line and is elided there (Chromium's line-clamp would move a long
// word to the next line whole instead).
const measureCtx = document.createElement("canvas").getContext("2d");
function qtWrap2(el) {
  const text = el.dataset.text ?? (el.dataset.text = el.textContent);
  const cs = getComputedStyle(el);
  measureCtx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const w = el.clientWidth, fits = s => measureCtx.measureText(s).width <= w;
  if (!w || fits(text)) { el.textContent = text; return; }
  const words = text.split(" ");
  let first = "", i = 0;
  while (i < words.length && fits((first ? first + " " : "") + words[i])) first = (first ? first + " " : "") + words[i++];
  let rest = words.slice(i).join(" ");
  if (!first) { let n = 1; while (fits(text.slice(0, n + 1))) n++; first = text.slice(0, n); rest = text.slice(n); }
  el.innerHTML = `<span class="l1">${first}</span><span class="l2">${rest}</span>`;
}

function popupFrame(el, cls, inner, { side = "left", offset } = {}) {
  el.classList.add("p-popup", "p-surface", "from-bottom", cls);
  const off = offset ?? el.getAttribute("offset");
  if (side === "left") el.style.left = off ? off + "px" : "var(--panel-margin)";
  else el.style.right = off ? off + "px" : "var(--panel-margin)";
  el.innerHTML = inner;
}

// <p-kickoff page="favorites|all|<category>|search[:query]" tab="applications|places" data="rig"
//            marks="side:favorites=dim, item:0=on" scroll="39">
// data="rig" shows what the reference rig shows (kit/data.js RIG), otherwise the kit's sample apps.
// Layout: plasma-desktop/applets/kickoff (Header.qml, NormalPage.qml, KickoffListDelegate.qml,
// KickoffGridDelegate.qml, Footer.qml, LeaveButtons.qml); sizes measured on reference/plasma/kickoff-*.png.
class PKickoff extends HTMLElement {
  connectedCallback() {
    if (this._done) return; this._done = true;
    const g = (n, d = "") => this.getAttribute(n) ?? d;
    const rig = g("data") === "rig";
    const page = g("page", "favorites");
    const places = g("tab") === "places";
    const searching = page.startsWith("search");
    const marks = parseMarks(g("marks"));
    const user = rig ? RIG.user : USER.name;
    const newCats = rig ? RIG.newCategories : [];
    const sideKey = places ? "computer" : page;
    const sideItem = (key, ic, label) => `<div class="p-listitem ${markCls(marks["side:" + key] ?? (key === sideKey ? "dim" : ""))}"${key === sideKey ? markAttr("on", "selected") : ""}>${icon(ic, 22)}<span class="grow ellipsis">${label}</span>${newCats.includes(label) ? `<span class="newdot"></span>` : ""}</div>`;
    const sidebar = places
      ? [["computer", "computer-laptop", "Computer"], ["history", "view-history", "History"], ["frequent", "clock", "Frequently Used"]].map(s => sideItem(...s)).join("")
      : [["favorites", "bookmarks-symbolic", "Favorites"], ["all", "applications-all-symbolic", "All Applications"]].map(s => sideItem(...s)).join("")
        + `<div class="sep"></div>` + CATEGORIES.map(([c, ic]) => sideItem(c, ic, c)).join("");
    // list rows: [section] or [name, description, icon]
    let n = 0;
    const listRows = rows => rows.map(r => r.length === 1 ? sectionHeader(r[0])
      : `<div class="p-listitem ${r[1] ? "two" : searching ? "one nodesc" : "one"} ${markCls(marks["item:" + n])}"${markAttr(marks["item:" + n++], "focus")}>${icon(r[2], 32)}<span class="text"><span class="ellipsis">${r[0]}</span>${r[1] ? `<span class="sub ellipsis">${r[1]}</span>` : ""}</span></div>`).join("");
    // scroll="<handle height>" (the list is longer than the view on the reference pages)
    const scrollbar = `<span class="p-scrollbar" style="--sb-h:${g("scroll", "39")}px"><span class="handle"></span></span>`;
    let main;
    if (searching) {
      const rows = rig ? RIG.search.items : [["Applications"], ...Object.values(APPS).filter(a => (a.name + " " + a.generic).toLowerCase().includes(page.slice(7).toLowerCase())).map(a => [a.name, a.generic, a.icon])];
      main = `<div class="list search">${listRows(rows)}${scrollbar}</div>`;
    } else if (places) {
      const rows = rig ? RIG.places : [["Places"], ...[["user-home", "Home"], ["user-desktop", "Desktop"], ["folder-documents", "Documents"], ["folder-download", "Downloads"], ["folder-music", "Music"], ["folder-pictures", "Pictures"]].map(([ic, nm]) => [nm, "", ic])];
      main = `<div class="list">${listRows(rows)}${scrollbar}</div>`;
    } else if (page === "favorites") {
      const favs = rig ? RIG.favorites : KICKOFF_FAVORITES.map(k => APPS[k]).map(a => [a.name, "", a.icon]);
      main = `<div class="grid">${favs.map((a, i) => `<div class="cell ${markCls(marks["item:" + i])}"${markAttr(marks["item:" + i], "focus")}>${icon(a[2], 48)}<span class="label">${a[0]}</span></div>`).join("")}</div>`;
    } else {
      let rows;
      if (rig && page === "all") rows = RIG.all;
      else {
        rows = [];
        let last = "";
        for (const a of Object.values(APPS).filter(a => page === "all" || a.cat === page).sort((x, y) => x.name.localeCompare(y.name))) {
          const letter = a.name[0].toUpperCase();
          if (page === "all" && letter !== last) rows.push([letter]);
          last = letter;
          rows.push([a.name, a.generic, a.icon]);
        }
      }
      main = `<div class="list">${listRows(rows)}${scrollbar}</div>`;
    }
    const query = searching ? (rig ? RIG.search.query : page.slice(7)) : "";
    const search = searching ? `<span class="grow">${query}</span>${icon("edit-clear-locationbar-rtl", 16)}` : `<span class="placeholder grow">Search…</span>`;
    // Session button: PC3.ToolButton with a menu indicator (16px arrow)
    popupFrame(this, "kickoff", `
      <div class="p-heading">
        <span class="user"><span class="k-avatar" style="--size:30px; --avatar:${avatarColor(user)}">${initials(user)}</span><span class="name">${user}</span></span>
        <span class="p-textfield ${searching ? "focus" : ""}">${icon("search", 16)}${search}</span>
        ${headTools()}
      </div>
      <div class="body ${searching ? "searching" : ""}">${searching ? "" : `<div class="sidebar">${sidebar}</div>`}${main}</div>
      ${searching ? "" : `<div class="footer">
        <span class="tabs"><span class="p-tab ${places ? "" : "active"}">${icon("applications-all-symbolic", 22)}Applications</span><span class="p-tab ${places ? "active" : ""}">${icon("compass", 22)}Places</span></span>
        <span class="power">${tb("system-reboot", "Restart")}${tb("system-shutdown", "Shut Down")}<span class="p-toolbutton menu">${icon("system-log-out", 22)}<span>Session</span>${icon("arrow-down", 16)}</span></span>
      </div>`}`);
    const wrap = () => this.querySelectorAll(".cell .label").forEach(qtWrap2);
    requestAnimationFrame(wrap); document.fonts.ready.then(wrap);
  }
}
customElements.define("p-kickoff", PKickoff);

// <p-tray-popup page="grid|notifications|network|battery|clipboard|volume" offset="37" [hover]>
// System tray popup (plasma-workspace/applets/systemtray/qml/ExpandedRepresentation.qml): one
// PlasmoidHeading with an optional back button (only when the tray has hidden items), the applet
// title (Heading level 1) or the applet's own header items, its primary actions, configure and pin.
// Applet bodies follow powerdevil batterymonitor, plasma-nm, plasma-workspace notifications and
// klipper, plasma-pa; sizes measured on reference/plasma/systray-*.png.
const TRAY_GRID = [["notifications", "Notifications"], ["preferences-system-network-remote", "RDP Server"], ["plasmavault-symbolic", "Vaults"], ["weather-few-clouds-symbolic", "Set up Weather Report…"], ["device-notifier-symbolic", "Disks & Devices"], ["preferences-desktop-display-randr-symbolic", "Display Configuration"]];
// PlasmaComponents3.Switch (widgets/switch.svg)
const pswitch = (on = false, label = "") => `<span class="p-switch ${on ? "on" : ""}"><span class="track"></span><span class="knob"></span></span>${label}`;
// PlasmaComponents3.ProgressBar (widgets/bar_meter_horizontal.svg)
const pbar = v => `<span class="p-progress" style="--value:${v}%"><span class="fill"></span></span>`;
class PTrayPopup extends HTMLElement {
  connectedCallback() {
    if (this._done) return; this._done = true;
    const page = this.getAttribute("page") || "grid";
    const back = tb("go-previous-symbolic");
    // heading: [back] title-or-items [extra buttons] configure pin, then an optional second row
    const head = (title, { extra = "", row2 = "", items = "" } = {}) => `<div class="p-heading tray">
        <div class="row1">${page === "grid" ? "" : back}${items || `<span class="title">${title}</span>`}${extra}${headTools()}</div>${row2 ? `<div class="row2">${row2}</div>` : ""}</div>`;
    let html;
    switch (page) {
      case "grid":
        html = head("Status and Notifications") + `<div class="items">${TRAY_GRID.map(([ic, n], i) =>
          `<div class="p-listitem ${i === 0 && this.hasAttribute("hover") ? "hover" : ""}">${icon(ic, 32)}<span class="ellipsis">${n}</span></div>`).join("")}</div>`;
        break;
      case "battery":
        html = head("Power & Battery", { extra: tb("application-menu") }) + `<div class="body battery">
          <div class="bitem"><span class="bicon">${icon("speedometer", 32)}</span><div class="col grow">
            <div class="row"><span class="grow">Power Profile</span><span class="dim">Not available</span></div>
            <div class="hint">Power profiles may be supported on your device.<br>Try installing the power-profiles-daemon package using your distribution's package manager and restarting the system.</div></div></div>
          <div class="bitem"><span class="bicon">${icon("battery-100-charging", 32)}</span><div class="col grow">
            <div class="row"><span class="grow">Battery</span><span class="dim">Charging</span><span class="pct">97%</span></div>
            ${pbar(97)}
            <div class="details"><span>Time To Full:</span><span>1:05</span><span>Battery Health:</span><span>71%</span></div></div></div>
          <div class="bitem"><span class="bicon">${icon("battery-000", 32)}</span><div class="col grow">
            <div class="row"><span class="grow">PNP0C50:00 222A:550D Stylus</span><span class="pct">0%</span></div>
            ${pbar(0)}</div></div>
          <div class="bitem center"><span class="bicon">${icon("system-suspend-uninhibited", 32)}</span><span class="row gap-m">${pswitch(false)}<span>Manually Block Sleep and Screen Locking</span></span></div>
        </div>`;
        break;
      case "network":
        html = head("Networks", { row2: `${pswitch(true)}${icon("network-wireless-on", 16)}<span class="gap"></span>${pswitch(false)}${icon("network-flightmode-off", 16)}
            <span class="p-toolbutton disabled">${icon("network-wireless-hotspot", 22)}<span>Hotspot</span></span>
            <span class="p-textfield focus grow">${icon("search", 16)}<span class="placeholder">Search…</span></span>${tb("view-barcode-qr", "", "disabled")}` })
          + `<div class="body network">${sectionHeader("Connected")}
            <div class="p-listitem conn">${icon("network-wireless-100-locked", 32)}<span class="col grow"><span>enel-WiFi_C4BAFFD1</span><span class="sub">↓ 0 B/s, ↑ 0 B/s</span></span>${tb("network-disconnect", "Disconnect")}${tb("arrow-down")}</div></div>`;
        break;
      case "notifications":
        html = head("Notifications", { row2: `${pswitch(false)}${icon("notifications-disabled", 16)}<span>Do not disturb</span>` })
          + `<div class="body notifications"><div class="placeholder">${icon("checkmark", 96)}<div class="text">No unread notifications</div></div></div>`;
        break;
      case "clipboard":
        html = head("Clipboard", { extra: tb("edit-clear-history"), row2: `<span class="p-textfield grow">${icon("search", 16)}<span class="placeholder">Search…</span></span>` })
          + `<div class="body clipboard"><div class="p-listitem">report.pdf</div></div>`;
        break;
      case "volume":
        // plasma-pa applet/main.qml: the heading holds a Devices | Applications tab bar; device rows
        // (ListItemBase.qml): 32px icon, default-device radio + name, then mute button, slider, percentage
        html = head("", { extra: tb("application-menu"), items: `<span class="tabs"><span class="p-tab active below">Devices</span><span class="p-tab">Applications</span></span>` })
          + `<div class="body volume">${sectionHeader("Output Devices")}
            ${[["audio-speakers", "Speakers", "Built-in Audio Analog Stereo", 65, true, "audio-volume-medium"], ["audio-headphones", "Headphones", "Built-in Audio Analog Stereo", 40, false, "audio-volume-medium"]].map(([ic, n, d, v, def, vi]) => `
            <div class="vitem">${icon(ic, 32)}<div class="col grow">
              <div class="row"><span class="k-radio ${def ? "on" : ""}"></span><span class="name">${n}</span><span class="dim small ellipsis">${d}</span></div>
              <div class="row">${tb(vi)}<span class="k-slider grow" style="--value:${v}%"><span class="handle"></span></span><span class="pct">${v}%</span></div></div></div>`).join("")}
            ${sectionHeader("Input Devices")}
            <div class="vitem">${icon("audio-input-microphone", 32)}<div class="col grow">
              <div class="row"><span class="k-radio on"></span><span class="name">Built-in Microphone</span></div>
              <div class="row">${tb("microphone-sensitivity-medium")}<span class="k-slider grow" style="--value:80%"><span class="handle"></span></span><span class="pct">80%</span></div></div></div>
          </div><div class="p-heading footer">${pswitch(false)}<span>Raise maximum volume</span></div>`;
        break;
    }
    popupFrame(this, "tray-popup", html, { side: "right", offset: this.getAttribute("offset") ?? 37 });
    this.classList.add("page-" + page);
  }
}
customElements.define("p-tray-popup", PTrayPopup);

// <p-calendar-popup month="December" year="2026" first="2" today="11" days="31" prev-days="30">
class PCalendarPopup extends HTMLElement {
  connectedCallback() {
    if (this._done) return; this._done = true;
    const g = (n, d) => this.getAttribute(n) ?? d;
    const first = +g("first", 2), days = +g("days", 31), prev = +g("prev-days", 30), today = +g("today", 11);
    const dows = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => `<span class="dow">${d}</span>`).join("");
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const n = i - first + 1;
      if (n < 1) cells.push(`<span class="d other">${prev + n}</span>`);
      else if (n > days) cells.push(`<span class="d other">${n - days}</span>`);
      else cells.push(`<span class="d ${n === today ? "today" : ""}">${n}</span>`);
    }
    // One PlasmoidHeading (MonthViewHeader.qml with isDigitalClock): title row (Heading level 1,
    // configure + pin) and tab row (Days/Months/Years TabBar, then previous / Today / next)
    popupFrame(this, "calendar-popup", `
      <div class="p-heading cal">
        <div class="row1"><span class="title">${g("month", "December")}</span>${headTools()}</div>
        <div class="row2"><div class="tabs"><span class="p-tab active below">Days</span><span class="p-tab">Months</span><span class="p-tab">Years</span></div>
          ${tb("go-previous")}<span class="p-toolbutton">Today</span>${tb("go-next")}</div>
      </div>
      <div class="days">${dows}${cells.join("")}</div>`, { side: "right" });
  }
}
customElements.define("p-calendar-popup", PCalendarPopup);

// <p-notification app="Firefox" app-icon="" summary="…" body="…" image="firefox" actions="Open|Open Folder" timeout="30" time="">
// Popup (applets/notifications NotificationPopup.qml, DelegatePopup.qml): header (app name at level 5, close button),
// timeout bar along the header line (remaining fraction in timeout=%), summary level 4 bold, body, 48px icon at the right.
// Measured on reference/plasma/notification.png: 332px wide, 36px from the screen's right edge, 44px above the panel.
class PNotification extends HTMLElement {
  connectedCallback() {
    if (this._done) return; this._done = true;
    const g = n => this.getAttribute(n) || "";
    const actions = g("actions").split("|").filter(Boolean);
    this.classList.add("p-popup", "p-surface", "notification");
    if (!this.style.right) this.style.right = "36px";
    if (!this.style.bottom) this.style.bottom = "calc(var(--panel-thickness) + var(--panel-margin) + 44px)";
    this.innerHTML = `
      <div class="head">${g("app-icon") ? icon(g("app-icon"), 16) : ""}<span class="app">${g("app")}</span>${g("time") ? `<span class="time">${g("time")}</span>` : ""}${tb("window-close")}
        ${g("timeout") ? `<span class="timeout" style="width:${g("timeout")}%"></span>` : ""}</div>
      <div class="content"><div class="text"><span class="summary">${g("summary")}</span><span class="body">${g("body")}</span>
        ${g("progress") ? `<div class="row gap-m" style="margin-top:6px"><span class="k-progress grow" style="--value:${g("progress")}%"></span><span>${g("progress")}%</span></div>` : ""}</div>
        ${g("image") ? icon(g("image"), +g("image-size") || 52) : ""}</div>
      ${actions.length ? `<div class="actions">${actions.map(a => `<span class="k-button">${a}</span>`).join("")}</div>` : ""}`;
  }
}
customElements.define("p-notification", PNotification);

// <p-osd icon="audio-volume-high" value="65"> (plasma-workspace shell/qml/OsdItem.qml): 32px icon, ProgressBar,
// value as Heading level 3 in a column as wide as "100%". KWin places OSDs centred at 2/3 of the work area's height.
class POsd extends HTMLElement {
  connectedCallback() {
    if (this._done) return; this._done = true;
    const v = this.getAttribute("value") ?? 65;
    this.classList.add("p-popup", "p-surface", "osd");
    this.innerHTML = `${icon(this.getAttribute("icon") || "audio-volume-high", 32)}${pbar(v)}<span class="value">${v}%</span>`;
  }
}
customElements.define("p-osd", POsd);

// <p-krunner query="sett" data="rig"> (plasma-workspace/krunner/qml/RunCommand.qml, milou/lib/ResultDelegate.qml)
// data="rig" shows RIG.krunner (the reference rig's results); otherwise results come from the kit's APPS.
class PKRunner extends HTMLElement {
  connectedCallback() {
    if (this._done) return; this._done = true;
    const rig = this.getAttribute("data") === "rig";
    const q = rig ? RIG.krunner.query : (this.getAttribute("query") || "");
    let items = [];
    if (rig) items = RIG.krunner.items;
    else if (q) {
      const ql = q.toLowerCase();
      const apps = Object.values(APPS).filter(a => (a.name + " " + a.generic).toLowerCase().includes(ql)).map(a => [a.name, a.generic, a.icon]);
      if (apps.length) items.push(["Applications"], ...apps);
    }
    // each row: category column (gridUnit*10, label right-aligned at 0.75), 22px icon, name, subtext (current row only, 0.75);
    // a line at 0.5 opacity above the first row of every later category
    let cat = "", n = 0;
    const rows = items.map(it => {
      if (it.length === 1) { cat = it[0]; return ""; }
      const first = cat; cat = "";
      const r = `<div class="kr-row ${n === 0 ? "selected" : ""} ${first && n ? "section" : ""}"${n === 0 ? ' data-highlight="focus"' : ""}><span class="cat">${first}</span>${icon(it[2], 22)}<span class="name">${it[0]}</span><span class="sub">${n === 0 ? it[1] : ""}</span></div>`;
      n++; return r;
    }).join("");
    this.classList.add("p-popup", "p-surface", "krunner");
    const field = q
      ? `${icon("search", 16)}<span class="text">${q}</span>${icon("edit-clear-locationbar-rtl", 16)}`
      : `${icon("search", 16)}<span class="caret"></span><span class="placeholder">Search…</span><span class="history">${icon("expand", 24)}</span>`;
    this.innerHTML = `<div class="bar">${tb("question")}<span class="p-textfield focus">${field}</span>${headTools()}</div>${rows ? `<div class="results">${rows}</div>` : ""}`;
  }
}
customElements.define("p-krunner", PKRunner);
