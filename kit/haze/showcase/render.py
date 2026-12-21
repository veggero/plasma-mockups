#!/usr/bin/env python3
"""Render the Haze showcase (10 images at 2x) into renders-haze/showcase/.

tools/render.py names its output after mockups/..., so it can't render the showcase pages in this
folder; this does, with the same Chromium settings.

  ~/libre-work/venvs/capture/bin/python kit/haze/showcase/render.py
"""
import functools
import http.server
import re
import socketserver
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "renders-haze/showcase"
SHOTS = [  # page, scheme, file name
    ("kit/haze/showcase/desktop.html", "light", "01-desktop-overlapping-windows"),
    ("kit/haze/showcase/desktop-kickoff.html", "dark", "02-kickoff-next-to-dolphin-dark"),
    ("kit/haze/showcase/desktop-tray.html", "light", "03-tray-volume-next-to-infocenter"),
    ("mockups/apps/systemsettings/home.html", "dark", "04-system-settings-dark"),
    ("mockups/apps/discover/home.html", "light", "05-discover-home"),
    ("mockups/apps/kate/terminal.html", "dark", "06-kate-terminal-dark"),
    ("mockups/apps/elisa/now-playing.html", "dark", "07-elisa-now-playing-dark"),
    ("mockups/apps/ark/extract.html", "light", "08-ark-extract"),
    ("mockups/plasma/krunner-results.html", "dark", "09-krunner-dark"),
    ("mockups/plasma/lockscreen.html", "dark", "10-lockscreen-dark"),
]


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{httpd.server_address[1]}/"
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--font-render-hinting=slight", "--disable-font-subpixel-positioning"])
        for page_path, scheme, name in SHOTS:
            m = re.search(r'<meta\s+name="mockup-size"\s+content="(\d+)x(\d+)"', (ROOT / page_path).read_text())
            w, h = (int(m.group(1)), int(m.group(2))) if m else (1280, 800)
            ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=2)
            page = ctx.new_page()
            page.goto(base + page_path + "?style=haze" + ("&scheme=dark" if scheme == "dark" else ""))
            page.wait_for_function("window.kitReady !== undefined")
            page.evaluate("window.kitReady")
            page.screenshot(path=str(OUT / f"{name}.png"))
            ctx.close()
            print(name)
        browser.close()
    httpd.shutdown()


if __name__ == "__main__":
    main()
