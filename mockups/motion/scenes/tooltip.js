// Tooltips of two tasks: each grows out of the task it describes and goes back into it.
import { morph, pointer } from "../motion.js?v=1798125208";
const HOVER = 760, NEXT = 2040, LEAVE = 3100, DELAY = 240;
const TIPS = [["Dolphin", "Home", "../apps/dolphin/icons.html", 2, 2], ["Konsole", "~ : bash", "../apps/konsole/ls.html", 3, 40]];
export default {
  title: "Tooltips", length: 3700, slow: [980, 1340],
  markup: () => `<p-panel floating tasks="plasmadiscover, org.kde.dolphin:running, utilities-terminal:running, kate" clock="3:30 PM|12/24/26"></p-panel>
    ${TIPS.map(([name, sub, src, n, x]) => `<div class="task-tooltip p-surface" anchor=".p-task:nth-child(${n} of .p-task)" style="left:${x}px;bottom:60px">
      <div class="head"><div class="col grow"><div class="k-heading l3">${name}</div><div class="sub">${sub}</div></div><span class="p-toolbutton icon-only"><k-icon name="window-close" size="22"></k-icon></span></div>
      <div class="preview"><k-embed src="${src}" x="58" y="8" w="640" h="480" tiled scale="0.26"></k-embed></div>
    </div>`).join("")}`,
  setup(root) {
    const panel = root.querySelector("p-panel"), tasks = panel.querySelectorAll(".p-task"); panel.style.zIndex = 6;
    const on = [[HOVER, NEXT], [NEXT, LEAVE]];
    const tips = [...root.querySelectorAll(".task-tooltip")].map((el, i) => {
      const task = tasks[i + 1], [a, b] = on[i];
      return { task, a, b, ...morph(root, el, task, [[a + DELAY, 1, 240], [b, 0, 160]]) };
    });
    const move = pointer(root, [[0, 420, 420], [200, 420, 420], [800, ...tips[0].center], [1900, ...tips[0].center], [2100, ...tips[1].center], [3000, ...tips[1].center], [3400, 420, 420]]);
    return t => {
      for (const { task, a, b, draw } of tips) { draw(t); task.classList.toggle("hover", t >= a && t < b); }
      move(t);
    };
  },
};
