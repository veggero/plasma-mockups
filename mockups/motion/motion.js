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
// the pointer; path: [[ms, x, y], ...], clicks: [ms, ...] shown as a ring
export function pointer(root, path, clicks = []) {
  const p = html(root, `<div style="position:absolute;left:0;top:0;z-index:99999;pointer-events:none"><i style="position:absolute;left:-16px;top:-16px;width:32px;height:32px;border-radius:50%;box-sizing:border-box;border:2.5px solid #fff;box-shadow:0 0 0 1px rgb(0 0 0/.35)"></i><svg viewBox="0 0 32 32" style="position:absolute;left:-4px;top:-4px;width:32px;height:32px;filter:drop-shadow(0 1px 1.5px rgb(0 0 0/.4))">${ARROW}</svg></div>`);
  const ring = p.firstElementChild, ease = bezier(.4, 0, .2, 1);
  return t => {
    let i = path.findIndex(s => s[0] > t); if (i < 0) i = path.length;
    const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i)], q = b[0] > a[0] ? ease((t - a[0]) / (b[0] - a[0])) : 1;
    p.style.transform = `translate(${mix(a[1], b[1], q)}px, ${mix(a[2], b[2], q)}px)`;
    const c = clicks.filter(c => c <= t).at(-1), d = c === undefined ? 1 : clamp((t - c) / 320);
    ring.style.opacity = d < 1 ? 1 - d : 0; ring.style.transform = `scale(${.35 + .65 * d})`;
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
