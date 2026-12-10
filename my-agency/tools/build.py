#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
بناء موقع MY AGENCY — بيولّد كل صفحات HTML (عربي وإنجليزي) من المحتوى والنصوص اللي هنا،
وبيجهّز public/ كامل جاهز للنشر.

    python3 tools/build.py
    python3 tools/build.py --domain https://your-domain.com
"""
import json
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, "public")
CONTENT = os.path.join(ROOT, "content")

sys.path.insert(0, os.path.join(ROOT, "tools"))
import assemble  # noqa: E402  (تجميع الأصول والترويسات)


def jload(name):
    with open(os.path.join(CONTENT, name), encoding="utf-8") as f:
        return json.load(f)


SITE = jload("site.json")
SERVICES = jload("services.json")
WORKS = jload("works.json")
BRAND = SITE["brand"]
LOGO = BRAND["logo"]
PRICES = SITE["prices"]
DOMAIN = SITE["brand"]["domain"].rstrip("/")
if "--domain" in sys.argv:
    DOMAIN = sys.argv[sys.argv.index("--domain") + 1].rstrip("/")

WA = SITE["contact"]["whatsapp"]
EMAIL = SITE["contact"]["email"]

CATS = {
    "identity": {"ar": "هوية", "en": "Identity"},
    "social": {"ar": "سوشيال", "en": "Social"},
    "video": {"ar": "فيديو", "en": "Video"},
    "print": {"ar": "طباعة", "en": "Print"},
}

# --------------------------------------------------------------------------
# النصوص
# --------------------------------------------------------------------------
C = {
    "ar": {
        "dir": "rtl", "lang": "ar", "alt_lang": "en", "alt_prefix": "/en",
        "brand_tag": "استوديو تصميم",
        "nav_label": "القائمة الرئيسية",
        "nav": [("", "الرئيسية"), ("work", "الأعمال"), ("services", "الخدمات"),
                ("about", "عن الوكالة"), ("contact", "تواصل")],
        "cta": "ابعت بريف",
        "skip": "تخطّى إلى المحتوى",
        "theme": "تبديل الوضع الداكن",
        "menu_open": "فتح القائمة", "menu_close": "إغلاق القائمة",
        "menu_close": "إغلاق القائمة",
        "lang_label": "English",
        "footer_tag": "استوديو تصميم للمطاعم والكافيهات وعلامات المنتجات في مصر والخليج. هوية، منيو، سوشيال، ريلز، وصفحات سريعة.",
        "footer_nav": "الصفحات",
        "footer_contact": "تواصل",
        "footer_rights": "© 2026 MY AGENCY — يوسف علاء",
        "footer_privacy": "سياسة الخصوصية",
        "footer_admin": "لوحة التحكم",
        "whatsapp": "واتساب",
        "email": "إيميل",
        "location": "قنا، مصر",
        "area": "شغل أونلاين في مصر والخليج",
        "home": {
            "eyebrow": "استوديو تصميم — مصر والخليج",
            "h1": "هوية ومنيو ومحتوى يخلّي مطعمك <span class=\"hl\">يتشاف</span>",
            "lead": "إحنا استوديو تصميم بنعمل هوية ومنيو ومنشورات وريلز للمطاعم والكافيهات في مصر والخليج، وبنسلّم ملفات جاهزة للنشر — من أول فكرة لحد آخر ملف.",
            "cta1": "ابعت بريف", "cta2": "شوف الأعمال",
            "micro": ["سعر ومدة قبل ما تدفع", "عربي وإنجليزي", "مراجعة قبل النشر"],
            "badge": "هوية · منيو · ريلز", "badge_sub": "من أول فكرة للتسليم",
            "facts": [("5 خدمات", "لوجو · منيو · سوشيال · ريلز · صفحات"), ("سعر قبل البدء", "تعرفه قبل أول ملف"),
                      ("ملفات مفتوحة", "تعدّل فيها بنفسك"), ("مصر والخليج", "شغل أونلاين بالكامل")],
            "works_t": "أعمال مختارة", "works_s": "أعمال اتعملت بالفعل، بأبعادها الحقيقية.", "works_all": "كل الأعمال",
            "svc_t": "اللي بنعمله", "svc_s": "خمس خدمات، وكل حاجة بنسلّمها بملفات تفتحها وتعدّل فيها.", "svc_all": "الخدمات والأسعار",
            "cmp_t": "قبل وبعد", "cmp_s": "نفس اللقطة قبل وبعد تصحيح الألوان: دفء أكتر في الأكل، تباين أنضف، والتفاصيل باينة في الضل.",
            "cmp_hint": "اسحب الفاصل",
            "founder_t": "مين اللي بيشتغل؟",
            "founder_name": "يوسف علاء", "founder_role": "مصمم جرافيك ومونتير — قنا، مصر",
            "founder_role_short": "مصمم جرافيك ومونتير",
            "founder_p1": "أنا يوسف علاء، مصمم جرافيك ومونتير، وكل مشروع في MY AGENCY بيعدّي عليّا: بتتكلم مع الشخص اللي بيصمّم، من غير وسطاء ولا فريق بيتغيّر كل مشروع.",
            "founder_p2": "بنبدأ من اسم المشروع ونشاطه، مش من قالب جاهز. وكل حاجة بتتسلّم بملفات تفتحها وتعدّل فيها.",
            "founder_cta": "اتكلم معايا",
            "steps_t": "طريقة الشغل", "steps_s": "أربع خطوات واضحة، مفيش مفاجآت في النص.",
            "steps": [("ابعت البريف", "قولّنا المشروع وميزانيتك التقريبية."),
                      ("نرد بالتصور", "السعر والمدة والتعديلات قبل ما نبدأ."),
                      ("نبدأ ونراجع", "بتشوف أول نسخة وتطلب التعديل."),
                      ("تستلم الملفات", "بالصيغ اللي اتفقنا عليها.")],
            "cta_t": "عندك مشروع؟ ابعت بريف في دقيقة.",
            "cta_s": "اكتب اللي محتاجه وميزانيتك التقريبية، وهنرد عليك بالتصور والسعر قبل ما نبدأ.",
            "cta_b": "ابعت بريف",
        },
        "work": {
            "t": "الأعمال", "s": "أعمال اتعملت بالفعل. أسماء العملاء بتتضاف بموافقتهم بس.",
            "filter_all": "الكل", "empty": "مفيش أعمال في التصنيف ده.",
            "count": "أعمال", "role": "الدور", "year": "السنة", "cat": "النشاط", "client": "العميل",
            "next": "العمل التالي", "back": "كل الأعمال", "confidential": "عميل سري",
            "view": "شوف العمل", "compare_hint": "اسحب الفاصل وشوف الفرق",
        },
        "services": {
            "t": "الخدمات والأسعار", "s": "الأسعار تبدأ من، والسعر النهائي بيتحدد بعد البريف حسب الحجم وعدد الملفات.",
            "included": "بيشمل", "from": "من", "currency": "العملة",
            "note": "كل الأسعار بالجنيه المصري، والتحويل للعملات التانية تقريبي للعرض بس. السعر النهائي بنتفق عليه قبل ما نبدأ.",
            "cta": "اطلب عرض سعر", "by": "السعر حسب الحجم",
        },
        "about": {
            "t": "عن الوكالة", "s": "استوديو تصميم لهوية بصرية ومنيوهات ومنشورات سوشيال ومونتاج ريلز للمطاعم والكافيهات والعلامات الصغيرة.",
            "p1": "MY AGENCY استوديو تصميم بيديره يوسف علاء، مصمم جرافيك ومونتير من قنا. بنشتغل مع مطاعم وكافيهات وعلامات منتجات في مصر والخليج.",
            "p2": "التنفيذ شخصي: اللي بتتكلم معاه هو اللي بيصمّم. ده بيخلّي القرار أسرع، والشكل ثابت من أول المشروع لآخره.",
            "p3": "خدماتنا خمسة وواضحة: لوجو وهوية، منيوهات، منشورات سوشيال، مونتاج ريلز، وصفحات HTML سريعة.",
            "principles_t": "مبادئ العمل",
            "principles": [("سعر ومدة قبل البدء", "بتعرف السعر والمدة والتعديلات قبل أول ملف، مش بعد ما تدفع."),
                           ("بتشوف الشغل قبل النشر", "مفيش حاجة بتتنشر أو بتتنسب لعميل قبل موافقته."),
                           ("ملفات تفتحها وتعدّل فيها", "بتستلم ملفات الشغل نفسها، مش صور جاهزة بس.")],
            "cta": "ابعت بريف",
        },
        "contact": {
            "t": "ابعت بريف", "s": "املأ الفورم وهنرد عليك في أقرب وقت. ولو مش حابب تملأ فورم، كلّمنا على واتساب.",
            "f_name": "الاسم", "f_contact": "وسيلة التواصل", "f_contact_h": "واتساب أو إيميل أو تليجرام — أي حاجة ترتاح لها.",
            "f_service": "نوع الشغل", "f_budget": "الميزانية التقريبية", "f_msg": "تفاصيل المشروع",
            "f_msg_h": "اسم المشروع، نشاطه، وإيه اللي محتاجه — وعندك صور أو مواد جاهزة ولا لأ.",
            "f_consent": "موافق إن البيانات دي تتخزن عشان نقدر نرد عليك، حسب سياسة الخصوصية.",
            "f_submit": "ابعت البريف", "f_sending": "بيتبعت…",
            "f_opt": "اختياري", "f_choose": "اختار…",
            "err_name": "اكتب اسمك (حرفين على الأقل).",
            "err_contact": "اكتب رقم موبايل صحيح (٨ أرقام على الأقل) أو إيميل.",
            "err_service": "اختار نوع الشغل.",
            "err_msg": "اكتب تفاصيل المشروع (١٥ حرف على الأقل) عشان نقدر نرد برقم.",
            "err_consent": "لازم توافق على سياسة الخصوصية.",
            "err_generic": "حصلت مشكلة والإرسال مامشيش. جرّب تاني، أو كلّمنا على واتساب.",
            "err_config": "الموقع لسه مش متوصل بقاعدة البيانات، فالإرسال مش شغال. كلّمنا على واتساب في الوقت الحالي.",
            "side_t": "تواصل مباشر", "side_note": "لو مستعجل، الواتساب أسرع.",
            "privacy_note": "بياناتك بتتحفظ في قاعدة بيانات خاصة، ومش بتتشارك مع حد. تقدر تطلب مسحها في أي وقت.",
        },
        "thanks": {"t": "وصلنا بريفك", "s": "شكرًا، البريف وصل. هنرد عليك بأول تصور وسعر في أقرب وقت.",
                   "b1": "شوف الأعمال", "b2": "رجوع للرئيسية"},
        "nf": {"t": "الصفحة مش موجودة", "s": "الرابط ده مش شغال أو الصفحة اتشالت. جرّب من الأول.",
               "b1": "الرئيسية", "b2": "الأعمال"},
        "privacy": {
            "t": "سياسة الخصوصية", "updated": "آخر تحديث: 10 ديسمبر 2026",
            "blocks": [
                ("إيه اللي بنجمعه", "لما تبعت بريف من صفحة التواصل، بنحفظ: الاسم، وسيلة التواصل اللي كتبتها، نوع الشغل، الميزانية التقريبية، ونص الرسالة. مفيش أي حاجة تانية بتتجمع."),
                ("ليه بنجمعه", "عشان نقدر نرد على طلبك ونفهم المشروع. مش بنستخدمه في تسويق ولا بنبيعه ولا بنشاركه مع أي حد."),
                ("فين بيتحفظ", "في قاعدة بيانات Firebase Firestore تابعة لمشروع الموقع، والوصول ليها مقفول على صاحب الموقع بس."),
                ("مدة الاحتفاظ", "بنحتفظ بالطلبات طول ما هي مفيدة للشغل. تقدر تطلب مسح طلبك في أي وقت وإحنا نمسحه."),
                ("حذف بياناتك", "ابعت رسالة على " + EMAIL + " واكتب فيها إنك عايز نحذف بياناتك، وهنمسحها."),
                ("ملفات تعريف الارتباط والتتبّع", "الموقع مش بيستخدم أي أدوات تتبّع أو إعلانات. في حاجة واحدة بس بتتحفظ في متصفحك: اختيارك للوضع الفاتح أو الداكن، ودي بتفضل على جهازك ومش بتتبعت لأي حد."),
                ("الاستضافة", "الموقع مستضاف على Vercel، وبيانات الفورم على Firebase (Google). السيرفرات بتسجّل بيانات تقنية عادية زي عنوان IP لأغراض التشغيل والأمان."),
                ("تغييرات", "لو السياسة اتغيرت، التاريخ اللي فوق هيتحدّث."),
            ],
        },
        "budget": [("undecided", "مش محدد"), ("b1", "أقل من 2,000 ج.م"), ("b2", "2,000 – 5,000 ج.م"),
                   ("b3", "5,000 – 10,000 ج.م"), ("b4", "أكتر من 10,000 ج.م")],
        "svc_labels": {"logo": "لوجو وهوية", "menu": "منيو", "social": "منشورات سوشيال",
                       "reels": "مونتاج ريلز", "web": "صفحة HTML", "other": "حاجة تانية"},
    },
    "en": {
        "dir": "ltr", "lang": "en", "alt_lang": "ar", "alt_prefix": "",
        "brand_tag": "DESIGN STUDIO",
        "nav_label": "Main menu",
        "nav": [("", "Home"), ("work", "Work"), ("services", "Services"),
                ("about", "Studio"), ("contact", "Contact")],
        "cta": "Send a brief",
        "skip": "Skip to content",
        "theme": "Toggle dark mode",
        "menu_open": "Open menu", "menu_close": "Close menu",
        "menu_close": "Close menu",
        "lang_label": "العربية",
        "footer_tag": "A design studio for restaurants, cafes and product brands in Egypt and the Gulf. Identity, menus, social, reels and fast pages.",
        "footer_nav": "Pages",
        "footer_contact": "Contact",
        "footer_rights": "© 2026 MY AGENCY — Youssef Alaa",
        "footer_privacy": "Privacy",
        "footer_admin": "Dashboard",
        "whatsapp": "WhatsApp",
        "email": "Email",
        "location": "Qena, Egypt",
        "area": "Working online across Egypt and the Gulf",
        "home": {
            "eyebrow": "Design studio — Egypt and the Gulf",
            "h1": "Identity, menus and content that get your place <span class=\"hl\">noticed</span>",
            "lead": "We are a design studio making identity, menus, social posts and reels for restaurants and cafes in Egypt and the Gulf, delivered as files ready to publish, from the first idea to the last file.",
            "cta1": "Send a brief", "cta2": "See the work",
            "micro": ["Price and timing before you pay", "Arabic and English", "You review before anything ships"],
            "badge": "Identity · Menu · Reels", "badge_sub": "From first idea to delivery",
            "facts": [("5 services", "Logo · menu · social · reels · pages"), ("Price upfront", "You know it before the first file"),
                      ("Editable files", "Open them and change them"), ("Egypt & the Gulf", "Worked fully online")],
            "works_t": "Selected work", "works_s": "Work that was actually made, at its real dimensions.", "works_all": "All work",
            "svc_t": "What we do", "svc_s": "Five services, and everything we deliver comes as files you can open and edit.", "svc_all": "Services and prices",
            "cmp_t": "Before and after", "cmp_s": "The same frame before and after the grade: warmer food, cleaner contrast, detail held in the shadows.",
            "cmp_hint": "Drag the divider",
            "founder_t": "Who does the work?",
            "founder_name": "Youssef Alaa", "founder_role": "Designer and editor — Qena, Egypt",
            "founder_role_short": "Graphic designer and editor",
            "founder_p1": "I'm Youssef Alaa, a graphic designer and editor. Every project at MY AGENCY comes through me: you talk to the person doing the design, with no middlemen and no team that changes with each project.",
            "founder_p2": "We start from the name and what the business does, not from a template. Everything is delivered as files you can open and edit.",
            "founder_cta": "Talk to me",
            "steps_t": "How it works", "steps_s": "Four clear steps, nothing surprising in between.",
            "steps": [("Send the brief", "Tell us the project and a rough budget."),
                      ("Get the plan", "Price, timing and revisions before we start."),
                      ("Build and review", "You see a first version and ask for changes."),
                      ("Receive the files", "In the formats we agreed on.")],
            "cta_t": "Got a project? Send a brief in a minute.",
            "cta_s": "Write what you need and a rough budget, and we'll come back with a plan and a price before we start.",
            "cta_b": "Send a brief",
        },
        "work": {
            "t": "Work", "s": "Work that was actually made. Client names are added only with their permission.",
            "filter_all": "All", "empty": "No work in this category yet.",
            "count": "pieces", "role": "Role", "year": "Year", "cat": "Category", "client": "Client",
            "next": "Next piece", "back": "All work", "confidential": "Confidential client",
            "view": "View", "compare_hint": "Drag the divider to see the difference",
        },
        "services": {
            "t": "Services and prices", "s": "Prices are starting points. The final price is set after the brief, based on scope and number of files.",
            "included": "Includes", "from": "From", "currency": "Currency",
            "note": "Prices are in Egyptian pounds; other currencies are approximate and for display only. The final price is agreed before we start.",
            "cta": "Ask for a quote", "by": "Priced by scope",
        },
        "about": {
            "t": "The studio", "s": "A design studio for visual identity, menus, social posts and reels for restaurants, cafes and small brands.",
            "p1": "MY AGENCY is a design studio run by Youssef Alaa, a graphic designer and editor based in Qena. We work with restaurants, cafes and product brands across Egypt and the Gulf.",
            "p2": "Delivery stays personal: the person you talk to is the person who designs. That keeps decisions fast and the look consistent from the first file to the last.",
            "p3": "Our five services are clear: logo and identity, menus, social posts, reels editing, and fast HTML pages.",
            "principles_t": "How we work",
            "principles": [("Price and timing first", "You know the price, the timeline and the revisions before the first file, not after paying."),
                           ("You see the work first", "Nothing goes live or gets attributed to a client before they approve it."),
                           ("Files you can open and edit", "You get the working files themselves, not just finished images.")],
            "cta": "Send a brief",
        },
        "contact": {
            "t": "Send a brief", "s": "Fill the form and we'll reply as soon as we can. If you'd rather not use a form, message us on WhatsApp.",
            "f_name": "Name", "f_contact": "How to reach you", "f_contact_h": "WhatsApp, email or Telegram — whichever suits you.",
            "f_service": "What you need", "f_budget": "Rough budget", "f_msg": "Project details",
            "f_msg_h": "The project name, what it does, what you need — and whether you already have images or material.",
            "f_consent": "I agree my details are stored so you can reply to me, as described in the privacy policy.",
            "f_submit": "Send the brief", "f_sending": "Sending…",
            "f_opt": "optional", "f_choose": "Choose…",
            "err_name": "Please write your name (at least 2 characters).",
            "err_contact": "Add a valid phone number (8+ digits) or email.",
            "err_service": "Choose what you need.",
            "err_msg": "Write the project details (at least 15 characters) so we can reply with a price.",
            "err_consent": "Please accept the privacy policy.",
            "err_generic": "Something went wrong and it didn't send. Try again, or message us on WhatsApp.",
            "err_config": "The site isn't connected to its database yet, so sending is off. Message us on WhatsApp for now.",
            "side_t": "Direct contact", "side_note": "If it's urgent, WhatsApp is fastest.",
            "privacy_note": "Your details are stored in our own database and not shared with anyone. You can ask us to delete them at any time.",
        },
        "thanks": {"t": "Brief received", "s": "Thanks, your brief arrived. We'll come back with a first plan and a price as soon as we can.",
                   "b1": "See the work", "b2": "Back home"},
        "nf": {"t": "Page not found", "s": "This link doesn't work, or the page has moved. Start again from the top.",
               "b1": "Home", "b2": "Work"},
        "privacy": {
            "t": "Privacy policy", "updated": "Last updated: 10 December 2026",
            "blocks": [
                ("What we collect", "When you send a brief from the contact page, we store: your name, the contact detail you write, the type of work, the rough budget, and the message itself. Nothing else is collected."),
                ("Why we collect it", "So we can reply to your request and understand the project. It is not used for marketing, not sold, and not shared with anyone."),
                ("Where it is stored", "In a Firebase Firestore database belonging to this site's project, with access restricted to the site owner."),
                ("How long we keep it", "Requests are kept while they're useful for the work. You can ask us to delete yours at any time."),
                ("Deleting your data", "Email " + EMAIL + " and say you want your data deleted; we'll remove it."),
                ("Cookies and tracking", "The site uses no analytics and no advertising. One thing is stored in your browser: your light or dark mode choice. It stays on your device and is not sent anywhere."),
                ("Hosting", "The site is hosted on Vercel and form data on Firebase (Google). Their servers log ordinary technical data such as IP addresses for operations and security."),
                ("Changes", "If this policy changes, the date above is updated."),
            ],
        },
        "budget": [("undecided", "Not decided"), ("b1", "Under 2,000 EGP"), ("b2", "2,000 – 5,000 EGP"),
                   ("b3", "5,000 – 10,000 EGP"), ("b4", "Over 10,000 EGP")],
        "svc_labels": {"logo": "Logo and identity", "menu": "Menu", "social": "Social posts",
                       "reels": "Reels editing", "web": "HTML page", "other": "Something else"},
    },
}

# --------------------------------------------------------------------------
# أدوات
# --------------------------------------------------------------------------
def esc(s):
    return (str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            .replace('"', "&quot;"))


def path(lang, route):
    """مسار مطلق لصفحة داخل لغة معيّنة."""
    route = route.strip("/")
    prefix = "" if lang == "ar" else "en/"
    return "/" + prefix + route


def fmt_num(n):
    return "{:,}".format(n)


ICONS = {
    "menu": '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" stroke-width="2"/></svg>',
    "close": '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2"/></svg>',
    "sun": '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" data-icon="sun"><circle cx="10" cy="10" r="4" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M10 1v2M10 17v2M1 10h2M17 10h2M3.5 3.5l1.4 1.4M15.1 15.1l1.4 1.4M16.5 3.5l-1.4 1.4M4.9 15.1l-1.4 1.4" stroke="currentColor" stroke-width="1.6"/></svg>',
    "moon": '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" data-icon="moon"><path d="M16 12.5A7 7 0 016.5 3a7 7 0 109.5 9.5z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/></svg>',
    "arrow": '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4.5L12 8l-3.5 3.5" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="square"/></svg>',
    "wa": '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 00-8.6 15L2 22l5.2-1.4A10 10 0 1012 2zm0 18a8 8 0 01-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1112 20zm4.5-5.7c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.5 6.5 0 01-3.2-2.8c-.1-.2 0-.4.1-.5l.6-.7c.1-.2.1-.3 0-.5l-.7-1.6c-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.5.1-.7.3-.8.8-.9 1.8-.7 2.6.5 1.7 1.9 3.5 3.9 4.6 1.5.9 2.4.9 3.1.7.5-.1 1.2-.6 1.4-1.1.2-.5.2-.9.1-1z"/></svg>',
    "mail": '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 6l9 7 9-7" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    "mark": '<svg class="brand__mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M0 5 L32 0 L32 27 L0 32 Z" fill="var(--cobalt)"/><path d="M8 24 V12 L16 19 L24 12 V24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linejoin="miter"/></svg>',
}


def brand_fill(html):
    """بيستبدل رموز الهوية بالقيم اللي في content/site.json."""
    return (html.replace("@@LOGO_MARK@@", LOGO["mark"]["dark"])
                .replace("@@LOGO_WORD@@", LOGO["word"]["dark"])
                .replace("@@LOGO_LOCKUP@@", LOGO["lockup"]["dark"])
                .replace("@@LOGO_LOCKUP_LIGHT@@", LOGO["lockup"]["light"])
                .replace("@@FAVICON@@", LOGO["favicon"])
                .replace("@@APPLE_TOUCH@@", LOGO["appleTouch"])
                .replace("@@OG_HOME@@", BRAND["og"]["home"])
                .replace("@@FOUNDER_IMG@@", founder_img(lang_holder[0])))


def founder_img(lang):
    """صورة يوسف لو موجودة في site.json، وإلا الأحرف YA."""
    f = BRAND["founder"]
    if f.get("photo"):
        alt = f.get("photoAltAr" if lang == "ar" else "photoAltEn", "")
        return '<img class="founder__photo" src="%s" alt="%s" width="96" height="96" loading="lazy" decoding="async">' % (
            esc(f["photo"]), esc(alt))
    return ('<div class="founder__mono" aria-hidden="true">YA</div>'
            '<span class="founder__mono-sub" aria-hidden="true">MY AGENCY</span>')


lang_holder = ["ar"]


def img_dims(base):
    for w in WORKS:
        for im in w["images"]:
            if im["src"] == base:
                return im["w"], im["h"]
    return 720, 540


def img_tag(base, alt, sizes="(min-width:960px) 44vw, 92vw", eager=True, cls=""):
    """<img> كامل بـ srcset من المقاسات الموجودة فعلاً على الديسك."""
    widths = [w for w in (480, 720, 900)
              if os.path.exists(os.path.join(ROOT, "assets", "img", "%s-%d.webp" % (base, w)))]
    if not widths:
        widths = [720]
    src = "/assets/img/%s-%d.webp" % (base, 720 if 720 in widths else widths[0])
    srcset = ", ".join("/assets/img/%s-%d.webp %dw" % (base, w, w) for w in widths)
    w, h = img_dims(base)
    return ('<img src="%s" srcset="%s" sizes="%s" width="%d" height="%d" alt="%s"%s%s decoding="async"%s>'
            % (src, srcset, sizes, w, h, esc(alt), "" if eager else ' loading="lazy"',
               ' fetchpriority="high"' if eager else "",
               (' class="%s"' % cls) if cls else ""))


def wa_display():
    """بيعرض رقم الواتساب من site.json بشكل مقروء: 201508949635 -> +20 150 894 9635"""
    d = "".join(ch for ch in str(WA) if ch.isdigit())
    if d.startswith("20") and len(d) == 12:
        return "+20 %s %s %s" % (d[2:5], d[5:8], d[8:])
    return "+" + d


def head_meta(lang, route, title, desc, og_type="website", image=None, jsonld=None, noindex=False, firebase_cfg=False):
    c = C[lang]
    image = image or BRAND["og"]["home"]
    url = DOMAIN + path(lang, route)
    alt = DOMAIN + path(c["alt_lang"], route)
    parts = [
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width,initial-scale=1">',
        "<title>%s</title>" % esc(title),
        '<meta name="description" content="%s">' % esc(desc),
        '<link rel="canonical" href="%s">' % url,
        '<link rel="alternate" hreflang="ar" href="%s">' % (DOMAIN + path("ar", route)),
        '<link rel="alternate" hreflang="en" href="%s">' % (DOMAIN + path("en", route)),
        '<link rel="alternate" hreflang="x-default" href="%s">' % (DOMAIN + path("ar", route)),
        '<meta property="og:type" content="%s">' % og_type,
        '<meta property="og:site_name" content="MY AGENCY">',
        '<meta property="og:title" content="%s">' % esc(title),
        '<meta property="og:description" content="%s">' % esc(desc),
        '<meta property="og:url" content="%s">' % url,
        '<meta property="og:image" content="%s%s">' % (DOMAIN, image),
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        '<meta property="og:locale" content="%s">' % ("ar_EG" if lang == "ar" else "en_US"),
        '<meta property="og:locale:alternate" content="%s">' % ("en_US" if lang == "ar" else "ar_EG"),
        '<meta name="twitter:card" content="summary_large_image">',
        '<meta name="twitter:title" content="%s">' % esc(title),
        '<meta name="twitter:description" content="%s">' % esc(desc),
        '<meta name="twitter:image" content="%s%s">' % (DOMAIN, image),
        '<meta name="theme-color" content="#F7F6F2" media="(prefers-color-scheme: light)">',
        '<meta name="theme-color" content="#0B1130" media="(prefers-color-scheme: dark)">',
        '<link rel="icon" href="@@FAVICON@@" type="image/svg+xml">',
        '<link rel="apple-touch-icon" href="@@APPLE_TOUCH@@">',
        '<link rel="preload" href="/assets/fonts/%s" as="font" type="font/woff2" crossorigin>' % (
            "tajawal-800-arabic.woff2" if lang == "ar" else "inter-700-lat.woff2"),
        '<link rel="preload" href="/assets/fonts/%s" as="font" type="font/woff2" crossorigin>' % (
            "tajawal-400-arabic.woff2" if lang == "ar" else "inter-400-lat.woff2"),
        '<link rel="stylesheet" href="/assets/css/styles.css">',
        '<script src="/assets/js/theme.js"></script>',
        '<script src="/firebase-config.js"></script>' if firebase_cfg else '',
        '<script src="/assets/js/app.js" defer></script>',
    ]
    if noindex:
        parts.append('<meta name="robots" content="noindex,nofollow">')
    if jsonld:
        parts.append('<script type="application/ld+json">%s</script>' % json.dumps(jsonld, ensure_ascii=False))
    return "\n".join(parts)


def header(lang, active):
    c = C[lang]
    nav = []
    for route, label in c["nav"]:
        cur = ' aria-current="page"' if route == active else ""
        nav.append('<li><a class="nav__link" href="%s"%s>%s</a></li>' % (path(lang, route), cur, label))
    drawer_links = []
    for route, label in c["nav"]:
        drawer_links.append('<a class="drawer__link" href="%s">%s %s</a>' % (path(lang, route), label, ICONS["arrow"]))
    return """
