// Mockup kit runtime: icons, window frames, page setup. No build step.
//
//   <k-icon name="document-save" size="16"></k-icon>
//   <k-window title="Dolphin" icon="system-file-manager" x="40" y="40" w="900" h="560">…</k-window>
//
// Page URL options: ?scheme=dark  ?w=1920&h=1080  (desktop size)  ?style=ocean (Ocean layer, kit/ocean/)
//                   ?style=vellum (Vellum layer, kit/vellum/)  ?style=haze (Haze layer, kit/haze/)
//                   ?style=blueocean (Blue Ocean layer, kit/blueocean/)  ?style=tokamak (Tokamak layer, kit/tokamak/)

const KIT_ROOT = new URL("..", import.meta.url);           // plasma-mockups/
const ICON_ROOT = new URL("assets/icons/breeze/", KIT_ROOT);
const EXTRA_ICON_ROOT = new URL("assets/icons/extra/", KIT_ROOT);
const OCEAN_ICON_ROOT = new URL("assets/icons/ocean/", KIT_ROOT);

const pending = new Set();
function track(p) { pending.add(p); p.finally(() => pending.delete(p)); return p; }

// ---- page setup -----------------------------------------------------------------------
const params = new URLSearchParams(location.search);
const html = document.documentElement;
if (params.get("scheme")) html.dataset.scheme = params.get("scheme");
if (!html.dataset.scheme) html.dataset.scheme = "light";
// ?style=ocean: KDE's Ocean design (kit/ocean/ocean.css on top of the Breeze kit, Ocean icons first).
// The layer is loaded before anything else runs, so elements that read CSS values see Ocean's.
const OCEAN = params.get("style") === "ocean";
// ?style=vellum: the Vellum design (kit/vellum/vellum.css on top of the Breeze kit, Breeze icons).
const VELLUM = params.get("style") === "vellum";
// ?style=haze: the Haze design (kit/haze/haze.css: Breeze refined, with blur-behind translucency).
const HAZE = params.get("style") === "haze";
// ?style=blueocean: the 2020 VDG "Blue Ocean" Breeze proposal (kit/blueocean/blueocean.css, Breeze icons).
const BLUEOCEAN = params.get("style") === "blueocean";
// ?style=tokamak: the Tokamak design (kit/tokamak/tokamak.css: Breeze in four materials, pastel, frosted glass, veil, glaze).
const TOKAMAK = params.get("style") === "tokamak";
const LAYER = OCEAN ? "ocean" : VELLUM ? "vellum" : HAZE ? "haze" : BLUEOCEAN ? "blueocean" : TOKAMAK ? "tokamak" : null;
if (LAYER) {
  html.dataset.style = LAYER;
  await new Promise(resolve => {
    const link = document.createElement("link");
    link.rel = "stylesheet"; link.href = new URL(`kit/${LAYER}/${LAYER}.css`, KIT_ROOT).href;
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
        // Haze: KWin's blur-behind. A page in an iframe can't blur what lies behind the iframe, so the
        // embedding page puts a blurring layer under the embedded window, shaped like it; the window's
        // translucent areas then show the wallpaper and the windows under it, blurred.
        const win = (HAZE || TOKAMAK) && doc.querySelector(".k-window");
        if (win) {
          const r = win.getBoundingClientRect(), at = v => off + (v - off) * scale;
          const back = document.createElement("div");
          back.className = "k-embed-backdrop";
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

// ---- Tokamak: where each window's header and footer end ------------------------------------------
// A Tokamak window is B (frosted glass) at the top and bottom and A (solid pastel) in between. The frame
// paints both (kit/tokamak/frame.css) from --tk-head and --tk-foot, measured here: the header runs from the
// title bar down through every header-like bar that starts where the previous one ends (menu bar, tool
// bars, Kirigami page headers side by side, a document tab bar), as long as together they span the
// window; the footer is the same from the bottom (status bars, footers, button rows).
const TK_HEAD = ".cs-header, .k-toolbar, .k-menubar, .k-pageheader, .k-navtabbar, .k-tabbar.document, .elisa .headerbar, [data-tk-head]";
const TK_FOOT = ".k-statusbar, .footer, .bottom, .ss-footer, [data-tk-foot]";
function tokamakZones() {
  for (const win of document.querySelectorAll(".k-window")) {
    const wr = win.getBoundingClientRect();
    if (!wr.width) continue;
    const rects = sel => [...win.querySelectorAll(sel)].filter(el => el.closest(".k-window") === win && !el.closest(".k-menu, [data-tk-skip]"))
      .map(el => el.getBoundingClientRect()).filter(r => r.width > 0 && r.height > 0);
    const covers = band => {
      const xs = band.map(r => [Math.max(r.left, wr.left), Math.min(r.right, wr.right)]).sort((a, b) => a[0] - b[0]);
      let total = 0, end = -Infinity;
      for (const [l, r] of xs) { if (r <= end) continue; total += r - Math.max(l, end); end = r; }
      return total >= wr.width * 0.9;
    };
    const tb = win.querySelector(":scope > .k-titlebar");
    let head = tb ? tb.getBoundingClientRect().bottom - wr.top : 0;
    const heads = rects(TK_HEAD);
    for (let grew = true; grew;) {
      grew = false;
      const band = heads.filter(r => r.top - wr.top <= head + 1.5 && r.bottom - wr.top > head + .5);
      if (band.length && covers(band)) {
        const next = Math.max(...band.map(r => r.bottom - wr.top));
        if (next > head + .5) { head = next; grew = true; }
      }
    }
    let foot = 0;
    const foots = rects(TK_FOOT);
    for (let grew = true; grew;) {
      grew = false;
      const band = foots.filter(r => wr.bottom - r.bottom <= foot + 1.5 && wr.bottom - r.top > foot + .5);
      if (band.length && covers(band)) {
        const next = Math.max(...band.map(r => wr.bottom - r.top));
        if (next > foot + .5) { foot = next; grew = true; }
      }
    }
    // Containers that paint their own opaque background across a zone edge (a side bar running up into the
    // header, an app's root) would hide the frame's B: their paint stops at the edges.
    const bodyTop = head, bodyBottom = wr.height - foot;
    for (const el of win.querySelectorAll("*")) {
      if (el.closest(".k-window") !== win || el.closest(".k-titlebar, .k-menu, [data-tk-skip]")) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 60 || r.height < 4) continue;
      const top = r.top - wr.top, bottom = r.bottom - wr.top;
      const cutTop = top < bodyTop - 1 && bottom > bodyTop + 2, cutBottom = foot && top < bodyBottom - 2 && bottom > bodyBottom + 1;
      if (!cutTop && !cutBottom) continue;
      const cs = getComputedStyle(el), m = cs.backgroundColor.match(/[\d.]+/g);
      if (!m || (m.length > 3 && +m[3] < .5) || cs.backgroundImage !== "none") continue;
      const a = cutTop ? bodyTop - top : 0, b = cutBottom ? bodyBottom - top : r.height;
      el.style.setProperty("background", `linear-gradient(to bottom, transparent ${a}px, ${cs.backgroundColor} ${a}px ${b}px, transparent ${b}px)`, "important");
    }
    win.style.setProperty("--tk-head", head + "px");
    win.style.setProperty("--tk-foot", foot + "px");
    win.style.setProperty("--tk-foot-line", foot ? "1px" : "0px");
  }
}

// ---- readiness for the renderer -------------------------------------------------------------
async function settle() {
  await document.fonts.ready;
  for (let i = 0; i < 50 && pending.size; i++) await Promise.allSettled([...pending]);
  if (OCEAN || VELLUM || HAZE || BLUEOCEAN || TOKAMAK) {
    oceanLayout();
    for (let i = 0; i < 50 && pending.size; i++) await Promise.allSettled([...pending]);
  }
  if (TOKAMAK) tokamakZones();
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
}
window.kitReady = new Promise(resolve => {
  const go = () => settle().then(resolve);
  if (document.readyState === "complete") go(); else window.addEventListener("load", go);
});

export { resolveIcon };
