// Mockup kit runtime: icons, window frames, page setup. No build step.
//
//   <k-icon name="document-save" size="16"></k-icon>
//   <k-window title="Dolphin" icon="system-file-manager" x="40" y="40" w="900" h="560">…</k-window>
//
// Page URL options: ?scheme=dark  ?wall=flow (kit/wallpapers.json)  ?w=1920&h=1080  (desktop size)  ?style=ocean (Ocean layer, kit/ocean/)
//                   ?style=tokamak (Tokamak layer, kit/tokamak/)

const KIT_ROOT = new URL("..", import.meta.url);           // plasma-mockups/
const ICON_ROOT = new URL("assets/icons/breeze/", KIT_ROOT);
const EXTRA_ICON_ROOT = new URL("assets/icons/extra/", KIT_ROOT);
const OCEAN_ICON_ROOT = new URL("assets/icons/ocean/", KIT_ROOT);
const TOKAMAK_ICON_ROOT = new URL("assets/icons/tokamak/", KIT_ROOT);

const pending = new Set();
function track(p) { pending.add(p); p.finally(() => pending.delete(p)); return p; }

// ---- page setup -----------------------------------------------------------------------
const params = new URLSearchParams(location.search);
const html = document.documentElement;
if (params.get("scheme")) html.dataset.scheme = params.get("scheme");
if (!html.dataset.scheme) html.dataset.scheme = "light";
// the wallpaper (and with Tokamak the colors it gives): ?wall=, else the one last picked on a page of the kit
const storage = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch {} };
const WALL = params.get("wall") || (params.has("embed") || navigator.webdriver ? null : storage("kit-wall"));
if (WALL && WALL !== "next") html.dataset.wall = WALL;
// ?style=ocean: KDE's Ocean design (kit/ocean/ocean.css on top of the Breeze kit, Ocean icons first).
// The layer is loaded before anything else runs, so elements that read CSS values see Ocean's.
const OCEAN = params.get("style") === "ocean";
// ?style=tokamak: the Tokamak design (kit/tokamak/tokamak.css: Breeze in four materials, pastel, frosted glass, veil, glaze).
const TOKAMAK = params.get("style") === "tokamak";
const LAYER = OCEAN ? "ocean" : TOKAMAK ? "tokamak" : null;
if (LAYER) {
  html.dataset.style = LAYER;
  await new Promise(resolve => {
    const link = document.createElement("link");
    link.rel = "stylesheet"; link.href = new URL(`kit/${LAYER}/${LAYER}.css`, KIT_ROOT).href + new URL(import.meta.url).search;
    link.onload = link.onerror = resolve;
    document.head.append(link);
  });
}
if (params.get("w")) html.style.setProperty("--screen-w", params.get("w") + "px");
if (params.get("h")) html.style.setProperty("--screen-h", params.get("h") + "px");
if (params.has("embed")) html.classList.add("embedded");
// ?win=WxH resizes the page's window (k-embed w/h); the stage grows to fit it and its shadow
const WIN = params.get("win")?.split("x").map(Number);
if (WIN) { html.style.setProperty("--screen-w", WIN[0] + 64 + "px"); html.style.setProperty("--screen-h", WIN[1] + 64 + "px"); }

