// Connecting to another Wi-Fi network; a moment later one of the networks goes out of range. The network travels to its new
// place and the others make room; one that leaves fades out, then the gap closes.
import { spring, clamp, pointer } from "../motion.js?v=1798119414";
const PRESS = 900, DONE = 2000, GONE = 2900, ROW = 54, HEAD = 32;
const NETS = { home: ["Home", "↓ 1.2 MiB/s, ↑ 96 KiB/s"], guest: ["Home Guests", "WPA2-Personal"], library: ["Library", "WPA2-Personal"], studio: ["Studio", "WPA2-Personal"], hall: ["Town Hall", "Insecure"] };
// [from when, connected, available]
const ORDER = [[0, "home", ["guest", "library", "studio", "hall"]], [PRESS, "studio", ["home", "guest", "library", "hall"]], [GONE, "studio", ["home", "guest", "hall"]]];
export default {
  title: "A list that changes", length: 3900, slow: [860, 1300],
  markup: () => `<p-tray-popup page="network"></p-tray-popup>
    <p-panel floating expanded="network-wireless" tasks="org.kde.dolphin, utilities-terminal, kate" clock="3:30 PM|12/24/26"></p-panel>`,
  setup(root) {
    const rr = root.getBoundingClientRect(), body = root.querySelector(".body.network"), row0 = body.querySelector(".conn"), head0 = body.querySelector(".p-section-header");
    body.style.position = "relative";
    const pad = parseFloat(getComputedStyle(body).paddingLeft), place = e => Object.assign(e.style, { position: "absolute", left: pad + "px", right: pad + "px", top: 0 });
    const head1 = head0.cloneNode(true); head1.querySelector(".label").textContent = "Available"; body.append(head1); head1.style.transform = `translateY(${HEAD + ROW}px)`;
    const rows = Object.entries(NETS).map(([k, [name, sub]]) => {
      const el = row0.cloneNode(true), at = ORDER.map(([, on, list]) => on === k ? HEAD : list.includes(k) ? HEAD * 2 + ROW * (1 + list.indexOf(k)) : null);
      const text = el.querySelectorAll(".col > span"), btn = el.querySelector(".p-toolbutton, .tb") ?? el.children[2]; text[0].textContent = name;
      if (k === "hall") el.querySelector("k-icon").setAttribute("name", "network-wireless-100");
      const label = [...btn.querySelectorAll("*")].find(e => !e.children.length && e.textContent.trim() === "Disconnect");
      body.append(el); place(el); Object.assign(el.style, { height: "52px", borderRadius: "8px" });
      const y = spring([[0, at[0]], [PRESS, at[1], k === "studio" ? 300 : 260], [GONE + 90, at[2] ?? at[1], 240]]);
      return { k, el, at, sub: text[1], text: sub, btn, label, y };
    });
    row0.remove(); place(head0); place(head1);
    const s = rows.find(r => r.k === "studio"), b = s.btn.getBoundingClientRect(), bodyY = body.getBoundingClientRect().top - rr.top;
    const px = b.left - rr.left + b.width / 2, py = bodyY + s.at[0] + 27;
    const move = pointer(root, [[0, 300, 420], [200, 300, 420], [800, px, py], [1500, px, py], [2200, 330, 400]], [PRESS]);
    const gone = spring([[0, 0], [GONE, 1, 160]]);
    return t => {
      const step = ORDER.findLastIndex(o => t >= o[0]);
      for (const r of rows) {
        const on = ORDER[step][1] === r.k, leaves = r.at[2] === null, y = r.y(t);
        r.el.style.transform = `translateY(${y}px)`;
        const o = leaves ? 1 - gone(t) : 1;
        r.el.style.opacity = o; r.el.style.visibility = o > .004 ? "" : "hidden";
        if (leaves) r.el.style.transform += ` scale(${1 - .06 * (1 - o)})`;
        // what travels passes above the others
        const far = r.k === "studio" ? clamp(Math.abs(y - r.at[step]) / 40) : 0;
        r.el.style.zIndex = r.k === "studio" ? 2 : 1;
        r.el.style.background = far ? `color-mix(in srgb, var(--tk-a) ${100 * far}%, transparent)` : ""; r.el.style.boxShadow = far ? `0 0 0 1px color-mix(in srgb, var(--tk-divider) ${100 * far}%, transparent), 0 2px 10px rgb(20 40 80 / ${.22 * far})` : "";
        r.label.textContent = on ? "Disconnect" : "Connect";
        r.sub.textContent = on ? (r.k === "studio" && t < DONE ? "Connecting" : "↓ 1.2 MiB/s, ↑ 96 KiB/s") : r.k === "home" ? "WPA2-Personal" : r.text;
      }
      const h = rows.find(r => r.k === "home").y(t) - HEAD, over = clamp(Math.min(h, HEAD + ROW - h) / 16); head1.style.opacity = 1 - over;
      const hot = t > 740 && t < 1700 ? rows.find(r => Math.abs(r.y(t) - s.at[0]) < 27) : null;
      rows.forEach(r => r.el.classList.toggle("hover", r === hot));
      move(t);
    };
  },
};
