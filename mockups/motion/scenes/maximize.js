// Maximizing a window and restoring it: the edges travel, the vertical ones first, and what is in it is laid out at every step.
import { arc, mix, clamp, pointer, veils } from "../motion.js?v=1798128060";
const MAX = 900, BACK = 2500, W = 880, H = 640, PANEL = 46;
export default {
  title: "Maximizing and restoring a window", length: 3500, slow: [880, 1300],
  markup: () => `<k-embed src="../apps/dolphin/icons.html" x="130" y="70" w="580" h="420"></k-embed>
    <p-panel floating tasks="org.kde.dolphin:active, utilities-terminal, kate" clock="3:30 PM|12/24/26"></p-panel>`,
  setup(root) {
    const embed = root.querySelector("k-embed"), frame = embed.querySelector("iframe"), back = embed.querySelector(".k-embed-backdrop"), page = frame.contentDocument.documentElement;
    const win = page.querySelector(".k-window"), r = parseFloat(getComputedStyle(win).borderTopLeftRadius);
    const panel = root.querySelector("p-panel"), gap = W - panel.getBoundingClientRect().right + root.getBoundingClientRect().left;
    panel.style.zIndex = 5;
    const min = { x: 130, y: 70, w: 580, h: 420 }, max = { x: 0, y: 0, w: W, h: H - PANEL };
    const deco = win.querySelector(".k-deco-button.maximize"), b = deco.getBoundingClientRect(), glyph = deco.querySelector("path"), up = glyph.getAttribute("d");
    const button = f => [f.x + f.w - (32 + min.w - b.left - b.width / 2), f.y + b.top - 32 + b.height / 2];
    const move = pointer(root, [[0, 420, 540], [200, 420, 540], [780, ...button(min)], [1500, ...button(min)], [2300, ...button(max)]], [MAX, BACK]);
    const go = arc([[MAX, 1, 300], [BACK, 0, 240]]), around = veils(embed);
    return t => {
      const p = go(t), a = Math.min(p.x, p.y), f = Object.fromEntries("xywh".split("").map(k => [k, mix(min[k], max[k], "xw".includes(k) ? p.x : p.y)])), round = r * (1 - a);
      page.style.setProperty("--screen-w", f.w + 64 + "px"); page.style.setProperty("--screen-h", f.h + 64 + "px"); page.style.setProperty("--tk-r-window", round + "px");
      win.style.width = f.w + "px"; win.style.height = f.h + "px";
      frame.style.width = f.w + 64 + "px"; frame.style.height = f.h + 64 + "px";
      Object.assign(embed.style, { left: f.x - 32 + "px", top: f.y - 32 + "px", width: f.w + 64 + "px", height: f.h + 64 + "px" });
      Object.assign(back.style, { width: f.w + "px", height: f.h + "px", borderRadius: round + "px" });
      around(clamp(1 - a * 3));
      // the panel joins the edge of the screen under a maximized window
      const g = gap * (1 - a) + "px"; Object.assign(panel.style, { left: g, right: g, bottom: g, borderRadius: round + "px" });
      panel.style.setProperty("--tk-panel-r", round + "px"); panel.style.setProperty("--tk-panel-end", 5 + gap * a + "px");
      glyph.setAttribute("d", t >= MAX && t < BACK ? "M4.5 9 9 4.5 13.5 9 9 13.5Z" : up);
      move(t);
    };
  },
};
