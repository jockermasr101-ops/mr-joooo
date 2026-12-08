# النشر — اختار طريقة واحدة

## الطريقة 1: Netlify Drop (أسهل واحدة، من غير GitHub)
الموقع بيتنشر على **Vercel**، والهيدرز (الأمان والكاش) كلها في `vercel.json`. الفولدر اللي بيتنشر هو `public/` بس (محدد في `vercel.json`)، فالملفات الداخلية (القواعد والتوثيق والأدوات) مش بتتنشر. لو كنت رافع نسخة قديمة على GitHub، امسح الملفات القديمة من الجذر وارفع الهيكل الجديد كله.

## الطريقة 2: Cloudflare Pages (Direct Upload)
Workers & Pages ← Create ← Pages ← Upload assets ← اسحب الفولدر ← Deploy.

## الطريقة 3: Vercel بالـ CLI (من غير GitHub)
افتح التيرمنال جوه الفولدر:
```
npm i -g vercel
vercel login
vercel --prod
```
أسئلة Vercel: كل الإجابات Enter. لو سألك Build Command سيبه فاضي.

## الطريقة 4: Vercel عن طريق GitHub
1. فك الـ zip، وارفع **الملفات نفسها** على الريبو بحيث `index.html` يبقى في أول الريبو (مش جوه فولدر).
2. Vercel ← Add New ← Project ← Import الريبو.
3. Framework Preset: **Other**. Build Command و Output Directory و Install Command: سيبهم فاضيين.
4. Root Directory: سيبه فاضي (لو index.html جوه فولدر، اكتب اسم الفولدر).
5. Deploy.

## لو حصلت مشكلة
| العَرَض | السبب والحل |
|---|---|
| Deployment نجح بس بيطلع **404** | `index.html` مش في الـ Root. حط الملفات في أول الريبو أو اضبط Root Directory. |
| الصفحة بتطلب **تسجيل دخول Vercel** | بتفتح رابط الـ Preview. افتح الدومين الأساسي (Production) المنتهي بـ `.vercel.app`، أو عطّل Vercel Authentication من Settings ← Deployment Protection. |
| بيعمل **Build failed** | في الريبو ملفات قديمة (`package.json` أو فولدر مشروع قديم). امسحها أو اعمل ريبو جديد فيه ملفات الـ zip بس. |
| رفعت ملف **zip** وبس | GitHub مش بيفك الـ zip. فكه الأول وارفع محتواه. |
| `vercel.json` رفض | انسخ نص الخطأ وابعته، غالبًا مسافة أو حرف اتضاف بالغلط وانت بتعدل الملف. |

## بعد ما تنشر (مهم للبحث SEO)
1. الدومين متظبط على `mr-joo57.vercel.app`. لو ربطت دومين خاص شغّل مرة واحدة: `python3 tools/build.py --domain https://دومينك.com` وهو بيبدّله في كل الصفحات والـ sitemap والـ robots.
2. ادخل Google Search Console ← Add property ← ابعت `sitemap.xml`.
3. افتح PageSpeed Insights وجرّب الرابط.

## الميديا
الصور والفيديو بقت ملفات في `media/` (WebP و MP4). عشان تبدّل صورة: استبدل الملف بنفس الاسم (الكاش يوم واحد) أو ارفع من لوحة التحكم.

## الصفحات والخطوط
- الموقع بقى 5 صفحات: `/` و`/works` و`/services` و`/cases` و`/contact` (الملفات `index.html` و`works.html` و`services.html` و`cases.html` و`contact.html`).
- كل الصفحات نسخة من نفس الكود ومعاها فرق في الأقسام الظاهرة، فلوحة التحكم شغالة من أي صفحة (الرابط المخفي `#cp-...`). لو غيّرت في قسم، غيّره في الصفحات اللي فيه.
- الخطوط: Milan Display (العناوين) و Baloo Bhaijaan 2 (النص) في فولدر `fonts/`. لازم ترفع الفولدر.
- دراسات الحالة وآراء العملاء محتواها نموذجي، بدّله بالحقيقي (`cases.html` و`index.html`).
