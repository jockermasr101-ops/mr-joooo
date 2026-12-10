# إعداد MY AGENCY — الخطوات اللي تعملها بنفسك

الموقع جاهز كملفات، وناقص بس إنك توصّله بقاعدة بيانات Firebase وتحطه على Vercel. كل خطوة مكتوبة بالتفصيل، والوقت الكلي حوالي ٢٠ دقيقة.

---

## ١) اعمل مشروع Firebase

1. افتح <https://console.firebase.google.com> وادخل بحسابك **info.youssef.alaa@gmail.com**.
2. دوس **Create a project** (أو **إضافة مشروع**).
3. اكتب الاسم: `my-agency` → **Continue**.
4. اطفي **Google Analytics** (مش محتاجينه) → **Create project** → استنى لحد ما يخلص → **Continue**.

## ٢) اربط الموقع بالمشروع

1. في صفحة المشروع، دوس على أيقونة **`</>`** (Web).
2. اكتب اسم التطبيق: `MY AGENCY` → **Register app** (متعلّمش على Firebase Hosting).
3. هتلاقي كود فيه `firebaseConfig` بالشكل ده:

```js
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "my-agency-xxxx.firebaseapp.com",
  projectId: "my-agency-xxxx",
  appId: "1:1234567890:web:abcdef"
};
```

4. افتح ملف **`public/firebase-config.js`** وحط القيم مكان الكلمات اللي بتبدأ بـ `PASTE_`.
   (لو عايز القيم تفضل بعد أي إعادة بناء، حطها في `content/firebase-config.json` بنفس الأسماء — البيلد بيقرأ منه.):

```js
window.MYAGENCY_CONFIG = {
  firebase: {
    apiKey: "AIza...",
    authDomain: "my-agency-xxxx.firebaseapp.com",
    projectId: "my-agency-xxxx",
    appId: "1:1234567890:web:abcdef"
  },
  adminEmail: "info.youssef.alaa@gmail.com"
};
```

> لو سبت `PASTE_...` زي ما هي، الفورم هيقول للزائر "الموقع لسه مش متوصل بقاعدة البيانات" بدل ما يبعت ويضيع.

## ٣) شغّل الدخول للوحة التحكم

1. من القائمة الشمال: **Build → Authentication** → **Get started**.
2. تبويب **Sign-in method** → **Email/Password** → علّم على **Enable** → **Save**.
3. تبويب **Users** → **Add user**:
   - Email: `info.youssef.alaa@gmail.com`
   - Password: باسورد قوي (١٢ حرف على الأقل، فيه حروف كبيرة وصغيرة وأرقام ورمز)
   - **Add user**

> الإيميل ده هو نفسه اللي في `content/site.json` (خانة `adminEmail`). لو غيّرته في مكان، غيّره في التاني وأعد البناء.

## ٤) اعمل قاعدة البيانات

1. **Build → Firestore Database** → **Create database**.
2. اختار **Start in production mode** → **Next**.
3. اختار المكان (Location): **europe-west1 (Belgium)** — قريب من مصر وكويس للسرعة.
   > ⚠️ المكان مش بيتغيّر بعد الإنشاء، فاختاره صح من أول مرة.
4. **Create** → استنى لحد ما تخلص.

## ٥) انشر قواعد الأمان

1. في Firestore، افتح تبويب **Rules**.
2. امسح اللي مكتوب، والصق كل محتوى ملف **`firestore.rules`** اللي في المشروع.
3. دوس **Publish**.

القواعد دي معناها:
- أي زائر يقدر يبعت طلب واحد بس، وبشروط صارمة على طول الحقول وأنواعها.
- مفيش حد يقرا الطلبات أو يعدّلها أو يمسحها غير الإيميل بتاعك.

## ٦) انشر الموقع على Vercel

1. افتح <https://vercel.com> وادخل بحسابك (تقدر تدخل بـ GitHub أو Google).
2. **Add New → Project**.
3. ارفع مجلد المشروع:
   - الأسهل: حط المشروع على GitHub واعمله Import.
   - أو من غير GitHub: **Deploy** → اسحب المجلد كله.
4. في إعدادات المشروع:
   - **Framework Preset**: `Other`
   - **Build Command**: سيبها فاضية
   - **Output Directory**: `public`
5. دوس **Deploy** → استنى دقيقة → هيديك رابط زي `https://my-agency-xxxx.vercel.app`.

## ٧) جرّب بنفسك (مهم)

1. افتح `/contact` وابعت بريف باسمك.
2. لازم تروح لصفحة `/thanks`.
3. افتح `/admin` وادخل بالإيميل والباسورد اللي عملتهم في خطوة ٣.
4. لازم تلاقي طلبك في القائمة. لو ظهر: الفورم واللوحة شغالين تمام.

