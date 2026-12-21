#!/usr/bin/env python3
"""Generates mockups/apps/plasma-studio/editor.html. Coordinates are window pixels of
reference/apps/plasma-studio-editor.png (the .ed layer sits at the window origin)."""
import math

out = []
def A(x, y, w=None, h=None, cls="", inner="", style=""):
    s = f"left:{x}px;top:{y}px;"
    if w is not None: s += f"width:{w}px;"
    if h is not None: s += f"height:{h}px;"
    out.append(f'<div class="a {cls}" style="{s}{style}">{inner}</div>')

def icon(name, size, extra=""):
    return f'<k-icon name="{name}" size="{size}"{extra}></k-icon>'

def item(text_x, y, h, name, text, size=22, gap=4, cls=""):
    """icon + label, positioned so the label starts at text_x"""
    A(text_x - gap - size, y, None, h, "it " + cls, icon(name, size) + f"<span>{text}</span>", f"gap:{gap}px;")

# ------------------------------------------------------------------ header (Header set)
out.append('<div class="a hdr cs-header" style="left:0;top:28px;width:1440px;height:52px"></div>')
for x, n, t in [(43, "document-new", "New"), (120, "document-open", "Open"), (202, "document-save", "Save")]:
    item(x, 38, 32, n, t)
A(246, 43, 16, 16, "ic", icon("arrow-down", 16))
for x in (276, 451, 588, 1351):
    A(x, 38, 1, 32, "hdiv")
item(320, 38, 32, "edit-undo", "Undo", cls="dis")
item(402, 38, 32, "edit-redo", "Redo", cls="dis")
A(461, 38, 118, 32, "k-button addnode")
A(471, 38, None, 32, "it", icon("list-add", 16) + "<span>Add node</span>", "gap:4px;")
A(562, 49, 12, 12, "ic", icon("arrow-down", 12))
item(632, 38, 32, "adjustcurves", "RGB Curves", cls="curves")
item(752, 38, 32, "color-management", "LUT")
item(825, 38, 32, "transform-browse", "Transform", cls="transform")
A(908, 43, 22, 22, "ic", icon("overflow-menu", 22))
item(1117, 38, 32, "node", "Nodes")
A(1171, 38, 91, 32, "hchecked")
item(1205, 38, 32, "view-preview", "Preview")
item(1302, 38, 32, "code-context", "Code")
# the view switcher is a selector of its own (Tokamak cuts the current view from A; inert elsewhere)
for i, on in ((-4, ""), (-3, '="on"'), (-1, "")):
    out[i] = out[i].replace('<div class="a', '<div data-select%s data-select-group="view" class="a' % on, 1)
A(1366, 43, 22, 22, "ic", icon("configure", 22))
A(1404, 43, 22, 22, "ic", icon("help-contents", 22))

# ------------------------------------------------------------------ preview
A(0, 80, 1097, 505, "desk")
ticks = []
# top ruler: x20..1096, y80..99
for k in range(-4, 70):
    x = 69 + 18 * k
    if x < 21 or x > 1096: continue
    major = (k % 4 == 0)
    L = 9 if major else 4
    ticks.append(f'<rect x="{x}" y="{99-L}" width="1" height="{L}"/>')
labels = []
for k in range(0, 15):
    x = 69 + 72 * k
    if x > 1060: break
    labels.append(f'<text x="{x+1.5}" y="90">{-400+200*k}</text>')
# left ruler: y100..584, x0..19
for k in range(-3, 30):
    y = 148 + 18 * k
    if y < 101 or y > 584: continue
    major = (k % 4 == 0) and k >= 0
    L = 9 if major else 4
    ticks.append(f'<rect x="{19-L}" y="{y}" width="{L}" height="1"/>')
for k in range(0, 7):
    y = 148 + 72 * k
    if y > 560: break
    labels.append(f'<text text-anchor="end" transform="translate(10 {y+1.5}) rotate(-90)">{200*k}</text>')
out.append('<svg class="a rulers" style="left:0;top:80px" width="1097" height="505" viewBox="0 80 1097 505">'
           '<rect x="0" y="80" width="1097" height="20" class="rbg"/><rect x="0" y="100" width="20" height="485" class="rbg"/>'
           '<rect x="20" y="99" width="1077" height="1" class="redge"/><rect x="19" y="80" width="1" height="505" class="redge"/>'
           f'<g class="rtick">{"".join(ticks)}</g><g class="rlabel">{"".join(labels)}</g></svg>')
