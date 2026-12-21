#!/usr/bin/env python3
"""Generate the design tokens from the real KDE sources.

Reads (paths under ~/kde/src unless noted):
  kirigami/src/platform/units.cpp            spacings, durations, corner radius, icon sizes
  kirigami/src/controls/Heading.qml          heading size factors
  breeze/kstyle/breezemetrics.h              Breeze widget metrics (buttons, frames, menus, ...)
  breeze/kdecoration/breeze.h                window decoration metrics
  breeze/colors/Breeze{Light,Dark}.colors    color schemes
  plasma-desktop/layout-templates/org.kde.plasma.desktop.defaultPanel/contents/layout.js   panel thickness
  ~/kde/usr-master/share/icons/breeze        icon index (what exists at which size)

Writes kit/tokens/generated.css and kit/tokens/icon-index.json. Never edit those by hand:
put design changes in kit/tokens/overrides.css.

Run:  python3 kit/tokens/extract.py
"""
import configparser
import json
import math
import os
import re
from pathlib import Path

SRC = Path.home() / "kde/src"
ICONS = Path.home() / "kde/usr-master/share/icons/breeze"
# Ocean icon pack (VDG, ocean-design repo), used by ?style=ocean; served as assets/icons/ocean.
OCEAN_ICONS = Path.home() / "kde/ocean-src/ocean-design/Icon Pack/Ocean"
OUT = Path(__file__).resolve().parent


def read(rel):
    return (SRC / rel).read_text()


def kirigami_units():
    s = read("kirigami/src/platform/units.cpp")
    vals = {}
    for name in ["gridUnit", "smallSpacing", "mediumSpacing", "largeSpacing", "veryLongDuration",
                 "longDuration", "shortDuration", "veryShortDuration", "cornerRadius"]:
        m = re.search(r"\b%s\((\d+(?:\.\d+)?)\)" % name, s)
        vals[name] = m.group(1)
    icons = {}
    for name in ["small", "smallMedium", "medium", "large", "huge", "enormous"]:
        m = re.search(r"int IconSizes::%s\(\) const\s*\{\s*return (\d+);" % name, s)
        icons[name] = m.group(1)
    h = read("kirigami/src/controls/Heading.qml")
    heading = dict(re.findall(r"case (\d+):\s*factor = ([\d.]+);", h))
    return vals, icons, heading


def int_metrics(rel, namespace_filter=None):
    s = read(rel)
    out = {}
    for name, val in re.findall(r"static constexpr (?:int|qreal) (\w+) = ([^;]+);", s):
        out[name] = val.strip()
    # resolve references to other constants (e.g. SpinBox_FrameWidth = LineEdit_FrameWidth)
    for _ in range(3):
        for k, v in out.items():
            expr = v
            for k2, v2 in out.items():
                expr = re.sub(r"\b%s\b" % k2, v2, expr)
            try:
                out[k] = str(eval(expr.replace("f", "")))
            except Exception:
                out[k] = expr
    return out


def color_scheme(name):
    cp = configparser.ConfigParser(interpolation=None, strict=False)
    cp.optionxform = str
    cp.read(SRC / f"breeze/colors/{name}.colors")
    sets = {}
    for sec in cp.sections():
        m = re.match(r"Colors:(\w+)(\]\[Inactive)?$", sec)
        if m:
            key = m.group(1).lower() + ("-inactive" if m.group(2) else "")
            sets[key] = {k: v for k, v in cp[sec].items() if not k.startswith("Name")}
    wm = dict(cp["WM"]) if cp.has_section("WM") else {}
    frame_contrast = cp.get("KDE", "frameContrast", fallback="0.2")
    return sets, wm, frame_contrast


def kebab(s):
    return re.sub(r"(?<!^)(?=[A-Z])", "-", s).lower()


def panel_thickness(grid):
    s = read("plasma-desktop/layout-templates/org.kde.plasma.desktop.defaultPanel/contents/layout.js")
    m = re.search(r"panel\.height = (.+)", s)
    expr = m.group(1).replace("Math.ceil", "math.ceil").replace("gridUnit", str(grid))
    return int(eval(expr)), m.group(0).strip()


