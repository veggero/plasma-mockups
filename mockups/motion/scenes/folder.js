// Opening a folder in Dolphin, then going back: deeper comes in from the right and back from the left; the path does the same.
import { spring, pointer, clamp } from "../motion.js?v=1798124500";
const IN = 900, BACK = 2500, SHIFT = 72;
const FILES = [["folder", "Invoices"], ["folder", "Taxes 2026"], ["x-office-document", "Cover letter.odt"], ["application-vnd.oasis.opendocument.spreadsheet", "Budget 2027.ods"], ["application-zip", "Website backup.zip"], ["text-plain", "Meeting notes.txt"]];
export default {
  title: "Opening a folder and going back", length: 3900, slow: [860, 1260],
  markup: () => `<k-embed src="../apps/dolphin/icons.html" x="50" y="34" w="780" h="520"></k-embed>
    <p-panel floating tasks="org.kde.dolphin:active, utilities-terminal, kate" clock="3:30 PM|12/24/26"></p-panel>`,
  async setup(root) {
    const d = root.querySelector("iframe").contentDocument, view = d.querySelector(".view"), home = view.querySelector(".icons");
    home.querySelector(".current")?.classList.remove("current");
    view.style.position = "relative"; view.style.overflow = "hidden";
    const docs = home.cloneNode(false);
    docs.innerHTML = FILES.map(([i, n]) => `<div class="k-item"><k-icon name="${i}" size="64"></k-icon><span class="name">${n}</span></div>`).join("");
    home.after(docs);
    const box = { left: home.offsetLeft, top: home.offsetTop, width: home.offsetWidth };
    Object.assign(docs.style, { position: "absolute", left: box.left + "px", top: box.top + "px", width: box.width + "px", boxSizing: "border-box" });
    const nav = d.querySelector(".urlnav"), status = d.querySelector(".status"), back = d.querySelector(".k-toolbutton");
    nav.insertAdjacentHTML("beforeend", `<span class="deeper" style="display:inline-flex;align-items:center;gap:inherit"><k-icon name="arrow-right" size="16"></k-icon><b>Documents</b></span>`);
    const deeper = nav.querySelector(".deeper"), crumb = nav.querySelector("b"), title = d.querySelector(".k-titlebar-caption");
    const places = [...d.querySelectorAll(".places .k-item")];
    await new Promise(r => setTimeout(r, 700));
    const r = home.children[1].getBoundingClientRect(), off = root.querySelector("k-embed"), b = back.getBoundingClientRect();
    const at = q => [off.offsetLeft + q.left + q.width / 2, off.offsetTop + q.top + q.height / 2];
    const move = pointer(root, [[0, 600, 420], [250, 600, 420], [780, ...at(r)], [1500, ...at(r)], [2250, ...at(b)]], [IN - 150, IN, BACK]);
    const go = spring([[0, 0], [IN, 1, 240], [BACK, 0, 240]]);
    return t => {
      const p = go(t), deep = t >= IN && t < BACK;
      home.style.opacity = clamp(1 - p * 1.5); docs.style.opacity = clamp(p * 1.5 - .5);
      home.style.transform = `translateX(${-p * SHIFT}px)`; docs.style.transform = `translateX(${(1 - p) * SHIFT}px)`;
      deeper.style.opacity = clamp(p); deeper.style.transform = `translateX(${(1 - p) * 16}px)`;
      crumb.style.fontWeight = deep ? 400 : ""; status.textContent = deep ? "2 folders, 4 files" : "8 folders";
      if (title) title.textContent = deep ? "Documents — Dolphin" : "Home — Dolphin";
      home.children[1].classList.toggle("hover", t > 760 && t < IN); home.children[1].classList.toggle("current", t >= BACK);
      back.classList.toggle("disabled", !deep); back.classList.toggle("hover", t > 2200 && deep);
      places.forEach((x, i) => x.classList.toggle("selected", i === (deep ? 2 : 0)));
      move(t);
    };
  },
};