# page: picture 213..904 x 148..536
A(213, 148, 692, 389, "pspage", '<img src="media/preview.png" alt="">')
A(213, 148, 692, 389, "selbox")
for hx, hy in ((213, 148), (559, 148), (904, 148), (213, 343), (904, 343), (213, 537), (559, 537), (904, 536)):
    A(hx - 4, hy - 4, 8, 8, "hnd")
# handles chip x395..701 y108..147
A(395, 108, 307, 40, "chip")
A(404, 109, None, 40, "it chiplabel", "<span>Handles:</span>")
A(543, 112, 74, 32, "cchecked")
item(493, 108, 40, "transform-rotate", "Rotate")
item(577, 108, 40, "transform-scale", "Scale")
item(653, 108, 40, "transform-shear-left", "Shear")
# view chip x777..1088 y537..576
A(777, 537, 312, 40, "chip")
A(781, 541, 100, 32, "cchecked")
A(903, 541, 81, 32, "cchecked")
item(815, 537, 40, "snap-bounding-box", "Snapping")
A(886, 551, 12, 12, "ic", icon("arrow-down", 12))
item(937, 537, 40, "measure", "Rulers")
A(988, 548, 1, 18, "chipsep")
A(1001, 537, None, 40, "it", "<span>36%</span>")
A(1031, 551, 12, 12, "ic", icon("arrow-down", 12))
A(1058, 546, 22, 22, "ic", icon("zoom-fit-best", 22))
A(1097, 80, 1, 806, "split")
A(0, 585, 1097, 1, "split")

# ------------------------------------------------------------------ timeline
A(0, 586, 1097, 300, "tl cs-view")
A(0, 627, 1097, 1, "tlsep")
A(8, 586, None, 42, "it clock", '<span>00:00:07<span class="dim">:02</span></span>')
A(122, 596, 22, 22, "ic", icon("media-skip-backward", 22))
A(155, 592, 30, 30, "k-button playbtn", icon("media-playback-start", 16))
A(196, 596, 22, 22, "ic", icon("media-skip-forward", 22))
A(234, 596, 22, 22, "ic", icon("media-repeat-all", 22))
A(266, 591, 1, 32, "tlsep")
seg = ""
for i, n in enumerate(["edit-select", "edit-cut", "kdenlive-slip", "distribute-horizontal-x", "distribute-horizontal-equal"]):
    seg += f'<span class="{"on" if i == 0 else ""}">{icon(n, 16)}</span>'
A(271, 593, 142, 28, "tjoined", seg)
for x in (328, 356, 384):
    A(x, 598, 1, 18, "tjdiv")
A(418, 591, 73, 32, "tchecked")
item(452, 586, 42, "snap-bounding-box", "Snap")
item(531, 586, 42, "bookmark-new", "Marker")
A(746, 596, 22, 22, "ic", icon("audio-volume-high", 22))
A(785, 586, None, 42, "it", "<span>1×</span>")
A(871, 599, 16, 16, "ic", icon("arrow-down", 16))
A(895, 591, 1, 32, "tlsep")
A(906, 599, 16, 16, "ic", icon("zoom-out", 16))
A(932, 604, 95, 6, "zgroove", '<i style="width:20px"></i>')
A(943, 598, 18, 18, "zhandle")
A(1037, 599, 16, 16, "ic", icon("zoom-in", 16))
A(1067, 599, 16, 16, "ic dis", icon("zoom-fit-best", 16))

# lane column header + time ruler y628..653
A(10, 629, None, 25, "it laneshdr", "<span>Lanes</span>")
A(144, 630, 22, 22, "ic center", icon("list-add", 16))
A(0, 653, 170, 1, "tlsep")
A(170, 628, 1, 258, "tlsep")
rt = []
step = (1005 - 171) / 7
for k in range(0, 8):
    x = round(171 + step * k)
    rt.append(f'<rect x="{x}" y="645" width="1" height="8"/>')
    rt.append(f'<text x="{x+2}" y="643">0:{2*k:02d}</text>')
    for m in range(1, 4):
        xm = round(171 + step * k + step / 4 * m)
        if xm < 1076: rt.append(f'<rect x="{xm}" y="650" width="1" height="3"/>')
