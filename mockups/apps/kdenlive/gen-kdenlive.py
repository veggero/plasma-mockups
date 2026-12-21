import os
# generates mockups/apps/kdenlive/editing.html (static output)
import math, random
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "editing.html")
SCALE = 8.0   # px per second in the timeline
def tc(sec, fps=25):
    s = int(sec); f = int(round((sec - s) * fps))
    return f"{s//3600:02d}:{(s//60)%60:02d}:{s%60:02d}:{f:02d}"
def ico(name, size=16):
    return f'<k-icon name="{name}" size="{size}"></k-icon>'
def tb(name, cls="", size=16):
    return f'<span class="k-toolbutton icon-only {cls}">{ico(name, size)}</span>'
ARROW = '<span class="k-arrow-down"></span>'

# ruler: label every 10 s
# empty project (reference): a label every 124 frames, 77px apart, minor ticks every 1/5
def tcf(fr, fps=25):
    s, f = divmod(fr, fps)
    return f"{s//3600:02d}:{(s//60)%60:02d}:{s%60:02d}:{f:02d}"
LAB = 77.0
ruler = ""
for i in range(0, 13 * 2):
    x = i * LAB / 2
    major = i % 2 == 0
    ruler += f'<span class="tick{" major" if major else ""}" style="left:{x:.1f}px"></span>'
    if major:
        ruler += f'<span class="tlabel" style="left:{x:.1f}px">{tcf(i // 2 * 124)}</span>'

tracks = [
 ("V2", "video", [(14, 9, "title-card.kdenlivetitle", "title", None), (61, 12, "screen-capture-plasma.mkv", "video", "t3")]),
 ("V1", "video", [(0, 21.5, "intro-a-roll.mp4", "video", "t1"), (21.5, 17, "desk-broll-02.mp4", "video", "t2"), (38.5, 30, "intro-a-roll.mp4", "video", "t1"), (68.5, 22, "outro-walk.mp4", "video", "t4")]),
 ("A1", "audio", [(0, 21.5, "intro-a-roll.mp4", "audio", None), (21.5, 17, "desk-broll-02.mp4", "audio", None), (38.5, 30, "intro-a-roll.mp4", "audio", None), (68.5, 22, "outro-walk.mp4", "audio", None)]),
 ("A2", "audio", [(2, 86, "music-bed-calm.flac", "audio", None)]),
]
def wave(w, h, seed):
    random.seed(seed)
    top = []; bot = []
    amp = 0.0
    for i in range(int(w / 2) + 1):
        x = i * 2
        amp = 0.6 * amp + 0.4 * (random.random() ** 1.6) * (0.55 + 0.45 * math.sin(i / 9 + seed))
        a = max(0.04, min(0.95, amp))
        top.append(f"{x},{h/2 - a*h/2:.1f}"); bot.append(f"{x},{h/2 + a*h/2:.1f}")
    return f'<svg class="wave" width="{w:.0f}" height="{h}" viewBox="0 0 {w:.0f} {h}" preserveAspectRatio="none"><polygon points="{" ".join(top + bot[::-1])}"/></svg>'

heads = ""; lanes = ""
for tag, kind, clips in tracks:
    act = " active" if tag == "V1" else ""
    heads += (f'<div class="head{act}"><span class="collapse"></span><span class="ttag">{tag}</span><span class="grow"></span>'
              + ico("tools-wizard", 22) + (ico("kdenlive-show-video", 22) if kind == "video" else ico("audio-volume-high", 22)) + ico("object-unlocked", 22) + '</div>\n')
    cl = ""
    for (st, du, nm, ck, th) in []:
        x = st * SCALE; w = du * SCALE
        inner = ""
        if ck == "video":
            inner = f'<span class="thumb {th}"></span><span class="thumb end {th}"></span>'
        elif ck == "audio":
            inner = wave(w - 4, 44, int(st * 10 + len(nm)))
        sel = " selected" if (tag == "V1" and st == 21.5) else ""
        cl += f'<div class="clip {ck}{sel}" style="left:{x:.0f}px;width:{w:.0f}px">{inner}<span class="label">{nm}</span></div>'
    if False:
        cl += f'<div class="comp" style="left:{14*SCALE:.0f}px;width:{9*SCALE:.0f}px"><span class="label">Composite and transform</span></div>'
    lanes += f'<div class="lane{act}">{cl}</div>\n'

