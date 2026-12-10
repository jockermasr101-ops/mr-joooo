#!/usr/bin/env python3
"""
سكرين شوتس للموقع من متصفح Chrome حقيقي (headless).

    python3 tools/shots.py                 # كل الصفحات الأساسية على 3 مقاسات
    python3 tools/shots.py / /work         # صفحات محددة
    python3 tools/shots.py --dark /        # الوضع الداكن

بيشتغل على سيرفر محلي شغّال على http://127.0.0.1:8088 (أو PORT).
الصور بتتحفظ في /downloads/shots/
"""
import os
import subprocess
import sys
import time

PORT = os.environ.get("PORT", "8088")
BASE = "http://127.0.0.1:%s" % PORT
OUT = "/downloads/shots"
CHROME = "google-chrome"

WIDTHS = [(360, "mobile"), (768, "tablet"), (1280, "desktop")]

DEFAULT_ROUTES = ["/", "/work", "/work/cafe-identity", "/services", "/about",
                  "/contact", "/thanks", "/404", "/privacy", "/en", "/en/work", "/admin"]


def shot(route, width, label, dark=False, full=True):
    name = route.strip("/").replace("/", "-") or "home"
    if dark:
        name += "-dark"
    path = os.path.join(OUT, "%s-%s.png" % (name, label))
    tmp = os.path.join("/tmp", "prof-%s-%s" % (name, label))
    url = BASE + route
    cmd = [CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
           "--no-sandbox", "--disable-dev-shm-usage",
           "--user-data-dir=" + tmp,
           "--force-device-scale-factor=1",
           "--window-size=%d,1400" % width,
           "--virtual-time-budget=6000",
           "--screenshot=" + path]
    if full:
        cmd.insert(1, "--screenshot-format=png")
        cmd.insert(1, "--window-size")
    if dark:
        cmd.insert(1, "--force-dark-mode")
    cmd.append(url)
    subprocess.run(cmd, capture_output=True, timeout=90)
    size = os.path.getsize(path) if os.path.exists(path) else 0
    print("%-40s %5s %8d bytes" % (route, label, size))
    return path


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dark = "--dark" in sys.argv
    routes = args or DEFAULT_ROUTES
    os.makedirs(OUT, exist_ok=True)
    for route in routes:
        for w, label in WIDTHS:
            shot(route, w, label, dark)


if __name__ == "__main__":
    main()
