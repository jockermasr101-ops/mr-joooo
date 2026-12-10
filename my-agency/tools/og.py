#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يولّد صور الـ OG (1200×630) وأيقونات التطبيق باستخدام Chrome الحقيقي."""
import json
import os
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, "assets", "img")
FONTS = "file://" + os.path.join(ROOT, "assets", "fonts")
TMP = "/tmp/og"
CHROME = "google-chrome"

SITE = json.load(open(os.path.join(ROOT, "content", "site.json"), encoding="utf-8"))
WORKS = json.load(open(os.path.join(ROOT, "content", "works.json"), encoding="utf-8"))

CSS = """
@font-face{font-family:'Tajawal';font-weight:800;src:url('%(f)s/tajawal-800-arabic.woff2') format('woff2');unicode-range:U+0600-06FF,U+FB50-FDFF,U+FE70-FEFC}
@font-face{font-family:'Tajawal';font-weight:800;src:url('%(f)s/tajawal-800-latin.woff2') format('woff2');unicode-range:U+0000-00FF}
@font-face{font-family:'Tajawal';font-weight:400;src:url('%(f)s/tajawal-400-arabic.woff2') format('woff2');unicode-range:U+0600-06FF,U+FB50-FDFF,U+FE70-FEFC}
@font-face{font-family:'Tajawal';font-weight:400;src:url('%(f)s/tajawal-400-latin.woff2') format('woff2');unicode-range:U+0000-00FF}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;font-family:'Tajawal',sans-serif;background:#101A4D;color:#F7F6F2;position:relative;overflow:hidden}
.tile{position:absolute;left:-40px;top:-60px;width:520px;height:760px;background:#2F4BFF;clip-path:polygon(0 10%,100% 0,100% 90%,0 100%)}
.grid{position:absolute;inset:0;padding:64px 72px;display:flex;flex-direction:column;justify-content:space-between;z-index:2}
.brand{display:flex;align-items:center;gap:14px;font-size:26px;font-weight:800;letter-spacing:.02em}
.brand small{display:block;font-size:13px;letter-spacing:.22em;color:#A9B6DE;font-weight:400;margin-top:4px}
.mark{width:40px;height:40px}
h1{font-size:64px;line-height:1.1;font-weight:800;max-width:820px}
h1 em{color:#FB8F4B;font-style:normal}
p{font-size:26px;color:#C7D2F2;max-width:700px;line-height:1.45;font-weight:400}
.foot{display:flex;align-items:center;justify-content:space-between;font-size:20px;color:#A9B6DE}
.thumb{position:absolute;left:0;top:0;width:1200px;height:630px;object-fit:cover;opacity:.30}
.thumbbox{position:absolute;inset-inline-end:0;top:0;width:520px;height:630px;overflow:hidden}
.thumbbox img{width:100%;height:100%;object-fit:cover}
"""

MARK = ('<svg class="mark" viewBox="0 0 32 32"><path d="M0 5 L32 0 L32 27 L0 32 Z" fill="#fff"/>'
        '<path d="M8 24 V12 L16 19 L24 12 V24" fill="none" stroke="#101A4D" stroke-width="3.4"/></svg>')


def page(name, title, sub, thumb=None):
    t = '<div class="tile"></div>'
    if thumb:
        t += '<div class="thumbbox"><img src="file://%s" alt=""></div>' % thumb
    css = CSS.replace("%(f)s", FONTS)
    html = """<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<style>__CSS__</style></head><body>__TILE__
<div class="grid">
  <div class="brand">__MARK__<div>MY AGENCY<small>DESIGN STUDIO</small></div></div>
  <div><h1>__TITLE__</h1><p>__SUB__</p></div>
  <div class="foot"><span>my-agency</span><span>my-agency.vercel.app</span></div>
</div></body></html>"""
    html = (html.replace("__CSS__", css).replace("__TILE__", t).replace("__MARK__", MARK)
                .replace("__TITLE__", title).replace("__SUB__", sub))
    path = os.path.join(TMP, name + ".html")
    open(path, "w", encoding="utf-8").write(html)
    out = os.path.join(IMG, "og-%s.png" % name)
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-sandbox",
                    "--allow-file-access-from-files", "--window-size=1200,630",
                    "--force-device-scale-factor=1", "--virtual-time-budget=4000",
                    "--screenshot=" + out, "file://" + path], capture_output=True, timeout=90)
    print("og-%s.png %d" % (name, os.path.getsize(out)))


def icon():
    html = """<!doctype html><html><head><meta charset="utf-8"><style>
    body{margin:0;width:512px;height:512px;background:transparent}
    svg{width:512px;height:512px;display:block}</style></head><body>
    <svg viewBox="0 0 32 32"><path d="M0 5 L32 0 L32 27 L0 32 Z" fill="#2F4BFF"/>
    <path d="M8 24 V12 L16 19 L24 12 V24" fill="none" stroke="#fff" stroke-width="3.4"/></svg>
    </body></html>"""
    p = os.path.join(TMP, "icon.html")
    open(p, "w", encoding="utf-8").write(html)
    big = os.path.join(IMG, "icon-512.png")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-sandbox",
                    "--default-background-color=00000000", "--window-size=512,512",
                    "--screenshot=" + big, "file://" + p], capture_output=True, timeout=60)
    from PIL import Image
    Image.open(big).resize((192, 192), Image.LANCZOS).save(os.path.join(IMG, "icon-192.png"))
    print("icons ok")


def main():
    os.makedirs(TMP, exist_ok=True)
    os.makedirs(IMG, exist_ok=True)
    icon()
    page("home", "تصميم يخلّي مطعمك <em>يتشاف</em>.",
         "هوية، منيو، منشورات، ريلز، وصفحات سريعة — تنفيذ شخصي مباشر.", os.path.join(IMG, "cafe-720.webp"))
    page("work", "الأعمال", "شغل حقيقي بمقاساته الحقيقية.", os.path.join(IMG, "resto-720.webp"))
    page("services", "الخدمات والأسعار", "لوجو وهوية · منيوهات · منشورات · ريلز · صفحات HTML.",
         os.path.join(IMG, "gym-720.webp"))
    page("about", "عن الوكالة", "تنفيذ شخصي مباشر، من غير وسطاء ولا أرقام مش حقيقية.",
         os.path.join(IMG, "cafe-720.webp"))
    page("contact", "ابعت بريف", "اكتب اللي محتاجه وميزانيتك التقريبية، وهرد عليك بالتصور والسعر.",
         os.path.join(IMG, "cover-720.webp"))
    for w in WORKS:
        page(w["slug"], w["title"]["ar"], w["summary"]["ar"],
             os.path.join(IMG, "%s-720.webp" % w["images"][0]["src"]))


if __name__ == "__main__":
    main()