<a class="skip" href="#main">{skip}</a>
<header class="header">
  <div class="wrap header__in">
    <a class="brand" href="{home}" aria-label="MY AGENCY">
      <img class="brand__mark" src="@@LOGO_MARK@@" alt="" width="204" height="140">
      <img class="brand__word" src="@@LOGO_WORD@@" alt="MY AGENCY" width="682" height="68">
    </a>
    <nav class="nav" aria-label="{nav_label}">
      <ul class="nav__list">{nav}</ul>
    </nav>
    <div class="header__actions">
      <button class="icon-btn" type="button" data-theme-toggle aria-label="{theme}" aria-pressed="false">
        <span data-theme-icon>{sun}</span>
      </button>
      <a class="lang-btn" href="{alt_url}" hreflang="{alt_lang}" lang="{alt_lang}">{alt_label}</a>
      <a class="btn btn--primary" href="{contact}">{cta}</a>
      <button class="icon-btn menu-btn" type="button" data-menu-open aria-expanded="false" aria-controls="drawer" aria-label="{menu_open}">{menu}</button>
    </div>
  </div>
</header>
<div class="drawer" id="drawer" data-open="false" role="dialog" aria-modal="true" aria-label="{nav_label}">
  <div class="drawer__top">
    <a class="brand brand--footer" href="{home}" aria-label="MY AGENCY">
      <img class="brand__lockup" src="@@LOGO_LOCKUP@@" alt="MY AGENCY" width="200" height="150">
    </a>
    <button class="icon-btn" type="button" data-menu-close aria-label="{menu_close}">{close}</button>
  </div>
  <nav class="drawer__nav" aria-label="{nav_label}">{drawer_links}</nav>
  <div class="drawer__foot">
    <a class="btn btn--primary btn--block" href="{contact}">{cta}</a>
    <a class="btn btn--block" href="{alt_url}" hreflang="{alt_lang}" lang="{alt_lang}">{alt_label}</a>
  </div>
