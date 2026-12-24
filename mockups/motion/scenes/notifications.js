// Closing one of three notifications, then a new one arrives: one that leaves fades out, then the gap closes; for one that
// joins, the others make room, then it fades in.
import { spring, clamp, mix, pointer } from "../motion.js?v=1798122044";
const CLOSE = 900, JOIN = 2300, GAP = 12, BOTTOM = 72;
const LIST = [["Merkuro", "Dentist", "Tomorrow at 10:30", "org.kde.merkuro.calendar"], ["Discover", "Updates available", "12 packages can be updated", "plasmadiscover"], ["Dolphin", "Copying finished", "248 files copied to Backup Stick", "org.kde.dolphin"], ["Spectacle", "Screenshot saved", "Screenshot_20261224.png", "spectacle"]];
export default {
  title: "Notifications", length: 3500, slow: [860, 1300],
  markup: () => `${LIST.map(([app, sum, body, img]) => `<p-notification app="${app}" summary="${sum}" body="${body}" image="${img}" style="right:18px;bottom:${BOTTOM}px"></p-notification>`).join("")}
    <p-panel floating tasks="org.kde.dolphin, utilities-terminal, kate" clock="3:30 PM|12/24/26"></p-panel>`,
  setup(root) {
    const rr = root.getBoundingClientRect(), els = [...root.querySelectorAll("p-notification")], step = els[0].offsetHeight + GAP;
    // places from the bottom: the second one leaves, the last one joins
    const y = [spring([[0, 2], [CLOSE + 90, 1, 240], [JOIN, 2, 240]]), () => 1, spring([[0, 0], [JOIN, 1, 240]]), () => 0];
    const gone = spring([[0, 0], [CLOSE, 1, 160]]), come = spring([[0, 0], [JOIN + 90, 1, 240]]), shown = [() => 1, t => 1 - gone(t), () => 1, come];
    const x = els[1].querySelector(".p-toolbutton"), r = x.getBoundingClientRect(), at = [r.left - rr.left + r.width / 2, r.top - rr.top + r.height / 2 - step];
    const move = pointer(root, [[0, 420, 420], [200, 420, 420], [780, ...at], [1400, ...at], [2100, 420, 380]], [CLOSE]);
    return t => {
      els.forEach((e, i) => {
        const o = clamp(shown[i](t));
        e.style.transform = `translateY(${-y[i](t) * step}px) scale(${mix(.94, 1, o)})`; e.style.opacity = o; e.style.visibility = o > .004 ? "" : "hidden";
      });
      x.classList.toggle("hover", t > 720 && t < CLOSE);
      move(t);
    };
  },
};
