// The desktop's context menu: it has no button to grow from, so it fades in where it was asked for.
import { bezier, clamp, pointer, veils } from "../motion.js?v=1798122044";
const EASE = bezier(.33, 0, .33, 1), OPEN = 900, CLOSE = 2600, AT = [300, 170];
const ITEMS = [["document-new", "Create New", ">"], ["edit-paste", "Paste One Folder", "Ctrl+V"], ["edit-undo", "Undo", "Ctrl+Z", "disabled"], ["view-list-icons", "Icons", ">"], null, ["edit-entry", "Enter Edit Mode"], null, ["preferences-desktop-wallpaper", "Desktop and Wallpaper", "Ctrl+Shift+D"], ["preferences-desktop-display", "Display Configuration"]];
export default {
  title: "Opening a menu", length: 3300, slow: [880, 1080],
  markup: () => `<div class="k-menu ctx" style="left:${AT[0]}px;top:${AT[1]}px;width:320px">${ITEMS.map(i => i ? `<div class="k-menuitem ${i[3] ?? ""}"><k-icon name="${i[0]}" size="16"></k-icon>${i[1]}${i[2] === ">" ? `<span class="submenu-arrow"></span>` : i[2] ? `<span class="shortcut">${i[2]}</span>` : ""}</div>` : `<div class="k-menu-separator"></div>`).join("")}</div>
    <p-panel floating tasks="org.kde.dolphin, utilities-terminal, kate" clock="3:30 PM|12/24/26"></p-panel>`,
  setup(root) {
    const menu = root.querySelector(".k-menu"), around = veils(menu), rr = root.getBoundingClientRect();
    const items = [...menu.querySelectorAll(".k-menuitem:not(.disabled)")].map(el => { const r = el.getBoundingClientRect(); return { el, top: r.top - rr.top, bottom: r.bottom - rr.top }; });
    const last = items[4], y = (last.top + last.bottom) / 2;
    const path = [[0, 560, 480], [200, 560, 480], [800, ...AT], [1500, ...AT], [2300, AT[0] + 110, y]], move = pointer(root, path, [OPEN, CLOSE]);
    const probe = bezier(.4, 0, .2, 1), at = t => AT[1] + (y - AT[1]) * probe(clamp((t - 1500) / 800));
    return t => {
      const o = t < CLOSE ? EASE((t - OPEN) / 120) : 1 - EASE((t - CLOSE) / 80);
      menu.style.opacity = o; menu.style.visibility = o > .004 ? "" : "hidden"; around(o);
      for (const i of items) i.el.classList.toggle("hover", t > 1560 && at(t) >= i.top && at(t) < i.bottom);
      move(t);
    };
  },
};