</div>
""".format(skip=c["skip"], home=path(lang, ""), mark=ICONS["mark"], tag=c["brand_tag"],
           nav_label=c["nav_label"], nav="".join(nav), theme=c["theme"], sun=ICONS["sun"],
           alt_url=path(c["alt_lang"], active), alt_lang=c["alt_lang"], alt_label=c["lang_label"],
           contact=path(lang, "contact"), cta=c["cta"], menu_open=c["menu_open"], menu_close=c["menu_close"],
           menu=ICONS["menu"], close=ICONS["close"], drawer_links="".join(drawer_links))


def footer(lang):
    c = C[lang]
    links = "".join('<a href="%s">%s</a>' % (path(lang, r), l) for r, l in c["nav"])
    return """
<footer class="footer">
  <div class="wrap">
    <div class="footer__grid">
      <div class="footer__brand">
        <a class="brand brand--footer" href="{home}" aria-label="MY AGENCY">
      <img class="brand__lockup" src="@@LOGO_LOCKUP_LIGHT@@" alt="MY AGENCY" width="200" height="150">
    </a>
        <p class="small">{tagline}</p>
        <p class="small">{area}</p>
      </div>
      <div>
        <h3>{nav_t}</h3>
        <div class="footer__list">{links}</div>
      </div>
      <div>
        <h3>{contact_t}</h3>
        <div class="footer__list">
          <a href="https://wa.me/{wa}" target="_blank" rel="noopener">{wa_icon} {whatsapp}</a>
          <a href="mailto:{email}">{mail_icon} {email}</a>
          <span>{loc}</span>
        </div>
      </div>
    </div>
    <div class="footer__bottom">
      <span>{rights}</span>
      <span><a href="{privacy}">{privacy_l}</a></span>
    </div>
  </div>
