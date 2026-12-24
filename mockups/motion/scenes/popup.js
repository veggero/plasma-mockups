// Opening Audio Volume, then the calendar, then closing it: a popup grows out of its button and goes back into it (as in
// KWin MR 10458), driven by a spring so it can turn around at any moment, and it leaves faster than it came.
import { spring, mix, clamp, pointer, veils } from "../motion.js?v=1798119414";
const EVENTS = { volume: [[800, 1], [2300, 0]], calendar: [[2300, 1], [3900, 0]] };
export default {
  title: "Opening popups from the panel", length: 4600, slow: [760, 1200],
  markup: () => `<k-embed src="../apps/dolphin/icons.html" x="40" y="26" w="640" h="470"></k-embed>
    <p-tray-popup page="volume"></p-tray-popup>
    <p-calendar-popup today="24"></p-calendar-popup>
    <p-panel floating tasks="org.kde.dolphin:running, utilities-terminal, kate" clock="3:30 PM|12/24/26"></p-panel>`,
  setup(root) {
    const rr = root.getBoundingClientRect(), rel = e => { const r = e.getBoundingClientRect(); return { x: r.left - rr.left, y: r.top - rr.top, w: r.width, h: r.height }; };
    const panel = root.querySelector("p-panel"); panel.style.zIndex = 5;
    const parts = [["volume", "p-tray-popup", ".p-tray .item:nth-child(2)"], ["calendar", "p-calendar-popup", ".p-clock"]].map(([k, pop, btn]) => {
      const el = root.querySelector(pop), b = panel.querySelector(btn), f = rel(el), o = rel(b), ev = EVENTS[k];
      // the start: a small copy of the popup as wide as its button, on the popup's side next to it
      const cx = o.x + o.w / 2, w = Math.min(o.w, f.w), from = { x: clamp(cx - w / 2, f.x, f.x + f.w - w), y: f.y + f.h * (1 - w / f.w), s: w / f.w };
      return { el, b, f, o, ev, from, around: veils(el), grow: spring([[0, 0], [ev[0][0], 1, 240], [ev[1][0], 0, 160]]) };
    });
    // the tray's arrow points down while one of its applets is open
    const up = panel.querySelector(".arrow k-icon"), down = up.cloneNode(true); down.setAttribute("name", "arrow-down"); up.after(down);
    const c = p => [p.o.x + p.o.w / 2, p.o.y + p.o.h / 2], [v, k] = parts;
    const move = pointer(root, [[0, 520, 380], [200, 520, 380], [700, ...c(v)], [1600, ...c(v)], [2150, ...c(k)]], [800, 2300, 3900]);
    return t => {
      for (const { el, b, f, ev, from, around, grow } of parts) {
        const p = grow(t);
        b.classList.toggle("expanded", t >= ev[0][0] && t < ev[1][0]);
        around(p ** 2);
        el.style.visibility = p > .01 ? "" : "hidden"; el.style.opacity = clamp(p * 1.6);
        el.style.transformOrigin = "0 0"; el.style.transform = `translate(${mix(from.x - f.x, 0, p)}px, ${mix(from.y - f.y, 0, p)}px) scale(${mix(from.s, 1, p)})`;
      }
      const open = v.b.classList.contains("expanded"); up.style.display = open ? "none" : ""; down.style.display = open ? "" : "none";
      move(t);
    };
  },
};
