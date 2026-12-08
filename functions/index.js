// Firebase Cloud Function: بتبعت رسالة تليجرام لما يوصل طلب جديد في inbox.
// محتاجة خطة Blaze (بالدفع حسب الاستخدام، الاستهلاك هنا عملياً صفر).
const {onDocumentCreated} = require('firebase-functions/v2/firestore');
const {defineSecret} = require('firebase-functions/params');
const TG_TOKEN = defineSecret('TG_BOT_TOKEN');
const TG_CHAT  = defineSecret('TG_CHAT_ID');
exports.notifyInbox = onDocumentCreated({document: 'inbox/{id}', secrets: [TG_TOKEN, TG_CHAT], region: 'europe-west1'}, async (event) => {
  const d = event.data && event.data.data(); if (!d) return;
  const t = (s, n) => String(s || '').slice(0, n);
  const text = 'طلب جديد من الموقع\nالاسم: ' + t(d.name, 80) + '\nالتواصل: ' + t(d.contact, 100) + '\nالخدمة: ' + t(d.service, 40) + '\nالرسالة: ' + t(d.msg, 600);
  await fetch('https://api.telegram.org/bot' + TG_TOKEN.value() + '/sendMessage', {
    method: 'POST', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({chat_id: TG_CHAT.value(), text})
  });
});
