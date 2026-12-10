/* فورم البريف: تحقق + حفظ في Firestore + مسودة + بديل واتساب */
(function () {
  'use strict';
  var form = document.getElementById('brief-form');
  if (!form) return;

  var msgEl = document.getElementById('form-msgs');
  var msgs = {};
  try { msgs = JSON.parse(msgEl.textContent); } catch (e) {}
  var alertBox = form.querySelector('[data-alert]');
  var submitBtn = form.querySelector('[data-submit]');
  var submitLabel = submitBtn ? submitBtn.textContent : '';
  var lang = form.getAttribute('data-lang') || 'ar';
  var DRAFT_KEY = 'ma-brief-draft';
  var FIELDS = ['name', 'contact', 'service', 'budget', 'message', 'consent'];

  function field(name) { return form.querySelector('[data-field="' + name + '"]'); }
  function input(name) { return form.querySelector('[name="' + name + '"]'); }

  function setError(name, message) {
    var box = field(name);
    if (!box) return;
    box.classList.add('field--error');
    var err = box.querySelector('[data-err]');
    if (err) err.textContent = message;
    var el = input(name);
    if (el) el.setAttribute('aria-invalid', 'true');
  }
  function clearError(name) {
    var box = field(name);
    if (!box) return;
    box.classList.remove('field--error');
    var err = box.querySelector('[data-err]');
    if (err) err.textContent = '';
    var el = input(name);
    if (el) el.removeAttribute('aria-invalid');
  }
  function clearAll() {
    FIELDS.forEach(clearError);
    if (alertBox) { alertBox.setAttribute('data-show', 'false'); alertBox.textContent = ''; }
  }

  /* ---------- رسالة خطأ + بديل واتساب ---------- */
  function waFallback(text) {
    var num = String(msgs.wa || '').replace(/[^\d]/g, '');
    if (!num) return null;
    var body = text || '';
    return 'https://wa.me/' + num + (body ? '?text=' + encodeURIComponent(body) : '');
  }
  function briefText() {
    var parts = [];
    var n = (input('name') && input('name').value || '').trim();
    var s = input('service');
    var m = (input('message') && input('message').value || '').trim();
    if (n) parts.push(n);
    if (s && s.selectedIndex > 0) parts.push(s.options[s.selectedIndex].text);
    if (m) parts.push(m);
    return parts.join(' — ').slice(0, 900);
  }
  function showAlert(text, kind, withWa) {
    if (!alertBox) return;
    alertBox.textContent = text;
    alertBox.className = 'alert alert--' + (kind === 'ok' ? 'ok' : 'err');
    alertBox.setAttribute('data-show', 'true');
    var link = withWa ? waFallback(briefText()) : null;
    if (link) {
      var a = document.createElement('a');
      a.href = link;
      a.target = '_blank';
      a.rel = 'noopener';
      a.className = 'alert__link';
      a.textContent = msgs.wa_fallback || 'WhatsApp';
      alertBox.appendChild(document.createTextNode(' '));
      alertBox.appendChild(a);
    }
  }

  /* ---------- مسودة ---------- */
  function saveDraft() {
    try {
      var d = {};
      FIELDS.forEach(function (n) {
        var el = input(n);
        if (!el) return;
        d[n] = n === 'consent' ? el.checked : el.value;
      });
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d));
    } catch (e) {}
  }
  function loadDraft() {
    try {
      var raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      var d = JSON.parse(raw);
      FIELDS.forEach(function (n) {
        var el = input(n);
        if (!el || d[n] === undefined || d[n] === '') return;
        if (n === 'consent') el.checked = !!d[n];
        else el.value = d[n];
      });
    } catch (e) {}
  }
  function clearDraft() { try { sessionStorage.removeItem(DRAFT_KEY); } catch (e) {} }

  /* ---------- تحقق ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
  function validContact(v) {
    var s = String(v || '').trim();
    if (s.indexOf('@') > -1) return EMAIL_RE.test(s);
    var digits = s.replace(/[^\d]/g, '');
    return digits.length >= 8 && digits.length <= 15;
  }

  loadDraft();

  FIELDS.forEach(function (n) {
    var el = input(n);
    if (!el) return;
    el.addEventListener('input', function () { clearError(n); saveDraft(); });
    el.addEventListener('change', function () { clearError(n); saveDraft(); });
    el.addEventListener('blur', function () {
      // تحقق مبكر عند الخروج من الحقل (مش عند أول تحميل)
      if (!el.value && !(n === 'consent' && !el.checked)) return;
      validateOne(n, false);
    });
  });

  function validateOne(n, showAll) {
    var v;
    switch (n) {
      case 'name':
        v = (input('name').value || '').trim();
        if (v.length < 2) { setError('name', msgs.err_name); return false; }
        return true;
      case 'contact':
        v = (input('contact').value || '').trim();
        if (!validContact(v)) { setError('contact', msgs.err_contact); return false; }
        return true;
      case 'service':
        if (!input('service').value) { setError('service', msgs.err_service); return false; }
        return true;
      case 'message':
        v = (input('message').value || '').trim();
        if (v.length < 15) { setError('message', msgs.err_msg); return false; }
        return true;
      case 'consent':
        if (!input('consent').checked) { setError('consent', msgs.err_consent); return false; }
        return true;
    }
    return true;
  }

  function configReady() {
    var cfg = window.MYAGENCY_CONFIG;
    if (!cfg || !cfg.firebase) return false;
    var vals = [cfg.firebase.apiKey, cfg.firebase.projectId, cfg.firebase.appId];
    return vals.every(function (v) { return v && String(v).indexOf('PASTE') !== 0; });
  }

  function resetBtn() {
    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = submitLabel; }
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    clearAll();

    var ok = true;
    ['name', 'contact', 'service', 'message', 'consent'].forEach(function (n) {
      if (!validateOne(n)) ok = false;
    });
    if (!ok) {
      var firstBad = form.querySelector('.field--error .input, .field--error .select, .field--error .textarea');
      if (firstBad) firstBad.focus();
      return;
    }

    var name = (input('name').value || '').trim();
    var contact = (input('contact').value || '').trim();
    var service = input('service').value || '';
    var budget = input('budget').value || 'undecided';
    var message = (input('message').value || '').trim();
    var honey = (input('website') && input('website').value) || '';

    if (honey) { window.location.assign(lang === 'en' ? '/en/thanks' : '/thanks'); return; }

    if (!configReady()) { showAlert(msgs.err_config, 'err', true); return; }

    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = msgs.sending || '…'; }

    var write = import('/assets/js/fb.js').then(function (fb) {
      var cfg = window.MYAGENCY_CONFIG.firebase;
      var app = fb.getApps().length ? fb.getApps()[0] : fb.initializeApp(cfg);
      var db = fb.getFirestore(app);
      return fb.addDoc(fb.collection(db, 'leads'), {
        name: name.slice(0, 80),
        contact: contact.slice(0, 120),
        service: service.slice(0, 40),
        budget: budget.slice(0, 40),
        message: message.slice(0, 1500),
        lang: lang,
        status: 'new',
        createdAt: fb.serverTimestamp()
      });
    });

    // لو الشبكة علّقت، منسيبش الزائر مستني: 12 ثانية وبعدها بديل واتساب
    var timeout = new Promise(function (_, reject) {
      setTimeout(function () { reject({ code: 'timeout' }); }, 12000);
    });

    Promise.race([write, timeout]).then(function () {
      clearDraft();
      window.location.assign(lang === 'en' ? '/en/thanks' : '/thanks');
    }).catch(function (err) {
      if (window.console) console.error(err);
      resetBtn();
      showAlert(msgs.err_generic, 'err', true);
    });
  });
})();
