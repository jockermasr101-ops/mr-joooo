# إشعار تليجرام لكل طلب جديد

الطلب دلوقتي بيوصل لوحة التحكم بس، فلو مش فاتحها ممكن يضيع عميل. الكود الجاهز في `functions/` بيبعتلك رسالة تليجرام فورًا.

## الخطوات (مرة واحدة)
1. على تليجرام كلّم **@BotFather** واعمل بوت جديد (`/newbot`) وخد الـ **token**.
2. ابعت أي رسالة للبوت، وافتح `https://api.telegram.org/bot<TOKEN>/getUpdates` وخد رقم `chat.id`.
3. في Firebase Console رقّي المشروع لخطة **Blaze** (بتحط كارت، والاستهلاك هنا غالبًا صفر).
4. على جهازك: `npm i -g firebase-tools` ثم `firebase login` ثم داخل فولدر المشروع `firebase init functions` (اختار المشروع بتاعك واستخدم الملفات الموجودة).
5. `firebase functions:secrets:set TG_BOT_TOKEN` والصق التوكن، وبعدين `firebase functions:secrets:set TG_CHAT_ID` والصق الرقم.
6. `firebase deploy --only functions`.

جرّب بعدها تبعت طلب من الفورم وتستنى الرسالة. (الكود ما اتجربش على مشروعك الحقيقي.)
