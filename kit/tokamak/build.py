#!/usr/bin/env python3
"""Tokamak color schemes, derived from the wallpaper the way the four-material system does it.

Material A (solid pastel) is the Window and View color: one calm canvas, tinted 10% toward the
wallpaper's dominant hue. Material B (vibrant frosted glass) is the Header and Tooltip color; its
translucent form is drawn by the layer (tokens.css). The accent (Selection) is the same hue,
saturated. Light follows Next Light (a blue, hue 213), dark follows Next Dark (an indigo, hue 256); every other
wallpaper of kit/wallpapers.json (tools/wallpapers.py) gets its own pair, for html[data-wall].
Writes:
  kit/tokamak/TokamakLight.colors, TokamakDark.colors   real KDE color schemes (Next)
  kit/tokamak/scheme.css                                the kit's --<set>-<role> variables,
                                                        scoped to html[data-style="tokamak"] (and [data-wall])

  python3 kit/tokamak/build.py
"""
import colorsys, json, math
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
WALLS = HERE.parent.parent / "assets/wallpapers"


def hsl(h, s, l):
    r, g, b = colorsys.hls_to_rgb((h % 360) / 360, l, s)
    return [round(r * 255), round(g * 255), round(b * 255)]


def wallpaper_hue(path, floor=.14):
    """Dominant hue: saturation-weighted 10-degree histogram, the best bin and its neighbours averaged. A grey
    wallpaper takes the hue of what little colour it has."""
    im = Image.open(path).convert("RGB").resize((72, 72))
    B = 36
    w, hs, hc, ss = [0.0] * B, [0.0] * B, [0.0] * B, [0.0] * B
    for r, g, b in im.get_flattened_data() if hasattr(im, "get_flattened_data") else im.getdata():
        h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
        h *= 360
        if s < floor or l < .12 or l > .9:
            continue
        wt = s * s * max(.15, 1 - abs(l - .52) * 1.5)
        i, rad = int(h // 10) % B, math.radians(h)
        w[i] += wt; hs[i] += math.sin(rad) * wt; hc[i] += math.cos(rad) * wt; ss[i] += s * wt
    if not any(w):
        return wallpaper_hue(path, floor / 3) if floor > .01 else (220, .68)
    best = max(range(B), key=lambda i: w[i] + .5 * (w[i - 1] + w[(i + 1) % B]))
    p, n = best - 1, (best + 1) % B
    hue = (math.degrees(math.atan2(hs[best] + hs[p] + hs[n], hc[best] + hc[p] + hc[n])) + 360) % 360
    sat = ss[best] / w[best]
    return hue, max(.68, min(.92, sat * 1.2))


def material(scheme, hue, sat):
    """Materials A, A-well and B for one scheme (u = the 10% tint)."""
    u = .25
    chroma = max(.74, min(.96, sat * 1.15))
    if scheme == "light":
        cl = .996 - .085 * u
        cs = chroma * min(.92, u ** .5)
        return dict(hue=hue, a=hsl(hue, cs, cl), a_alt=hsl(hue, cs, cl - .016), well=hsl(hue, min(.94, cs * 1.05), cl - .032),
                    b=hsl(hue, chroma * min(1, u ** .45), 1 - .14 * u),
                    text=[27, 34, 48], muted=[90, 102, 125],
                    accent=hsl(hue, .78, .56), link=hsl(hue, .72, .46), visited=hsl((hue + 50) % 360, .45, .45),
                    negative=[214, 48, 58], neutral=[214, 124, 0], positive=[31, 150, 90],
                    compl=hsl(hue, .22, .16), compl_alt=hsl(hue, .2, .2), on_compl=[239, 243, 250])
    cl = .11 + .035 * u
    cs = chroma * .5 * u ** .65
    return dict(hue=hue, a=hsl(hue, cs, cl), a_alt=hsl(hue, cs, cl + .014), well=hsl(hue, cs * .95, max(.06, cl - .028)),
                b=hsl(hue, chroma * .68 * u ** .6, .13 + .055 * u),
                text=[239, 243, 250], muted=[158, 169, 190],
                accent=hsl(hue, .78, .6), link=hsl(hue, .85, .72), visited=hsl((hue + 50) % 360, .6, .74),
                negative=[240, 90, 95], neutral=[245, 160, 50], positive=[70, 200, 130],
                compl=hsl(hue, .3, .09), compl_alt=hsl(hue, .26, .13), on_compl=[239, 243, 250])


c = lambda v: ",".join(map(str, v))
def palette(m):
    return dict(
        window=c(m["a"]), window_alt=c(m["a_alt"]),
        header=c(m["b"]), header_alt=c(m["b"]), header_inactive=c(m["a"]),
        view=c(m["a"]), view_alt=c(m["a_alt"]),
        button=c(m["well"]), button_alt=c(m["a"]),
        text=c(m["text"]), text_inactive=c(m["muted"]),
        accent=c(m["accent"]), on_accent="255,255,255",
        link=c(m["link"]), visited=c(m["visited"]),
        negative=c(m["negative"]), neutral=c(m["neutral"]), positive=c(m["positive"]),
        tooltip=c(m["b"]), on_tooltip=c(m["text"]),
        compl=c(m["compl"]), compl_alt=c(m["compl_alt"]), on_compl=c(m["on_compl"]),
    )


# (wallpaper id, scheme) -> its materials; Next first, the default
MATERIALS = {}
for wall in json.loads((HERE.parent / "wallpapers.json").read_text()):
    for scheme in ("light", "dark"):
        MATERIALS[wall["id"], scheme] = material(scheme, *wallpaper_hue(WALLS / wall[scheme]))


def roles(p):
    fg = lambda normal, inactive: dict(
        ForegroundNormal=normal, ForegroundInactive=inactive, ForegroundActive=p["accent"],
        ForegroundLink=p["link"], ForegroundVisited=p["visited"], ForegroundNegative=p["negative"],
        ForegroundNeutral=p["neutral"], ForegroundPositive=p["positive"])
    deco = dict(DecorationFocus=p["accent"], DecorationHover=p["accent"])
    t = lambda: fg(p["text"], p["text_inactive"])
    s = {
        "Window": dict(BackgroundNormal=p["window"], BackgroundAlternate=p["window_alt"], **t(), **deco),
        "Header": dict(BackgroundNormal=p["header"], BackgroundAlternate=p["header_alt"], **t(), **deco),
        "View": dict(BackgroundNormal=p["view"], BackgroundAlternate=p["view_alt"], **t(), **deco),
        "Button": dict(BackgroundNormal=p["button"], BackgroundAlternate=p["button_alt"], **t(), **deco),
        "Selection": dict(BackgroundNormal=p["accent"], BackgroundAlternate=p["accent"], **fg(p["on_accent"], p["on_accent"]), **deco),
        "Tooltip": dict(BackgroundNormal=p["tooltip"], BackgroundAlternate=p["tooltip"], **fg(p["on_tooltip"], p["text_inactive"]), **deco),
        "Complementary": dict(BackgroundNormal=p["compl"], BackgroundAlternate=p["compl_alt"], **fg(p["on_compl"], p["text_inactive"]), **deco),
    }
    s["Header][Inactive"] = dict(s["Header"], BackgroundNormal=p["header_inactive"], BackgroundAlternate=p["header_inactive"])
    wm = dict(activeBackground=p["header"], activeBlend=p["header"], activeForeground=p["text"],
              inactiveBackground=p["header_inactive"], inactiveBlend=p["header_inactive"], inactiveForeground=p["text_inactive"])
    return s, wm


def kebab(s):
    return "".join("-" + c.lower() if c.isupper() else c for c in s).lstrip("-")


def main():
    css = ["/* GENERATED by kit/tokamak/build.py from kit/wallpapers.json. Do not edit. */"]
    for (wall, scheme), m in MATERIALS.items():
        sets, wm = roles(palette(m))
        if wall == "next":
            name = f"Tokamak{scheme.capitalize()}"
            ini = [f"[General]\nName=Tokamak {scheme.capitalize()}\nColorScheme={name}\n", "[KDE]\ncontrast=4\nframeContrast=0.10\n"]
            for st, vals in sets.items():
                ini.append(f"[Colors:{st}]\n" + "".join(f"{k}={v}\n" for k, v in vals.items()))
            ini.append("[WM]\n" + "".join(f"{k}={v}\n" for k, v in wm.items()))
            (HERE / f"{name}.colors").write_text("\n".join(ini))
            w = '[data-style="tokamak"]'
        else:
            w = f'html[data-style="tokamak"][data-wall="{wall}"]'
        sel = f'{w}[data-scheme="{scheme}"], {w} [data-scheme="{scheme}"]'
        lines = ["  --frame-contrast: 10%;"]
        for st, vals in sets.items():
            prefix = "header-inactive" if st == "Header][Inactive" else st.lower()
            for k, v in vals.items():
                lines.append(f"  --{prefix}-{kebab(k)}: rgb({v});")
        for k, v in wm.items():
            lines.append(f"  --wm-{kebab(k)}: rgb({v});")
        lines += [f"  --tk-hue: {round(m['hue'])};", f"  --tk-a: rgb({c(m['a'])});", f"  --tk-a-alt: rgb({c(m['a_alt'])});",
                  f"  --tk-well: {well_glaze(c(m['a']), c(m['well']))};", f"  --tk-well-solid: rgb({c(m['well'])});",
                  f"  --tk-b-rgb: {' '.join(map(str, m['b']))};",
                  # the accent fill's gradient is barely there: one point of lightness top to bottom
                  f"  --tk-accent-hi: hsl({round(m['hue'])} 77% {57.5 if scheme == 'light' else 60}%);",
                  f"  --tk-accent-lo: hsl({round(m['hue'])} 76% {56.5 if scheme == 'light' else 59}%);"]
        css.append(sel + " {\n" + "\n".join(lines) + "\n}")
    (HERE / "scheme.css").write_text("\n".join(css) + "\n")
    print("wrote", HERE / "scheme.css")


# A-well as a tint rather than a colour: over A it lands exactly on the solid well, over B (the frost) it reads as a
# recess in the glass instead of a pale patch. Chrome blends in 8 bits with its own rounding, so for the palettes in
# use the ink was measured in Chrome (every ink over A at each alpha, read back); other palettes get the closest ink.
MEASURED_GLAZE = {("246,248,251", "234,240,246"): ((102, 153, 191), 20), ("28,25,35", "21,20,27"): ((1, 8, 4), 64)}
def well_glaze(a, well):
    if (a, well) in MEASURED_GLAZE:
        ink, k = MEASURED_GLAZE[(a, well)]
    else:
        A, W = [list(map(int, v.split(","))) for v in (a, well)]
        k = 20 if sum(W) < sum(A) and sum(A) > 382 else 64
        ink = [max(0, min(255, round(x - (x - w) * 255 / k))) for x, w in zip(A, W)]
    return f"rgb({' '.join(map(str, ink))} / {k / 255:.4f})"


if __name__ == "__main__":
    main()
