/* لوحة تحكم MY AGENCY — طلبات البريف من Firestore */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var loginView = $('#login-view');
  var dashView = $('#dash-view');
  var loginForm = $('#login-form');
  var loginErr = $('#login-err');
  var loginBtn = $('#login-btn');
  var setupNote = $('#setup-note');
  var listEl = $('#list');
  var loadingEl = $('#loading');
  var emptyEl = $('#empty');
  var errorEl = $('#error');
  var searchEl = $('#search');
  var dialog = $('#detail');
  var whoEl = $('[data-who]');
  var signOutBtn = $('[data-signout]');
  var toastEl = $('#toast');

  var state = { leads: [], status: 'all', q: '', fb: null, db: null, auth: null, lastFocus: null };

  var SERVICE_LABELS = {
    logo: 'لوجو وهوية', menu: 'منيو', social: 'منشورات سوشيال',
    reels: 'مونتاج ريلز', web: 'صفحة HTML', other: 'حاجة تانية'
  };
  var BUDGET_LABELS = {
    undecided: 'مش محدد', b1: 'أقل من 2,000', b2: '2,000 – 5,000',
    b3: '5,000 – 10,000', b4: 'أكتر من 10,000'
  };
  var STATUS_LABELS = { new: 'جديد', read: 'مقروء', done: 'منتهي', archived: 'أرشيف' };

  /* ---------- أدوات ---------- */
  function configReady() {
    var cfg = window.MYAGENCY_CONFIG;
    if (!cfg || !cfg.firebase) return false;
    return ['apiKey', 'projectId', 'appId'].every(function (k) {
      var v = cfg.firebase[k];
      return v && String(v).indexOf('PASTE') !== 0;
    });
  }

  function show(el, yes) { if (el) el.hidden = !yes; }

  var toastTimer = null;
  function toast(text, kind) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.className = 'toast toast--' + (kind || 'ok');
    toastEl.setAttribute('data-show', 'true');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.setAttribute('data-show', 'false'); }, 4000);
  }

  function dateOf(lead) {
    var d = lead.createdAt;
    if (d && typeof d.toDate === 'function') return d.toDate();
    if (d instanceof Date) return d;
    if (d && d.seconds) return new Date(d.seconds * 1000);
    return null;
  }
  function fmtDate(d) {
    if (!d) return '—';
    try {
      return new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
      }).format(d);
    } catch (e) { return d.toISOString().slice(0, 16).replace('T', ' '); }
  }

  /* ---------- إحصائيات وعدّادات ---------- */
  function counts() {
    var c = { all: 0, new: 0, read: 0, done: 0, archived: 0, week: 0 };
    state.leads.forEach(function (l) {
      var st = l.status || 'new';
      c.all++;
      if (c[st] !== undefined) c[st]++;
      var d = dateOf(l);
      if (st !== 'archived' && d && (Date.now() - d.getTime()) < 7 * 864e5) c.week++;
    });
    return c;
  }

  function stats() {
    var c = counts();
    var t = $('[data-stat="total"]'); if (t) t.textContent = c.all - c.archived;
    var n = $('[data-stat="new"]'); if (n) n.textContent = c.new;
    var w = $('[data-stat="week"]'); if (w) w.textContent = c.week;
    $$('#filters [data-status]').forEach(function (chip) {
      var k = chip.getAttribute('data-status');
      var badge = $('.chip__n', chip);
      if (badge) badge.textContent = k === 'all' ? (c.all - c.archived) : (c[k] || 0);
    });
  }

  function filtered() {
    var q = state.q.trim().toLowerCase();
    return state.leads.filter(function (l) {
      var st = l.status || 'new';
      if (state.status === 'all') { if (st === 'archived') return false; }
      else if (st !== state.status) return false;
      if (!q) return true;
      return [l.name, l.contact, l.message, l.note].join(' ').toLowerCase().indexOf(q) !== -1;
    });
  }

  function render() {
    var rows = filtered();
    stats();
    listEl.innerHTML = '';
    show(emptyEl, rows.length === 0);
    if (emptyEl) {
      emptyEl.textContent = state.status === 'archived'
        ? 'مفيش طلبات في الأرشيف.'
        : (state.q ? 'مفيش نتايج للبحث ده.' : 'مفيش طلبات لسه.');
    }
    rows.forEach(function (lead) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lead' + ((lead.status || 'new') === 'new' ? ' lead--new' : '');
      btn.setAttribute('data-id', lead.id);
      var st = lead.status || 'new';
      btn.innerHTML =
        '<span class="lead__main"><span class="lead__name"></span><span class="lead__contact"></span></span>' +
        '<span class="lead__msg"></span>' +
        '<span class="lead__svc"></span>' +
        '<span class="lead__budget"></span>' +
        '<span class="lead__date"></span>' +
        '<span class="badge badge--' + st + '">' + (STATUS_LABELS[st] || st) + '</span>';
      $('.lead__name', btn).textContent = lead.name || '(بدون اسم)';
      $('.lead__contact', btn).textContent = lead.contact || '';
      $('.lead__msg', btn).textContent = (lead.message || '').replace(/\s+/g, ' ').slice(0, 90);
      $('.lead__svc', btn).textContent = SERVICE_LABELS[lead.service] || lead.service || '';
      $('.lead__budget', btn).textContent = BUDGET_LABELS[lead.budget] || '';
      $('.lead__date', btn).textContent = fmtDate(dateOf(lead));
      btn.addEventListener('click', function () { openDetail(lead, btn); });
      listEl.appendChild(btn);
    });
  }

  /* ---------- روابط الرد ---------- */
  function waLink(contact, text) {
    var digits = String(contact || '').replace(/[^\d+]/g, '');
    if (digits.indexOf('+') === 0) digits = digits.slice(1);
    if (digits.length === 11 && digits.charAt(0) === '0') digits = '20' + digits.slice(1);
    if (digits.length === 10 && digits.charAt(0) === '0') digits = '20' + digits.slice(1);
    if (digits.length < 8) return '';
    return 'https://wa.me/' + digits + (text ? '?text=' + encodeURIComponent(text) : '');
  }
  function mailLink(contact, subject, body) {
    var addr = String(contact || '').trim();
    if (addr.indexOf('@') === -1) return '';
    return 'mailto:' + addr + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }
  function replyText(lead) {
    var svc = SERVICE_LABELS[lead.service] || lead.service || 'شغلك';
    return 'أهلاً ' + (lead.name || '') + '، وصلني البريف بتاعك عن ' + svc +
      '.\nهرد عليك بالتصور والسعر والمدة النهاردة إن شاء الله.';
  }

  /* ---------- نافذة التفاصيل ---------- */
  function openDetail(lead, trigger) {
    state.lastFocus = trigger || document.activeElement;
    $('[data-d="name"]').textContent = lead.name || '—';
    $('[data-d="contact"]').textContent = lead.contact || '—';
    $('[data-d="service"]').textContent = SERVICE_LABELS[lead.service] || lead.service || '—';
    $('[data-d="budget"]').textContent = BUDGET_LABELS[lead.budget] || lead.budget || '—';
    $('[data-d="date"]').textContent = fmtDate(dateOf(lead));
    $('[data-d="message"]').textContent = lead.message || '';

    var text = replyText(lead);
    var wa = $('[data-d="wa"]');
    var link = waLink(lead.contact, text);
    if (link) { wa.href = link; wa.hidden = false; } else { wa.hidden = true; }
    var mail = $('[data-d="mail"]');
    var mlink = mailLink(lead.contact, 'MY AGENCY — رد على بريفك', text);
    if (mail) { if (mlink) { mail.href = mlink; mail.hidden = false; } else { mail.hidden = true; } }

    var noteEl = $('[data-note]');
    if (noteEl) noteEl.value = lead.note || '';

    var st = lead.status || 'new';
    var delBtn = $('[data-delete]');
    if (delBtn) delBtn.hidden = st !== 'archived';
    var archBtn = $('[data-archive]');
    if (archBtn) archBtn.hidden = st === 'archived';
    var unarchBtn = $('[data-unarchive]');
    if (unarchBtn) unarchBtn.hidden = st !== 'archived';

    dialog.setAttribute('data-id', lead.id);
    show(dialog, true);
    if (dashView) dashView.setAttribute('inert', '');
    var first = dialog.querySelector('[data-close]');
    if (first) first.focus();

    // فتح طلب جديد = مقروء (بصمت، ولو فشل بنبلّغ)
    if (st === 'new') setStatus(lead.id, 'read', true);
  }

  function closeDetail() {
    show(dialog, false);
    dialog.removeAttribute('data-id');
    if (dashView) dashView.removeAttribute('inert');
    if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
  }

  function setStatus(id, status, silent) {
    if (!state.db) return;
    var fb = state.fb;
    fb.updateDoc(fb.doc(state.db, 'leads', id), { status: status }).then(function () {
      if (!silent) toast('اتحدّثت الحالة: ' + (STATUS_LABELS[status] || status));
    }).catch(function (e) {
      toast('تعذّر تحديث الحالة' + (e && e.code ? ' (' + e.code + ')' : ''), 'err');
    });
  }

  function saveNote(id, note) {
    if (!state.db) return;
    var fb = state.fb;
    fb.updateDoc(fb.doc(state.db, 'leads', id), { note: String(note || '').slice(0, 600) })
      .then(function () { toast('اتحفظت الملاحظة'); })
      .catch(function (e) { toast('تعذّر حفظ الملاحظة' + (e && e.code ? ' (' + e.code + ')' : ''), 'err'); });
  }

  function removeLead(id) {
    if (!state.db) return;
    if (!window.confirm('تحذف الطلب نهائيًا من الأرشيف؟ مفيش رجوع.')) return;
    var fb = state.fb;
    fb.deleteDoc(fb.doc(state.db, 'leads', id)).then(function () {
      closeDetail();
      toast('اتحذف نهائيًا');
    }).catch(function (e) {
      toast('تعذّر الحذف' + (e && e.code ? ' (' + e.code + ')' : ''), 'err');
    });
  }

  function exportCsv() {
    var rows = filtered();
    var head = ['الاسم', 'التواصل', 'نوع الشغل', 'الميزانية', 'الرسالة', 'ملاحظة', 'الحالة', 'التاريخ'];
    var lines = [head.join(',')];
    rows.forEach(function (l) {
      var d = dateOf(l);
      var cells = [l.name, l.contact, SERVICE_LABELS[l.service] || l.service, BUDGET_LABELS[l.budget] || l.budget,
        l.message, l.note, STATUS_LABELS[l.status || 'new'], d ? d.toISOString() : ''];
      lines.push(cells.map(function (c) {
        return '"' + String(c == null ? '' : c).replace(/"/g, '""').replace(/\r?\n/g, ' ') + '"';
      }).join(','));
    });
    var blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'my-agency-leads-' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function subscribe() {
    var fb = state.fb;
    show(loadingEl, true);
    show(errorEl, false);
    var q = fb.query(fb.collection(state.db, 'leads'), fb.orderBy('createdAt', 'desc'), fb.limit(500));
    fb.onSnapshot(q, function (snap) {
      state.leads = snap.docs.map(function (d) {
        var data = d.data();
        data.id = d.id;
        return data;
      });
      show(loadingEl, false);
      render();
    }, function (err) {
      show(loadingEl, false);
      show(errorEl, true);
      errorEl.textContent = 'مش قادر أقرا الطلبات: ' + (err && err.code ? err.code : err) +
        ' — اتأكد إن قواعد Firestore منشورة وإن الإيميل ده هو إيميل المالك.';
    });
  }

  function showDash(user) {
    show(loginView, false);
    show(dashView, true);
    show(signOutBtn, true);
    if (whoEl) { whoEl.textContent = user.email || ''; whoEl.hidden = false; }
  }
  function showLogin() {
    show(loginView, true);
    show(dashView, false);
    show(signOutBtn, false);
    if (whoEl) whoEl.hidden = true;
    state.leads = [];
  }

  /* ---------------- بدء التشغيل ---------------- */
  if (!configReady()) {
    show(setupNote, true);
    setupNote.innerHTML = 'اللوحة مش متوصلة بقاعدة البيانات لسه. افتح <code dir="ltr">public/firebase-config.js</code> وحط قيم Firebase. الخطوات كلها في <code dir="ltr">docs/SETUP-AR.md</code>.';
    if (loginBtn) loginBtn.disabled = true;
    return;
  }

  import('/assets/js/fb.js').then(function (fb) {
    state.fb = fb;
    var app = fb.initializeApp(window.MYAGENCY_CONFIG.firebase);
    state.auth = fb.getAuth(app);
    state.db = fb.getFirestore(app);

    fb.onAuthStateChanged(state.auth, function (user) {
      if (user) { showDash(user); subscribe(); }
      else { showLogin(); }
    });

    if (loginForm) {
      loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var email = $('#login-email').value.trim();
        var pass = $('#login-pass').value;
        loginErr.setAttribute('data-show', 'false');
        loginBtn.disabled = true;
        loginBtn.textContent = 'بيدخل…';
        fb.signInWithEmailAndPassword(state.auth, email, pass).then(function () {
          loginBtn.disabled = false;
          loginBtn.textContent = 'دخول';
          $('#login-pass').value = '';
        }).catch(function (err) {
          loginBtn.disabled = false;
          loginBtn.textContent = 'دخول';
          var code = err && err.code ? err.code : '';
          var text = 'الإيميل أو كلمة السر غلط.';
          if (code.indexOf('too-many-requests') > -1) text = 'محاولات كتير. استنى شوية وجرّب تاني.';
          if (code.indexOf('network') > -1) text = 'في مشكلة في الاتصال. جرّب تاني.';
          if (code.indexOf('operation-not-allowed') > -1) text = 'لازم تفعّل Email/Password من Firebase Authentication.';
          loginErr.textContent = text;
          loginErr.setAttribute('data-show', 'true');
        });
      });
    }

    if (signOutBtn) {
      signOutBtn.addEventListener('click', function () {
        fb.signOut(state.auth);
      });
    }
  }).catch(function (err) {
    show(setupNote, true);
    setupNote.textContent = 'مش قادر أحمّل مكتبة Firebase: ' + (err && err.message ? err.message : err);
  });

  $$('#filters [data-status]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      $$('#filters [data-status]').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      chip.setAttribute('aria-pressed', 'true');
      state.status = chip.getAttribute('data-status');
      render();
    });
  });

  if (searchEl) {
    searchEl.addEventListener('input', function () {
      state.q = searchEl.value || '';
      render();
    });
  }

  var exportBtn = $('#export');
  if (exportBtn) exportBtn.addEventListener('click', exportCsv);

  if (dialog) {
    $$('[data-close]', dialog).forEach(function (b) { b.addEventListener('click', closeDetail); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) closeDetail(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !dialog.hidden) closeDetail();
      // focus trap بسيط
      if (e.key === 'Tab' && !dialog.hidden) {
        var f = $$('button, [href], textarea, input, select', dialog).filter(function (el) { return !el.hidden && el.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    $$('[data-mark]', dialog).forEach(function (b) {
      b.addEventListener('click', function () {
        var id = dialog.getAttribute('data-id');
        if (id) setStatus(id, b.getAttribute('data-mark'), false);
      });
    });
    var arch = $('[data-archive]', dialog);
    if (arch) arch.addEventListener('click', function () {
      var id = dialog.getAttribute('data-id');
      if (id) { setStatus(id, 'archived', false); closeDetail(); }
    });
    var unarch = $('[data-unarchive]', dialog);
    if (unarch) unarch.addEventListener('click', function () {
      var id = dialog.getAttribute('data-id');
      if (id) { setStatus(id, 'read', false); closeDetail(); }
    });
    var del = $('[data-delete]', dialog);
    if (del) del.addEventListener('click', function () {
      var id = dialog.getAttribute('data-id');
      if (id) removeLead(id);
    });
    var noteBtn = $('[data-save-note]', dialog);
    if (noteBtn) noteBtn.addEventListener('click', function () {
      var id = dialog.getAttribute('data-id');
      var noteEl = $('[data-note]', dialog);
      if (id && noteEl) saveNote(id, noteEl.value);
    });
  }
})();
