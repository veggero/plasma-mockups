#!/usr/bin/env python3
"""Blue Ocean color schemes, measured on the VDG proposal (Manuel Jesús de la Fuente, Phabricator
T13451 "Combine the best aspects from the various Breeze style proposals", final style "Blue Ocean",
widget sheet ocean3.0_1x.png = reference/blue-ocean/nicco-widgets.png, light and dark).

Neutral greys (no blue cast), a pastel blue for focus and fills, a soft blue selection with navy text.
Writes:
  kit/blueocean/BlueOceanLight.colors, BlueOceanDark.colors   real KDE color schemes
  kit/blueocean/scheme.css   the same roles as the kit's --<set>-<role> variables, scoped to
                             html[data-style="blueocean"], plus the extra --bo-* tones the sheet uses
                             that a .colors file has no role for (frames, fills, glows, gradients)

  python3 kit/blueocean/build.py
"""
from pathlib import Path

HERE = Path(__file__).resolve().parent

# Every value below is a pixel read off the widget sheet (x, y in nicco-widgets.png; dark = x + 979).
PALETTE = {
    "light": dict(
        window="245,245,245",        # content pane behind the tabs/fields (400,310)
        window_alt="240,240,240",
        view="252,252,252",          # sidebar list, text fields, tab page, menus (160,300)
        view_alt="247,247,247",      # Dolphin details view alternate rows (details_view_1x 500,250)
        header="234,234,234",        # title bar + tool bar: a 237 -> 231 gradient (150,89..147)
        button="247,247,247",        # push button: 252 -> 240 gradient, 255 top highlight (385,363..392)
        text="54,54,54", text_inactive="106,109,112",
        sel="185,225,245", on_sel="16,65,91",             # "Selected" sidebar row and its text
        focus="147,209,242",         # focus/hover frame, slider/progress/switch/check fill
        active="99,190,237",         # the selected row's 2px edge strip
        link="31,165,232", visited="161,161,161",
        negative="196,43,43", neutral="176,128,0", positive="39,135,74",
        tooltip="249,250,229", on_tooltip="45,46,25",
        compl="49,49,49", compl_alt="43,43,43", on_compl="218,218,218",
    ),
    "dark": dict(
        window="59,59,59", window_alt="54,54,54",
        view="65,65,65", view_alt="61,61,61",
        header="49,49,49",           # 51 -> 46 gradient
        button="64,64,64",           # 65 -> 62 gradient, 74 top highlight
        text="218,218,218", text_inactive="168,168,168",
        sel="64,103,124", on_sel="208,219,225",
        focus="62,152,199",
        active="62,152,199",
        link="31,165,232", visited="161,161,161",
        negative="237,92,92", neutral="232,184,64", positive="98,196,124",
        tooltip="68,70,37", on_tooltip="238,239,225",
        compl="43,43,43", compl_alt="38,38,38", on_compl="218,218,218",
    ),
}

# Tones with no KDE color role, read off the same sheet.
EXTRA = {
    "light": {
        "frame": "219,219,219",          # frames: tab page, text fields, list box, sidebar edge (238,210)
        "control": "194,194,194",        # control outlines: buttons, check boxes, slider handle (376,378)
        "groove": "237,237,237", "groove-line": "212,212,212",   # slider/progress/switch track (560,241..246)
        "fill-line": "125,178,206",      # outline of the blue fills (470,241)
        "mark": "16,65,91",              # check mark / radio dot (517,299)
        "glow": "203,231,245",           # 2px focus ring outside a focused button/field (516,366)
        "hover": "225,241,249",          # "Highlighted" sidebar row (180,220)
        "row-sel": "222,240,249", "row-sel-line": "192,228,246",   # selected list row / menu item (410,262)
        "header-top": "237,237,237", "header-bottom": "231,231,231",
        "header-light": "237,237,237", "header-line": "212,212,212",   # header's lower edge (480,148..149)
        "button-top": "252,252,252", "button-bottom": "240,240,240", "button-light": "255,255,255",
        "pressed-top": "234,234,234", "pressed-bottom": "245,245,245", "pressed-light": "249,249,249",
        "disabled": "237,237,237",       # disabled button face (595,380)
        "handle-top": "251,251,251", "handle-bottom": "245,245,245",
        "tab": "237,237,237",            # unselected tab (330,172)
        "tooltip-line": "213,216,168",
        "shadow": "0 0 0 / 0.07",
        "window-outline": "0 0 0 / 0.16",
        "window-light": "255 255 255 / 0.55",
    },
    "dark": {
        "frame": "38,38,38", "control": "38,38,38",
        "groove": "51,51,51", "groove-line": "38,38,38",
        "fill-line": "54,106,133",
        "mark": "208,219,225",
        "glow": "62,90,104",
        "hover": "65,80,89",
        "row-sel": "64,83,92", "row-sel-line": "64,100,118",
        "header-top": "51,51,51", "header-bottom": "46,46,46",
        "header-light": "51,51,51", "header-line": "25,25,25",
        "button-top": "65,65,65", "button-bottom": "62,62,62", "button-light": "74,74,74",
        "pressed-top": "51,51,51", "pressed-bottom": "59,59,59", "pressed-light": "69,69,69",
        "disabled": "51,51,51",
        "handle-top": "64,64,64", "handle-bottom": "59,59,59",
        "tab": "51,51,51",
        "tooltip-line": "33,33,27",
        "shadow": "0 0 0 / 0.14",
        "window-outline": "0 0 0 / 0.30",
        "window-light": "255 255 255 / 0.05",
    },
}


