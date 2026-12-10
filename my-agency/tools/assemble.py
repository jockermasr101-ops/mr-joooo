#!/usr/bin/env python3
"""
تجميع مشروع MY AGENCY: بياخد ملفات المصدر (assets + الصفحات اللي اتولدت) وبيطلع مجلد public/ جاهز للنشر.

الخطوات:
1) يفك أي ملف فيه علامات <!-- FILE: path --> لملفات منفصلة.
2) ينسخ assets/ (خطوط، صور، css، js) لـ public/assets مع اسم فيه hash للـ css/js وتحديث الروابط.
3) يبدّل دومين العرض بالدومين النهائي.
4) يولّد sitemap.xml و robots.txt و security.txt و manifest و 404 و vercel.json بترويسات الأمان و hashes الـ CSP.
5) يولّد firestore.rules بإيميل المالك من content/site.json.

الاستخدام:  python3 tools/assemble.py [--domain https://example.com]
"""
import hashlib
import json
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, "public")
SRC = os.path.join(ROOT, "src")
ASSETS = os.path.join(ROOT, "assets")
CONTENT = os.path.join(ROOT, "content")

PLACEHOLDER_DOMAIN = "https://my-agency.vercel.app"


def load_json(name):
    with open(os.path.join(CONTENT, name), encoding="utf-8") as f:
        return json.load(f)


SITE = load_json("site.json")
DOMAIN = SITE["brand"]["domain"].rstrip("/")
if "--domain" in sys.argv:
    DOMAIN = sys.argv[sys.argv.index("--domain") + 1].rstrip("/")
    if not re.match(r"^https://[A-Za-z0-9.-]+$", DOMAIN):
        sys.exit("الدومين لازم يبدأ بـ https:// ومن غير مسار")


# ---------- 1) فك الملفات المجمّعة ----------
def split_bundles():
    """أي ملف في src/ فيه علامة <!-- FILE: x --> بيتقسم لملفات في src/pages/."""
    pages_dir = os.path.join(SRC, "pages")
    os.makedirs(pages_dir, exist_ok=True)
    count = 0
    for name in sorted(os.listdir(SRC)):
        path = os.path.join(SRC, name)
        if not os.path.isfile(path) or not name.endswith((".html", ".txt", ".rules")):
            continue
        text = open(path, encoding="utf-8").read()
        parts = re.split(r"<!--\s*FILE:\s*([^\s]+?)\s*-->", text)
        if len(parts) < 3:
            continue
        for i in range(1, len(parts) - 1, 2):
            target, body = parts[i], parts[i + 1].strip() + "\n"
            out = os.path.join(pages_dir, target)
            os.makedirs(os.path.dirname(out), exist_ok=True)
            open(out, "w", encoding="utf-8").write(body)
            count += 1
        print("  فككت %s" % name)
    return count


# ---------- 2) تجهيز assets ----------
def hash_assets():
    """ينسخ assets/ لـ public/assets، ويعمل hash لملفات css/js الرئيسية."""
    if os.path.exists(os.path.join(PUB, "assets")):
        shutil.rmtree(os.path.join(PUB, "assets"))
    dst = os.path.join(PUB, "assets")
    shutil.copytree(ASSETS, dst)

    hashed = {}
    for sub in ("css", "js"):
        folder = os.path.join(dst, sub)
        if not os.path.isdir(folder):
            continue
        for name in sorted(os.listdir(folder)):
            if name.endswith((".css", ".js")) and name not in ("fb.js",) and ".min." not in name:
                src = os.path.join(folder, name)
                digest = hashlib.sha256(open(src, "rb").read()).hexdigest()[:8]
                stem, ext = os.path.splitext(name)
                new = "%s.%s%s" % (stem, digest, ext)
                os.rename(src, os.path.join(folder, new))
                hashed["/assets/%s/%s" % (sub, name)] = "/assets/%s/%s" % (sub, new)
    return hashed


def rewrite_refs(folder, hashed):
    if not hashed:
        return
    for dirpath, _, files in os.walk(folder):
        for name in files:
            if not name.endswith((".html", ".css", ".js", ".webmanifest", ".txt", ".xml")):
                continue
            path = os.path.join(dirpath, name)
            text = open(path, encoding="utf-8").read()
            new = text
            for old, rep in hashed.items():
                new = new.replace(old, rep)
            if new != text:
                open(path, "w", encoding="utf-8").write(new)


