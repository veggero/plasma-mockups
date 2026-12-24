// Opening Audio Volume, then the calendar, then closing it: a popup grows out of its button and goes back into it,
// and it leaves faster than it came.
import { morph, pointer } from "../motion.js?v=1798125208";
const EVENTS = { volume: [[800, 1], [2300, 0]], calendar: [[2300, 1], [3900, 0]] };
export default {
  title: "Opening popups from the panel", length: 4600, slow: [760, 1200],
  markup: () => `<k-embed src="../apps/dolphin/icons.html" x="40" y="26" w="640" h="470"></k-embed>
    <p-tray-popup page="volume"></p-tray-popup>
    <p-calendar-popup today="24"></p-calendar-popup>
    <p-panel floating tasks="org.kde.dolphin:running, utilities-terminal, kate" clock="3:30 PM|12/24/26"></p-panel>`,
  setup(root) {
    const panel = root.querySelector("p-panel"); panel.style.zIndex = 5;
    const [volume, calendar] = [["volume", "p-tray-popup", ".p-tray .item:nth-child(2)"], ["calendar", "p-calendar-popup", ".p-clock"]].map(([k, el, button]) => {
      const [[open], [close]] = EVENTS[k];
      const b = panel.querySelector(button), m = morph(root, root.querySelector(el), b, [[open, 1, 240], [close, 0, 160]]);
      return { center: m.center, draw: t => { const open = m.draw(t); b.classList.toggle("expanded", open); return open; } };
    });
    // the tray's arrow points down while one of its applets is open
    const up = panel.querySelector(".arrow k-icon"), down = up.cloneNode(true); down.setAttribute("name", "arrow-down"); up.after(down);
    const v = volume.center, c = calendar.center;
    const move = pointer(root, [[0, 520, 380], [200, 520, 380], [700, ...v], [1600, ...v], [2150, ...c]], [800, 2300, 3900]);
    return t => {
      const open = volume.draw(t); calendar.draw(t);
      up.style.display = open ? "none" : ""; down.style.display = open ? "" : "none";
      move(t);
    };
  },
};
