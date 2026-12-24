// The launcher clicked again while it is still opening, and once more while it is closing: each time the popup turns around
// from where it is, at the speed it has.
import { morph, pointer } from "../motion.js?v=1798127249";
const CLICKS = [800, 900, 1000, 2700];
export default {
  title: "A popup that turns around", length: 3400, slow: [780, 1300],
  markup: () => `<p-kickoff page="favorites" data="rig" marks="side:all=dim"></p-kickoff>
    <p-panel floating tasks="org.kde.dolphin, utilities-terminal, kate" clock="3:30 PM|12/24/26"></p-panel>`,
  setup(root) {
    const panel = root.querySelector("p-panel"); panel.style.zIndex = 5;
    const button = panel.querySelector(".p-kickoff"), kickoff = morph(root, root.querySelector("p-kickoff"), button, CLICKS.map((t, i) => i % 2 ? [t, 0, 160] : [t, 1, 240]));
    const move = pointer(root, [[0, 420, 420], [200, 420, 420], [700, ...kickoff.center]], CLICKS);
    return t => { button.classList.toggle("expanded", kickoff.draw(t)); move(t); };
  },
};
