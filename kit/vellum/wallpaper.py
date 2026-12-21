#!/usr/bin/env python3
"""Vellum's wallpaper, drawn procedurally: one stroke of highlighter on a desk, and two sheets of
vellum (translucent drafting paper) laid over it. Where a sheet covers the stroke, the stroke shows
through paler; where the two sheets overlap, the paper gets denser. Same materials as the UI:
paper, one highlighter, and shadow only where something lies on top of something else.

  python3 kit/vellum/wallpaper.py   ->  assets/wallpapers/vellum-light.svg, vellum-dark.svg
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
W, H = 2560, 1600

SCHEMES = {
    "light": dict(desk="#e4dfd5", sheet="#fdfcf8", sheet_op=0.58, edge="#ffffff", edge_op=0.9,
                  hl="#ffda4f", hl_op=0.95, blend="multiply",
                  shadow="#3c2c14", shadow_op=0.10, grain=0.04),
    "dark": dict(desk="#1c1b19", sheet="#d6cab4", sheet_op=0.085, edge="#e8dfcf", edge_op=0.13,
                 hl="#e7b93a", hl_op=0.92, blend="normal",
                 shadow="#000000", shadow_op=0.45, grain=0.03),
}


def make(scheme):
    c = SCHEMES[scheme]
    # the stroke: a chisel-tip marker swipe, slightly uneven along its length
    sx, sy, sl, sh, chisel = 1080, 560, 1320, 132, 46
    stroke = (f"M{sx},{sy} L{sx + sl},{sy - 6} L{sx + sl - chisel},{sy + sh - 4} "
              f"L{sx - chisel},{sy + sh} Z")
    out = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" preserveAspectRatio="xMidYMid slice">',
        "<defs>",
        # a sheet lifted off the desk: wide soft shadow plus a tight contact shadow
        f'<filter id="lift" x="-10%" y="-10%" width="120%" height="120%">'
        f'<feDropShadow dx="0" dy="14" stdDeviation="30" flood-color="{c["shadow"]}" flood-opacity="{c["shadow_op"]}"/>'
        f'<feDropShadow dx="0" dy="1" stdDeviation="1.2" flood-color="{c["shadow"]}" flood-opacity="{c["shadow_op"] * 0.8}"/></filter>',
        # marker ink: ragged edges and faint streaks along the stroke
        '<filter id="marker" x="-5%" y="-20%" width="110%" height="140%">'
        '<feTurbulence type="fractalNoise" baseFrequency="0.01 0.06" numOctaves="2" seed="4" result="n"/>'
        '<feDisplacementMap in="SourceGraphic" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G" result="d"/>'
        '<feTurbulence type="fractalNoise" baseFrequency="0.0015 0.11" numOctaves="1" seed="9" result="s"/>'
        '<feColorMatrix in="s" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.35 1.12" result="sa"/>'
        '<feComposite in="d" in2="sa" operator="in"/></filter>',
        f'<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="11" stitchTiles="stitch"/>'
        f'<feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.42  0 0 0 0 0.38  0 0 0 {c["grain"] * 6} {-c["grain"] * 2.2}"/></filter>',
        "</defs>",
        f'<rect width="{W}" height="{H}" fill="{c["desk"]}"/>',
        # the highlighter stroke on the desk
        f'<g transform="rotate(-7 {sx + sl / 2} {sy + sh / 2})" style="mix-blend-mode:{c["blend"]}">'
        f'<path d="{stroke}" fill="{c["hl"]}" fill-opacity="{c["hl_op"]}" filter="url(#marker)"/></g>',
        # sheet 1: from the top right, covering the stroke's right half
        f'<g transform="rotate(5 2100 420)" filter="url(#lift)">'
        f'<rect x="1720" y="-420" width="1300" height="1560" rx="4" fill="{c["sheet"]}" fill-opacity="{c["sheet_op"]}" '
        f'stroke="{c["edge"]}" stroke-opacity="{c["edge_op"]}" stroke-width="2"/></g>',
        # sheet 2: from the bottom left, under the panel and the launcher
        f'<g transform="rotate(-4 700 1300)" filter="url(#lift)">'
        f'<rect x="-400" y="880" width="2300" height="1100" rx="4" fill="{c["sheet"]}" fill-opacity="{c["sheet_op"]}" '
        f'stroke="{c["edge"]}" stroke-opacity="{c["edge_op"]}" stroke-width="2"/></g>',
        f'<rect width="{W}" height="{H}" filter="url(#grain)"/>',
        "</svg>",
    ]
    dst = ROOT / f"assets/wallpapers/vellum-{scheme}.svg"
    dst.write_text("\n".join(out))
    print("wrote", dst)


if __name__ == "__main__":
    make("light")
    make("dark")