// ---- Kirigami separator colors --------------------------------------------------------------
// Kirigami.Separator = ColorUtils::linearInterpolation(background, text, frameContrast), which lerps
// hue, saturation and value (kirigami/src/platform/colorutils.cpp), not sRGB like Breeze's QtWidgets
// separators (--separator). CSS color-mix can't interpolate in HSV, so --k-separator is computed here
// for every color set and scheme (base.css falls back to the sRGB mix). Light: View 206,209,212,
// Header 181,185,189 in the systemsettings references (sRGB gives 211,212,212 / 185,187,189).
function kirigamiSeparators() {
  const probe = document.createElement("div");
  probe.style.display = "none";
  document.body.append(probe);
  const rgb = s => (s.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
  const hsv = ([r, g, b]) => {
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn;
    let h = -1;
    if (c) h = (mx === r ? ((g - b) / c + 6) % 6 : mx === g ? (b - r) / c + 2 : (r - g) / c + 4) / 6;
    return [h, mx ? c / mx : 0, mx / 255];
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (one, two, t) => {
    const [h1, s1, v1] = hsv(one), [h2, s2, v2] = hsv(two);
    const sh = Math.max(h1 > 0 ? h1 : h2, 0), th = Math.max(h2 > 0 ? h2 : h1, 0);
    const h = (lerp(sh, th, t) % 1) * 6, s = lerp(s1, s2, t), v = lerp(v1, v2, t);
    const i = Math.floor(h), f = h - i, p = v * (1 - s), q = v * (1 - s * f), u = v * (1 - s * (1 - f));
    const c = [[v, u, p], [q, v, p], [p, v, u], [p, q, v], [u, p, v], [v, p, q]][i % 6];
    return `rgb(${c.map(x => Math.round(x * 255)).join(",")})`;
  };
  const sets = { window: ":root, .cs-window", view: ".cs-view, .k-formcard, .k-formheader", button: ".cs-button",
    header: ".cs-header", tooltip: ".cs-tooltip", complementary: ".cs-complementary", selection: ".cs-selection" };
  let css = "";
  for (const scheme of ["light", "dark"]) {
    probe.dataset.scheme = scheme;
    const cs = getComputedStyle(probe);
    const t = parseFloat(cs.getPropertyValue("--frame-contrast")) / 100;
    let named = "";  // --k-separator-<set>: one set's separator anywhere (e.g. Header lines drawn in a Window area)
    for (const [set, sel] of Object.entries(sets)) {
      const bg = rgb(cs.getPropertyValue(`--${set}-background-normal`)), fg = rgb(cs.getPropertyValue(`--${set}-foreground-normal`));
      const scoped = sel.split(", ").map(s => s === ":root" ? `[data-scheme="${scheme}"]` : `[data-scheme="${scheme}"] ${s}, [data-scheme="${scheme}"]${s}`);
      css += `${scoped.join(", ")} { --k-separator: ${mix(bg, fg, t)}; }\n`;
      named += ` --k-separator-${set}: ${mix(bg, fg, t)};`;
    }
    css += `[data-scheme="${scheme}"] {${named} }\n`;
  }
  probe.remove();
  const style = document.createElement("style");
  style.id = "kirigami-separators";
  style.textContent = css;
  document.head.append(style);
}
kirigamiSeparators();

// ---- icons ----------------------------------------------------------------------------
let indexPromise = null;
function iconIndex() {
  indexPromise ??= track(fetch(new URL("kit/tokens/icon-index.json", KIT_ROOT)).then(r => r.json()));
  return indexPromise;
}
let oceanIndexPromise = null;
function oceanIconIndex() {
  oceanIndexPromise ??= track(fetch(new URL("kit/tokens/ocean-icon-index.json", KIT_ROOT)).then(r => r.json()));
  return oceanIndexPromise;
}
let tokamakIndexPromise = null;
function tokamakIconIndex() {
  tokamakIndexPromise ??= track(fetch(new URL("kit/tokens/tokamak-icon-index.json", KIT_ROOT)).then(r => r.json()));
  return tokamakIndexPromise;
}
let extraIndexPromise = null;
function extraIndex() {
  // assets/icons/extra/index.json: {"name": "file.svg"} for app icons that are not in Breeze
  extraIndexPromise ??= track(fetch(new URL("index.json", EXTRA_ICON_ROOT)).then(r => r.ok ? r.json() : {}).catch(() => ({})));
  return extraIndexPromise;
}
const svgCache = new Map();
function fetchSvg(url) {
  if (!svgCache.has(url)) svgCache.set(url, track(fetch(url).then(r => r.ok ? r.text() : null)));
  return svgCache.get(url);
}

// KIconThemePrivate::iconPath (kiconthemes/src/kicontheme.cpp), MatchBest: walk the theme's
// directories in index.theme order; take the smallest size difference, but always prefer a
// directory that scales down over one that scales up. Entries are [path, minSize, maxSize].
function pickEntry(entries, want) {
  let best = null, delta = -Infinity;
  for (const [path, lo, hi] of entries) {
    const dw = want < lo ? lo - want : want > hi ? hi - want : 0;
    if (Math.abs(dw) >= Math.abs(delta) && (dw < 0 || delta > 0)) continue;
    best = path; delta = dw;
    if (dw === 0) break;
  }
  return best;
}

// icon theme fallback: "folder-documents-symbolic" -> "folder-documents" -> "folder"
function lookup(idx, root, name, size) {
  let n = name;
  while (n) {
    if (idx[n]) {
      return new URL(pickEntry(idx[n], size), root).href;
    }
    if (n.endsWith("-symbolic")) { n = n.slice(0, -9); continue; }
    const i = n.lastIndexOf("-");
    n = i > 0 ? n.slice(0, i) : "";
  }
  return null;
}

async function resolveIcon(name, size) {
  // Ocean: KIconLoaderPrivate::findMatchingIcon tries the name and its fallbacks in each theme in
  // turn: Ocean, then its parent hicolor (the extra app icons), then Breeze (the fallback theme).
  if (OCEAN) {
    const hit = lookup(await oceanIconIndex(), OCEAN_ICON_ROOT, name, size);
    if (hit) return hit;
  }
  // Tokamak: its own icons (Ken Vermette's places, Nuno-style symbolic ones) as a theme that inherits Breeze
  if (TOKAMAK) {
    const hit = lookup(await tokamakIconIndex(), TOKAMAK_ICON_ROOT, name, size);
    if (hit) return hit;
  }
  const extra = await extraIndex();
  if (extra[name]) return new URL(extra[name], EXTRA_ICON_ROOT).href;
  return lookup(await iconIndex(), ICON_ROOT, name, size);
}

let uid = 0;
class KIcon extends HTMLElement {
  static observedAttributes = ["name", "size"];
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }
  render() {
    const name = this.getAttribute("name");
    const size = parseInt(this.getAttribute("size") || "16");
    this.classList.add("k-icon");
    this.style.width = this.style.height = size + "px";
    if (!name) return;
    const job = resolveIcon(name, size).then(async url => {
      if (!url) { this.innerHTML = ""; this.dataset.missing = name; console.warn("missing icon", name); return; }
      if (!url.endsWith(".svg")) {
        this.innerHTML = `<img src="${url}" width="${size}" height="${size}" alt="">`;
        await new Promise(r => { const img = this.querySelector("img"); img.onload = img.onerror = r; });
        return;
      }
      const text = await fetchSvg(url);
      if (!text) return;
      // Inline so ColorScheme-* classes follow the current color set, like Plasma's recoloring.
      // Ids are made unique per instance so gradients/clip paths don't collide.
      const n = ++uid;
      let svg = text.replace(/<\?xml[^>]*>/, "").replace(/<!DOCTYPE[^>]*>/, "")
        .replace(/<style[^>]*id="current-color-scheme"[\s\S]*?<\/style>/, "");
      svg = svg.replace(/\bid="([^"]+)"/g, `id="$1_${n}"`)
        .replace(/url\(#([^)]+)\)/g, `url(#$1_${n})`)
        .replace(/(xlink:)?href="#([^"]+)"/g, (m, x, id) => `${x || ""}href="#${id}_${n}"`);
      this.innerHTML = svg;
      const el = this.querySelector("svg");
      if (el) {
        // some Breeze SVGs only have width/height; give them a viewBox so they scale like in Qt
        if (!el.hasAttribute("viewBox")) {
          const w = parseFloat(el.getAttribute("width")), h = parseFloat(el.getAttribute("height"));
          if (w && h) el.setAttribute("viewBox", `0 0 ${w} ${h}`);
        }
        el.setAttribute("width", size); el.setAttribute("height", size); el.removeAttribute("x"); el.removeAttribute("y");
      }
    });
    track(job);
  }
}
customElements.define("k-icon", KIcon);

// ---- Breeze window decoration --------------------------------------------------------------
// Attributes: title, icon, x, y, w, h (outer frame size incl. title bar), active (default on),
// maximized, nodeco (client-side/none), buttons="minimize maximize close", scheme-header (Kirigami
// apps draw the header color under the title bar via .cs-header on the toolbar).
class KWindow extends HTMLElement {
  connectedCallback() {
    if (this._done) return;
    this._done = true;
    const a = n => this.getAttribute(n);
    const body = document.createElement("div");
    body.className = "k-window-body";
    while (this.firstChild) body.appendChild(this.firstChild);
    this.classList.add("k-window");
    if (this.hasAttribute("maximized")) this.classList.add("maximized");
    const style = this.style;
    if (a("x") !== null) { style.position = "absolute"; style.left = a("x") + "px"; style.top = (a("y") || 0) + "px"; }
    const main = !this.parentElement.closest("k-window");
    if (a("w")) style.width = (main && WIN ? WIN[0] : a("w")) + "px";
    if (a("h")) style.height = (main && WIN ? WIN[1] : a("h")) + "px";
    if (main && params.has("tiled")) this.classList.add("tiled");
    if (a("active") === "false" || (main && params.has("inactive"))) this.classList.add("inactive");
    if (a("z")) style.zIndex = a("z");
    if (!this.hasAttribute("nodeco")) {
      const buttons = (a("buttons") ?? "minimize maximize close").split(/\s+/).filter(Boolean);
      // Ocean: the Aurorae theme's button SVGs (one per state, kit/ocean/deco/), with the Breeze glyphs
      // as the dark scheme's buttons (the Aurorae theme only has light artwork)
      const state = this.classList.contains("inactive") ? "inactive" : "active";
      const glyph = b => !OCEAN ? DECO_GLYPHS[b] || "" : (AURORAE.includes(b)
        ? `<img class="aurorae" alt="" src="${new URL(`kit/ocean/deco/${b}-${state}.svg`, KIT_ROOT).href}">` : "") + `<span class="glyph">${DECO_GLYPHS[b] || ""}</span>`;
      const bar = document.createElement("div");
      bar.className = "k-titlebar";
      bar.innerHTML = `
        <span class="k-titlebar-left"><span class="k-deco-button appicon"><k-icon name="${a("icon") || "application-x-executable"}" size="18"></k-icon></span></span>
        <span class="k-titlebar-caption ellipsis">${a("title") || ""}</span>
        <span class="k-titlebar-right">${buttons.map(b => `<span class="k-deco-button ${b}" title="${b}">${glyph(b)}</span>`).join("")}</span>`;
      this.appendChild(bar);
      for (const img of bar.querySelectorAll("img.aurorae")) track(img.decode().catch(() => {}));
    }
    this.appendChild(body);
  }
}
// Glyphs drawn like breeze/kdecoration/breezebutton.cpp (pen 1.01px on an 18x18 canvas scaled to the button)
const DECO_GLYPHS = {
  close: `<svg viewBox="0 0 18 18"><path d="M5 5 13 13M5 13 13 5"/></svg>`,
  maximize: `<svg viewBox="0 0 18 18"><path d="M4 11 9 6 14 11"/></svg>`,
  restore: `<svg viewBox="0 0 18 18"><path d="M4.5 9 9 4.5 13.5 9 9 13.5Z"/></svg>`,
  minimize: `<svg viewBox="0 0 18 18"><path d="M4 7 9 12 14 7"/></svg>`,
  keepabove: `<svg viewBox="0 0 18 18"><path d="M4 10 9 5 14 10M4 14 9 9 14 14"/></svg>`,
  help: `<svg viewBox="0 0 18 18"><path d="M5 7a4 4 0 1 1 4 4v2M9 15v.5"/></svg>`,
};
const AURORAE = ["close", "minimize", "maximize", "restore", "keepabove", "keepbelow", "alldesktops", "shade"];
customElements.define("k-window", KWindow);

// ---- Embed another mockup page (e.g. an app window on a desktop) -----------------------------
//   <k-embed src="../apps/dolphin/icons.html" x="260" y="96" [w="640" h="754"] [tiled] [scale="0.5"] [active="false"]>
// w/h resize the page's window (its layout must stretch); tiled squares its corners like a
// quick-tiled window.
// The embedded page is a k-stage page; it is shown without its wallpaper, positioned so its window
// lands at x,y (the stage puts the window 32px in), with room for the shadow.
class KEmbed extends HTMLElement {
  connectedCallback() {
    if (this._done) return; this._done = true;
    const a = n => this.getAttribute(n);
    const url = new URL(a("src"), location.href);
    url.searchParams.set("embed", "1");
    url.searchParams.set("scheme", html.dataset.scheme);
    url.searchParams.set("wall", html.dataset.wall || "next");
    if (LAYER) url.searchParams.set("style", LAYER);
    if (a("active") === "false") url.searchParams.set("inactive", "1");
    if (a("w") && a("h")) url.searchParams.set("win", `${a("w")}x${a("h")}`);
    if (this.hasAttribute("tiled")) url.searchParams.set("tiled", "1");
    const frame = document.createElement("iframe");
    frame.setAttribute("scrolling", "no");
    const scale = parseFloat(a("scale") || "1");
    // whole: embed a full screen page (e.g. a desktop as a thumbnail) at x,y without the stage offset
    const off = this.hasAttribute("whole") ? 0 : 32;
    if (this.hasAttribute("whole")) url.searchParams.delete("embed");
    frame.src = url.href;
    Object.assign(frame.style, { border: "0", background: "transparent", position: "absolute", left: "0", top: "0", transformOrigin: `${off}px ${off}px`, transform: `scale(${scale})` });
    Object.assign(this.style, { position: "absolute", left: (parseFloat(a("x") || 0) - off) + "px", top: (parseFloat(a("y") || 0) - off) + "px", display: "block" });
    if (a("z")) this.style.zIndex = a("z");
    this.appendChild(frame);
    track(new Promise(resolve => {
      frame.addEventListener("load", async () => {
        const doc = frame.contentDocument;
        const m = doc.querySelector('meta[name="mockup-size"]');
        const [w, h] = a("w") && a("h") ? [+a("w") + 64, +a("h") + 64] : (m ? m.content : "1280x800").split("x").map(Number);
        frame.width = w; frame.height = h;
        this.style.width = w * scale + "px"; this.style.height = h * scale + "px";
        for (let i = 0; i < 100 && !frame.contentWindow.kitReady; i++) await new Promise(r => setTimeout(r, 20));
        await frame.contentWindow.kitReady;
        // Tokamak: KWin's blur-behind. A page in an iframe can't blur what lies behind the iframe, so the
        // embedding page puts a blurring layer under the embedded window, shaped like it; the window's
        // translucent areas then show the wallpaper and the windows under it, blurred.
        const win = TOKAMAK && doc.querySelector(".k-window");
        if (win) {
          const r = win.getBoundingClientRect(), at = v => off + (v - off) * scale;
          const back = document.createElement("div");
          back.className = "k-embed-backdrop" + (win.classList.contains("inactive") ? " inactive" : "");
          Object.assign(back.style, { position: "absolute", left: at(r.left) + "px", top: at(r.top) + "px",
            width: r.width * scale + "px", height: r.height * scale + "px",
            borderRadius: parseFloat(frame.contentWindow.getComputedStyle(win).borderTopLeftRadius) * scale + "px" });
          this.insertBefore(back, frame);
        }
        resolve();
      }, { once: true });
    }));
  }
}
customElements.define("k-embed", KEmbed);

// ---- Ocean: what Qt does when the larger Ocean controls no longer fit ------------------------------
// A tool bar that overflows hides its last actions behind an extension button (KToolBar's QToolBar
// extension, Kirigami ActionToolBar's overflow menu); a menu that would run past the bottom of its
// window moves up, as QMenu keeps itself on screen.
function oceanLayout() {
  for (const bar of document.querySelectorAll(".k-toolbar")) {
    if (bar.scrollWidth <= bar.clientWidth + 1) continue;
    const items = [...bar.children].filter(el => !el.classList.contains("spacer"));
    const more = document.createElement("span");
    more.className = "k-toolbutton icon-only ocean-overflow";
    more.innerHTML = `<k-icon name="overflow-menu" size="22"></k-icon>`;
    bar.append(more);
    for (let i = items.length - 1; i >= 0 && bar.scrollWidth > bar.clientWidth + 1; i--) items[i].style.display = "none";
    const shown = items.filter(el => el.style.display !== "none");
    while (shown.length && shown.at(-1).classList.contains("k-separator")) shown.pop().style.display = "none";
  }
  for (const menu of document.querySelectorAll("k-window .k-menu")) {
    const win = menu.closest(".k-window").getBoundingClientRect(), r = menu.getBoundingClientRect();
    const over = Math.min(r.bottom - (win.bottom - 4), r.top - (win.top + 4));
    if (over > 0) { menu.style.top = menu.offsetTop - over + "px"; menu.style.bottom = "auto"; }
  }
}

// ---- Tokamak: B frames, A bodies, and the selectors cut from A --------------------------------------
// A Tokamak surface (a window, a plasmoid popup, a card with a footer) is B (frosted glass, its own
// background in kit/tokamak) with an A body (solid pastel) painted here, under its content, as one SVG:
//   header   from the top (a window's title bar) down through every header-like bar that starts where the
//            previous one ends (menu bar, tool bars, page headers side by side, a document tab bar), as long
//            as together they span the surface; the footer is the same from the bottom
//   strips   a selector that sits in the body (a sidebar's tab bar, Kate's tab row, a dock's tabs) gets a
//            strip of B under it, cut out of A
//   notches  the current item of a selector ("what the view shows": tabs, view-mode buttons, workspaces) is
//            cut from the view's A and reaches into the B it sits on, with concave fillets at its foot
// Hairline dividers run along every edge between A and B. --tk-head / --tk-foot are set for the CSS.
const TK_SURFACE = ".k-window, .p-popup:not(.osd, .krunner), .k-card:has(> .card-footer), [data-tk-surface]";
const TK_HEAD = ".cs-header, .k-toolbar, .k-menubar, .k-pageheader, .k-navtabbar, .k-tabbar.document, .elisa .headerbar, .p-heading:not(.footer), .notification > .head, [data-tk-head]";
const TK_FOOT = ".k-statusbar, .footer, .bottom:not(.kdenlive .bottom), .ss-footer, .p-heading.footer, .card-footer, .gwenview :is(.gw-status, .gw-tabs), [data-tk-foot]";
const TK_SEL = ".k-tabbar > .k-tab, .k-qtabbar > .k-qtab, .k-navtabbar > .k-navtab, .p-tab, [data-select]";
const TK_ON = ".active, .checked, .on, [data-select=on]";
const TK_STRIP = ".tabrow, [data-tk-strip]";
function tokamakSurfaces() {
  const surfs = [...document.querySelectorAll(TK_SURFACE)];
  // first the classes (the current item is set heavier, which moves things), then every measurement
  for (const it of document.querySelectorAll(TK_SEL)) {
    if (!it.closest(TK_SURFACE)) continue;
    it.classList.add("tk-sel");
    if (it.matches(TK_ON)) it.classList.add("tk-sel-on");
  }
  for (const surf of surfs) {
    const sr = surf.getBoundingClientRect();
    if (!sr.width || !sr.height) continue;
    const W = sr.width, H = sr.height, isWin = surf.matches(".k-window");
    const own = el => el.closest(TK_SURFACE) === surf && !el.closest(".k-menu, .k-tooltip, .tk-layer, [data-tk-skip]");
    const rel = el => { const r = el.getBoundingClientRect(); return { l: r.left - sr.left, t: r.top - sr.top, r: r.right - sr.left, b: r.bottom - sr.top, w: r.width, h: r.height }; };
    const rects = sel => [...surf.querySelectorAll(sel)].filter(own).map(rel).filter(r => r.w > 0 && r.h > 0);
    const covers = band => {
      const xs = band.map(r => [Math.max(r.l, 0), Math.min(r.r, W)]).sort((a, b) => a[0] - b[0]);
      let total = 0, end = -Infinity;
      for (const [l, r] of xs) { if (r <= end) continue; total += r - Math.max(l, end); end = r; }
      return total >= W * 0.9;
    };
    // ---- header and footer
    const tb = surf.querySelector(":scope > .k-titlebar");
    let head = tb ? tb.getBoundingClientRect().bottom - sr.top : 0, tol = isWin ? 1.5 : 10;
    const heads = rects(TK_HEAD);
    for (let grew = true; grew;) {
      grew = false;
      const band = heads.filter(r => r.t <= head + tol && r.b > head + .5);
      if (band.length && covers(band)) {
        const next = Math.max(...band.map(r => r.b));
        if (next > head + .5) { head = next; grew = true; tol = 1.5; }
      }
    }
    let foot = 0; tol = isWin ? 1.5 : 10;
    const foots = rects(TK_FOOT);
    for (let grew = true; grew;) {
      grew = false;
      const band = foots.filter(r => H - r.b <= foot + tol && H - r.t > foot + .5);
      if (band.length && covers(band)) {
        const next = Math.max(...band.map(r => H - r.t));
        if (next > foot + .5) { foot = next; grew = true; tol = 1.5; }
      }
    }
    head = Math.round(head); foot = Math.round(foot);
    const top = head, bot = H - foot;
    // ---- selectors: strips of B for the ones in the body, a notch for each current item
    // one group per parent element, or per data-select-group name where unrelated selectors share a parent
    const groups = new Map();
    for (const it of surf.querySelectorAll(".tk-sel")) if (own(it)) {
      const key = it.dataset.selectGroup || it.parentElement;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(it);
    }
    const holes = [], sels = [];
    for (const items of groups.values()) {
      const g = items[0].parentElement;
      const ir = items.map(rel), gr = { t: Math.min(...ir.map(r => r.t)), b: Math.max(...ir.map(r => r.b)) };
      const sel = { ons: items.filter(i => i.classList.contains("tk-sel-on")) };
      if (gr.b <= top + 2) Object.assign(sel, { side: "down", edge: top });
      else if (gr.t >= bot - 2) Object.assign(sel, { side: "up", edge: bot });
      else {
        const strip = g.closest(TK_STRIP) || g, s = rel(strip), p = rel(strip.parentElement);
        const snap = (v, ts) => { for (const t of ts) if (Math.abs(v - t) < 10) return t; return v; };
        const hole = { l: snap(s.l, [0, p.l]), r: snap(s.r, [W, p.r]), t: snap(s.t, [top, p.t]), b: snap(s.b, [bot, p.b]), parent: p, el: strip };
        if (holes.some(h => h.el === strip)) continue;
        holes.push(hole); sel.hole = hole;
      }
      sels.push(sel);
    }
    const inA = (x, y) => x > 0 && x < W && y > top && y < bot && !holes.some(h => x > h.l && x < h.r && y > h.t && y < h.b);
    for (const sel of sels) if (sel.hole) {
      const h = sel.hole, p = h.parent, mx = (h.l + h.r) / 2, my = (h.t + h.b) / 2;
      const probes = { down: [mx, h.b + 6, h.b], up: [mx, h.t - 6, h.t], right: [h.r + 6, my, h.r], left: [h.l - 6, my, h.l] };
      for (const [side, [x, y, edge]] of Object.entries(probes))
        if (inA(x, y) && x > p.l && x < p.r && y > p.t && y < p.b) { Object.assign(sel, { side, edge }); break; }
    }
    // ---- the A region: the body minus the strips, cut on a grid of their edges
    const xs = [...new Set([0, W, ...holes.flatMap(h => [h.l, h.r])].map(Math.round))].filter(v => v >= 0 && v <= W).sort((a, b) => a - b);
    const ys = [...new Set([top, bot, ...holes.flatMap(h => [h.t, h.b])].map(Math.round))].filter(v => v >= top && v <= bot).sort((a, b) => a - b);
    const filled = (i, j) => i >= 0 && j >= 0 && i < xs.length - 1 && j < ys.length - 1 && inA((xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2);
    let fill = "", line = "";
    for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) {
      const [x0, x1, y0, y1] = [xs[i], xs[i + 1], ys[j], ys[j + 1]];
      if (!filled(i, j)) continue;
      fill += `M${x0} ${y0}H${x1}V${y1}H${x0}Z`;
      // an edge between A and B inside the surface gets a divider (not the surface's own outline)
      if (!filled(i, j - 1) && y0 > 0) line += `M${x0} ${y0}H${x1}`;
      if (!filled(i, j + 1) && y1 < H) line += `M${x0} ${y1}H${x1}`;
      if (!filled(i - 1, j) && x0 > 0) line += `M${x0} ${y0}V${y1}`;
      if (!filled(i + 1, j) && x1 < W) line += `M${x1} ${y0}V${y1}`;
    }
    // ---- notches: the current item, cut from A, from its far end to the edge it reaches into
    let nfill = "", nline = "";
    const K = .5523, n2 = v => Math.round(v * 100) / 100;
    for (const sel of sels) for (const on of sel.ons) {
      if (!sel.side) continue;
      const r = rel(on), vert = sel.side === "left" || sel.side === "right";
      const P = (u, v) => vert ? `${n2(v)} ${n2(u)}` : `${n2(u)} ${n2(v)}`;
      let [a, b] = vert ? [r.t, r.b] : [r.l, r.r];
      // the tab reaches a few pixels past its item, so its content doesn't touch the tab's end
      const A = sel.edge, F0 = { down: r.t, up: r.b, right: r.l, left: r.r }[sel.side], s = Math.sign(A - F0) || 1;
      const F = Math.max(0, Math.min(vert ? W : H, F0 - s * 3));
      const span = vert ? H : W, c = Math.min(8, (b - a) / 2, Math.abs(A - F) / 2);
      // no fillet past the end of the surface, or of the strip the selector sits in; both feet alike, so a tab
      // near an end gets smaller fillets on both sides rather than a round one and a flat one
      const [lo, hi] = sel.hole ? (vert ? [sel.hole.t, sel.hole.b] : [sel.hole.l, sel.hole.r]) : [0, span];
      const fa = Math.max(0, Math.min(8, a - lo - 1, hi - 1 - b)), fb = fa;
      const arc = (p0, k, p3) => `C${P(p0[0] + (k[0] - p0[0]) * K, p0[1] + (k[1] - p0[1]) * K)} ${P(p3[0] + (k[0] - p3[0]) * K, p3[1] + (k[1] - p3[1]) * K)} ${P(...p3)}`;
      const outline = `M${P(a - fa, A)}${fa ? arc([a - fa, A], [a, A], [a, A - s * fa]) : ""}L${P(a, F + s * c)}${arc([a, F + s * c], [a, F], [a + c, F])}`
        + `L${P(b - c, F)}${arc([b - c, F], [b, F], [b, F + s * c])}L${P(b, A - s * fb)}${fb ? arc([b, A - s * fb], [b, A], [b + fb, A]) : ""}`;
      nline += outline;
      nfill += outline + `L${P(b + fb, A + s * 2)}L${P(a - fa, A + s * 2)}Z`;
    }
    // the notches are a path of their own: a notch pointing up winds against the body's cells, and in one path
    // their 2px overlap would cancel out into a gap
    // the divider is drawn over a stroke of A, so where it lies on the frost it is the same solid line as over A
    // (translucent on the frost it took the wallpaper's colours, like a shadow)
    const svg = (l, ...fs) => `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`
      + `<path d="${l}" fill="none" style="stroke: var(--tk-a)" stroke-width="2"/>`
      + `<path d="${l}" fill="none" style="stroke: var(--tk-divider)" stroke-width="2"/>`
      + fs.filter(Boolean).map(f => `<path d="${f}" style="fill: var(--tk-a)"/>`).join("") + `</svg>`;
    const layer = document.createElement("div");
    layer.className = "tk-layer";
    // A surface whose header or footer is an opaque bar over its content (Plasma Studio's footer covers the last
    // timeline lane) sets --tk-notch-z: the notches then go in a layer of their own, stacked at that z-index
    // just before the first selector item, above the bar and under the items.
    const nz = getComputedStyle(surf).getPropertyValue("--tk-notch-z").trim(), first = surf.querySelector(".tk-sel");
    if (nz && nfill && first) {
      layer.innerHTML = svg(line, fill);
      const host = first.parentElement, hr = host.getBoundingClientRect(), nl = document.createElement("div");
      nl.className = "tk-layer tk-notches";
      nl.style.cssText = `inset:auto; left:${sr.left - hr.left - host.clientLeft}px; top:${sr.top - hr.top - host.clientTop}px; width:${W}px; height:${H}px; z-index:${nz}; border-radius:0`;
      nl.innerHTML = svg(nline, nfill);
      host.insertBefore(nl, first);
    } else layer.innerHTML = svg(line + nline, fill, nfill);
    // Opaque boxes that run into the B (a side bar up into the header, a pane under a strip) would hide it:
    // where they repeat A they go transparent, otherwise their paint stops at the header and footer.
    const nonA = [{ l: 0, r: W, t: 0, b: top }, { l: 0, r: W, t: bot, b: H }, ...holes];
    for (const el of surf.querySelectorAll("*")) {
      if (!own(el) || el.closest(".k-titlebar, .tk-sel")) continue;
      const r = rel(el);
      if (r.w < 60 || r.h < 4) continue;
      Object.assign(r, { l: Math.max(r.l, 0), r: Math.min(r.r, W), t: Math.max(r.t, 0), b: Math.min(r.b, H) });
      const hit = nonA.filter(z => z.b > z.t && Math.min(r.r, z.r) - Math.max(r.l, z.l) > 2 && Math.min(r.b, z.b) - Math.max(r.t, z.t) > 2);
      if (!hit.length) continue;
      const cs = getComputedStyle(el), m = cs.backgroundColor.match(/[\d.]+/g);
      if (!m || (m.length > 3 && +m[3] < .5) || cs.backgroundImage !== "none") continue;
      const within = z => r.l >= z.l - 1 && r.r <= z.r + 1 && r.t >= z.t - 1 && r.b <= z.b + 1;
      const isA = sameColor(cs.backgroundColor, surf);
      if (!isA && hit.some(z => !z.el && within(z))) continue;   // a box of its own inside the header or footer keeps its color
      if (isA || hit.some(z => z.el)) { el.style.setProperty("background", "transparent", "important"); continue; }
      const a = r.t < top - 1 ? top - r.t : 0, b2 = foot && r.b > bot + 1 ? bot - r.t : r.h;
      el.style.setProperty("background", `linear-gradient(to bottom, transparent ${a}px, ${cs.backgroundColor} ${a}px ${b2}px, transparent ${b2}px)`, "important");
    }
    surf.prepend(layer);
    surf.style.setProperty("--tk-head", head + "px");
    surf.style.setProperty("--tk-foot", foot + "px");
  }
}
// ---- Tooltips that name what they belong to: <div class="k-tooltip" anchor="<selector>"> opens under it ----------
function anchorTooltips() {
  for (const tip of document.querySelectorAll(".k-tooltip[anchor]")) {
    const a = document.querySelector(tip.getAttribute("anchor")), host = tip.offsetParent;
    if (!a || !host) continue;
    const ar = a.getBoundingClientRect(), hr = host.getBoundingClientRect(), tr = tip.getBoundingClientRect();
    const x = Math.max(4, Math.min(ar.left + ar.width / 2 - tr.width / 2 - hr.left, hr.width - tr.width - 4));
    Object.assign(tip.style, { left: x + "px", top: ar.bottom - hr.top + 6 + "px" });
  }
}

// ---- Tokamak: the veil (C) fades out around what has focus ------------------------------------------------------
// Around an open popup or menu, a tooltip, the active window and a dialog's parent window, never over the whole
// screen. The blur's strength itself fades (no blurred copy faded over a sharp one): n thin veils are stacked, each
// blurring by C/√n and masked to a soft rounded rect a little wider than the last, so next to the thing they add up
// to all of C and further out fewer and fewer of them are left: the blur falls off to none at `reach`. (Chrome
// skips a blur under ~0.8px and rounds small ones, so each veil blurs by 1px or more: C's 2px is four veils.)
function tokamakHalo(host, before, rect, reach, { radius = 9, hole = null, z = 0 } = {}) {
  const c = getComputedStyle(html).getPropertyValue("--tk-c-filter");
  const blur = parseFloat(/blur\(([\d.]+)px\)/.exec(c)?.[1] ?? 1.5), sat = parseFloat(/saturate\(([\d.]+)%\)/.exec(c)?.[1] ?? 88) / 100;
  const n = Math.min(12, Math.max(1, Math.floor(blur * blur)));
  const filter = `blur(${(blur / Math.sqrt(n)).toFixed(3)}px) saturate(${(100 * sat ** (1 / n)).toFixed(2)}%)`;
  const hr = host.getBoundingClientRect(), W = Math.ceil(hr.width), H = Math.ceil(hr.height);
  const [x0, y0, x1, y1] = [rect.left - hr.left, rect.top - hr.top, rect.right - hr.left, rect.bottom - hr.top];
  const soft = reach / n * .5;
  // a hole stays clear of the veil by about three times the blur all n veils add up to, so they don't smear what's
  // in it (the blue of a selected item) out over its edge
  const edge = Math.ceil(3 * blur);
  const out = [];
  for (let k = 1; k <= n; k++) {
    const g = reach * (1 - Math.sqrt((k - .5) / n));   // k of the n veils reach out to g
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><filter id="f" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><feGaussianBlur stdDeviation="${soft.toFixed(2)}"/></filter>`
      + (hole ? `<filter id="e" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><feGaussianBlur stdDeviation="${(edge / 3).toFixed(2)}"/></filter>` : "")
      + (hole ? `<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><path d="${hole}" stroke="#000" stroke-width="${2 * edge}" stroke-linejoin="round" filter="url(#e)"/></mask><g mask="url(#m)">` : "<g>")
      + `<rect x="${(x0 - g).toFixed(1)}" y="${(y0 - g).toFixed(1)}" width="${(x1 - x0 + 2 * g).toFixed(1)}" height="${(y1 - y0 + 2 * g).toFixed(1)}" rx="${(radius + g).toFixed(1)}" filter="url(#f)"/></g></svg>`;
    const v = document.createElement("div");
    v.className = "tk-veil";
    const mask = `url("data:image/svg+xml,${encodeURIComponent(svg)}") 0 0 / ${W}px ${H}px no-repeat`;
    Object.assign(v.style, { zIndex: z, backdropFilter: filter, webkitMask: mask, mask });
    host.insertBefore(v, before);
    out.push(v);
  }
  return out;
}
const roundRect = (x0, y0, x1, y1, r) =>
  `M${x0 + r} ${y0}H${x1 - r}Q${x1} ${y0} ${x1} ${y0 + r}V${y1 - r}Q${x1} ${y1} ${x1 - r} ${y1}H${x0 + r}Q${x0} ${y1} ${x0} ${y1 - r}V${y0 + r}Q${x0} ${y0} ${x0 + r} ${y0}Z`;
const radiusOf = el => parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;

function tokamakVeils() {
  if (html.classList.contains("embedded")) return;   // (the page that embeds this one veils around it)
  // windows: the active one, or, under a dialog, its whole parent window
  for (const stage of document.querySelectorAll(".p-screen, .p-desk, .k-stage")) {   // (.p-desk: one of several desktops)
    const wins = [...stage.children].filter(w => /^K-(EMBED|WINDOW)$/.test(w.tagName) && w.getClientRects().length);
    const dialog = wins.find(w => w.classList.contains("dialog"));
    for (const w of wins) {
      if (w === dialog) continue;
      if (!dialog && w.getAttribute("active") === "false") continue;
      // windows tiled beside the active one stay sharp: together they fill the screen, nothing is behind
      const sr = stage.getBoundingClientRect();
      const hole = w.hasAttribute("tiled") && !dialog ? wins.filter(o => o !== w && o.hasAttribute("tiled")).map(o => {
        const r = o.getBoundingClientRect();
        return roundRect(r.left - sr.left, r.top - sr.top, r.right - sr.left, r.bottom - sr.top, 0);
      }).join("") || null : null;
      tokamakHalo(stage, dialog ?? w, w.getBoundingClientRect(), 200, { radius: radiusOf(w) || 9, z: dialog ? 1 : 0, hole });
    }
  }
  // an open popup or menu (KRunner too); the panel, which opened it, stays sharp over its veil
  for (const pop of document.querySelectorAll(".p-screen > .p-popup:not(.notification, .osd), .k-menu")) {
    if (!pop.getClientRects().length) continue;
    const top = pop.parentElement.classList.contains("p-screen");
    // a menu drawn inside a window is a window of its own over it: it moves to the stage (same place on screen),
    // so its veil reaches over the whole window and the desktop around it
    const stage = !top && pop.closest(".k-stage");
    // the selected thing it was opened on (the menu opens at the click, so on or right by it) stays sharp
    const pr = pop.getBoundingClientRect(), gap = el => { const r = el.getBoundingClientRect();
      return Math.hypot(Math.max(r.left - pr.left, 0, pr.left - r.right), Math.max(r.top - pr.top, 0, pr.top - r.bottom)); };
    const opener = [...(pop.closest("k-window, .p-screen, .k-stage") ?? document).querySelectorAll(".selected, [data-highlight]")]
      .filter(el => !el.closest(".k-menu, .p-popup") && el.getClientRects().length && gap(el) < 40).sort((x, y) => gap(x) - gap(y))[0];
    const or = opener?.getBoundingClientRect();
    if (stage && pop.parentElement !== stage) {
      const r = pop.getBoundingClientRect(), sr = stage.getBoundingClientRect(), w = r.width;
      stage.append(pop);
      Object.assign(pop.style, { left: r.left - sr.left - stage.clientLeft + "px", top: r.top - sr.top - stage.clientTop + "px", width: w + "px", zIndex: 3 });
    }
    const hr = pop.parentElement.getBoundingClientRect();
    const hole = or && roundRect(or.left - hr.left, or.top - hr.top, or.right - hr.left, or.bottom - hr.top, Math.min(radiusOf(opener) || 6, or.height / 2));
    tokamakHalo(pop.parentElement, pop, pop.getBoundingClientRect(), 200, { radius: radiusOf(pop), z: top ? 0 : stage ? 3 : "auto", hole });
  }
  // a tooltip: not over what it belongs to
  for (const tip of document.querySelectorAll("[anchor]")) {
    const a = document.querySelector(tip.getAttribute("anchor")), host = tip.parentElement;
    if (!a || !host) continue;
    const hr = host.getBoundingClientRect(), ar = a.getBoundingClientRect(), r = Math.min(radiusOf(a), ar.height / 2);
    const hole = roundRect(ar.left - hr.left, ar.top - hr.top, ar.right - hr.left, ar.bottom - hr.top, r);
    tip.tkVeils = tokamakHalo(host, tip, tip.getBoundingClientRect(), 110, { radius: radiusOf(tip), hole, z: 5 });
    tip.classList.add("tk-over-veil");
  }
}

// ---- Tokamak: the glaze (D) follows the real pointer ------------------------------------------------------------
// Whatever the stylesheets give a .hover look reacts to it: the thing under the pointer is hovered (bloom and rim
// centred on the pointer), things within 80px catch a faint rim facing it, a press sets .down. The page's own
// hovered things and anchored tooltips stand in for the pointer until a real one arrives and come back when it
// leaves; a tooltip opens while its anchor is hovered. Renders never see a pointer, so they don't change.
function splitTop(s, sep) {
  const out = []; let depth = 0, from = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "(" || c === "[") depth++; else if (c === ")" || c === "]") depth--;
    else if (c === sep && !depth) { out.push(s.slice(from, i).trim()); from = i + 1; }
  }
  return [...out, s.slice(from).trim()];
}
// the selector of the elements a state class (.hover, .down) applies to: the rule's selector up to the compound
// that holds the class, without the class and pseudo-elements
function stateSelector(cls) {
  const has = new RegExp(`\\.${cls}(?![\\w-])`), all = new RegExp(`\\.${cls}(?![\\w-])`, "g"), out = new Set();
  const subject = s => {
    // the compound ends at the first combinator after the class outside any parentheses (the class may sit in an
    // :is(.hover, .selected) list, whose commas and spaces are not combinators)
    let depth = 0, end = s.length;
    const at = s.search(has);
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === "(" || c === "[") depth++; else if (c === ")" || c === "]") depth--;
      else if (i > at && !depth && /[\s>+~]/.test(c)) { end = i; break; }
    }
    // an :is()/:where() list holding the class is one of its alternatives: drop the whole list
    let comp = s.slice(0, end).replace(/::?(before|after|placeholder|marker)\b/g, "");
    const group = () => { for (let g, re = /:(?:is|where)\(/g; (g = re.exec(comp)); ) {
      let j = g.index + g[0].length, k = 1;
      while (j < comp.length && k) { if (comp[j] === "(") k++; else if (comp[j] === ")") k--; j++; }
      if (has.test(comp.slice(g.index, j))) return [g.index, j];
    } };
    for (let g; (g = group()); ) comp = comp.slice(0, g[0]) + comp.slice(g[1]);
    const last = comp.slice(comp.search(/[^\s>+~]*$/));
    return last.replace(all, "").trim() ? comp.replace(all, "").trim() : null;
  };
  const walk = rules => { for (const r of rules) {
    if (r.selectorText) { for (const s of splitTop(r.selectorText, ",")) if (has.test(s)) { const x = subject(s); if (x) out.add(x); } }
    else if (r.styleSheet) { try { walk(r.styleSheet.cssRules); } catch {} }
    else if (r.cssRules) walk(r.cssRules);
  } };
  for (const sh of document.styleSheets) { try { walk(sh.cssRules); } catch {} }
  // (an unclosed parenthesis passes querySelector but would swallow every selector joined after it)
  return [...out].filter(s => { try { document.querySelector(s); return s.split("(").length === s.split(")").length; } catch { return false; } }).join(", ");
}
function tokamakGlaze() {
  const HOVER = stateSelector("hover"), R = 80;
  if (!HOVER) return;
  // materials.html's D: accent on what selects or toggles, neutral ink on one-shot actions, white on what is set
  const ACCENT = ".k-item, .k-delegate, .p-listitem, .tk-sel, .k-navtab, .k-check, .k-radio, .k-switch, .p-switch, [data-highlight]";
  const SET = ".selected:not([data-highlight='focus']), .default, .checked, .on, .expanded, .p-task.active, [data-highlight='selected']";
  // D is for buttons, items, menu items and tabs; scroll bars, sliders and fields (A-well) don't glaze
  const SKIP = ".tk-sel-on, .disabled, [disabled], .k-window, p-panel, .p-panel, html, body, .k-scrollbar, [class*=scrollbar], .k-slider, .k-slider *, .p-slider, .p-slider *, .k-textfield, .k-spinbox, .k-progress";
  // controls the stylesheets give no .hover look of their own that still react: toggles
  const PART = ".k-check, .k-radio, .k-switch, .p-switch";
  const LIVE = `${HOVER}, ${PART}`;
  const INK = ["--tk-hue", "--tk-rim-hi", "--tk-rim-mid", "--tk-rim-lo", "--tk-fill-hi", "--tk-fill-lo", "--tk-press-hi", "--tk-press-lo"];
  // [data-highlight] marks a highlight drawn with .hover that isn't the pointer (Plasma's current item): it stays
  const statics = [...document.querySelectorAll(".hover:not([data-highlight])")];
  const tips = [...document.querySelectorAll("[anchor]")].map(tip => {
    return { a: document.querySelector(tip.getAttribute("anchor")), els: [tip, ...(tip.tkVeils || [])] };
  }).filter(t => t.a);
  const showTip = (t, on) => t.els.forEach(el => el.style.visibility = on ? "" : "hidden");
  // the glazes are drawn on a layer of their own over the page, one box per lit element, so no page CSS meets them
  const layer = document.createElement("div");
  layer.className = "tk-glazes";
  const lit = new Map();   // element -> its glaze box
  const glaze = el => {
    let g = lit.get(el);
    if (g) return g;
    g = document.createElement("div");
    const cs = getComputedStyle(el);
    // no rim inside a card (it is the outline already) or where the stylesheet says so (--tk-glaze-rim: none)
    const norim = framed(el) || cs.getPropertyValue("--tk-glaze-rim").trim() === "none";
    g.className = "tk-glaze" + (el.matches(SET) ? " set" : el.matches(ACCENT) ? "" : " neutral") + (norim ? " norim" : "");
    g.shape = shapeOf(el);
    g.style.borderRadius = g.shape.radius;
    const o = g.shape.hole;
    if (o) g.style.mask = `radial-gradient(circle at ${o.x}px ${o.y}px, transparent ${o.r}px, #000 ${o.r + .6}px)`;
    for (const p of INK) g.style.setProperty(p, cs.getPropertyValue(p));
    layer.appendChild(g); lit.set(el, g);
    return g;
  };
  // the box the thing's own hover look is painted in (itself, or a ::before/::after with its insets and corners),
  // so the glaze, the hover, the selection and the press all have one shape
  const paint = cs => cs.backgroundImage + cs.backgroundColor + cs.boxShadow + cs.content;
  // a computed width/height is the border box or the content box, by box-sizing
  const outer = cs => { const cb = cs.boxSizing === "content-box", f = k => parseFloat(cs[k]) || 0;
    return { w: f("width") + (cb ? f("paddingLeft") + f("paddingRight") + f("borderLeftWidth") + f("borderRightWidth") : 0),
             h: f("height") + (cb ? f("paddingTop") + f("paddingBottom") + f("borderTopWidth") + f("borderBottomWidth") : 0) }; };
  // toggles are lit on their indicator (the box, the circle, the track), not on their label
  const partShape = el => {
    if (!el.matches(PART)) return null;
    // Plasma's switch: its track is an element of its own
    const track = el.matches(".p-switch") && el.querySelector(":scope > .track"), knob = track && el.querySelector(":scope > .knob");
    if (track) { const r = el.getBoundingClientRect(), t = track.getBoundingClientRect(), k = knob?.getBoundingClientRect();
      return { dx: t.left - r.left, dy: t.top - r.top, w: t.width, h: t.height, radius: getComputedStyle(track).borderRadius,
               hole: k && { x: k.left + k.width / 2 - t.left, y: k.top + k.height / 2 - t.top, r: k.width / 2 } }; }
    const cs = getComputedStyle(el, "::before"), ecs = getComputedStyle(el), f = (c, k) => parseFloat(c[k]) || 0;
    if (cs.content === "none") return null;
    const { w, h } = outer(cs);
    let shape;
    if (/absolute|fixed/.test(cs.position)) shape = { dx: f(ecs, "borderLeftWidth") + f(cs, "left"), dy: f(ecs, "borderTopWidth") + f(cs, "top"), w, h, radius: cs.borderRadius };
    else {
      // the first item of a row that centres its items
      const inner = el.getBoundingClientRect().height - f(ecs, "borderTopWidth") - f(ecs, "borderBottomWidth") - f(ecs, "paddingTop") - f(ecs, "paddingBottom");
      shape = { dx: f(ecs, "borderLeftWidth") + f(ecs, "paddingLeft") + f(cs, "marginLeft"),
                dy: f(ecs, "borderTopWidth") + f(ecs, "paddingTop") + (inner - h - f(cs, "marginTop") - f(cs, "marginBottom")) / 2 + f(cs, "marginTop"), w, h, radius: cs.borderRadius };
    }
    // a switch's knob (its ::after) stays clear of the glaze
    const kn = el.matches(".k-switch") && getComputedStyle(el, "::after");
    if (kn && kn.content !== "none" && /absolute/.test(kn.position)) {
      const kw = outer(kn).w, kh = outer(kn).h, m = kn.transform.match(/matrix\(([^)]+)\)/)?.[1].split(",").map(parseFloat) || [];
      shape.hole = { x: f(ecs, "borderLeftWidth") + f(kn, "left") + (m[4] || 0) + kw / 2 - shape.dx,
                     y: f(ecs, "borderTopWidth") + f(kn, "top") + (m[5] || 0) + kh / 2 - shape.dy, r: kw / 2 };
    }
    return shape;
  };
  const shapeOf = el => {
    const part = partShape(el);
    if (part) return part;
    html.classList.add("tk-measuring");
    const pseudo = ["::before", "::after"], had = el.classList.contains("hover");
    el.classList.remove("hover");
    const off = [el, ...pseudo].map(ps => paint(getComputedStyle(...(ps === el ? [el] : [el, ps]))));
    el.classList.add("hover");
    const on = [el, ...pseudo].map(ps => getComputedStyle(...(ps === el ? [el] : [el, ps])));
    let shape = null;
    for (const i of [1, 0, 2]) {
      const cs = on[i];
      if (paint(cs) === off[i] || (i && (cs.content === "none" || !/absolute|fixed/.test(cs.position)))) continue;
      const er = el.getBoundingClientRect(), ecs = on[0];
      shape = i ? { dx: parseFloat(ecs.borderLeftWidth) + (parseFloat(cs.left) || 0), dy: parseFloat(ecs.borderTopWidth) + (parseFloat(cs.top) || 0),
                    ...outer(cs), radius: cs.borderRadius }
                : { radius: cs.borderRadius };
      if (i && !(shape.w > 0 && shape.h > 0)) { shape = { radius: cs.borderRadius }; }
      break;
    }
    // a set thing looks the same hovered (an expanded applet): its highlight is the pseudo it paints anyway
    if (!shape) for (const i of [1, 2]) {
      const cs = on[i];
      if (cs.content === "none" || !/absolute|fixed/.test(cs.position) || !/[^ ]/.test(paint(cs).replace(/none|rgba\(0, 0, 0, 0\)|normal|""/g, "").trim())) continue;
      const ecs = on[0], box = outer(cs);
      if (!(box.w > 0 && box.h > 0)) continue;
      shape = { dx: parseFloat(ecs.borderLeftWidth) + (parseFloat(cs.left) || 0), dy: parseFloat(ecs.borderTopWidth) + (parseFloat(cs.top) || 0), ...box, radius: cs.borderRadius };
      break;
    }
    if (!had) el.classList.remove("hover");
    html.classList.remove("tk-measuring");
    shape ??= { radius: getComputedStyle(el).borderRadius };
    // a thing that paints its hover in a box of its own keeps that box's corners (square in the panel); one
    // without (the element itself, unrounded) gets an item's
    if (!shape.w && !(parseFloat(shape.radius) >= 1)) shape.radius = "var(--tk-r-item, 8px)";
    return shape;
  };
  window.tkShapeOf = shapeOf;   // for the shape checks (tools)
  window.tkItems = () => items;

  // inside something that already draws an outline close around it (a form card, a framed list), no second rim
  const framed = el => {
    const r = el.getBoundingClientRect();
    for (let p = el.parentElement, i = 0; p && i < 3; p = p.parentElement, i++) {
      const cs = getComputedStyle(p);
      if (!(parseFloat(cs.borderTopWidth) > 0) || /rgba\(.*, 0\)|transparent/.test(cs.borderTopColor)) continue;
      const q = p.getBoundingClientRect();
      if (r.left - q.left <= 5 || q.right - r.right <= 5 || r.top - q.top <= 5 || q.bottom - r.bottom <= 5) return true;
    }
    return false;
  };
  const unlight = el => { el.classList.remove("tk-hot"); const g = lit.get(el); lit.delete(el); if (!g) return; g.style.setProperty("--prox-rim", 0); g.style.setProperty("--prox-fill", 0); setTimeout(() => g.remove(), 160); };
  let live = false, items = [], hovered = null, pt = null, raf = 0, idle = 0;
  const goLive = () => {
    if (live) return;
    live = true;
    statics.forEach(el => el.classList.remove("hover"));
    tips.forEach(t => showTip(t, false));
    document.body.appendChild(layer);
    items = [...document.querySelectorAll(LIVE)].filter(el => !el.matches(SKIP) && !el.closest(".tk-layer"));
  };
  const goStatic = () => {
    if (!live) return;
    live = false; pt = null; hovered = null;
    for (const el of [...lit.keys()]) unlight(el);
    document.querySelectorAll(".tk-down").forEach(el => el.classList.remove("tk-down"));
    statics.forEach(el => el.classList.add("hover"));
    tips.forEach(t => showTip(t, true));
  };
  const frame = () => {
    raf = 0;
    if (!live || !pt) return;
    const { x, y } = pt, top = document.elementFromPoint(x, y), lr = layer.getBoundingClientRect();
    const h = top?.closest(LIVE) || null, hot = h && items.includes(h) ? h : null;
    if (h !== hovered) {
      hovered = h;
      tips.forEach(t => showTip(t, !!h && (t.a === h || t.a.contains(h) || h.contains(t.a))));
    }
    for (const el of items) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || r.width * r.height > 250000) { if (lit.has(el)) unlight(el); continue; }
      const cx = Math.max(r.left, Math.min(x, r.right)), cy = Math.max(r.top, Math.min(y, r.bottom));
      // what holds the hovered thing (a row around its button) only glows as if the pointer were at its edge:
      // two full hovers on top of each other read as one dark block
      const d = el === hot ? 0 : hot && el.contains(hot) ? .001 : Math.hypot(x - cx, y - cy);
      // only what can be seen there: not under a menu, not scrolled out of its view
      const seen = el === hot || (d < R && el.contains(document.elementFromPoint(Math.max(r.left + 1, Math.min(cx, r.right - 1)), Math.max(r.top + 1, Math.min(cy, r.bottom - 1)))));
      if (d >= R || !seen) { if (lit.has(el)) unlight(el); continue; }
      const g = glaze(el), p = d === 0 ? 1 : Math.pow(1 - d / R, 1.8), sh = g.shape;
      const b = sh.w ? { l: r.left + sh.dx, t: r.top + sh.dy, w: sh.w, h: sh.h } : { l: r.left, t: r.top, w: r.width, h: r.height };
      Object.assign(g.style, { left: b.l - lr.left + "px", top: b.t - lr.top + "px", width: b.w + "px", height: b.h + "px" });
      // the thing under the pointer: its rim takes the place of its rest outline (two 1px lines never quite coincide)
      el.classList.toggle("tk-hot", d < .01 && !g.classList.contains("norim"));
      g.style.setProperty("--mx", (x - b.l).toFixed(1) + "px");
      g.style.setProperty("--my", (y - b.t).toFixed(1) + "px");
      g.style.setProperty("--prox-rim", d === 0 ? 1 : (p * .55).toFixed(3));
      g.style.setProperty("--prox-fill", d === 0 ? 1 : (p * .14).toFixed(3));
      g.classList.toggle("down", el.classList.contains("tk-down"));
    }
  };
  const move = e => {
    clearTimeout(idle);
    pt = { x: e.clientX, y: e.clientY };
    goLive();
    if (!raf) raf = requestAnimationFrame(frame);
  };
  addEventListener("pointermove", e => { if (e.pointerType !== "touch" || e.buttons) move(e); }, { passive: true });
  // an embedded page takes the pointer's events: the last one here, as it enters it, leaves nothing hovered here
  addEventListener("pointerover", e => { if (e.target.tagName === "IFRAME" && e.pointerType !== "touch") move(e); }, { passive: true });
  addEventListener("pointerdown", e => {
    move(e);
    const el = e.target.closest?.(LIVE);
    if (el && items.includes(el)) el.classList.add("tk-down");
    frame();
  }, { passive: true });
  const up = e => {
    document.querySelectorAll(".tk-down").forEach(el => el.classList.remove("tk-down"));
    if (live && !raf) raf = requestAnimationFrame(frame);
    if (e.pointerType === "touch") idle = setTimeout(goStatic, 600);
  };
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
  html.addEventListener("pointerleave", goStatic);
  addEventListener("blur", goStatic);
  addEventListener("scroll", () => { if (live && !raf) raf = requestAnimationFrame(frame); }, { capture: true, passive: true });
}

