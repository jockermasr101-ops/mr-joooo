#!/usr/bin/env python3
"""
أداة بناء بسيطة للموقع (بتشتغل على فولدر public/):

1) بتحط hash في اسم ملفات app / fx / live / cp-shim (css وjs) وبتحدّث الروابط في كل صفحات الـ HTML،
   عشان المتصفح يخزّن الملفات سنة، ولما الملف يتغيّر اسمه يتغيّر فالزوار ياخدوا النسخة الجديدة فورًا.
2) بتغيّر الدومين في كل مكان مرة واحدة (canonical, og, sitemap, robots, security.txt...).

الاستخدام:
    python3 tools/build.py                          # بعد أي تعديل في ملفات الـ JS/CSS
    python3 tools/build.py --domain https://mrjoo.com   # لما تربط دومين خاص
"""
import glob, hashlib, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, 'public')
DOM_FILE = os.path.join(ROOT, 'tools', 'domain.txt')
os.chdir(PUB)

# ---------- الدومين ----------
cur = open(DOM_FILE).read().strip() if os.path.exists(DOM_FILE) else 'https://mr-joo57.vercel.app'
if '--domain' in sys.argv:
    new_dom = sys.argv[sys.argv.index('--domain') + 1].rstrip('/')
    if not re.match(r'^https://[A-Za-z0-9.-]+$', new_dom):
        sys.exit('الدومين لازم يبدأ بـ https:// ومن غير مسار. مثال: https://mrjoo.com')
    files = glob.glob('*.html') + ['sitemap.xml', 'robots.txt', 'manifest.webmanifest', '.well-known/security.txt']
    for f in files:
        if os.path.exists(f):
            t = open(f, encoding='utf-8').read()
            t2 = t.replace(cur, new_dom)
            if t2 != t:
                open(f, 'w', encoding='utf-8').write(t2)
    open(DOM_FILE, 'w').write(new_dom)
    print('الدومين اتغيّر من %s إلى %s' % (cur, new_dom))
    cur = new_dom
elif not os.path.exists(DOM_FILE):
    open(DOM_FILE, 'w').write(cur)

# ---------- hash للملفات ----------
PREFIXES = ['app', 'fx', 'live', 'cp-shim']
pages = glob.glob('*.html')
changed = []
for pre in PREFIXES:
    for ext in ('css', 'js'):
        pat = re.compile(r'^' + re.escape(pre) + r'(\.[0-9a-f]{8})?\.' + ext + r'$')
        files = [f for f in os.listdir('.') if pat.match(f)]
        if not files:
            continue
        if len(files) > 1:
            sys.exit('في أكتر من ملف لـ %s.%s: %s — سيب واحد بس.' % (pre, ext, files))
        old = files[0]
        new = '%s.%s.%s' % (pre, hashlib.md5(open(old, 'rb').read()).hexdigest()[:8], ext)
        if new != old:
            os.rename(old, new)
            changed.append((old, new))
        ref = re.compile(r'(["\'/])' + re.escape(pre) + r'(\.[0-9a-f]{8})?\.' + ext + r'(\?v=[0-9a-f]+)?(?=["\'])')
        for p in pages:
            t = open(p, encoding='utf-8').read()
            t2 = ref.sub(lambda m: m.group(1) + new, t)
            if t2 != t:
                open(p, 'w', encoding='utf-8').write(t2)
# firebase-config.js: بس رقم إصدار في الرابط (بتعدّل فيه بإيدك)
fc = hashlib.md5(open('firebase-config.js', 'rb').read()).hexdigest()[:8]
for p in pages:
    t = open(p, encoding='utf-8').read()
    t2 = re.sub(r'src="firebase-config\.js(\?v=[0-9a-f]+)?"', 'src="firebase-config.js?v=%s"' % fc, t)
    if t2 != t:
        open(p, 'w', encoding='utf-8').write(t2)
print('تم.' if not changed else 'اتغيّر: ' + ', '.join('%s → %s' % c for c in changed))