# ---------- 3) الصفحات ----------
def copy_pages():
    pages_dir = os.path.join(SRC, "pages")
    n = 0
    for dirpath, _, files in os.walk(pages_dir):
        for name in files:
            if not name.endswith(".html"):
                continue
            src = os.path.join(dirpath, name)
            rel = os.path.relpath(src, pages_dir)
            dst = os.path.join(PUB, rel)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copyfile(src, dst)
            n += 1
    # ملفات في src/ مباشرة (زي admin.html)
    for name in sorted(os.listdir(SRC)):
        if name.endswith(".html"):
            shutil.copyfile(os.path.join(SRC, name), os.path.join(PUB, name))
            n += 1
    return n


def replace_domain():
    for dirpath, _, files in os.walk(PUB):
        for name in files:
            if not name.endswith((".html", ".xml", ".txt", ".webmanifest", ".json")):
                continue
            path = os.path.join(dirpath, name)
            text = open(path, encoding="utf-8").read()
            if PLACEHOLDER_DOMAIN in text:
                open(path, "w", encoding="utf-8").write(text.replace(PLACEHOLDER_DOMAIN, DOMAIN))


# ---------- 4) ملفات الجذر ----------
def page_routes():
    routes = []
    for dirpath, _, files in os.walk(PUB):
        for name in files:
            if not name.endswith(".html"):
                continue
            rel = os.path.relpath(os.path.join(dirpath, name), PUB)
            if rel in ("404.html",):
                continue
            route = "/" + rel[:-5]
            if route.endswith("/index"):
                route = route[: -len("index")]
            if route == "/index":
                route = "/"
            routes.append(route)
    return sorted(set(routes))


def write_sitemap():
    today = "2026-12-10"
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for route in page_routes():
        if route.startswith("/admin"):
            continue
        prio = "1.0" if route in ("/", "/en/") else "0.8"
        out.append("  <url><loc>%s%s</loc><lastmod>%s</lastmod><priority>%s</priority></url>"
                   % (DOMAIN, "" if route == "/" else route, today, prio))
    out.append("</urlset>")
    open(os.path.join(PUB, "sitemap.xml"), "w", encoding="utf-8").write("\n".join(out) + "\n")


def write_firebase_config():
    """بيكتب public/firebase-config.js بقيم فاضية (PASTE_) أو بالقيم اللي المستخدم حطها
    في content/firebase-config.json — الملف ده مش بيتلمس مع إعادة البناء."""
    cfg = {
        "apiKey": "PASTE_API_KEY",
        "authDomain": "PASTE_PROJECT_ID.firebaseapp.com",
        "projectId": "PASTE_PROJECT_ID",
        "storageBucket": "PASTE_PROJECT_ID.appspot.com",
        "messagingSenderId": "PASTE_SENDER_ID",
        "appId": "PASTE_APP_ID",
    }
    user = os.path.join(ROOT, "content", "firebase-config.json")
    if os.path.exists(user):
        try:
            cfg.update(json.load(open(user, encoding="utf-8")))
        except Exception as e:
            print("· تحذير: content/firebase-config.json مش مقروء:", e)
    body = ("/* إعدادات Firebase — حط قيمك هنا (خطوات في docs/SETUP-AR.md).\n"
            "   المفاتيح دي مش سر؛ الأمان في firestore.rules. */\n"
            "window.MYAGENCY_CONFIG = { firebase: %s };\n"
            % json.dumps(cfg, ensure_ascii=False, indent=2))
    open(os.path.join(PUB, "firebase-config.js"), "w", encoding="utf-8").write(body)


def write_static():
    open(os.path.join(PUB, "robots.txt"), "w", encoding="utf-8").write(
        "User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: %s/sitemap.xml\n" % DOMAIN)
    wk = os.path.join(PUB, ".well-known")
    os.makedirs(wk, exist_ok=True)
    open(os.path.join(wk, "security.txt"), "w", encoding="utf-8").write(
        "Contact: mailto:%s\nExpires: 2027-12-31T00:00:00.000Z\nPreferred-Languages: ar, en\nCanonical: %s/.well-known/security.txt\n"
        % (SITE["contact"]["email"], DOMAIN))


