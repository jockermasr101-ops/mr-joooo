/* MY AGENCY — التفاعلات الأساسية: الوضع، القائمة، الفلتر، قبل/بعد، العملة */
(function () {
  'use strict';

  /* ---------- الوضع فاتح/داكن ---------- */
  var root = document.documentElement;
  var toggle = document.querySelector('[data-theme-toggle]');
  var iconBox = document.querySelector('[data-theme-icon]');

  function paintTheme() {
    var dark = root.getAttribute('data-theme') === 'dark';
    if (toggle) toggle.setAttribute('aria-pressed', dark ? 'true' : 'false');
    if (iconBox) {
      iconBox.innerHTML = dark
        ? '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M16 12.5A7 7 0 016.5 3a7 7 0 109.5 9.5z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/></svg>'
        : '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="4" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M10 1v2M10 17v2M1 10h2M17 10h2M3.5 3.5l1.4 1.4M15.1 15.1l1.4 1.4M16.5 3.5l-1.4 1.4M4.9 15.1l-1.4 1.4" stroke="currentColor" stroke-width="1.6"/></svg>';
    }
  }
  paintTheme();
  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('ma-theme', next); } catch (e) {}
      paintTheme();
    });
  }

  /* ---------- قائمة الموبايل ---------- */
  var drawer = document.getElementById('drawer');
  var openBtn = document.querySelector('[data-menu-open]');
  var closeBtn = document.querySelector('[data-menu-close]');
  var lastFocus = null;

  function focusables() {
    if (!drawer) return [];
    return Array.prototype.filter.call(
      drawer.querySelectorAll('a[href],button:not([disabled])'),
      function (el) { return el.offsetParent !== null; }
    );
  }
  function openMenu() {
    if (!drawer) return;
    lastFocus = document.activeElement;
    drawer.setAttribute('data-open', 'true');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    var f = focusables();
    if (f.length) f[0].focus();
    document.addEventListener('keydown', onKey);
  }
  function closeMenu() {
    if (!drawer) return;
    drawer.setAttribute('data-open', 'false');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKey);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function onKey(e) {
    if (e.key === 'Escape') { closeMenu(); return; }
    if (e.key !== 'Tab') return;
    var f = focusables();
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  if (openBtn) openBtn.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);
  if (drawer) {
    drawer.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
  }

  /* ---------- فلتر الأعمال ---------- */
  var chips = document.querySelectorAll('[data-filter]');
  var cards = document.querySelectorAll('[data-works] [data-cat]');
  var counter = document.querySelector('[data-count]');
  var emptyMsg = document.querySelector('[data-empty]');
  var countText = counter ? counter.textContent.trim() : '';
  var noun = countText.replace(/^[0-9\u0660-\u0669]+\s*/, '');

  function applyFilter(cat) {
    var shown = 0;
    cards.forEach(function (card) {
      var show = cat === 'all' || card.getAttribute('data-cat') === cat;
      card.classList.toggle('hide', !show);
      if (show) shown++;
    });
    if (counter) counter.textContent = shown + ' ' + noun;
    if (emptyMsg) emptyMsg.classList.toggle('hide', shown !== 0);
  }
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      chip.setAttribute('aria-pressed', 'true');
      applyFilter(chip.getAttribute('data-filter'));
    });
  });

  /* ---------- قبل/بعد ---------- */
  document.querySelectorAll('[data-compare]').forEach(function (box) {
    var handle = box.querySelector('.compare__handle');
    var dragging = false;

    function setSplit(percent) {
      var p = Math.max(2, Math.min(98, percent));
      box.style.setProperty('--split', p + '%');
      if (handle) {
        handle.setAttribute('aria-valuenow', Math.round(p));
        handle.setAttribute('aria-valuetext', Math.round(p) + '%');
      }
    }
    function fromEvent(e) {
      var r = box.getBoundingClientRect();
      var x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
      setSplit((x / r.width) * 100);
    }
    box.addEventListener('pointerdown', function (e) {
      dragging = true;
      box.setPointerCapture && box.setPointerCapture(e.pointerId);
      fromEvent(e);
    });
    box.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
    box.addEventListener('pointerup', function () { dragging = false; });
    box.addEventListener('pointercancel', function () { dragging = false; });
    if (handle) {
      handle.addEventListener('keydown', function (e) {
        var cur = parseFloat(handle.getAttribute('aria-valuenow')) || 50;
        if (e.key === 'ArrowLeft') { setSplit(cur - 4); e.preventDefault(); }
        if (e.key === 'ArrowRight') { setSplit(cur + 4); e.preventDefault(); }
        if (e.key === 'Home') { setSplit(2); e.preventDefault(); }
        if (e.key === 'End') { setSplit(98); e.preventDefault(); }
      });
    }
    setSplit(50);
  });

  /* ---------- تبديل العملة ---------- */
  var sw = document.querySelector('[data-cur-switch]');
  if (sw) {
    var rates = JSON.parse(sw.getAttribute('data-rates'));
    var labels = JSON.parse(sw.getAttribute('data-labels'));
    var prices = document.querySelectorAll('.js-price');
    var curs = document.querySelectorAll('.js-cur');

    function fmt(n, code) {
      var v = code === 'EGP' ? n : Math.round((n * rates[code]) / 10) * 10;
      return v.toLocaleString('en-US');
    }
    sw.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-cur]');
      if (!btn) return;
      var code = btn.getAttribute('data-cur');
      sw.querySelectorAll('[data-cur]').forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      prices.forEach(function (p) {
        var egp = parseInt(p.getAttribute('data-egp'), 10);
        p.textContent = fmt(egp, code);
      });
      curs.forEach(function (c) { c.textContent = labels[code]; });
    });
  }

  /* ---------- ظهور تدريجي للكروت ---------- */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var revealables = document.querySelectorAll('.card, .step, .principle');
  if (!reduce && 'IntersectionObserver' in window && revealables.length) {
    revealables.forEach(function (el) { el.setAttribute('data-reveal', ''); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    revealables.forEach(function (el) { io.observe(el); });
    setTimeout(function () {
      revealables.forEach(function (el) { el.classList.add('is-in'); });
    }, 1500);
  }
})();