</footer>
""".format(home=path(lang, ""), mark=ICONS["mark"], tag=c["brand_tag"], tagline=c["footer_tag"],
           area=c["area"], nav_t=c["footer_nav"], links=links, contact_t=c["footer_contact"],
           wa=WA, wa_icon=ICONS["wa"], whatsapp=c["whatsapp"], mail_icon=ICONS["mail"], email=EMAIL,
           loc=c["location"], rights=c["footer_rights"], privacy=path(lang, "privacy"),
           privacy_l=c["footer_privacy"], admin=c["footer_admin"])


def layout(lang, route, title, desc, body, og_type="website", image=None,
           jsonld=None, noindex=False, active=None, body_class="", firebase_cfg=False):
    c = C[lang]
    lang_holder[0] = lang
    return brand_fill("""<!doctype html>
<html lang="{lang}" dir="{dir}" data-theme="light">
<head>
{head}
</head>
<body{body_class}>
{header}
<main id="main">
{body}
</main>
{footer}
</body>
</html>
""".format(lang=c["lang"], dir=c["dir"],
           head=head_meta(lang, route, title, desc, og_type, image, jsonld, noindex, firebase_cfg),
           body_class=(' class="%s"' % body_class) if body_class else "",
           header=header(lang, active if active is not None else route.strip("/")),
           body=body, footer=footer(lang)))


# --------------------------------------------------------------------------
# مكوّنات
# --------------------------------------------------------------------------
def work_img(work, lang, sizes="(min-width:1000px) 33vw, (min-width:640px) 50vw, 100vw", eager=False):
    im = work["images"][0]
    src = im["src"]
    srcset = ", ".join("/assets/img/%s-%d.webp %dw" % (src, w, w) for w in (480, 720, 900)
                       if os.path.exists(os.path.join(ROOT, "assets", "img", "%s-%d.webp" % (src, w))))
    loading = "" if eager else ' loading="lazy"'
    prio = ' fetchpriority="high"' if eager else ""
    return ('<img src="/assets/img/%s-720.webp" srcset="%s" sizes="%s" width="%d" height="%d" alt="%s"%s%s decoding="async">'
            % (src, srcset, sizes, im["w"], im["h"], esc(im["alt"][lang]), loading, prio))


def card(work, lang, wide=False):
    c = C[lang]
    return """
<a class="card{wide}" href="{url}" data-cat="{cat}">
  <span class="card__media">{img}</span>
  <span class="card__top">
    <span class="tag">{cat_label}</span>
    <span class="num">{year}</span>
  </span>
  <span>
    <h3 class="card__title card__link">{title}</h3>
    <span class="card__desc">{summary}</span>
  </span>
</a>""".format(wide=" card--wide" if wide else "", url=path(lang, "work/" + work["slug"]),
               cat=work["cat"], img=work_img(work, lang), cat_label=CATS[work["cat"]][lang],
               year=work["year"], title=esc(work["title"][lang]), summary=esc(work["summary"][lang]))


def svc_row(s, lang, i, detail=False):
    c = C[lang]
    pr = PRICES.get(s["slug"], {})
    if pr.get("from"):
        price_html = ('<span class="svc__price">%s <span class="js-price" data-egp="%d">%s</span> '
                      '<span class="js-cur">%s</span><small>%s</small></span>'
                      % (esc(c["services"]["from"]), pr["from"], fmt_num(pr["from"]),
                         SITE["currency"]["labels"]["EGP"][lang],
                         esc(pr["unitAr"] if lang == "ar" else pr["unitEn"])))
    else:
        price_html = '<span class="svc__price">%s<small>%s</small></span>' % (
            esc(c["services"]["by"]), esc(pr.get("unitAr" if lang == "ar" else "unitEn", "")))
    bullets = ""
    if detail:
        bullets = '<ul class="svc__bullets">%s</ul>' % "".join(
            "<li>%s</li>" % esc(b) for b in s["bullets"][lang])
    desc_cell = '<div class="svc__desc">%s</div>' % esc(s["desc"][lang]) if detail else ""
    return """
<div class="svc__row{extra}">
  <span class="svc__num">{n:02d}</span>
  <div>
    <h3 class="svc__name">{name}</h3>
    <div class="svc__desc">{short}</div>
    {bullets}
  </div>
  {desc_cell}
  {price}
</div>""".format(extra="" if detail else " svc__row--compact", n=i, name=esc(s["title"][lang]),
                 short=esc(s["short"][lang]), bullets=bullets, desc_cell=desc_cell, price=price_html)


def compare_widget(lang, work, extra_class=""):
    c = C[lang]
    before, after = work["images"][0], work["images"][1]
    return """
