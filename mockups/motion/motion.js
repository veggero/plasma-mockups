// Motion mockups: a scene is drawn as a pure function of time, so tools/clip.py can film it frame by frame.
// clip.html?style=tokamak&w=880&h=640&scene=<name> plays one.

// cubic-bezier(x1, y1, x2, y2) as a function of 0..1
export const bezier = (x1, y1, x2, y2) => x => {
  if (x <= 0) return 0; if (x >= 1) return 1;
  let lo = 0, hi = 1, u = x;
  const at = (a, b, u) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3;
  for (let i = 0; i < 30; i++) { u = (lo + hi) / 2; at(x1, x2, u) < x ? lo = u : hi = u; }
  return at(y1, y2, u);
};
export const linear = x => Math.min(1, Math.max(0, x));
export const mix = (a, b, p) => a + (b - a) * p;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// A value that changes target over time. steps: [[ms, target, settle?, speed?], ...], the first one is where it starts.
// spring: critically damped (never overshoots from rest), keeps its speed when the target changes.
// settle: ms until it is within 1% of the way. A step may give its own speed in units/ms, e.g. from a finger.
export const spring = (steps, settle) => t => {
  const w0 = s => 6.64 / s;   // (1 + wt) e^-wt = .01
  let v = steps[0][1], s = 0;
  for (let i = 1; i < steps.length; i++) {
    const [at, to, set = settle, speed] = steps[i]; if (t < at) break;
    if (speed !== undefined) s = speed;
    const w = w0(set), dt = Math.min(t, steps[i + 1]?.[0] ?? Infinity) - at, x = v - to, b = s + w * x, e = Math.exp(-w * dt);
    v = to + (x + b * dt) * e; s = (b - w * (x + b * dt)) * e;
  }
  return v;
};

