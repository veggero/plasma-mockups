// From the system tray's overview to one of its applets and back: the pages move in the popup, its header area stays.
import { spring, clamp, pointer } from "../motion.js?v=1798127249";
const IN = 900, BACK = 2500, SHIFT = 72;
const DRIVES = [["drive-removable-media-usb", "Backup Stick", "18.2 GiB free of 32 GiB", "media-eject", "Eject"], ["drive-harddisk", "Photos", "210 GiB free of 1 TiB", "media-mount", "Mount"]];
export default {
  title: "Opening an applet in the system tray", length: 3700, slow: [860, 1260],
  markup: () => `<p-tray-popup page="grid"></p-tray-popup><p-tray-popup page="network"></p-tray-popup>
    <p-panel floating expanded="tray" tasks="org.kde.dolphin, utilities-terminal, kate" clock="3:30 PM|12/24/26"></p-panel>`,
  async setup(root) {
    const [popup, other] = root.querySelectorAll("p-tray-popup"), rr = root.getBoundingClientRect();
    const grid = popup.querySelector(".items"), page = other.querySelector(".body"), row = page.querySelector(".conn"), head = popup.querySelector(".row1"), title = head.querySelector(".title"), back = other.querySelector(".row1").firstElementChild;
    for (let v = other.previousElementSibling; v?.classList.contains("tk-veil"); v = other.previousElementSibling) v.remove();
    other.remove();
    page.querySelector(".p-section-header .label").textContent = "Removable Devices";
    for (const [icon, name, sub, act, label] of DRIVES) {
      const el = row.cloneNode(true), text = el.querySelectorAll(".col > span"), icons = el.querySelectorAll("k-icon");
      icons[0].setAttribute("name", icon); text[0].textContent = name; text[1].textContent = sub; icons[1].setAttribute("name", act);
      [...el.children[2].querySelectorAll("*")].find(e => !e.children.length && e.textContent.trim() === "Disconnect").textContent = label;
      page.append(el);
    }
    row.remove();
    // both pages in the place of the first one
    const box = document.createElement("div"), g = grid.getBoundingClientRect(), p = popup.getBoundingClientRect();
    Object.assign(box.style, { position: "absolute", left: g.left - p.left + "px", top: g.top - p.top + "px", width: g.width + "px", height: g.height + "px", overflow: "hidden" });
    grid.before(box); box.append(grid, page);
    for (const e of [grid, page]) Object.assign(e.style, { position: "absolute", inset: 0, boxSizing: "border-box" });
    // the title gives way to the back button and the applet's name
    head.style.position = "relative";
    const name = title.cloneNode(); name.textContent = "Disks & Devices"; head.append(name, back);
    Object.assign(back.style, { position: "absolute", left: title.offsetLeft - 8 + "px", top: "50%", translate: "0 -50%" });
    Object.assign(name.style, { position: "absolute", left: title.offsetLeft + 30 + "px", top: title.offsetTop + "px" });
    await new Promise(r => setTimeout(r, 700));
    const item = [...grid.children].find(e => e.textContent.includes("Disks")), at = e => { const r = e.getBoundingClientRect(); return [r.left - rr.left + r.width / 2, r.top - rr.top + r.height / 2]; };
    const move = pointer(root, [[0, 260, 420], [250, 260, 420], [780, ...at(item)], [1500, ...at(item)], [2250, ...at(back)]], [IN, BACK]);
    const go = spring([[0, 0], [IN, 1, 240], [BACK, 0, 240]]);
    return t => {
      const p = go(t), old = clamp(1 - p * 1.5), now = clamp(p * 1.5 - .5), show = (e, o) => { e.style.opacity = o; e.style.visibility = o > .004 ? "" : "hidden"; };
      show(grid, old); show(title, old); show(page, now); show(name, now); show(back, now);
      grid.style.transform = `translateX(${-p * SHIFT}px)`; page.style.transform = `translateX(${(1 - p) * SHIFT}px)`;
      item.classList.toggle("hover", t > 680 && t < IN); back.classList.toggle("hover", t > 2180 && t < BACK);
      move(t);
    };
  },
};
