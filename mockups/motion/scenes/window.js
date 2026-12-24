// Launching Dolphin from the panel, then minimizing it: both use the same path between the task and the window; opening is
// the way out, minimizing the way back.
import { spring, mix, clamp, pointer, veils } from "../motion.js?v=1798119414";
const CLICK = 800, SHOWN = 1000, MIN = 2600;
export default {
  title: "Opening and minimizing a window", length: 3700, slow: [960, 1340],
  markup: () => `<k-embed src="../apps/dolphin/icons.html" x="150" y="50" w="640" h="450"></k-embed>
    <p-panel floating tasks="plasmadiscover, org.kde.dolphin, utilities-terminal, kate" clock="3:30 PM|12/24/26"></p-panel>`,
  setup(root) {
    const rr = root.getBoundingClientRect(), panel = root.querySelector("p-panel"), task = panel.querySelectorAll(".p-task")[1], embed = root.querySelector("k-embed");
    panel.style.zIndex = 5;
    const w = { x: 150, y: 50, w: 640, h: 450 }, i = task.querySelector("k-icon").getBoundingClientRect(), o = { x: i.left - rr.left, y: i.top - rr.top, w: i.width, h: i.height };
    const dx = o.x + o.w / 2 - w.x - w.w / 2, dy = o.y + o.h / 2 - w.y - w.h / 2;
    embed.style.transformOrigin = `${32 + w.w / 2}px ${32 + w.h / 2}px`;
    const min = [150 + w.w - 78, 50 + 14];
    const move = pointer(root, [[0, 420, 420], [200, 420, 420], [700, o.x + 16, o.y + 16], [1500, o.x + 16, o.y + 16], [2300, ...min]], [CLICK, MIN]);
    const go = spring([[0, 0], [SHOWN, 1, 320], [MIN, 0, 260]]), lead = spring([[0, 0], [SHOWN, 1, 270], [MIN, 0, 300]]), around = veils(embed);
    return t => {
      const a = go(t), v = lead(t), p = clamp(Math.min(a, v) * 2.2);
      const x = dx * (1 - a), y = dy * (1 - v), sx = mix(o.w / w.w, 1, a), sy = mix(o.h / w.h, 1, v);
      around(a ** 2);
      embed.style.visibility = p > .004 ? "" : "hidden"; embed.style.opacity = p;
      embed.style.transform = `translate(${x}px, ${y}px) scale(${sx}, ${sy})`;
      task.classList.toggle("active", t >= SHOWN && t < MIN); task.classList.toggle("minimized", t >= MIN);
      task.classList.toggle("hover", t > 650 && t < 1700);
      move(t);
    };
  },
};
