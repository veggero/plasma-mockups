// Dragging an application to another place in Kickoff: the others make room as it passes, and the one that goes to the end
// of the row above draws an arc; when it's dropped, it goes to its place.
import { LEAD, spring, clamp, pointer } from "../motion.js?v=1798127249";
const PRESS = 900, DROP = 2100, FROM = 1, TO = 6, SETTLE = 240;
export default {
  title: "Moving an item", length: 3100, slow: [1450, 2350],
  markup: () => `<p-kickoff page="favorites" data="rig" marks="side:all=dim"></p-kickoff>
    <p-panel floating expanded="kickoff" tasks="org.kde.dolphin, utilities-terminal, kate" clock="3:30 PM|12/24/26"></p-panel>`,
  setup(root) {
    const rr = root.getBoundingClientRect(), cells = [...root.querySelectorAll(".kickoff .cell")];
    const place = cells.map(c => { const r = c.getBoundingClientRect(); return { x: r.left - rr.left, y: r.top - rr.top, w: r.width, h: r.height }; });
    const center = (i, dx = 0, dy = 0) => [place[i].x + place[i].w / 2 + dx, place[i].y + place[i].h / 2 + dy];
    const move = pointer(root, [[0, 760, 480], [200, 760, 480], [780, ...center(FROM)], [1100, ...center(FROM)], [1900, ...center(TO, 34, 26)], [2500, ...center(TO, 34, 26)]], [PRESS]);
    // the order of the others changes when the pointer enters a cell
    let order = cells.map((_, i) => i); const steps = cells.map((_, i) => [[0, i]]);
    for (let t = PRESS; t < DROP; t += 5) {
      const [x, y] = move(t), over = place.findIndex(p => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h);
      if (over < 0 || order[over] === FROM) continue;
      order = order.filter(i => i !== FROM); order.splice(over, 0, FROM);
      order.forEach((i, n) => { if (steps[i].at(-1)[1] !== n) steps[i].push([t, n]); });
    }
    const go = (i, k) => spring(steps[i].map(([t, n]) => [t, place[n][k], k === "y" ? SETTLE * LEAD : SETTLE]));
    const items = cells.map((el, i) => ({ el, x: go(i, "x"), y: go(i, "y") })), end = move(DROP), start = move(PRESS);
    const drop = ["x", "y"].map((k, n) => spring([[0, place[FROM][k] + end[n] - start[n]], [DROP, place[TO][k], k === "y" ? SETTLE * LEAD : SETTLE]]));
    const lift = spring([[0, 0], [1100, 1, 160], [DROP, 0, 240]]);
    return t => {
      const at = move(t);
      items.forEach(({ el, x, y }, i) => {
        const own = i === FROM, held = own && t >= PRESS && t < DROP;
        const X = own ? t < PRESS ? place[i].x : held ? place[i].x + at[0] - start[0] : drop[0](t) : x(t), Y = own ? t < PRESS ? place[i].y : held ? place[i].y + at[1] - start[1] : drop[1](t) : y(t);
        el.style.transform = `translate(${X - place[i].x}px, ${Y - place[i].y}px)`; el.style.zIndex = own ? 3 : steps[i].some(([t0, n], s) => s && place[n].y !== place[steps[i][s - 1][1]].y) ? 2 : 1;
        if (!own) return;
        // on pastel, with a hairline and a soft shadow while it is above the others
        const l = clamp(lift(t));
        el.style.borderRadius = "8px"; el.style.background = `color-mix(in srgb, var(--tk-a) ${100 * l}%, transparent)`;
        el.style.boxShadow = `0 0 0 1px color-mix(in srgb, var(--tk-divider) ${100 * l}%, transparent), 0 2px 10px rgb(20 40 80 / ${.22 * l})`;
        el.classList.toggle("hover", t > 640 && t < 1100);
      });
    };
  },
};
