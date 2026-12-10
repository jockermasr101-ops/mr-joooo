# فين بتعدّل كل حاجة في الموقع

كل حاجة بتتغيّر بسرعة (اللوجو، الصور، بيانات التواصل، الأسعار) موجودة في **ملف واحد**:
`content/site.json`

بعد أي تعديل، شغّل من جوه فولدر المشروع:

```bash
python3 tools/build.py
```

ده بيعيد بناء كل الصفحات (27 صفحة) في فولدر `public/`.

---

## ١) ملف الإعدادات المركزي — `content/site.json`

| اللي عايز تغيّره | المكان في الملف | ملاحظات |
| --- | --- | --- |
| اسم البراند بالإنجليزي | `brand.name` | بيظهر في العنوان والإنجليزي |
| اسم البراند بالعربي | `brand.nameAr` | |
| الدومين | `brand.domain` | بيتغيّر في كل اللينكات والـ sitemap والـ OG |
| ملفات اللوجو | `brand.logo.mark` / `.word` / `.lockup` | كل واحد ليه `dark` و`light` — `light` هي النسخة البيضا للخلفية الغامقة |
| الأيقونة الصغيرة (favicon) | `brand.logo.favicon` | `/favicon.svg` |
| أيقونة الآيفون | `brand.logo.appleTouch` | |
| صورة الهيرو في الرئيسية | `brand.hero.image` | اسم الصورة من غير المقاس، مثال: `cafe` — بتقرأ `cafe-480/720/900.webp` |
| وصف صورة الهيرو (للقراءة الصوتية) | `brand.hero.altAr` / `altEn` | |
| صورة يوسف في قسم "مين اللي بيشتغل" | `brand.founder.photo` | سيبها `""` وهيظهر الأحرف YA. لو حطيت مسار صورة، لازم تكون في `assets/img/` |
| صور المشاركة على السوشيال (OG) | `brand.og.home` / `.work` / `.contact` | |
| رقم الواتساب | `contact.whatsapp` | **بصيغة دولية من غير + ومن غير مسافات**، مثال: `201508949635` |
| إيميل التواصل | `contact.email` | |
| المكان | `contact.locationAr` / `locationEn` | |
| منطقة الشغل | `contact.areaAr` / `areaEn` | |
| إيميل لوحة التحكم | `adminEmail` | **لازم يطابق إيميل المستخدم اللي هتعمله في Firebase**، وبُتولّد منه قواعد الأمان |
| الأسعار | `prices.<الخدمة>.from` | `null` معناها "السعر حسب الحجم". الخدمات: `logo`, `menu`, `social`, `reels`, `web` |
| وحدة السعر | `prices.<الخدمة>.unitAr` / `unitEn` | مثال: "للبوست" / "per post" |
| أسعار تحويل العملة | `currency.rates` | من الجنيه لأي عملة (اضرب السعر في الرقم) |
| أنواع الشغل في الفورم | `form.services` | لازم تطابق `slug` اللي في `content/services.json` |
| خانات الميزانية | `form.budgets` | |
| تاريخ آخر تحديث للخصوصية | `legal.updatedAr` / `updatedEn` | |

> **مهم:** رقم الواتساب بيتحط من غير علامة `+` ومن غير مسافات: `201508949635`.

---

## ٢) الخدمات — `content/services.json`

كل خدمة فيها: العنوان، الوصف القصير، الوصف الطويل، والنقط (bullets) — عربي وإنجليزي.

- **الأسعار مش هنا.** الأسعار كلها في `content/site.json` → `prices`.
- ترتيب الخدمات في الموقع = ترتيبها في الملف.
- لو ضفت خدمة جديدة: ضيفها هنا بنفس `slug`، وضيف سعرها في `site.json` → `prices`، وضيف الـ slug في `site.json` → `form.services`.

## ٣) الأعمال — `content/works.json`

كل مشروع فيه: العنوان، السنة، التصنيف (`cat`)، الوصف، النقط، والصورة.

- الصور بتتحط في `assets/img/` بثلاث مقاسات: `<الاسم>-480.webp` و`-720` و`-900`.
- بعدها في `works.json` اكتب `"src": "<الاسم>"` — البيلد بيجيب المقاسات لوحده.
- `"cat"` لازم تكون واحدة من: `identity`, `social`, `print`, `video`.
- العميل بيتسجل باسم "عميل سري" لحد ما يبقى فيه إذن بالنشر.

## ٤) النصوص العامة (العناوين والزرار والفوتر)

موجودة في `tools/build.py` جوه قاموس `C` — أول قاموس `"ar"` وتاني قاموس `"en"`.
دي النصوص اللي مش بتتغير كتير (عنوان الرئيسية، زرار "ابعت بريف"، سطور الفوتر).

## ٥) إعدادات فايربيس

`public/firebase-config.js` — بيتولّد من البيلد، وبتحط فيه قيم مشروع فايربيس مرة واحدة.
لو عايز القيم تفضل بعد إعادة البناء، حطها في `content/firebase-config.json` بنفس الأسماء
(`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`).

## ٦) إعدادات النشر

- `vercel.json` — بيتولّد أوتوماتيك (cleanUrls + ترويسات الأمان + CSP).
- `firestore.rules` — بيتولّد من `firestore.rules.tpl` وإيميل المالك من `adminEmail`.

---

## ملخص سريع

| عايز تعدّل | الملف |
| --- | --- |
| اللوجو | `content/site.json` → `brand.logo` |
| صورة الهيرو | `content/site.json` → `brand.hero.image` + الصورة في `assets/img/` |
| صورة يوسف | `content/site.json` → `brand.founder.photo` |
| رقم الواتساب والإيميل | `content/site.json` → `contact` |
| الأسعار | `content/site.json` → `prices` |
| الخدمات (نصوص) | `content/services.json` |
| الأعمال والصور | `content/works.json` |
| نصوص الصفحات الثابتة | `tools/build.py` → قاموس `C` |