// is this color the A the surface's layer paints?
function sameColor(c, surf) {
  const probe = document.createElement("span");
  probe.style.cssText = "position:absolute;width:0;height:0;background:var(--tk-a)";
  surf.appendChild(probe);
  const a = getComputedStyle(probe).backgroundColor; probe.remove();
  const p = s => s.match(/[\d.]+/g).slice(0, 3).map(Number), [x, y] = [p(c), p(a)];
  return x.every((v, i) => Math.abs(v - y[i]) <= 3);
}

// ---- light/dark and wallpaper ---------------------------------------------------------------
// A page and the pages embedded in it take a scheme and a wallpaper at once (Tokamak's colors follow the wallpaper:
// kit/tokamak/scheme.css has a pair for each). The URL keeps them, so a reload shows the same.
window.kitLook = ({ scheme, wall }) => {
  if (scheme) html.dataset.scheme = scheme;
  if (wall) { if (wall === "next") delete html.dataset.wall; else html.dataset.wall = wall; }
  for (const f of document.querySelectorAll("iframe")) try { f.contentWindow.kitLook?.({ scheme, wall }); } catch {}
};
// the switcher: on a page opened by itself in a browser, not in renders (webdriver) or embedded pages
async function lookSwitcher() {
  if (navigator.webdriver || params.has("embed") || window.top !== window) return;
  // a page whose pictures don't follow the wallpaper (<html data-look="scheme">) only gets the light/dark button
  const walls = html.dataset.look === "scheme" ? [] : await fetch(new URL("kit/wallpapers.json", KIT_ROOT)).then(r => r.json()).catch(() => []);
  const host = document.createElement("div"), root = host.attachShadow({ mode: "open" });
  host.id = "kit-look";
  host.style.cssText = "position: fixed; top: 8px; right: 8px; z-index: 2147483647;";
  const thumb = w => new URL(`assets/wallpapers/${w.thumb}`, KIT_ROOT).href;
  root.innerHTML = `<style>
    :host { all: initial; font: 12px/1.3 system-ui, sans-serif; }
    .bar { display: flex; gap: 4px; padding: 4px; border-radius: 12px; background: rgb(20 22 28 / .72); backdrop-filter: blur(12px);
           box-shadow: 0 2px 10px rgb(0 0 0 / .25); opacity: .55; transition: opacity .15s; }
    .bar:hover, .bar.open { opacity: 1; }
    button { all: unset; box-sizing: border-box; cursor: pointer; border-radius: 8px; display: grid; place-items: center; }
    .mode { width: 28px; height: 28px; color: #fff; }
    .mode:hover { background: rgb(255 255 255 / .14); }
    .mode svg { width: 16px; height: 16px; }
    .cur { width: 44px; height: 28px; background: center / cover; box-shadow: inset 0 0 0 1px rgb(255 255 255 / .35); }
    .grid { display: none; grid-template-columns: repeat(3, 72px); gap: 6px; padding: 6px 2px 2px; }
    .open .grid { display: grid; }
    .grid button { width: 72px; height: 41px; background: center / cover; box-shadow: inset 0 0 0 1px rgb(255 255 255 / .2); }
    .grid button.on { box-shadow: 0 0 0 2px #fff; }
    .col { display: flex; flex-direction: column; align-items: flex-end; }
    .row { display: flex; gap: 4px; }
  </style>
  <div class="bar"><div class="col"><div class="row">
    <button class="mode" title="Light / dark"></button>${walls.length ? `<button class="cur" title="Wallpaper"></button>` : ""}</div>
    <div class="grid">${walls.map(w => `<button data-wall="${w.id}" title="${w.name}" style="background-image: url('${thumb(w)}')"></button>`).join("")}</div>
  </div></div>`;
  const bar = root.querySelector(".bar"), mode = root.querySelector(".mode"), cur = root.querySelector(".cur");
  const SUN = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1"/></svg>`;
  const MOON = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M13.5 9.6A5.8 5.8 0 0 1 6.4 2.5 5.8 5.8 0 1 0 13.5 9.6z"/></svg>`;
  const show = () => {
    const wall = html.dataset.wall || "next", w = walls.find(v => v.id === wall) || walls[0];
    mode.innerHTML = html.dataset.scheme === "dark" ? MOON : SUN;
    if (w && cur) cur.style.backgroundImage = `url('${thumb(w)}')`;
    root.querySelectorAll(".grid button").forEach(b => b.classList.toggle("on", b.dataset.wall === wall));
  };
  const set = look => {
    window.kitLook(look);
    const u = new URL(location.href);
    u.searchParams.set("scheme", html.dataset.scheme);
    if (look.wall) { u.searchParams.set("wall", look.wall); storage("kit-wall", look.wall); }
    history.replaceState(null, "", u);
    show();
  };
  mode.onclick = () => set({ scheme: html.dataset.scheme === "dark" ? "light" : "dark" });
  if (cur) cur.onclick = () => bar.classList.toggle("open");
  root.querySelector(".grid").onclick = e => { const b = e.target.closest("button"); if (b) set({ wall: b.dataset.wall }); };
  addEventListener("pointerdown", e => { if (!e.composedPath().includes(host)) bar.classList.remove("open"); });
  show();
  document.body.appendChild(host);
}

// ---- readiness for the renderer -------------------------------------------------------------
async function settle() {
  await document.fonts.ready;
  for (let i = 0; i < 50 && pending.size; i++) await Promise.allSettled([...pending]);
  if (OCEAN || TOKAMAK) {
    oceanLayout();
    for (let i = 0; i < 50 && pending.size; i++) await Promise.allSettled([...pending]);
  }
  anchorTooltips();
  if (TOKAMAK) { tokamakSurfaces(); tokamakVeils(); tokamakGlaze(); }
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
}
window.kitReady = new Promise(resolve => {
  const go = () => settle().then(resolve).then(lookSwitcher);
  // (imported once the page has loaded: after plasma.js, which imports this one, has defined its elements)
  if (document.readyState === "complete") setTimeout(go); else window.addEventListener("load", go);
});

export { resolveIcon };
