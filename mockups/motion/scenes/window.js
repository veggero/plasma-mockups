// Launching Dolphin from the panel, then minimizing it: both use the same path between the task and the window; opening is
// the way out, minimizing the way back.
import { morph, pointer } from "../motion.js?v=1798128060";
const CLICK = 800, SHOWN = 1000, MIN = 2600;
export default {
  title: "Opening and minimizing a window", length: 3700, slow: [960, 1340],
  markup: () => `<k-embed src="../apps/dolphin/icons.html" x="150" y="50" w="640" h="450"></k-embed>
    <p-panel floating tasks="plasmadiscover, org.kde.dolphin, utilities-terminal, kate" clock="3:30 PM|12/24/26"></p-panel>`,
  setup(root) {
    const rr = root.getBoundingClientRect(), panel = root.querySelector("p-panel"), task = panel.querySelectorAll(".p-task")[1], embed = root.querySelector("k-embed");
    panel.style.zIndex = 5;
    const dolphin = morph(root, embed, task.querySelector("k-icon"), [[SHOWN, 1, 300], [MIN, 0, 240]], { margin: 32, shadow: embed.querySelector(".k-embed-backdrop"), bottom: panel.getBoundingClientRect().top - rr.top });
    const at = dolphin.center, min = [150 + 640 - 78, 50 + 14];
    const move = pointer(root, [[0, 420, 420], [200, 420, 420], [700, ...at], [1500, ...at], [2300, ...min]], [CLICK, MIN]);
    return t => {
      dolphin.draw(t);
      task.classList.toggle("active", t >= SHOWN && t < MIN); task.classList.toggle("minimized", t >= MIN);
      task.classList.toggle("hover", t > 650 && t < 1700);
      move(t);
    };
  },
};