<div class="compare {cls}" data-compare>
  <img class="compare__after" src="/assets/img/{a}-900.webp" width="{aw}" height="{ah}" alt="{aalt}" loading="lazy" decoding="async">
  <img class="compare__before" src="/assets/img/{b}-900.webp" width="{bw}" height="{bh}" alt="{balt}" loading="lazy" decoding="async">
  <span class="compare__label compare__label--before">{lbefore}</span>
  <span class="compare__label compare__label--after">{lafter}</span>
  <div class="compare__handle" role="slider" tabindex="0" aria-label="{hint}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-valuetext="50%">
    <span class="compare__knob" aria-hidden="true">↔</span>
  </div>
</div>""".format(cls=extra_class, a=after["src"], aw=after["w"], ah=after["h"], aalt=esc(after["alt"][lang]),
                 b=before["src"], bw=before["w"], bh=before["h"], balt=esc(before["alt"][lang]),
                 lbefore=("قبل" if lang == "ar" else "Before"),
                 lafter=("بعد" if lang == "ar" else "After"),
                 hint=esc(c["work"]["compare_hint"]))


def currency_switch(lang):
    cur = SITE["currency"]
    btns = "".join('<button type="button" data-cur="%s" aria-pressed="%s">%s</button>'
                   % (k, "true" if k == "EGP" else "false", k) for k in cur["rates"])
    return ('<div class="cur" data-cur-switch data-rates=\'%s\' data-labels=\'%s\' role="group" aria-label="%s">%s</div>'
            % (json.dumps(cur["rates"]), json.dumps({k: v[lang] for k, v in cur["labels"].items()}),
               C[lang]["services"]["currency"], btns))


def steps_block(lang, cls="section"):
    c = C[lang]
    items = "".join('<div class="step"><div class="step__n">%02d</div><div class="step__t">%s</div>'
                    '<p class="step__d">%s</p></div>' % (i + 1, esc(t), esc(d))
                    for i, (t, d) in enumerate(c["home"]["steps"]))
    return """
<section class="{cls}">
  <div class="wrap">
    <div class="sec-head"><div class="sec-head__t"><span class="eyebrow">{s}</span><h2 class="h2">{t}</h2></div></div>
    <div class="steps">{items}</div>
  </div>
</section>""".format(cls=cls, s=esc(c["home"]["steps_s"]), t=esc(c["home"]["steps_t"]), items=items)


def cta_block(lang):
    c = C[lang]
    return """
<section class="section section--brand cta">
  <div class="wrap cta__in">
    <div>
      <h2>{t}</h2>
      <p class="lead cta__lead mt-16">{s}</p>
    </div>
    <div class="cta__actions">
      <a class="btn btn--primary" href="{contact}">{b}</a>
    </div>
  </div>
</section>""".format(t=esc(c["home"]["cta_t"]), s=esc(c["home"]["cta_s"]),
                    contact=path(lang, "contact"), b=esc(c["home"]["cta_b"]))


# --------------------------------------------------------------------------
# الصفحات
# --------------------------------------------------------------------------
def jsonld_org(lang):
    c = C[lang]
    return {
        "@context": "https://schema.org",
        "@type": "ProfessionalService",
        "name": "MY AGENCY",
        "description": c["about"]["s"],
        "url": DOMAIN,
        "email": EMAIL,
        "founder": {"@type": "Person", "name": "Youssef Alaa"},
        "areaServed": [{"@type": "Country", "name": "Egypt"},
                       {"@type": "Country", "name": "Saudi Arabia"},
                       {"@type": "Country", "name": "United Arab Emirates"}],
        "address": {"@type": "PostalAddress", "addressLocality": "Qena", "addressCountry": "EG"},
        "knowsLanguage": ["ar", "en"],
        "makesOffer": [{"@type": "Offer", "itemOffered": {"@type": "Service", "name": s["title"][lang]}}
                       for s in SERVICES],
    }


def breadcrumb(lang, items):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n,
                                 "item": DOMAIN + path(lang, r)} for i, (r, n) in enumerate(items)]}


def home_page(lang):
    c = C[lang]
    h = c["home"]
    featured = [w for w in WORKS if w.get("featured")]
    cards = "".join(card(w, lang, wide=(i == 0)) for i, w in enumerate(featured))
    facts = "".join('<div class="fact"><span class="fact__k">%s</span><span class="fact__v">%s</span></div>'
                    % (esc(k), esc(v)) for k, v in h["facts"])
    svc = "".join(svc_row(s, lang, i + 1) for i, s in enumerate(SERVICES))
    cmp_work = next((w for w in WORKS if w.get("compare")), WORKS[0])
    micro = "".join("<span>%s</span>" % esc(m) for m in h["micro"])
    body = """
<section class="hero">
  <div class="wrap hero__grid">
    <div class="hero__copy">
      <span class="eyebrow">{eyebrow}</span>
      <h1 class="display">{h1}</h1>
      <p class="lead">{lead}</p>
      <div class="hero__cta">
        <a class="btn btn--primary" href="{contact}">{cta1}</a>
        <a class="btn btn--ghost" href="{work}">{cta2}</a>
      </div>
      <div class="hero__micro">{micro}</div>
    </div>
    <div class="hero__art">
      <div class="hero__frame">
        <div class="hero__media">
          {hero_img}
        </div>
      </div>
      <div class="hero__badge"><strong>{badge}</strong><small>{badge_sub}</small></div>
      <span class="hero__side" aria-hidden="true"></span>
    </div>
  </div>
</section>

<section class="facts" aria-label="{facts_label}">
  <div class="wrap facts__grid">{facts}</div>
</section>

<section class="section section--dark" id="work">
  <div class="wrap">
    <div class="sec-head">
      <div class="sec-head__t"><span class="eyebrow">{works_s}</span><h2 class="h2">{works_t}</h2></div>
      <a class="sec-head__link" href="{work_url}">{works_all} {arrow}</a>
    </div>
    <div class="grid-works">{cards}</div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="sec-head">
      <div class="sec-head__t"><span class="eyebrow">{svc_s}</span><h2 class="h2">{svc_t}</h2></div>
      <a class="sec-head__link" href="{svc_url}">{svc_all} {arrow}</a>
    </div>
    <div class="svc">{svc}</div>
  </div>
</section>

<section class="section section--dark">
  <div class="wrap two-col">
    <div>
      <span class="eyebrow">{cmp_s_short}</span>
      <h2 class="h2 mt-16">{cmp_t}</h2>
      <p class="lead mt-16">{cmp_s}</p>
      <a class="btn btn--ghost mt-24" href="{cmp_url}">{cmp_cta} {arrow}</a>
    </div>
    {compare}
  </div>
</section>

<section class="section">
  <div class="wrap founder">
    <div class="founder__card">
      <div class="founder__media">@@FOUNDER_IMG@@</div>
      <div class="founder__body">
        <div class="h3">{founder_name}</div>
        <div class="founder__role">{founder_role}</div>
        <div class="founder__links">
          <a class="btn btn--sm" href="https://wa.me/{wa}" target="_blank" rel="noopener">{wa_icon} {whatsapp}</a>
          <a class="btn btn--sm" href="mailto:{email}">{mail_icon} {email_l}</a>
        </div>
      </div>
    </div>
    <div>
      <span class="eyebrow">{founder_t}</span>
      <h2 class="h2 mt-16">{founder_head}</h2>
      <p class="lead mt-16">{founder_p1}</p>
      <p class="body-muted mt-16">{founder_p2}</p>
      <a class="btn mt-24" href="{about}">{founder_cta} {arrow}</a>
    </div>
  </div>
</section>

{steps}

{cta}
""".format(
        eyebrow=esc(h["eyebrow"]), h1=h["h1"], lead=esc(h["lead"]), contact=path(lang, "contact"),
        cta1=esc(h["cta1"]), work=path(lang, "work"), cta2=esc(h["cta2"]), micro=micro,
        hero_img=img_tag(BRAND["hero"]["image"], BRAND["hero"]["altAr" if lang == "ar" else "altEn"]),
        badge=esc(h["badge"]), badge_sub=esc(h["badge_sub"]),
        facts_label=("أرقام سريعة" if lang == "ar" else "Quick facts"), facts=facts,
        works_s=esc(h["works_s"]), works_t=esc(h["works_t"]), work_url=path(lang, "work"),
        works_all=esc(h["works_all"]), arrow=ICONS["arrow"], cards=cards,
        svc_s=esc(h["svc_s"]), svc_t=esc(h["svc_t"]), svc_url=path(lang, "services"),
        svc_all=esc(h["svc_all"]), svc=svc,
        cmp_s_short=esc(("تصحيح ألوان" if lang == "ar" else "Colour grading")),
        cmp_t=esc(h["cmp_t"]), cmp_s=esc(h["cmp_s"]), cmp_cta=esc(c["work"]["view"]),
        cmp_url=path(lang, "work/" + cmp_work["slug"]), compare=compare_widget(lang, cmp_work),
        founder_name=esc(h["founder_name"]), founder_role=esc(h["founder_role"]),
        wa=WA, wa_icon=ICONS["wa"], whatsapp=c["whatsapp"], mail_icon=ICONS["mail"],
        email=EMAIL, email_l=c["email"], founder_t=esc(h["founder_t"]),
        founder_head=esc(("تنفيذ شخصي، من غير وسطاء" if lang == "ar" else "Personal execution, no middlemen")),
        founder_p1=esc(h["founder_p1"]), founder_p2=esc(h["founder_p2"]),
        about=path(lang, "about"), founder_cta=esc(h["founder_cta"]),
        steps=steps_block(lang), cta=cta_block(lang))

    ld = [{"@context": "https://schema.org", "@type": "WebSite", "name": "MY AGENCY",
           "url": DOMAIN, "inLanguage": ["ar", "en"]}, jsonld_org(lang)]
    title = ("MY AGENCY — استوديو تصميم للمطاعم والكافيهات في مصر والخليج" if lang == "ar"
             else "MY AGENCY — Design studio for restaurants and cafes in Egypt and the Gulf")
    desc = h["lead"]
    return layout(lang, "", title, desc, body, jsonld=ld, active="")


def work_index(lang):
    c = C[lang]
    w = c["work"]
    cats = [("all", w["filter_all"])] + [(k, v[lang]) for k, v in CATS.items()]
    chips = "".join('<button class="chip" type="button" data-filter="%s" aria-pressed="%s">%s</button>'
                    % (k, "true" if k == "all" else "false", esc(lbl)) for k, lbl in cats)
    cards = "".join(card(x, lang, wide=(i == 0)) for i, x in enumerate(WORKS))
    body = """
