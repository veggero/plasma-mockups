// Filelight radial map (src/radialMap/map.cpp colorise(), qml/MapPage.qml, SegmentShape.qml).
// Content: the scan of the Fedora container's /usr in reference/apps/filelight-usr.png. The
// segments (level, start and end angle) were measured on that screenshot, so the map has the same
// shape; colours are computed like Filelight does (Rainbow scheme, hue = start angle).
// Every ring is as thick as the center circle's radius, 3 o'clock = 0°, counter-clockwise, 1px
// text-colored strokes. Rings are drawn as stacked pie slices, deeper levels first.

// [level, start°, end°, kind]: "dir" folder, "file" single file, "fake" the grouped small items
const USR = [
  [0, 0, 224.5, "dir"], [0, 224.5, 305.8, "dir"], [0, 305.8, 334.2, "dir"], [0, 334.2, 352.2, "dir"], [0, 352.2, 360, "fake"],
  [1, 0, 31.2, "file"], [1, 31.2, 52.4, "file"], [1, 52.4, 71.5, "dir"], [1, 71.5, 79.3, "file"], [1, 79.3, 86.8, "dir"],
  [1, 86.8, 93.2, "file"], [1, 93.2, 97.9, "file"],
  [1, 224.8, 245.2, "dir"], [1, 245.2, 255.6, "dir"], [1, 255.6, 264.7, "dir"], [1, 264.7, 272.8, "dir"], [1, 272.8, 278.6, "dir"],
  [1, 334.2, 341.8, "dir"], [1, 341.8, 349.7, "dir"],
  [2, 52.6, 60.9, "dir"], [2, 60.9, 67.4, "dir"], [2, 67.4, 71.0, "dir"],
  [2, 224.8, 231.2, "dir"], [2, 231.2, 237.0, "dir"], [2, 245.4, 251.8, "dir"], [2, 264.9, 271.2, "dir"], [2, 272.8, 278.3, "dir"],
  [2, 341.8, 349.4, "dir"],
  [3, 52.8, 55.3, "dir"], [3, 60.9, 64.4, "dir"], [3, 67.4, 70.2, "file"],
  [3, 224.8, 227.3, "dir"], [3, 231.2, 233.3, "dir"], [3, 264.9, 270.1, "dir"], [3, 272.8, 278.4, "dir"],
  [3, 341.8, 349.4, "file"],
  [4, 60.9, 64.4, "dir"], [4, 272.8, 275.9, "dir"], [4, 275.9, 278.6, "dir"],
];

function hsv(h, s, v) {
  s /= 255; v /= 255;
  const f = n => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return `rgb(${Math.round(f(5) * 255)} ${Math.round(f(3) * 255)} ${Math.round(f(1) * 255)})`;
}

// ring: thickness of a ring = radius of the center circle (45px in the reference's 603x578 map)
export function drawRings(svg, ring = 45) {
  const W = svg.clientWidth, H = svg.clientHeight;
  const cx = W / 2, cy = H / 2;
  const contrast = 0.75;
  let out = "";
  for (let lvl = 4; lvl >= 0; lvl--) {
    const r = ring * (lvl + 2);
    const darkness = 1 + 0.04 * lvl;
    const v1 = Math.round(255 / darkness), v2 = v1 - Math.round(contrast * v1);
    const s1 = 160, s2 = s1 + Math.round(contrast * (255 - s1));
    for (const [level, start, end, kind] of USR) {
      if (level !== lvl) continue;
      const h = Math.floor(start) % 360, len = end - start;
      // multi-file ("fake") segment: hsv(h, s2, max(v2, 90)); single file: hsv(h, 17, v1); folder: hsv(h, s1, v1)
      const fill = kind === "fake" ? hsv(h, s2, Math.max(v2, 90)) : kind === "file" ? hsv(h, 17, v1) : hsv(h, s1, v1);
      const a0 = -start * Math.PI / 180, a1 = -end * Math.PI / 180;
      const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      const large = len > 180 ? 1 : 0;
      out += `<path class="seg" d="M${cx} ${cy}L${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${large} 0 ${x1.toFixed(2)} ${y1.toFixed(2)}Z" fill="${fill}"/>`;
    }
  }
  out += `<circle class="center" cx="${cx}" cy="${cy}" r="${ring}"/>`;
  svg.innerHTML = out;
  return { ring };
}