// ---- small things scenes use ------------------------------------------------------------------------------------
export const html = (parent, markup) => { const t = document.createElement("template"); t.innerHTML = markup.trim(); const n = t.content.firstElementChild; parent.append(n); return n; };
const ARROW = `<path d="m3.93 2.75a.9.9 0 0 0 -.362.072.93.93 0 0 0 -.568.73l.002 16.497a1 1 0 0 0 1.299.865l3.076-1.273 1.697 2.27a2.265 2.265 0 0 0 4.092-1.696l-.402-2.805 3.074-1.275q.135-.068.248-.18a1 1 0 0 0 .059-1.35l-11.663-11.665a.92.92 0 0 0 -.552-.189" fill="#fff"/><path d="m4 3.873-.004 15.977 3.352-1.766 2.271 2.73a1.402 1.402 0 0 0 2.389-.988l-.326-3.539 3.619-1.119z"/>`;
// the pointer; path: [[ms, x, y], ...], clicks: [ms, ...] shown as a ring; returns where it is
export function pointer(root, path, clicks = []) {
  const p = html(root, `<div style="position:absolute;left:0;top:0;z-index:99999;pointer-events:none"><i style="position:absolute;left:-16px;top:-16px;width:32px;height:32px;border-radius:50%;box-sizing:border-box;border:2.5px solid #fff;box-shadow:0 0 0 1px rgb(0 0 0/.35)"></i><svg viewBox="0 0 32 32" style="position:absolute;left:-4px;top:-4px;width:32px;height:32px;filter:drop-shadow(0 1px 1.5px rgb(0 0 0/.4))">${ARROW}</svg></div>`);
  const ring = p.firstElementChild, ease = bezier(.4, 0, .2, 1);
  return t => {
    let i = path.findIndex(s => s[0] > t); if (i < 0) i = path.length;
    const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i)], q = b[0] > a[0] ? ease((t - a[0]) / (b[0] - a[0])) : 1;
    const at = [mix(a[1], b[1], q), mix(a[2], b[2], q)]; p.style.transform = `translate(${at[0]}px, ${at[1]}px)`;
    const c = clicks.filter(c => c <= t).at(-1), d = c === undefined ? 1 : clamp((t - c) / 320);
    ring.style.opacity = d < 1 ? 1 - d : 0; ring.style.transform = `scale(${.35 + .65 * d})`;
    return at;
  };
}
// Tokamak's veil around an element (kit.js puts it right before it): returns how strongly it shows, 0..1
export const veils = el => {
  const v = []; for (let e = el.previousElementSibling; e?.classList.contains("tk-veil"); e = e.previousElementSibling) v.push(e);
  return o => v.forEach(e => { e.style.opacity = o; e.style.visibility = o > .01 ? "" : "hidden"; });
};
// the desktop's wallpaper on each of these elements instead of on the screen (desktops that move)
export function wallpapers(root, selector) {
  const { backgroundImage, backgroundSize, backgroundPosition } = getComputedStyle(root);
  root.querySelectorAll(selector).forEach(d => Object.assign(d.style, { backgroundImage, backgroundSize, backgroundPosition }));
  root.style.background = "#0b0d12"; root.style.overflow = "hidden";
}
// Progress on two axes, as { x, y }: the vertical one leads, taking LEAD of the time, so what moves on both draws an arc;
// on the way back the horizontal one does, along the same arc. steps: [[ms, 1 or 0, settle], ...]
export const LEAD = .6;
export function arc(steps) {
  const axis = lead => spring([[0, 0], ...steps.map(([at, to, set]) => [at, to, lead === !!to ? set * LEAD : set])]);
  const x = axis(false), y = axis(true);
  return t => ({ x: x(t), y: y(t) });
}
// Something that grows out of what opens it, as in KWin MR 10458: it starts next to it as a small copy as wide as it, and its
// edges go to their places, each at the speed of its axis. When this box has other proportions than the content, half of the
// difference is squeezed and half is cropped, on the side away from the origin.
// origin: an element, or { x, y, w, h } on the screen; margin: around the thing in its element (k-embed: 32); shadow: the element that has its shadow; bottom: where it starts
export function morph(root, el, origin, steps, { margin = 0, shadow = el, bottom } = {}) {
  const rr = root.getBoundingClientRect(), rel = e => { const r = e.getBoundingClientRect(); return { x: r.left - rr.left, y: r.top - rr.top, w: r.width, h: r.height }; };
  const e = rel(el), f = { x: e.x + margin, y: e.y + margin, w: e.w - 2 * margin, h: e.h - 2 * margin }, o = origin instanceof Element ? rel(origin) : origin, around = veils(el), go = arc(steps);
  const cx = o.x + o.w / 2, w = Math.min(o.w, f.w), h = w * f.h / f.w, x0 = bottom === undefined ? clamp(cx - w / 2, f.x, f.x + f.w - w) : cx - w / 2, cy = o.y + o.h / 2, y0 = bottom === undefined ? clamp(cy - h / 2, f.y, f.y + f.h - h) : bottom - h;
  const fx = clamp((cx - f.x) / f.w), fy = clamp((cy - f.y) / f.h), look = getComputedStyle(shadow), radius = parseFloat(look.borderTopLeftRadius) || 0;
  // the shadow lies under the box, not under the cropped content
  const under = html(root, `<div style="position:absolute;pointer-events:none"></div>`); el.before(under);
  under.style.boxShadow = look.boxShadow.split(/,(?![^(]*\))/).filter(s => !s.includes("inset")).join(","); under.style.zIndex = getComputedStyle(el).zIndex;
  el.style.transformOrigin = `${margin}px ${margin}px`;
  return { center: [cx, cy], draw(t) {
    const p = go(t), L = mix(x0, f.x, p.x), R = mix(x0 + w, f.x + f.w, p.x), T = mix(y0, f.y, p.y), B = mix(y0 + h, f.y + f.h, p.y), bw = R - L, bh = B - T;
    const s = Math.min(1, Math.max(bw / f.w, bh / f.h)), sx = s * Math.sqrt(Math.min(1, bw / (f.w * s))), sy = s * Math.sqrt(Math.min(1, bh / (f.h * s)));
    const x = L + (bw - f.w * sx) * fx, y = T + (bh - f.h * sy) * fy, r = radius * s, shown = p.y > .01;
    const cut = v => Math.max(0, v) + margin;
    el.style.transform = `translate(${x - f.x}px, ${y - f.y}px) scale(${sx}, ${sy})`;
    el.style.clipPath = `inset(${cut((T - y) / sy)}px ${cut((x + f.w * sx - R) / sx)}px ${cut((y + f.h * sy - B) / sy)}px ${cut((L - x) / sx)}px round ${r / sx}px / ${r / sy}px)`;
    Object.assign(under.style, { left: L + "px", top: T + "px", width: bw + "px", height: bh + "px", borderRadius: r + "px" });
    for (const n of [el, under]) { n.style.opacity = clamp(p.y * 2); n.style.visibility = shown ? "" : "hidden"; }
    around(clamp(Math.min(p.x, p.y)) ** 2);
    return steps.findLast(x => t >= x[0])?.[1] === 1;
  } };
}
// a touchpad with n fingers on it (.pad > .fingers)
export const touchpad = n => `<div class="pad" style="position:absolute;right:18px;bottom:74px;width:190px;height:112px;border-radius:14px;background:rgb(20 24 34/.86);box-shadow:inset 0 0 0 1px rgb(255 255 255/.16)"><div class="fingers" style="position:absolute;left:0;top:0">${[8, 0, 6, 14].slice(0, n).map((y, i) => `<i style="position:absolute;left:${i * 24}px;top:${y}px;width:18px;height:18px;border-radius:50%;background:#fff"></i>`).join("")}</div></div>`;