<section class="page-head">
  <div class="wrap">
    <nav class="breadcrumb" aria-label="breadcrumb"><a href="{home}">{home_l}</a> <span aria-hidden="true">/</span> <span>{t}</span></nav>
    <h1>{t}</h1>
    <p class="lead">{s}</p>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <div class="filters" role="group" aria-label="{filter_label}">{chips}</div>
    <p class="num" data-count aria-live="polite">{count} {n}</p>
    <div class="grid-works" data-works>{cards}</div>
    <p class="empty hide" data-empty>{empty}</p>
  </div>
</section>
{cta}
""".format(home=path(lang, ""), home_l=("الرئيسية" if lang == "ar" else "Home"), t=esc(w["t"]),
           s=esc(w["s"]), filter_label=("فلتر الأعمال" if lang == "ar" else "Filter work"),
           chips=chips, count=len(WORKS), n=esc(w["count"]), cards=cards,
           empty=esc(w["empty"]), cta=cta_block(lang))
    ld = breadcrumb(lang, [("", "الرئيسية" if lang == "ar" else "Home"), ("work", w["t"])])
    return layout(lang, "work", "%s — MY AGENCY" % w["t"], w["s"], body, jsonld=ld, active="work",
                  image="/assets/img/og-work.jpg")


def work_detail(lang, work, idx):
    c = C[lang]
    w = c["work"]
    nxt = WORKS[(idx + 1) % len(WORKS)]
    media = ""
    if work.get("compare"):
        media = '<div class="wrap">%s<p class="small body-muted mt-16">%s</p></div>' % (
            compare_widget(lang, work, "media-full"), esc(w["compare_hint"]))
    elif work.get("video"):
        media = ('<div class="wrap"><div class="media-full video-wrap"><video controls preload="none" '
                 'poster="/assets/img/%s-720.webp" width="1280" height="720" playsinline>'
                 '<source src="/assets/img/%s" type="video/mp4">'
                 '</video></div></div>' % (work["images"][0]["src"], work["video"]))
    else:
        im = work["images"][0]
        srcset = ", ".join("/assets/img/%s-%d.webp %dw" % (im["src"], s, s) for s in (480, 720, 900)
                           if os.path.exists(os.path.join(ROOT, "assets", "img", "%s-%d.webp" % (im["src"], s))))
        media = ('<div class="wrap"><div class="media-full"><img src="/assets/img/%s-900.webp" srcset="%s" '
                 'sizes="(min-width:1280px) 1216px, 100vw" width="%d" height="%d" alt="%s" decoding="async"></div></div>'
                 % (im["src"], srcset, im["w"], im["h"], esc(im["alt"][lang])))
    client = work.get("client") or w["confidential"] if not work.get("client") else work["client"]
    body = """
<section class="page-head">
  <div class="wrap">
    <nav class="breadcrumb" aria-label="breadcrumb"><a href="{home}">{home_l}</a> <span aria-hidden="true">/</span>
      <a href="{work_url}">{work_l}</a> <span aria-hidden="true">/</span> <span>{title}</span></nav>
    <h1>{title}</h1>
    <p class="lead">{summary}</p>
  </div>
</section>
<section class="section section--tight">
  <div class="wrap">
    <div class="meta-table">
      <div class="meta"><div class="meta__k">{cat_k}</div><div class="meta__v">{cat_v}</div></div>
      <div class="meta"><div class="meta__k">{year_k}</div><div class="meta__v">{year}</div></div>
      <div class="meta"><div class="meta__k">{role_k}</div><div class="meta__v">{role}</div></div>
    </div>
  </div>
</section>
<section class="section section--tight">{media}</section>
<section class="section">
  <div class="wrap">
    <div class="prose">
      <p>{desc}</p>
      <div class="row mt-32">
        <a class="btn" href="{contact}">{cta}</a>
        <a class="btn btn--ghost" href="{work_url}">{back}</a>
      </div>
      <a class="next-link" href="{next_url}">
        <span><span class="small body-muted">{next_l}</span><span class="next-link__t">{next_t}</span></span>
        <span aria-hidden="true">{arrow}</span>
      </a>
    </div>
  </div>
</section>
""".format(home=path(lang, ""), home_l=("الرئيسية" if lang == "ar" else "Home"),
           work_url=path(lang, "work"), work_l=esc(w["t"]), title=esc(work["title"][lang]),
           summary=esc(work["summary"][lang]), cat_k=esc(w["cat"]), cat_v=esc(CATS[work["cat"]][lang]),
           year_k=esc(w["year"]), year=work["year"], role_k=esc(w["role"]), role=esc(work["role"][lang]),
           media=media, desc=esc(work["desc"][lang]), contact=path(lang, "contact"),
           cta=esc(c["cta"]), back=esc(w["back"]), next_url=path(lang, "work/" + nxt["slug"]),
           next_l=esc(w["next"]), next_t=esc(nxt["title"][lang]), arrow=ICONS["arrow"])

    ld = [breadcrumb(lang, [("", "الرئيسية" if lang == "ar" else "Home"),
                            ("work", w["t"]), ("work/" + work["slug"], work["title"][lang])])]
    if work.get("video"):
        ld.append({"@context": "https://schema.org", "@type": "VideoObject",
                   "name": work["title"][lang], "description": work["desc"][lang],
                   "thumbnailUrl": DOMAIN + "/assets/img/%s-720.webp" % work["images"][0]["src"],
                   "contentUrl": DOMAIN + "/assets/img/" + work["video"],
                   "uploadDate": "%d-01-01" % work["year"]})
    else:
        ld.append({"@context": "https://schema.org", "@type": "ImageObject",
                   "name": work["title"][lang], "description": work["desc"][lang],
                   "contentUrl": DOMAIN + "/assets/img/%s-900.webp" % work["images"][0]["src"],
                   "width": work["images"][0]["w"], "height": work["images"][0]["h"]})
    return layout(lang, "work/" + work["slug"],
                  "%s — MY AGENCY" % work["title"][lang], work["summary"][lang], body,
                  og_type="article", jsonld=ld, active="work",
                  image="/assets/img/og-%s.jpg" % work["slug"])


def services_page(lang):
    c = C[lang]
    s = c["services"]
    rows = "".join(svc_row(x, lang, i + 1, detail=True) for i, x in enumerate(SERVICES))
    body = """
<section class="page-head">
  <div class="wrap">
    <nav class="breadcrumb" aria-label="breadcrumb"><a href="{home}">{home_l}</a> <span aria-hidden="true">/</span> <span>{t}</span></nav>
    <h1>{t}</h1>
    <p class="lead">{s}</p>
    <div class="row mt-24"><span class="small body-muted">{cur_label}</span>{cur}</div>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <div class="svc">{rows}</div>
    <p class="small body-muted mt-24">{note}</p>
    <div class="row mt-32"><a class="btn btn--primary" href="{contact}">{cta}</a>
      <a class="btn btn--ghost" href="https://wa.me/{wa}" target="_blank" rel="noopener">{wa_icon} {whatsapp}</a></div>
  </div>
</section>
{steps}
""".format(home=path(lang, ""), home_l=("الرئيسية" if lang == "ar" else "Home"), t=esc(s["t"]),
           s=esc(s["s"]), cur_label=esc(s["currency"]), cur=currency_switch(lang), rows=rows,
           note=esc(s["note"]), contact=path(lang, "contact"), cta=esc(s["cta"]), wa=WA,
           wa_icon=ICONS["wa"], whatsapp=c["whatsapp"], steps=steps_block(lang, "section section--ice"))
    ld = breadcrumb(lang, [("", "الرئيسية" if lang == "ar" else "Home"), ("services", s["t"])])
    return layout(lang, "services", "%s — MY AGENCY" % s["t"], s["s"], body, jsonld=[ld, jsonld_org(lang)],
                  active="services", image="/assets/img/og-services.jpg")


def about_page(lang):
    c = C[lang]
    a = c["about"]
    principles = "".join(
        '<div class="principle"><span class="principle__n">%02d</span><div><div class="h3">%s</div>'
        '<p class="body-muted small mt-8">%s</p></div></div>' % (i + 1, esc(t), esc(d))
        for i, (t, d) in enumerate(a["principles"]))
    body = """
<section class="page-head">
  <div class="wrap">
    <nav class="breadcrumb" aria-label="breadcrumb"><a href="{home}">{home_l}</a> <span aria-hidden="true">/</span> <span>{t}</span></nav>
    <h1>{t}</h1>
    <p class="lead">{s}</p>
  </div>