bin_items = [
 ("folder", "Footage", None, True, 0),
 ("t1", "intro-a-roll.mp4", "00:01:12:08", False, 1),
 ("t2", "desk-broll-02.mp4", "00:00:41:16", False, 1),
 ("t3", "screen-capture-plasma.mkv", "00:03:05:00", False, 1),
 ("t4", "outro-walk.mp4", "00:00:28:12", False, 1),
 ("folder", "Audio", None, True, 0),
 ("audio", "music-bed-calm.flac", "00:02:54:10", False, 1),
 ("audio", "voiceover-take3.wav", "00:01:47:21", False, 1),
 ("title", "title-card.kdenlivetitle", "00:00:05:00", False, 0),
]
bin_rows = f'<div class="bi lvl0 short"><span class="arrow"></span>{ico("folder-yellow")}<span class="nm b">Sequences</span></div>\n'
bin_rows += f'<div class="binhint">Double click, drop files<br>or click {ico("kdenlive-add-clip")} to import media</div>\n'
for (th, nm, dur, folder, lvl) in []:
    sel = " k-item selected solid" if nm == "desk-broll-02.mp4" else ""
    if folder:
        bin_rows += f'<div class="bi short lvl{lvl}{sel}"><span class="arrow open"></span>{ico("folder")}<span class="nm">{nm}</span></div>\n'
    else:
        bin_rows += f'<div class="bi lvl{lvl}{sel}"><span class="bthumb {th}"></span><span class="citem"><span class="nm">{nm}</span><span class="dur">{dur}</span></span></div>\n'

def tabbar(names, scroll=False):
    t = "".join(f'<span class="k-tab{" active" if i == 0 else ""}">{n}</span>' for i, n in enumerate(names))
    if scroll:
        t += '<span class="grow"></span><span class="tscroll"><span class="chev l"></span><span class="chev r"></span></span>'
    return f'<div class="k-tabbar dtabs">{t}</div>'

def monitor(frame, tcv, project):
    overlay = '<span class="inpoint">In Point</span>' if project else ""
    left = tb("kdenlive-add-clip") + '<span class="sep"></span>' if not project else ""
    code = f'<span class="tcode">{tcv}</span><span class="updown"></span>' if project else ""
    tabs = ["Project Monitor", "Speech Editor", "Project Notes"] if project else ["Clip Monitor", "Library"]
    return f'''
      <div class="dock monitor">
        <div class="screen {frame}">{overlay}</div>
        <div class="mruler{' empty' if project else ''}">{'<span class="ph"></span>' if project else ''}</div>
        <div class="mtools">
          <span class="k-toolbutton res">1080p{ARROW}</span><span class="sep"></span>
          {left}{tb("zone-in")}{tb("zone-out")}
          {tb("media-seek-backward")}{tb("media-playback-start")}<span class="k-toolbutton icon-only drop">{ARROW}</span>{tb("media-seek-forward")}
          {tb("transform-crop", "checked")}<span class="sep"></span>
          <span class="grow"></span>
          {code}<span class="chev r more"></span>
        </div>
        {tabbar(tabs)}
      </div>'''

def scale(vals):
    return "".join(f'<i style="top:{p}%">{v}</i>' for v, p in vals)
strips = ""
for nm, lvl, vol, kn in [("A1", 0, "0.00", 32), ("A2", 0, "0.00", 32), ("Master", 0, "0.00", 32)]:
    master = nm == "Master"
    btns = ('<span class="chev r"></span>' if master else "") + ico("audio-volume-high") + ("" if master else ico("headphones") + ico("audio-input-microphone")) + ico("tools-wizard")
    strips += f'''{'<span class="grow"></span>' if master else ''}<div class="strip s-{nm.lower()}">
          <div class="sname">{nm}</div>
          <div class="sbtns">{btns}</div>
          <div class="pan"><span></span></div>
          <div class="lr"><span>L</span><span class="k-spinbox"><span class="grow">0</span></span><span>R</span></div>
          <div class="sbody">
            <div class="mscale">{scale([("0", 3.4), ("-6", 17.8), ("-12", 32.2), ("-18", 46.6), ("-24", 59.5), ("-30", 70.8), ("-36", 79.2), ("-48", 91.7)])}</div>
            <div class="meter"><div class="vmeter" style="--l:{lvl}%"></div><div class="vmeter" style="--l:{lvl}%"></div></div>
            <div class="mscale r">{scale([("24", 8.3), ("10", 18.6), ("4", 29.2), ("0", 40.5), ("-4", 53.4), ("-10", 67.8), ("-24", 89)])}</div>
            <div class="fader">{"".join(f'<b style="top:{p}%"></b>' for p in (8.3, 18.6, 29.2, 53.4, 67.8, 89))}<span class="knob"></span></div>
          </div>
          <div class="dbv"><span class="k-spinbox"><span class="grow">{vol}</span></span><span>dB</span></div>
        </div>'''

