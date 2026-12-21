#!/usr/bin/env python3
"""Render pages with the Blue Ocean layer to any file name (tools/render.py names its output after
mockups/..., so it can't render the pages in kit/blueocean/sheet/ or write the showcase).

  shoot.py PAGE[?query] OUT.png [--dark] [--scale 2]     one page
  shoot.py --showcase                                   the 12-image showcase (2x) into renders-blueocean/showcase/

Same Chromium settings as tools/render.py. Run with the Playwright venv:
  ~/libre-work/venvs/capture/bin/python kit/blueocean/shoot.py ...
"""
import functools
import http.server
import re
import socketserver
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
SHOWCASE = [  # page, scheme, file name
    ("mockups/plasma/desktop-windows.html", "light", "01-desktop-dolphin-konsole"),
    ("mockups/plasma/calendar.html", "light", "02-calendar"),
    ("mockups/plasma/kickoff.html", "dark", "03-kickoff-dark"),
    ("mockups/apps/dolphin/details.html", "light", "04-dolphin-details"),
    ("mockups/apps/systemsettings/home.html", "dark", "05-system-settings-dark"),
    ("mockups/apps/kate/editor.html", "light", "06-kate-editor"),
    ("mockups/plasma/tray-volume.html", "dark", "07-audio-volume-dark"),
    ("mockups/apps/discover/app-page.html", "light", "08-discover-app-page"),
    ("mockups/apps/elisa/albums.html", "dark", "09-elisa-albums-dark"),
    ("mockups/plasma/tray-network.html", "light", "10-networks"),
    ("mockups/apps/ark/extract.html", "dark", "11-ark-extract-dark"),
    ("mockups/plasma/krunner-results.html", "light", "12-krunner"),
]


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def size_of(page_path):
    m = re.search(r'<meta\s+name="mockup-size"\s+content="(\d+)x(\d+)"', (ROOT / page_path.split("?")[0]).read_text())
    return (int(m.group(1)), int(m.group(2))) if m else (1280, 800)


def main():
    args = sys.argv[1:]
    if "--showcase" in args:
        out = ROOT / "renders-blueocean/showcase"
        out.mkdir(parents=True, exist_ok=True)
        jobs = [(p, s, out / f"{n}.png", 2) for p, s, n in SHOWCASE]
    else:
        scale = int(args[args.index("--scale") + 1]) if "--scale" in args else 1
        jobs = [(args[0], "dark" if "--dark" in args else "light", Path(args[1]).resolve(), scale)]
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{httpd.server_address[1]}/"
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--font-render-hinting=slight", "--disable-font-subpixel-positioning"])
        for page_path, scheme, out, scale in jobs:
            w, h = size_of(page_path)
            ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=scale)
            page = ctx.new_page()
            errors = []
            page.on("console", lambda m: errors.append(m.text) if m.type in ("error", "warning") else None)
            sep = "&" if "?" in page_path else "?"
            page.goto(base + page_path + sep + "style=blueocean" + ("&scheme=dark" if scheme == "dark" else ""))
            page.wait_for_function("window.kitReady !== undefined")
            page.evaluate("window.kitReady")
            out.parent.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=str(out))
            ctx.close()
            print(out, ("  ! " + " | ".join(sorted(set(errors)))[:300]) if errors else "")
        browser.close()
    httpd.shutdown()


if __name__ == "__main__":
    main()