</section>
<section class="section">
  <div class="wrap founder">
    <div class="founder__card">
      <div class="founder__media">@@FOUNDER_IMG@@</div>
      <div class="founder__body">
        <div class="h3">{name}</div>
        <div class="founder__role">{role}</div>
        <p class="small body-muted">{area}</p>
        <div class="founder__links">
          <a class="btn btn--sm" href="https://wa.me/{wa}" target="_blank" rel="noopener">{wa_icon} {whatsapp}</a>
          <a class="btn btn--sm" href="mailto:{email}">{mail_icon} {email_l}</a>
        </div>
      </div>
    </div>
    <div class="prose">
      <p>{p1}</p>
      <p>{p2}</p>
      <p>{p3}</p>
      <h2>{principles_t}</h2>
      <div class="principles">{principles}</div>
    </div>
  </div>
</section>
{steps}
{cta}
""".format(home=path(lang, ""), home_l=("الرئيسية" if lang == "ar" else "Home"), t=esc(a["t"]),
           s=esc(a["s"]), name=esc(c["home"]["founder_name"]), role=esc(c["home"]["founder_role_short"]),
           area=esc(c["area"]), wa=WA, wa_icon=ICONS["wa"],
           whatsapp=c["whatsapp"], email=EMAIL, mail_icon=ICONS["mail"], email_l=c["email"],
           p1=esc(a["p1"]), p2=esc(a["p2"]), p3=esc(a["p3"]),
           principles_t=esc(a["principles_t"]), principles=principles,
           steps=steps_block(lang, "section section--ice"), cta=cta_block(lang))
    ld = breadcrumb(lang, [("", "الرئيسية" if lang == "ar" else "Home"), ("about", a["t"])])
    return layout(lang, "about", "%s — MY AGENCY" % a["t"], a["s"], body,
                  jsonld=[ld, jsonld_org(lang)], active="about", image="/assets/img/og-about.jpg")


def contact_page(lang):
    c = C[lang]
    k = c["contact"]
    opts = "".join('<option value="%s">%s</option>' % (s, esc(c["svc_labels"][s]))
                   for s in SITE["form"]["services"])
    bopts = "".join('<option value="%s">%s</option>' % (v, esc(t)) for v, t in c["budget"])
    msgs = {kk: k[kk] for kk in k if kk.startswith("err_")}
    msgs["sending"] = k["f_sending"]
    msgs["submit"] = k["f_submit"]
    msgs["wa"] = WA
    msgs["wa_fallback"] = "واتساب" if lang == "ar" else "WhatsApp"
    body = """
<section class="page-head">
  <div class="wrap">
    <nav class="breadcrumb" aria-label="breadcrumb"><a href="{home}">{home_l}</a> <span aria-hidden="true">/</span> <span>{t}</span></nav>
    <h1>{t}</h1>
    <p class="lead">{s}</p>
  </div>
</section>
<section class="section">
  <div class="wrap contact-grid">
    <form class="contact-card" id="brief-form" novalidate data-lang="{lang}">
      <div class="alert" data-alert role="alert" data-show="false"></div>

      <div class="field" data-field="name">
        <label class="field__label" for="f-name">{l_name} <span class="req" aria-hidden="true">*</span></label>
        <input class="input" id="f-name" name="name" type="text" required minlength="2" maxlength="80" autocomplete="name" aria-describedby="err-name">
        <span class="field__err" data-err id="err-name" role="alert"></span>
      </div>

      <div class="field" data-field="contact">
        <label class="field__label" for="f-contact">{l_contact} <span class="req" aria-hidden="true">*</span></label>
        <input class="input" id="f-contact" name="contact" type="text" required minlength="5" maxlength="120" autocomplete="tel" inputmode="text" aria-describedby="h-contact err-contact">
        <span class="field__hint" id="h-contact">{h_contact}</span>
        <span class="field__err" data-err id="err-contact" role="alert"></span>
      </div>

      <div class="field" data-field="service">
        <label class="field__label" for="f-service">{l_service} <span class="req" aria-hidden="true">*</span></label>
        <select class="select" id="f-service" name="service" required aria-describedby="err-service">
          <option value="">{choose}</option>
          {opts}
        </select>
        <span class="field__err" data-err id="err-service" role="alert"></span>
      </div>

      <div class="field" data-field="budget">
        <label class="field__label" for="f-budget">{l_budget} <span class="small">({opt})</span></label>
        <select class="select" id="f-budget" name="budget">{bopts}</select>
      </div>

      <div class="field" data-field="message">
        <label class="field__label" for="f-message">{l_msg} <span class="req" aria-hidden="true">*</span></label>
        <textarea class="textarea" id="f-message" name="message" required minlength="15" maxlength="1500" aria-describedby="h-msg err-message"></textarea>
        <span class="field__hint" id="h-msg">{h_msg}</span>
        <span class="field__err" data-err id="err-message" role="alert"></span>
      </div>

      <div class="field" data-field="consent">
        <label class="check" for="f-consent">
          <input type="checkbox" id="f-consent" name="consent" required aria-describedby="err-consent">
          <span>{l_consent} <a href="{privacy}" class="u">{privacy_l}</a></span>
        </label>
        <span class="field__err" data-err id="err-consent" role="alert"></span>
      </div>

      <div class="hp" aria-hidden="true">
        <input id="f-site" name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">
      </div>

      <button class="btn btn--primary btn--block" type="submit" data-submit>{submit}</button>
      <p class="form-note">{privacy_note}</p>
    </form>

    <aside class="contact-side">
      <div>
        <span class="eyebrow">{side_t}</span>
        <p class="small body-muted mt-8">{side_note}</p>
      </div>
      <div class="contact-line">
        <span class="contact-line__k">{wa_l}</span>
        <span class="contact-line__v"><a href="https://wa.me/{wa}" target="_blank" rel="noopener" dir="ltr">{wa_disp}</a></span>
      </div>
      <div class="contact-line">
        <span class="contact-line__k">{email_l}</span>
        <span class="contact-line__v"><a href="mailto:{email}">{email}</a></span>
      </div>
      <div class="contact-line">
        <span class="contact-line__k">{loc_l}</span>
        <span class="contact-line__v">{loc}</span>
      </div>
      <p class="small body-muted">{area}</p>
    </aside>
  </div>
</section>
<script type="application/json" id="form-msgs">{msgs}</script>
<script src="/assets/js/contact.js" defer></script>
""".format(home=path(lang, ""), home_l=("الرئيسية" if lang == "ar" else "Home"), t=esc(k["t"]),
           s=esc(k["s"]), lang=c["lang"], l_name=esc(k["f_name"]), l_contact=esc(k["f_contact"]),
           h_contact=esc(k["f_contact_h"]), l_service=esc(k["f_service"]), choose=esc(k["f_choose"]),
           opts=opts, l_budget=esc(k["f_budget"]), opt=esc(k["f_opt"]), bopts=bopts,
           l_msg=esc(k["f_msg"]), h_msg=esc(k["f_msg_h"]), l_consent=esc(k["f_consent"]),
           privacy=path(lang, "privacy"), privacy_l=esc(c["footer_privacy"]), submit=esc(k["f_submit"]),
           privacy_note=esc(k["privacy_note"]), side_t=esc(k["side_t"]), side_note=esc(k["side_note"]),
           wa=WA, wa_disp=wa_display(), wa_l=esc(c["whatsapp"]), email_l=esc(c["email"]), email=EMAIL, loc_l=esc(("المكان" if lang == "ar" else "Location")),
           loc=esc(c["location"]), area=esc(c["area"]), msgs=json.dumps(msgs, ensure_ascii=False))
    ld = breadcrumb(lang, [("", "الرئيسية" if lang == "ar" else "Home"), ("contact", k["t"])])
    return layout(lang, "contact", "%s — MY AGENCY" % k["t"], k["s"], body, jsonld=[ld, jsonld_org(lang)],
                  active="contact", image="/assets/img/og-contact.jpg", firebase_cfg=True)


def thanks_page(lang):
    c = C[lang]
    t = c["thanks"]
    body = """
<section class="section center">
  <div class="wrap center__in">
    <span class="eyebrow">{t}</span>
    <h1 class="display">{t}</h1>
    <p class="lead">{s}</p>
    <div class="row mt-24">
      <a class="btn btn--primary" href="{work}">{b1}</a>
      <a class="btn" href="{home}">{b2}</a>
    </div>
  </div>
</section>""".format(t=esc(t["t"]), s=esc(t["s"]), work=path(lang, "work"), b1=esc(t["b1"]),
                    home=path(lang, ""), b2=esc(t["b2"]))
    return layout(lang, "thanks", "%s — MY AGENCY" % t["t"], t["s"], body, noindex=True, active="contact")


def nf_page(lang):
    c = C[lang]
    t = c["nf"]
    body = """
<section class="section center">
  <div class="wrap center__in">
    <span class="center__code">404</span>
    <h1 class="h2">{t}</h1>
    <p class="lead">{s}</p>
    <div class="row mt-24">
      <a class="btn btn--primary" href="{home}">{b1}</a>
      <a class="btn" href="{work}">{b2}</a>
    </div>
  </div>
</section>""".format(t=esc(t["t"]), s=esc(t["s"]), home=path(lang, ""), b1=esc(t["b1"]),
                    work=path(lang, "work"), b2=esc(t["b2"]))
    return layout(lang, "404", "%s — MY AGENCY" % t["t"], t["s"], body, noindex=True, active="")


def privacy_page(lang):
    c = C[lang]
    p = c["privacy"]
    blocks = "".join("<h2>%s</h2><p>%s</p>" % (esc(t), esc(b)) for t, b in p["blocks"])
    body = """
