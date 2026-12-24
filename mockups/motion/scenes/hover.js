// The buttons of a dialog under the pointer: hovering and pressing fade between the button's states.
import { bezier, mix, clamp, pointer } from "../motion.js?v=1798124500";
const EASE = bezier(.33, 0, .33, 1), QUICK = bezier(.215, .61, .355, 1), W = 460, H = 182, ZOOM = 1.5;
export default {
  title: "Hovering and pressing", length: 4200, slow: [2220, 3000],
  markup: () => `<style> /* KMessageBox::warningTwoActionsCancel: the icon beside the text, the buttons at the bottom right */ .kmb .msg { display: flex; gap: 14px; padding: 16px 18px 12px; align-items: flex-start; } .kmb .msg .text { line-height: 1.45; padding-top: 4px; } .kmb .bottom { display: flex; justify-content: flex-end; gap: 6px; padding: 8px 10px 10px; } </style>
    <k-window class="kmb dialog" title="Close Document — Kate" icon="kate" w="${W}" h="${H}" style="position:absolute;left:${(880 - W) / 2}px;top:${(560 - H) / 2}px">
      <div class="msg"><k-icon name="dialog-warning" size="48"></k-icon><div class="text">The document "main.cpp" has been modified.<br>Do you want to save your changes or discard them?</div></div>
      <div class="bottom">
        <span class="k-button default"><k-icon name="document-save" size="16"></k-icon>Save</span>
        <span class="k-button"><k-icon name="edit-delete" size="16"></k-icon>Discard</span>
        <span class="k-button"><k-icon name="dialog-cancel" size="16"></k-icon>Cancel</span>
      </div>
    </k-window>
    <p-panel floating tasks="org.kde.dolphin:running, utilities-terminal, kate:active" clock="3:30 PM|12/24/26"></p-panel>`,
  setup(root) {
    // (zoomed once the kit has laid it out, with its veil)
    const dialog = root.querySelector("k-window");
    dialog.style.scale = ZOOM;
    for (let v = dialog.previousElementSibling; v?.classList.contains("tk-veil"); v = v.previousElementSibling) Object.assign(v.style, { scale: ZOOM, transformOrigin: `${dialog.offsetLeft + W / 2}px ${dialog.offsetTop + H / 2}px` });
    const rr = root.getBoundingClientRect(), buttons = [...root.querySelectorAll(".bottom .k-button")].map(b => ({ b, r: b.getBoundingClientRect() }));
    const at = i => { const r = buttons[i].r; return [r.left - rr.left + r.width / 2, r.top - rr.top + r.height / 2]; };
    const move = pointer(root, [[0, 760, 470], [300, 760, 470], [800, ...at(2)], [1300, ...at(2)], [1600, ...at(1)], [2100, ...at(1)], [2400, ...at(0)], [3200, ...at(0)], [3700, 300, 500]], [2600]);
    // a button's states lie on top of each other; "plus-lighter" makes their mix exact
    for (const x of buttons) {
      const box = document.createElement("span"); x.b.before(box);
      Object.assign(box.style, { display: "inline-grid", isolation: "isolate" });
      x.states = ["", "hover", "hover down"].map(c => { const n = x.b.cloneNode(true); n.className += " " + c; Object.assign(n.style, { gridArea: "1 / 1", mixBlendMode: "plus-lighter", margin: 0 }); box.append(n); return n; });
      x.b.remove();
    }
    // [from, to, fade in, fade out]
    const fade = (t, on, off, i, o, e = EASE) => t < off ? e((t - on) / i) : 1 - EASE((t - off) / o);
    const over = [[2300, 3260], [1510, 2260], [680, 1460]];
    return t => {
      buttons.forEach(({ states }, i) => {
        const h = fade(t, ...over[i], 150, 200), d = i ? 0 : fade(t, 2600, 2760, 60, 200, QUICK);
        [1 - h, h * (1 - d), h * d].forEach((o, n) => states[n].style.opacity = clamp(o));
      });
      move(t);
    };
  },
};