html = f'''<!doctype html>
<html><head><meta charset="utf-8">
<title>Kdenlive: editing layout</title>
<meta name="mockup-size" content="1344x892">
<meta name="mockup-schemes" content="light dark">
<meta name="mockup-reference" content="reference/apps/kdenlive-main-light.png">
<link rel="stylesheet" href="../../../kit/kit.css">
<link rel="stylesheet" href="app.css">
<script type="module" src="../../../kit/kit.js"></script>
</head><body>
<div class="k-stage" style="--screen-w:1344px; --screen-h:892px">
<k-window class="kdenlive qtwidgets" title="Untitled / Sequence 1 — Kdenlive" icon="kdenlive" w="1280" h="828">
  <div class="tools cs-header">
    <div class="k-menubar">
      <span>File</span><span>Edit</span><span>View</span><span>Media</span><span>Sequence</span><span>Tool</span><span>Monitor</span><span>Markers</span><span>Settings</span><span>Help</span>
      <span class="grow"></span>
      <span class="switcher"><span data-select>Logging</span><span data-select class="on">Editing</span><span data-select>Audio</span><span data-select>Effects</span><span data-select>Color</span></span>
    </div>
    <div class="k-toolbar main">
      <span class="handle"></span>
      <span class="k-toolbutton">{ico("document-new", 22)}New</span>
      <span class="k-toolbutton">{ico("document-open", 22)}Open</span>
      <span class="k-toolbutton off">{ico("document-save", 22)}Save</span>
      <span class="sep"></span>
      <span class="k-toolbutton off">{ico("edit-undo", 22)}Undo</span>
      <span class="k-toolbutton off">{ico("edit-redo", 22)}Redo</span>
      <span class="k-toolbutton off">{ico("edit-cut", 22)}Cut</span>
      <span class="k-toolbutton off">{ico("edit-copy", 22)}Copy</span>
      <span class="k-toolbutton">{ico("edit-paste", 22)}Paste</span>
      <span class="k-toolbutton render"><span class="rdot"></span>Render{ARROW}</span>
    </div>
  </div>
  <div class="docks">
    <div class="top">
      <div class="dock bin">
        <div class="btools">
          {tb("kdenlive-add-clip")}<span class="k-toolbutton icon-only drop">{ARROW}</span>
          {tb("folder-new")}{tb("edit-delete", "off")}{tb("tag")}{tb("application-menu")}
          <span class="grow"></span>
          {tb("view-filter")}<span class="k-toolbutton icon-only drop">{ARROW}</span>
          <span class="k-textfield search"><span class="placeholder grow">Search...</span></span>
        </div>
        <div class="bview cs-view">
          <div class="k-header"><span class="grow">Name</span><span class="chev u"></span></div>
{bin_rows}        </div>
        {tabbar(["Project Bin", "Compositions", "Effects", "Clip Properties"], scroll=True)}
      </div>
{monitor("noclip", "00:00:00:00", False)}
{monitor("black", "00:00:00:00", True)}
    </div>
    <div class="bottom">
      <div class="dock timeline">
        <div class="dtitle"><span class="grow">Timeline</span><span class="dbtn pin"></span><span class="dbtn float"></span><span class="dbtn close"></span></div>
        <div class="ttools">
          {tb("application-menu", size=22)}
          <span class="k-combobox mode">{ico("timeline-mode-normal")}<span class="label">Normal Mode</span><span class="k-arrow-down"></span></span>
          {tb("timeline-use-zone-off", size=22)}<span class="sep"></span>
          {tb("cursor-arrow", "checked", 22)}{tb("edit-cut", size=22)}{tb("distribute-horizontal-x", size=22)}{tb("kdenlive-slip", size=22)}{tb("kdenlive-ripple", size=22)}<span class="sep"></span>
          <span class="tlcode">00:00:08:20 / 00:00:00:00</span><span class="k-toolbutton icon-only drop">{ARROW}</span><span class="sep"></span>
          {tb("composite-track-preview", size=22)}{tb("timeline-insert", size=22)}{tb("timeline-overwrite", size=22)}{tb("timeline-extract", size=22)}{tb("timeline-lift", size=22)}<span class="sep"></span>
          {tb("favorite", size=22)}<span class="prv"><span class="sep"></span>
          {tb("preview-render-on", size=22)}<span class="k-toolbutton icon-only drop">{ARROW}</span></span>
          <span class="grow"></span><span class="chev r more"></span>
        </div>
        <div class="tbody">
          <div class="heads">
            <div class="corner">{ico("tools-wizard", 22)}<span>Sequence</span></div>
{heads}          </div>
          <div class="tracks">
            <div class="ruler">{ruler}<span class="rzone"></span></div>
{lanes}            <div class="playhead" style="left:0"></div>
          </div>
          <div class="k-scrollbar hover vscroll"><span class="handle" style="--top:40px; --len:150px"></span></div>
        </div>
        <div class="hscroll"><span></span></div>
      </div>
      <div class="dock mixer">
        <div class="strips">
        {strips}
        </div>
        {tabbar(["Audio Mixer", "Effect/Composition Stack", "Time Remapping"], scroll=True)}
      </div>
    </div>
  </div>
  <div class="k-statusbar">
    <span class="grow"></span>
    <span class="vsep"></span>{tb("view-refresh")}{tb("tag", "checked")}{tb("kdenlive-show-video", "checked")}<span class="group checked">{tb("distribute-horizontal-x")}<span class="k-toolbutton icon-only drop">{ARROW}</span></span>{tb("flag", "checked")}{tb("kdenlive-insert-rect", "checked")}{tb("snap", "checked")}
    <span class="vsep"></span>
    {tb("zoom-fit-best")}{tb("zoom-out")}
    <span class="k-slider" style="--value:62%; width:88px"><span class="handle"></span></span>
    {tb("zoom-in")}
  </div>
</k-window>
</div>
</body></html>
'''
open(OUT, "w").write(html)
print("ok")