def roles(p):
    fg = lambda normal, inactive: dict(
        ForegroundNormal=normal, ForegroundInactive=inactive, ForegroundActive=p["active"],
        ForegroundLink=p["link"], ForegroundVisited=p["visited"], ForegroundNegative=p["negative"],
        ForegroundNeutral=p["neutral"], ForegroundPositive=p["positive"])
    deco = dict(DecorationFocus=p["focus"], DecorationHover=p["focus"])
    t = lambda: fg(p["text"], p["text_inactive"])
    s = {
        "Window": dict(BackgroundNormal=p["window"], BackgroundAlternate=p["window_alt"], **t(), **deco),
        "Header": dict(BackgroundNormal=p["header"], BackgroundAlternate=p["header"], **t(), **deco),
        "View": dict(BackgroundNormal=p["view"], BackgroundAlternate=p["view_alt"], **t(), **deco),
        "Button": dict(BackgroundNormal=p["button"], BackgroundAlternate=p["window"], **t(), **deco),
        "Selection": dict(BackgroundNormal=p["sel"], BackgroundAlternate=p["sel"], **fg(p["on_sel"], p["on_sel"]), **deco),
        "Tooltip": dict(BackgroundNormal=p["tooltip"], BackgroundAlternate=p["tooltip"], **fg(p["on_tooltip"], p["on_tooltip"]), **deco),
        "Complementary": dict(BackgroundNormal=p["compl"], BackgroundAlternate=p["compl_alt"], **fg(p["on_compl"], "168,168,168"), **deco),
    }
    s["Header][Inactive"] = dict(s["Header"])
    wm = dict(activeBackground=p["header"], activeBlend=p["header"], activeForeground=p["text"],
              inactiveBackground=p["header"], inactiveBlend=p["header"], inactiveForeground=p["text_inactive"])
    return s, wm


def kebab(s):
    return "".join("-" + c.lower() if c.isupper() else c for c in s).lstrip("-")


def main():
    css = ["/* GENERATED by kit/blueocean/build.py from its PALETTE and EXTRA. Do not edit. */"]
    for scheme, p in PALETTE.items():
        sets, wm = roles(p)
        name = f"BlueOcean{scheme.capitalize()}"
        ini = [f"[General]\nName=Blue Ocean {scheme.capitalize()}\nColorScheme={name}\n", "[KDE]\ncontrast=4\nframeContrast=0.14\n"]
        for st, vals in sets.items():
            ini.append(f"[Colors:{st}]\n" + "".join(f"{k}={v}\n" for k, v in vals.items()))
        ini.append("[WM]\n" + "".join(f"{k}={v}\n" for k, v in wm.items()))
        (HERE / f"{name}.colors").write_text("\n".join(ini))
        sel = f'[data-style="blueocean"][data-scheme="{scheme}"], [data-style="blueocean"] [data-scheme="{scheme}"]'
        lines = ["  --frame-contrast: 14%;"]
        for st, vals in sets.items():
            prefix = "header-inactive" if st == "Header][Inactive" else st.lower()
            for k, v in vals.items():
                lines.append(f"  --{prefix}-{kebab(k)}: rgb({v});")
        for k, v in wm.items():
            lines.append(f"  --wm-{kebab(k)}: rgb({v});")
        lines.append(f"  --selection-background-inactive: rgb({p['sel']});")
        lines.append(f"  --bo-focus: rgb({p['focus']});")
        lines.append(f"  --bo-active: rgb({p['active']});")
        for k, v in EXTRA[scheme].items():
            lines.append(f"  --bo-{k}: rgb({v.replace(',', ' ') if '/' in v else v});")
        css.append(sel + " {\n" + "\n".join(lines) + "\n}")
    (HERE / "scheme.css").write_text("\n".join(css) + "\n")
    print("wrote", HERE / "scheme.css")


if __name__ == "__main__":
    main()