# ---------- 5) ترويسات الأمان ----------
def csp_hashes():
    """بيجمع hash كل <script> مضمّن في الصفحات عشان CSP يسمح بيه من غير unsafe-inline."""
    import base64
    hashes = set()
    for dirpath, _, files in os.walk(PUB):
        for name in files:
            if not name.endswith(".html"):
                continue
            text = open(os.path.join(dirpath, name), encoding="utf-8").read()
            for m in re.finditer(r"<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>", text, re.S):
                body = m.group(1)
                if not body.strip():
                    continue
                digest = hashlib.sha256(body.encode("utf-8")).digest()
                hashes.add("'sha256-%s'" % base64.b64encode(digest).decode())
    return sorted(hashes)


def write_vercel_json():
    script_src = " ".join(["'self'"] + csp_hashes())
    csp = (
        "default-src 'self'; "
        "script-src %s https://www.gstatic.com https://*.googleapis.com; "
        "style-src 'self'; "
        "img-src 'self' data:; "
        "font-src 'self'; "
        "connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://*.firebaseapp.com wss://*.firebaseio.com; "
        "frame-src https://*.firebaseapp.com; "
        "media-src 'self'; "
        "object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; "
        "manifest-src 'self'; upgrade-insecure-requests"
    ) % script_src
    headers = [{"key": k, "value": v} for k, v in [
        ("Content-Security-Policy", csp),
        ("X-Content-Type-Options", "nosniff"),
        ("Referrer-Policy", "strict-origin-when-cross-origin"),
        ("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()"),
        ("Strict-Transport-Security", "max-age=63072000; includeSubDomains"),
        ("Cross-Origin-Opener-Policy", "same-origin"),
        ("X-Permitted-Cross-Domain-Policies", "none"),
    ]]
    cfg = {
        "cleanUrls": True,
        "trailingSlash": False,
        "headers": [
            {"source": "/assets/(.*)\\.(css|js|woff2|webp|png|jpg|mp4)",
             "headers": [{"key": "Cache-Control", "value": "public, max-age=31536000, immutable"}]},
            {"source": "/admin", "headers": [{"key": "X-Robots-Tag", "value": "noindex, nofollow"}]},
            {"source": "/admin.html", "headers": [{"key": "X-Robots-Tag", "value": "noindex, nofollow"}]},
            {"source": "/firebase-config.js",
             "headers": [{"key": "Cache-Control", "value": "public, max-age=0, must-revalidate"}]},
            {"source": "/(.*)", "headers": headers},
        ],
    }
    open(os.path.join(ROOT, "vercel.json"), "w", encoding="utf-8").write(
        json.dumps(cfg, ensure_ascii=False, indent=2) + "\n")


def write_rules():
    owner = SITE["adminEmail"].strip().lower()
    rules = open(os.path.join(ROOT, "firestore.rules.tpl"), encoding="utf-8").read()
    open(os.path.join(ROOT, "firestore.rules"), "w", encoding="utf-8").write(
        rules.replace("__OWNER_EMAIL__", owner))


def write_firebase_json():
    cfg = {
        "firestore": {"rules": "firestore.rules"},
        "hosting": {"public": "public", "ignore": ["firebase.json", "**/.*", "**/node_modules/**"]},
    }
    open(os.path.join(ROOT, "firebase.json"), "w", encoding="utf-8").write(
        json.dumps(cfg, ensure_ascii=False, indent=2) + "\n")


def main():
    os.makedirs(PUB, exist_ok=True)
    print("1) فك الملفات المجمّعة")
    split_bundles()
    print("2) نسخ الصفحات")
    n = copy_pages()
    print("   %d صفحة" % n)
    print("3) الأصول والـ hash")
    hashed = hash_assets()
    rewrite_refs(PUB, hashed)
    print("4) الدومين: %s" % DOMAIN)
    replace_domain()
    print("5) sitemap / robots / security.txt")
    write_sitemap()
    write_static()
    print("6) vercel.json + firestore.rules")
    write_vercel_json()
    write_rules()
    write_firebase_json()
    print("تم. الصفحات: %d" % len(page_routes()))


if __name__ == "__main__":
    main()