<section class="page-head">
  <div class="wrap wrap--narrow">
    <nav class="breadcrumb" aria-label="breadcrumb"><a href="{home}">{home_l}</a> <span aria-hidden="true">/</span> <span>{t}</span></nav>
    <h1>{t}</h1>
    <p class="small body-muted mt-8">{upd}</p>
  </div>
</section>
<section class="section">
  <div class="wrap wrap--narrow"><div class="prose">{blocks}</div></div>
</section>""".format(home=path(lang, ""), home_l=("الرئيسية" if lang == "ar" else "Home"),
                    t=esc(p["t"]), upd=esc(p["updated"]), blocks=blocks)
    return layout(lang, "privacy", "%s — MY AGENCY" % p["t"], p["t"], body, active="privacy")


FAVICON = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
<path d="M0 5 L32 0 L32 27 L0 32 Z" fill="#2F4BFF"/>
<path d="M8 24 V12 L16 19 L24 12 V24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linejoin="miter"/>
</svg>
"""

MANIFEST = {
    "name": "MY AGENCY", "short_name": "MY AGENCY", "start_url": "/",
    "display": "standalone", "background_color": "#F7F6F2", "theme_color": "#2F4BFF",
    "icons": [{"src": "/assets/img/icon-192.png", "sizes": "192x192", "type": "image/png"},
              {"src": "/assets/img/icon-512.png", "sizes": "512x512", "type": "image/png"}],
}


def admin_page():
    lang_holder[0] = "ar"
    return brand_fill("""<!doctype html>
<html lang="ar" dir="rtl" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>لوحة التحكم — MY AGENCY</title>
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#101A4D">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/css/styles.css">
<link rel="stylesheet" href="/assets/css/admin.css">
<script src="/assets/js/theme.js"></script>
<script src="/firebase-config.js"></script>
<script src="/assets/js/admin.js" defer></script>
</head>
<body class="admin">
<div class="admin__bar">
  <div class="wrap admin__bar-in">
    <a class="brand brand--footer" href="/" aria-label="MY AGENCY">
      <img class="brand__lockup" src="@@LOGO_LOCKUP_LIGHT@@" alt="MY AGENCY" width="200" height="150">
      <span class="brand__sub">لوحة التحكم</span></a>
    <div class="admin__bar-actions">
      <span class="admin__who" data-who hidden></span>
      <a class="btn btn--sm" href="/">الموقع</a>
      <button class="btn btn--sm" type="button" data-signout hidden>خروج</button>
    </div>
  </div>
</div>

<main class="wrap admin__main">

  <section id="login-view" class="admin__login">
    <div class="admin__card">
      <h1 class="h3">دخول لوحة التحكم</h1>
      <p class="small body-muted mt-8">بإيميل المالك وكلمة السر اللي عملتهم في Firebase.</p>
      <form id="login-form" class="mt-24" novalidate>
        <div class="field">
          <label class="field__label" for="login-email">الإيميل</label>
          <input class="input" id="login-email" type="email" autocomplete="username" required>
        </div>
        <div class="field">
          <label class="field__label" for="login-pass">كلمة السر</label>
          <input class="input" id="login-pass" type="password" autocomplete="current-password" required>
        </div>
        <div class="alert alert--err" id="login-err" data-show="false" role="alert"></div>
        <button class="btn btn--primary btn--block" type="submit" id="login-btn">دخول</button>
      </form>
      <p class="form-note" id="setup-note" hidden></p>
    </div>
  </section>

  <section id="dash-view" hidden>
    <div class="admin__stats">
      <div class="admin__stat"><span class="admin__stat-k">كل الطلبات</span><span class="admin__stat-v" data-stat="total">0</span></div>
      <div class="admin__stat"><span class="admin__stat-k">جديد</span><span class="admin__stat-v" data-stat="new">0</span></div>
      <div class="admin__stat"><span class="admin__stat-k">آخر 7 أيام</span><span class="admin__stat-v" data-stat="week">0</span></div>
    </div>

    <div class="admin__toolbar">
      <div class="filters" id="filters">
        <button class="chip" type="button" data-status="all" aria-pressed="true">الكل <span class="chip__n">0</span></button>
        <button class="chip" type="button" data-status="new" aria-pressed="false">جديد <span class="chip__n">0</span></button>
        <button class="chip" type="button" data-status="read" aria-pressed="false">مقروء <span class="chip__n">0</span></button>
        <button class="chip" type="button" data-status="done" aria-pressed="false">منتهي <span class="chip__n">0</span></button>
        <button class="chip" type="button" data-status="archived" aria-pressed="false">الأرشيف <span class="chip__n">0</span></button>
      </div>
      <div class="admin__tools">
        <input class="input" id="search" type="search" placeholder="دوّر بالاسم أو الرقم أو نص الرسالة" aria-label="بحث">
        <button class="btn btn--sm" type="button" id="export">تصدير CSV</button>
      </div>
    </div>

    <div class="admin__state" id="loading">جاري تحميل الطلبات…</div>
    <div class="admin__state" id="empty" hidden>مفيش طلبات هنا لسه. أول ما حد يبعت بريف هيظهر في القايمة.</div>
    <div class="admin__state admin__state--err" id="error" hidden></div>

    <div class="admin__list" id="list" aria-live="polite"></div>
  </section>
</main>

<div class="toast" id="toast" role="status" aria-live="polite" data-show="false"></div>

<div class="admin__dialog" id="detail" hidden role="dialog" aria-modal="true" aria-labelledby="detail-title">
  <div class="admin__dialog-in">
    <div class="admin__dialog-top">
      <h2 class="h3" id="detail-title">طلب</h2>
      <button class="icon-btn" type="button" data-close aria-label="إغلاق">✕</button>
    </div>
    <div class="admin__dialog-body">
      <dl class="admin__dl">
        <dt>الاسم</dt><dd data-d="name"></dd>
        <dt>التواصل</dt><dd data-d="contact"></dd>
        <dt>نوع الشغل</dt><dd data-d="service"></dd>
        <dt>الميزانية</dt><dd data-d="budget"></dd>
        <dt>الوقت</dt><dd data-d="date"></dd>
      </dl>
      <div class="admin__msg" data-d="message"></div>
      <div class="admin__note">
        <label class="field__label" for="f-note">ملاحظة (لك بس)</label>
        <textarea class="textarea" id="f-note" data-note maxlength="600" rows="2" placeholder="مثال: اتفقنا على 3,000، مستني العربون."></textarea>
        <button class="btn btn--sm" type="button" data-save-note>حفظ الملاحظة</button>
      </div>
      <div class="admin__actions">
        <a class="btn btn--sm btn--primary" data-d="wa" target="_blank" rel="noopener">رد على واتساب</a>
        <a class="btn btn--sm" data-d="mail" hidden>رد بإيميل</a>
        <button class="btn btn--sm" type="button" data-mark="read">علّمه مقروء</button>
        <button class="btn btn--sm" type="button" data-mark="done">علّمه منتهي</button>
        <button class="btn btn--sm" type="button" data-archive>أرشفة</button>
        <button class="btn btn--sm" type="button" data-unarchive hidden>رجّعه من الأرشيف</button>
        <button class="btn btn--sm btn--danger" type="button" data-delete hidden>حذف نهائي</button>
      </div>
    </div>
  </div>
</div>
</body>
</html>
""")


def write_page(rel, html):
    full = os.path.join(PUB, rel)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(html)


def main():
    if os.path.exists(PUB):
        shutil.rmtree(PUB)
    os.makedirs(PUB)

    for lang in ("ar", "en"):
        pre = "" if lang == "ar" else "en/"
        write_page(pre + "index.html", home_page(lang))
        write_page(pre + "work/index.html", work_index(lang))
        for i, w in enumerate(WORKS):
            write_page(pre + "work/%s.html" % w["slug"], work_detail(lang, w, i))
        write_page(pre + "services.html", services_page(lang))
        write_page(pre + "about.html", about_page(lang))
        write_page(pre + "contact.html", contact_page(lang))
        write_page(pre + "thanks.html", thanks_page(lang))
        write_page(pre + "privacy.html", privacy_page(lang))
    write_page("404.html", nf_page("ar"))
    write_page("en/404.html", nf_page("en"))
    write_page("admin.html", admin_page())
    fav_src = os.path.join(ROOT, "assets", "favicon.svg")
    write_page("favicon.svg", open(fav_src, encoding="utf-8").read() if os.path.exists(fav_src) else FAVICON)
    with open(os.path.join(PUB, "manifest.webmanifest"), "w", encoding="utf-8") as f:
        json.dump(MANIFEST, f, ensure_ascii=False, indent=2)

    print("· صفحات: %d" % sum(1 for d, _, fs in os.walk(PUB) for f in fs if f.endswith(".html")))
    hashed = assemble.hash_assets()
    assemble.rewrite_refs(PUB, hashed)
    assemble.PLACEHOLDER_DOMAIN = DOMAIN
    for dirpath, _, files in os.walk(PUB):
        for name in files:
            if name.endswith((".html", ".xml", ".txt", ".webmanifest", ".json")):
                p = os.path.join(dirpath, name)
                t = open(p, encoding="utf-8").read()
                if "https://my-agency.vercel.app" in t:
                    open(p, "w", encoding="utf-8").write(t.replace("https://my-agency.vercel.app", DOMAIN))
    assemble.DOMAIN = DOMAIN
    assemble.write_sitemap()
    assemble.write_static()
    assemble.write_firebase_config()
    assemble.write_vercel_json()
    assemble.write_rules()
    assemble.write_firebase_json()
    print("· الدومين: %s" % DOMAIN)
    print("· خلص: public/")


if __name__ == "__main__":
    main()