out.append('<svg class="a truler" style="left:171px;top:628px" width="905" height="26" viewBox="171 628 905 26">'
           f'<rect x="171" y="653" width="905" height="1" class="tredge"/>{"".join(rt)}</svg>')

lanes = [("Score", 654, 44, "a"), ("Voice Over", 698, 44, "a"), ("Video 2", 742, 66, "v"), ("Video", 808, 66, "v"), ("Opening", 874, 44, "v")]
for i, (name, y, h, kind) in enumerate(lanes):
    alt = "odd" if i % 2 else "even"
    A(171, y, 905, h, f"lane {alt}")
    A(0, y, 170, h, f"lanecell {'aud' if kind == 'a' else 'vid'}")
    A(11, y + (0 if kind == "a" else 5), None, 22, "it lname", f"<span>{name}</span>")
    tg = ["audio-volume-high", "audio-headphones" if kind == "a" else "view-visible", "object-unlocked"]
    for x, n in zip((94, 118, 142), tg):
        A(x, y + (0 if kind == "a" else 5), 22, 22, "ic center tog" + (" tlock" if n == "object-unlocked" else ""), icon(n, 16))
    sy = y + (h - 22 if kind == "a" else h - 30)
    ticks = "".join(f'<i class="{"on" if j < 13 else ""}"></i>' for j in range(19)) if True else ""
    A(11, sy, 94, None, "k-slider ticks lvol", f'<span class="handle"></span><span class="tickmarks">{ticks}</span>', "--value:67.6%;")
    A(1, sy + (3 if kind == "a" else 3), 163, 20, "it db", "<span>0.0 dB</span>")

# clips
def clip(x0, x1, y, h, kind, name, media=None, sel=False):
    cls = "clip " + ("audio" if kind == "a" else "video") + (" sel" if sel else "")
    inner = f'<span class="cname">{name}</span>'
    if media:
        inner += f'<img src="media/{media}" alt="">'
    if sel:
        inner += '<i class="trim l"></i><i class="trim r"></i>'
    A(x0, y, x1 - x0 + 1, h, cls, inner)
clip(171, 1073, 658, 36, "a", "Score.wav", "score.png")
clip(266, 799, 702, 36, "a", "Voice Over.wav", "voiceover.png")
clip(790, 1073, 746, 58, "v", "Rooftop.mp4", "rooftop.png")
clip(457, 811, 812, 58, "v", "Skyline.mp4", "skyline.png", sel=True)
clip(171, 477, 878, 58, "v", "Opening.mp4")
# scrollbar
A(1076, 654, 21, 232, "vscroll", '<i></i>')
# playhead
A(590, 628, 1, 258, "phline")
out.append('<svg class="a phhandle" style="left:584px;top:628px" width="13" height="14" viewBox="0 0 13 14"><path d="M0 0H13V9L6.5 14L0 9Z"/></svg>')

# ------------------------------------------------------------------ right pane (View set)
A(1098, 80, 342, 806, "rpane cs-view")
A(1098, 133, 342, 1, "rsep")
A(1106, 88, 30, 30, "badge", icon("video-x-generic", 16))
A(1145, 90, 200, 30, "rtitle", '<div class="t">Skyline.mp4</div><div class="s">Video · 1920×1080 H.264 · 12 s</div>')
A(1355, 88, 34, 34, "ic center", icon("window-pin", 22))
A(1398, 88, 34, 34, "ic center", icon("overflow-menu", 22))
A(1106, 146, 12, 12, "ic muted", icon("arrow-down", 12))
A(1125, 148, 8, 8, "dot")
A(1140, 134, None, 36, "it sect", "<span>Video</span>")
A(1414, 144, 16, 16, "ic muted", icon("overflow-menu", 16))
def label(text, y, h, strong=False):
    A(1098, y, 110 if strong else 111, h, "rlabel" + (" strong" if strong else ""), f"<span>{text}</span>")