**لو الفورم مش بيحفظ:**
- اتأكد إن `firebase-config.js` فيه القيم الحقيقية مش `PASTE_`.
- اتأكد إن Firestore اتعملت في **نفس** المشروع اللي خدت منه الـ config.
- افتح Console في المتصفح (F12) وشوف الرسالة الحمرا، بتقول السبب بالظبط (غالبًا `permission-denied` = القواعد مش منشورة، أو `api-key-not-valid` = الـ apiKey غلط).

## ٨) اربط الدومين (اختياري بس مهم للـ SEO)

1. في Vercel: **Settings → Domains → Add** واكتب الدومين.
2. اتبع تعليمات الـ DNS اللي هيظهرلك.
3. بعد ما الدومين يشتغل، عدّل الدومين في المشروع:
   - افتح `content/site.json` وغيّر `brand.domain` لـ `"https://your-domain.com"`.
   - شغّل: `python3 tools/assemble.py --domain https://your-domain.com`
   - ارفع المشروع تاني (Redeploy).

ده بيحدّث الـ canonical والـ sitemap والـ OG tags كلها مرة واحدة.

---

## تعديل المحتوى بعد كده

| عايز تغيّر إيه | الملف | بعد التعديل |
|---|---|---|
| الأعمال (صورة، وصف، سنة، دور) | `content/works.json` | `python3 tools/assemble.py` |
| الأسعار | `content/site.json` → `prices` | `python3 tools/build.py` |
| نصوص الخدمات | `content/services.json` | `python3 tools/build.py` |
| واتساب، إيميل، الدومين، اللوجو، الصور | `content/site.json` | `python3 tools/build.py` |
| نصوص الصفحات | الصفحات نفسها في `src/pages/` | `python3 tools/assemble.py` |
| شكل وألوان | `assets/css/styles.css` | `python3 tools/assemble.py` |

بعد `assemble.py` ارفع مجلد `public/` تاني على Vercel.

> الأسعار: كلها في `content/site.json` → `prices`. اللي مكتوب `null` معناه "السعر حسب الحجم" وبيظهر كده في الموقع. لو عايز تحط رقم، حطه مكان `null`. جدول كامل بكل خانة وبتعدّل إيه في `docs/CONTENT-AR.md`.

---

## الأمان والسبام

- مفتاح الـ API في `firebase-config.js` **مش سر**، ده طبيعي في Firebase، والأمان الحقيقي في القواعد (خطوة ٥).
- ينفع تقيّده على دومينك: Google Cloud Console → **APIs & Services → Credentials** → مفتاح المتصفح → **Application restrictions** → **HTTP referrers** → حط `your-domain.com/*`.
- لو حصل سبام يوم من الأيام: قولّي وأنا أضيف Cloudflare Turnstile + دالة سيرفر تتحقق قبل الحفظ.
- **نسخة احتياطية:** Firestore → **Import/Export** → Export → هيطلع ملف على Google Cloud Storage فيه كل الطلبات.

---

## لو حصلت مشكلة

| المشكلة | السبب الغالب | الحل |
|---|---|---|
| الفورم بيقول "مش متوصل" | `PASTE_` لسه في `firebase-config.js` | حط القيم (خطوة ٢) |
| `permission-denied` | القواعد مش منشورة، أو الإيميل مختلف | راجع خطوة ٥ و٣ |
| الدخول للوحة بيقول بيانات غلط | المستخدم مش متضاف في Authentication | خطوة ٣ |
| الطلب بيتبعت ومش ظاهر في اللوحة | اتبعت لمشروع تاني | راجع `projectId` |

---

## لوحة التحكم — استخدام سريع

- افتح `/admin` من المتصفح وسجّل دخول بإيميل المالك وكلمة السر اللي عملتهم في Firebase.
- فوق: عدّادات (كل الطلبات، جديد، آخر ٧ أيام). تحت: شرائح بالعدّاد لكل حالة (الكل، جديد، مقروء، منتهي، الأرشيف) + بحث بالاسم/الرقم/نص الرسالة.
- كل صف بيوريك الاسم والتواصل وأول سطر من الرسالة ونوع الشغل والميزانية والتاريخ والحالة.
- افتح أي طلب: تلاقي التفاصيل كاملة، وملاحظة داخلية تكتبها لنفسك (زي "اتفقنا على ٣٠٠٠، مستني العربون")، وزرار **رد على واتساب** بيفتح واتساب برسالة جاهزة فيها اسم العميل ونوع الشغل — أو **رد بإيميل** لو العميل كتب إيميل.
- **أرشفة**: بتشيل الطلب من القائمة من غير ما يتمسح. الحذف النهائي متاح من داخل الأرشيف بس.
- **تصدير CSV** بيصدّر اللي ظاهر في الفلتر الحالي (فيه الملاحظات كمان).

> فتح أي طلب بيحوله أوتوماتيك من "جديد" لـ "مقروء".