def icon_index(root=ICONS):
    """name -> [[path, min, max], ...] in index.theme directory order.

    Only directories listed in index.theme's Directories= count (KIconTheme ignores the rest, e.g.
    apps/24). min/max is the size range the directory serves without scaling: Fixed = Size,
    Scalable = MinSize..MaxSize, Threshold = Size +- Threshold (kiconthemes/src/kicontheme.cpp).
    """
    theme = (root / "index.theme").read_text()
    dirs = re.search(r"^Directories=(.*)$", theme, re.M).group(1).split(",")
    index = {}
    for d in dirs:
        sec = re.search(r"^\[" + re.escape(d) + r"\]\n((?:[^\[].*\n?)*)", theme, re.M)
        if not sec:
            continue  # no [section]: KIconThemeDir gets Size 0 and is invalid (the Ocean pack has a few)
        keys = dict(re.findall(r"^(\w+)=(.*)$", sec.group(1), re.M))
        size = int(keys.get("Size", 0))
        kind = keys.get("Type", "Threshold")
        if kind == "Fixed":
            lo = hi = size
        elif kind == "Scalable":
            lo, hi = int(keys.get("MinSize", size)), int(keys.get("MaxSize", size))
        else:
            t = int(keys.get("Threshold", 2))
            lo, hi = size - t, size + t
        ddir = root / d
        if not ddir.is_dir():
            continue
        for f in sorted(os.listdir(ddir)):
            if f.endswith(".svg"):
                index.setdefault(f[:-4], []).append([f"{d}/{f}", lo, hi])
    return index


def main():
    units, icons, heading = kirigami_units()
    breeze = int_metrics("breeze/kstyle/breezemetrics.h")
    deco = int_metrics("breeze/kdecoration/breeze.h")
    thickness, thickness_src = panel_thickness(int(units["gridUnit"]))

    L = []
    w = L.append
    w("/* GENERATED by kit/tokens/extract.py from ~/kde/src. Do not edit: use overrides.css. */")
    w(":root {")
    w("  /* Kirigami.Units (kirigami/src/platform/units.cpp) */")
    for k in ["gridUnit", "smallSpacing", "mediumSpacing", "largeSpacing"]:
        w(f"  --k-{kebab(k)}: {units[k]}px;")
    w(f"  --k-corner-radius: {units['cornerRadius']}px;")
    for k in ["veryShortDuration", "shortDuration", "longDuration", "veryLongDuration"]:
        w(f"  --k-{kebab(k)}: {units[k]}ms;")
    w("  /* Kirigami.Units.iconSizes */")
    for k, v in icons.items():
        w(f"  --k-icon-{kebab(k)}: {v}px;")
    w("  /* Kirigami.Heading level factors (kirigami/src/controls/Heading.qml) */")
    for k, v in sorted(heading.items()):
        w(f"  --k-heading-{k}: {v};")
    w("  /* Breeze widget style metrics (breeze/kstyle/breezemetrics.h) */")
    for k, v in breeze.items():
        try:
            float(v)
        except ValueError:
            continue
        unit = "" if ("Bias" in k or "Blend" in k or "Opacity" in k) else "px"
        w(f"  --breeze-{kebab(k).replace('_', '-').replace('--', '-')}: {v}{unit};")
    w("  /* Breeze window decoration (breeze/kdecoration/breeze.h); radius/margins are in units of smallSpacing */")
    for k, v in deco.items():
        try:
            float(v)
        except ValueError:
            continue
        w(f"  --deco-{kebab(k).replace('_', '-').replace('--', '-')}: {v};")
    w(f"  /* Default panel thickness: {thickness_src} */")
    w(f"  --panel-thickness: {thickness}px;")
    w("}")

    for scheme, sel in [("BreezeLight", ':root, [data-scheme="light"]'), ("BreezeDark", '[data-scheme="dark"]')]:
        sets, wm, frame_contrast = color_scheme(scheme)
        w("")
        w(f"/* breeze/colors/{scheme}.colors */")
        w(sel + " {")
        w(f"  --frame-contrast: {float(frame_contrast) * 100:g}%;")
        for set_name, roles in sets.items():
            for role, rgb in roles.items():
                w(f"  --{set_name}-{kebab(role)}: rgb({rgb});")
        for role, rgb in wm.items():
            w(f"  --wm-{kebab(role)}: rgb({rgb});")
        w("}")

    (OUT / "generated.css").write_text("\n".join(L) + "\n")
    idx = icon_index()
    (OUT / "icon-index.json").write_text(json.dumps(idx, separators=(",", ":")))
    print(f"generated.css: {len(L)} lines; icon-index.json: {len(idx)} icons")
    ocean_index()
    tokamak_index()


# Tokamak's own icons (tools/merge-icons.py: Ken's places and the Nuno-style symbolic set), looked up before
# Breeze with ?style=tokamak; served as assets/icons/tokamak.
TOKAMAK_ICONS = Path.home() / "kde/work/tokamak-icons"


def tokamak_index():
    idx = icon_index(TOKAMAK_ICONS)
    (OUT / "tokamak-icon-index.json").write_text(json.dumps(idx, separators=(",", ":")))
    print(f"tokamak-icon-index.json: {len(idx)} icons")


def ocean_index():
    idx = icon_index(OCEAN_ICONS)
    (OUT / "ocean-icon-index.json").write_text(json.dumps(idx, separators=(",", ":")))
    print(f"ocean-icon-index.json: {len(idx)} icons")


if __name__ == "__main__":
    import sys
    ocean_index() if "--ocean-icons" in sys.argv else tokamak_index() if "--tokamak-icons" in sys.argv else main()