label("File", 174, 32, True)
A(1217, 173, 169, 32, "k-button filebtn", '<span>Skyline.mp4</span>' + icon("document-open", 16))
label("Audio", 206, 34)
A(1217, 214, 36, 18, "k-switch on psw")
A(1266, 206, None, 34, "it muted rv", "<span>Mono · 48 kHz</span>")
label("Proxy", 239, 35)
A(1216, 239, None, 35, "it muted rv", "<span>None</span>")
item(1302, 238, 35, "run-build", "Make")
A(1352, 238, 35, 35, "ic center", icon("overflow-menu", 16))
label("Turn", 280, 34)
A(1216, 280, None, 34, "it muted rv", "<span>None</span>")
for cx, n in ((1301.5, "object-rotate-left"), (1335.5, "object-rotate-right"), (1369.5, "object-flip-horizontal")):
    A(cx - 11, 285, 22, 22, "ic", icon(n, 22))
label("In · Out", 320, 26)
A(1216, 319, 90, 26, "numbox", '0.00<span class="u"> s</span>')
A(1314, 319, 90, 26, "numbox", '6.00<span class="u"> s</span>')
A(1098, 359, 342, 1, "rsep")
for y, n, t in ((360, "transform-move", "Behaviors"), (390, "input-mouse-click-left", "Interactions")):
    A(1098, y, 342, 29, "bhead")
    A(1098, y + 29, 342, 1, "rsep")
    A(1108, y + 9, 12, 12, "ic muted tint", icon(n, 12))
    A(1126, y + 1, None, 29, "it btitle", f"<span>{t}</span>")
    A(1371, y + 7, 16, 16, "ic muted", icon("overflow-menu", 16))
    A(1399, y + 7, 16, 16, "ic muted", icon("list-add", 16))
    A(1424, y + 9, 12, 12, "ic faint2", icon("arrow-down", 12))
A(1098, 794, 342, 46, "exportrow")
A(1108, 808, 18, 18, "badge sm", icon("document-export", 12))
A(1132, 794, None, 46, "it exp", '<span class="t">Export</span><span class="s">MP4 · H.264</span>')
A(1349, 801, 82, 32, "k-button render", icon("media-playback-start", 16) + "<span>Render</span>")
A(1098, 840, 342, 1, "rsep")
A(1106, 848, 326, 30, "addfx", '<svg class="dash" width="326" height="30"><rect x=".5" y=".5" width="325" height="29" rx="6"/></svg>'
  + icon("list-add", 12) + '<span>Add effect</span><span class="kcap">E</span>')

# ------------------------------------------------------------------ footer (Header set)
out.append('<div class="a ftr cs-header" data-tk-foot style="left:0px;top:886px;width:1440px;height:42px;"></div>')
A(567, 890, 97, 34, "pill")
A(1351, 890, 85, 34, "pill")
for tx, n, t in ((40, "folder", "Files"), (115, "view-media-playlist", "Project Bin"), (229, "view-list-tree", "Node Tree"),
                 (603, "chronometer", "Timeline"), (704, "keyframe", "Keyframes"), (817, "view-presentation", "Screens"),
                 (1387, "configure", "Effects")):
    item(tx - 1, 886, 41, n, t)
    # dock tabs: what each side of the window shows (Timeline and Effects are open, as the pills say)
    out[-1] = out[-1].replace('<div class="a', '<div data-select%s class="a' % ('="on"' if t in ("Timeline", "Effects") else ""), 1)
A(1081, 887, None, 41, "it status", "<span>1920×1080 · 60 fps</span>")
A(1190, 903, 7, 7, "gdot")
A(1201, 887, None, 41, "it status", "<span>GPU · OpenGL</span>")
A(1287, 887, None, 41, "it status", "<span>16-bit float</span>")

body = "\n".join(out)
html = f'''<!doctype html>
<html><head><meta charset="utf-8">
<title>Plasma Studio: Editor</title>
<meta name="mockup-size" content="1504x992">
<meta name="mockup-schemes" content="light dark">
<meta name="mockup-reference" content="reference/apps/plasma-studio-editor.png">
<link rel="stylesheet" href="../../../kit/kit.css">
<link rel="stylesheet" href="app.css">
<script type="module" src="../../../kit/kit.js"></script>
</head><body>
<div class="k-stage" style="--screen-w:1504px; --screen-h:992px">
<k-window class="ps" title="DemoTimeline — Plasma Studio" icon="love.nicco.plasmastudio" w="1440" h="928">
<!-- Generated by gen-editor.py: positions in window pixels (the .ed layer starts at the window's top-left) -->
<div class="ed">
{body}
</div>
</k-window>
</div>
</body></html>
'''
open(__import__("os").path.join(__import__("os").path.dirname(__file__), "editor.html"), "w").write(html)
