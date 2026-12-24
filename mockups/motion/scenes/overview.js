// Four fingers into the Overview: a short, slow swipe goes back when the fingers lift, a longer one completes.
import { spring, linear, mix, clamp, veils, wallpapers, touchpad } from "../motion.js?v=1798122044";
const W = 880, H = 640, S = .7, CARD = { x: (W - W * S) / 2, y: 150 }, K = 120 / W;
// fingers: [start, end, how far as a part of the whole way, where it goes after them]
const SWIPES = [[700, 1250, .2, 0], [2300, 2800, .4, 1]];
// windows on the desktop, and in the Overview: [x, y, scale]
const WINDOWS = [["../apps/konsole/ls.html", 330, 110, 480, 360, 461, 236, .56, "~ : bash — Konsole", "utilities-terminal"], ["../apps/dolphin/icons.html", 60, 60, 520, 400, 150, 234, .52, "Home — Dolphin", "org.kde.dolphin"]];
export default {
  title: "Opening the Overview", length: 4000, slow: [2550, 3150],
  markup: () => `<div class="overview"><div class="desktops" style="left:50%">${[1, 2].map(n => `<div class="desktop ${n === 1 ? "current" : ""}"><div class="thumb wall preview" style="height:auto;aspect-ratio:${W}/${H};width:120px">${n === 1 ? WINDOWS.map(([src, x, y, w, h]) => `<k-embed src="${src}" x="${x * K}" y="${y * K}" w="${w}" h="${h}" scale="${K}"></k-embed>`).join("") : ""}</div><div class="label">Desktop ${n}</div></div>`).join("")}</div></div>
    <div class="card wall" style="position:absolute;inset:0;transform-origin:0 0"></div>
    ${WINDOWS.map(([src, x, y, w, h], i) => `<k-embed src="${src}" x="${x}" y="${y}" w="${w}" h="${h}" ${i ? "" : `active="false"`}></k-embed>`).join("")}
    <div class="overview caps" style="z-index:3;pointer-events:none">${WINDOWS.map(([, , , w, h, x, y, s, name, icon]) => `<div class="caption" style="left:${x + w * s / 2}px;top:${y + h * s - 24}px"><k-icon name="${icon}" size="48"></k-icon><span>${name}</span></div>`).join("")}</div>
    <p-panel floating tasks="org.kde.dolphin:active, utilities-terminal:running, kate" clock="3:30 PM|12/24/26"></p-panel>
    ${touchpad(4)}`,
  setup(root) {
    const caps = root.querySelector(".caps"), style = document.createElement("style"); style.textContent = ".caps::before, .caps::after { display: none }"; root.append(style);
    const pad = root.querySelector(".pad"); pad.style.zIndex = 6;
    wallpapers(root, ".wall");
    root.querySelectorAll(".thumb").forEach(e => e.style.backgroundSize = "cover");
    const card = root.querySelector(".card"), panel = root.querySelector("p-panel"), fingers = root.querySelector(".fingers"), embeds = [...root.querySelectorAll("p-screen > k-embed")];
    const around = veils(embeds[1]), radius = parseFloat(getComputedStyle(root).getPropertyValue("--tk-r-window")) || 9;
    embeds.forEach(e => e.style.transformOrigin = "32px 32px");
    const travel = ([a, b, d, to], t) => { const q = linear((t - a) / (b - a)); return d * (to ? q : 1 - (1 - q) ** 2); };
    const parts = SWIPES.map(s => ({ s, track: spring([[0, s[2]], [s[1], s[3], 350, s[3] ? s[2] / (s[1] - s[0]) : 0]]) }));
    return t => {
      const cur = parts.findLast(x => t >= x.s[0]), p = cur ? t < cur.s[1] ? travel(cur.s, t) : cur.track(t) : 0;
      card.style.transform = `translate(${CARD.x * p}px, ${CARD.y * p}px) scale(${mix(1, S, p)})`; card.style.borderRadius = radius * clamp(p * 6) / mix(1, S, p) + "px";
      card.style.boxShadow = `0 0 0 1px rgb(255 255 255 / ${.3 * p}), 0 18px 46px rgb(10 16 28 / ${.3 * p})`;
      embeds.forEach((e, i) => { const [, x, y, , , ox, oy, s] = WINDOWS[i]; e.style.transform = `translate(${(ox - x) * p}px, ${(oy - y) * p}px) scale(${mix(1, s, p)})`; });
      around(clamp(1 - p * 2)); caps.style.opacity = clamp(p * 2 - 1); root.querySelector(".desktops").style.opacity = clamp(p * 2 - 1);
      panel.style.opacity = clamp(1 - p * 2); panel.style.visibility = p < .5 ? "" : "hidden";
      const s = (SWIPES.findLast(s => t >= s[0] - 220) || SWIPES[0]);
      fingers.style.transform = `translate(50px, ${66 - travel(s, t) / .4 * 52}px)`;
      pad.style.opacity = Math.min(clamp((t - s[0] + 220) / 120), 1 - clamp((t - s[1]) / 120));
    };
  },
};
