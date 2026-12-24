// A quick, short three-finger swipe to the next desktop, then another one: the release speed decides too, not only the
// distance, and the spring starts with it.
import { spring, linear, clamp, wallpapers } from "../motion.js?v=1798119414";
const W = 880, GAP = 45, STEP = W + GAP;
// fingers: [start, end, how far as a part of a desktop]: a flick of 90ms over 20%
const FLICKS = [[700, 790, .2], [2300, 2390, .2]];
export default {
  title: "Flicking to the next desktop", length: 4000, slow: [650, 1450],
  markup: () => `
    <div class="desks" style="position:absolute;inset:0">
      ${["../apps/dolphin/icons.html", "../apps/konsole/ls.html", "../apps/kate/editor.html"].map((s, i) => `<div style="position:absolute;top:0;bottom:0;width:${W}px;left:${i * STEP}px" class="p-desk"><k-embed src="${s}" x="${[150, 190, 110][i]}" y="${[60, 90, 50][i]}" w="${[580, 520, 660][i]}" h="${[440, 380, 470][i]}"></k-embed></div>`).join("")}
    </div>
    <p-panel floating tasks="org.kde.dolphin:running, utilities-terminal:running, kate:running" clock="3:30 PM|12/24/26"></p-panel>
    <div class="pad" style="position:absolute;right:18px;bottom:74px;width:190px;height:112px;border-radius:14px;background:rgb(20 24 34/.86);box-shadow:inset 0 0 0 1px rgb(255 255 255/.16)"><div class="fingers" style="position:absolute;left:0;top:0">${[0, 1, 2].map(i => `<i style="position:absolute;left:${i * 24}px;top:${[8, 0, 6][i]}px;width:18px;height:18px;border-radius:50%;background:#fff"></i>`).join("")}</div></div>`,
  setup(root) {
    wallpapers(root, ".p-desk");
    const desks = root.querySelector(".desks"), fingers = root.querySelector(".fingers");
    // speed grows during the flick, as a real one
    const travel = ([a, b, d], t) => d * linear((t - a) / (b - a)) ** 1.5;
    const speed = ([a, b, d]) => 1.5 * d / (b - a);
    let base = 0; const parts = [];
    for (const f of FLICKS) {
      const to = base + 1, at = base + f[2];
      const track = spring([[0, at], [f[1], to, 380, speed(f)]]);
      parts.push({ f, base, track }); base = to;
    }
    return t => {
      let pos = 0;
      for (const { f, base, track } of parts) if (t >= f[0]) pos = t < f[1] ? base + travel(f, t) : track(t);
      desks.style.transform = `translateX(${-pos * STEP}px)`;
      const f = FLICKS.findLast(f => t >= f[0] - 220) || FLICKS[0], p = travel(f, t);
      fingers.style.transform = `translate(${112 - p / .2 * 60}px, 42px)`;
      fingers.style.opacity = Math.min(clamp((t - f[0] + 220) / 120), 1 - clamp((t - f[1]) / 120)) * .92;
    };
  },
};
