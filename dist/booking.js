// Free consultation popup in two steps.
// Step 1 asks for a name and email. While the visitor fills it in, the
// Cal.com calendar loads out of sight, so step 2 shows the free times at once.
// On Next, a second copy of the calendar loads with the visitor's name, email
// and note filled in, and quietly takes the place of the first one as soon as
// it is ready, so they never type their details twice. Nothing is sent to
// Cal.com before Next is pressed. Without JavaScript the links go to Cal.com.
(function () {
  var dialog = document.getElementById('book-call');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  var form = document.getElementById('book-step-1');
  var step2 = document.getElementById('book-step-2');
  var slot = document.getElementById('cal-inline');
  var back = dialog.querySelector('.book-back');
  var steps = dialog.querySelectorAll('.book-steps li');
  var error = dialog.querySelector('.book-error');
  if (!form || !step2 || !slot || !back) return;
  var CAL_LINK = 'hamza-khan-nubzsy/consultation';
  var SEEN = 'bookCallSeen';
  var SENT = 'bookCallSent';
  var opener = null;
  var renders = 0;
  var drawn = null;   // details of the calendar on screen (null: none filled in)
  var pending = null; // details of a filled-in calendar still loading

  function store(kind, key, value) {
    try { return value === undefined ? window[kind].getItem(key) : window[kind].setItem(key, value); } catch (e) { return null; }
  }

  // Cal.com's own embed loader, unchanged apart from formatting.
  function loadCal() {
    (function (C, A, L) {
      var p = function (a, ar) { a.q.push(ar); };
      var d = C.document;
      C.Cal = C.Cal || function () {
        var cal = C.Cal; var ar = arguments;
        if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement('script')).src = A; cal.loaded = true; }
        if (ar[0] === L) {
          var api = function () { p(api, arguments); };
          var namespace = ar[1]; api.q = api.q || [];
          if (typeof namespace === 'string') { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ['initNamespace', namespace]); }
          else p(cal, ar);
          return;
        }
        p(cal, ar);
      };
    })(window, 'https://app.cal.com/embed/embed.js', 'init');
  }

  // Draws a calendar into a new box. Each drawing gets its own namespace so
  // its events never mix with another one. The first drawing shows the loader
  // until it is ready. A later drawing loads behind the one on screen and
  // replaces it when ready, unless the visitor has already started using it.
  function draw(details) {
    loadCal();
    var n = ++renders;
    var ns = 'consultation' + n;
    var box = document.createElement('div');
    box.className = 'cal-frame';
    box.id = 'cal-frame-' + n;
    var current = slot.querySelector('.cal-frame:not(.is-pending)');
    var swapping = !!current;
    if (swapping) { box.classList.add('is-pending'); pending = details; }
    else { slot.classList.remove('shown', 'ready', 'slow', 'failed'); drawn = details; }
    slot.appendChild(box);

    window.Cal('init', ns, { origin: 'https://cal.com' });
    var cal = window.Cal.ns[ns];
    var config = { layout: 'month_view', theme: 'dark' };
    if (details) {
      config.name = details.name;
      config.email = details.email;
      if (details.notes) config.notes = details.notes;
    }
    cal('inline', { elementOrSelector: '#' + box.id, calLink: CAL_LINK, config: config });
    cal('ui', {
      theme: 'dark',
      hideEventTypeDetails: true,
      layout: 'month_view',
      cssVarsPerTheme: { dark: { 'cal-brand': '#c4f16b', 'cal-brand-emphasis': '#d4f78f', 'cal-brand-text': '#15200a' } }
    });

    var done = false;
    var ready = function () {
      if (done || !box.isConnected) return;
      done = true;
      if (swapping) {
        var old = slot.querySelector('.cal-frame:not(.is-pending)');
        var oldFrame = old && old.querySelector('iframe');
        // The visitor is already clicking in the first calendar: keep it.
        if (old && oldFrame && document.activeElement === oldFrame) { box.remove(); pending = null; return; }
        if (old) old.remove();
        box.classList.remove('is-pending');
        drawn = pending; pending = null;
      }
      slot.classList.add('shown', 'ready');
      slot.classList.remove('slow', 'failed');
    };
    var failed = function () {
      if (!box.isConnected) return;
      if (swapping) { box.remove(); pending = null; } else slot.classList.add('failed');
    };
    cal('on', { action: 'linkReady', callback: ready });
    cal('on', { action: '__iframeReady', callback: function () { if (!swapping && box.isConnected) slot.classList.add('shown'); setTimeout(ready, 3500); } });
    cal('on', { action: 'linkFailed', callback: failed });
    if (!swapping) setTimeout(function () { if (box.isConnected && !done) slot.classList.add('slow'); }, 9000);
    setTimeout(ready, 20000);
    var booked = function () { store('localStorage', SENT, '1'); };
    cal('on', { action: 'bookingSuccessful', callback: booked });
    cal('on', { action: 'bookingSuccessfulV2', callback: booked });
  }

  // Warm up Cal.com's files while the visitor reads the page. Skipped for
  // people saving data.
  var warmed = false;
  function warm() {
    var c = navigator.connection;
    if (warmed || (c && (c.saveData || /2g/.test(c.effectiveType || '')))) return;
    warmed = true;
    loadCal();
    window.Cal('init', 'warm', { origin: 'https://cal.com' });
    window.Cal.ns.warm('preload', { calLink: CAL_LINK });
  }
  window.addEventListener('load', function () {
    (window.requestIdleCallback || function (f) { setTimeout(f, 1500); })(warm, { timeout: 2500 });
  });
  document.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('[data-book]')) warm(); }, { passive: true });

  function details() {
    return {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      notes: form.elements.notes.value.trim()
    };
  }
  function same(a, b) { return !!a && !!b && a.name === b.name && a.email === b.email && a.notes === b.notes; }

  function setStep(n) {
    var two = n === 2;
    form.hidden = two;
    step2.classList.toggle('is-waiting', !two);
    step2.setAttribute('aria-hidden', two ? 'false' : 'true');
    if ('inert' in step2) step2.inert = !two;
    Array.prototype.forEach.call(steps, function (li, i) {
      var on = i === n - 1;
      li.classList.toggle('is-current', on);
      li.classList.toggle('is-done', i < n - 1);
      if (on) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    dialog.classList.toggle('on-step-2', two);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.elements.name;
    var email = form.elements.email;
    error.textContent = '';
    if (!name.value.trim()) { error.textContent = 'Please add your name.'; name.focus(); return; }
    if (!email.value.trim() || !email.checkValidity()) { error.textContent = 'Please add a valid email.'; email.focus(); return; }
    var d = details();
    if (!same(d, drawn) && !same(d, pending)) {
      slot.querySelectorAll('.cal-frame.is-pending').forEach(function (b) { b.remove(); });
      draw(d);
    }
    setStep(2);
    back.focus();
  });

  back.addEventListener('click', function () {
    setStep(1);
    form.elements.name.focus();
  });

  function open() {
    if (dialog.open) return;
    opener = document.activeElement;
    store('sessionStorage', SEEN, '1');
    var filled = !!(drawn || pending);
    setStep(filled ? 2 : 1);
    // Start the calendar now, out of sight, while step 1 is being filled in.
    if (!slot.querySelector('.cal-frame')) draw(null);
    dialog.showModal();
    document.documentElement.classList.add('book-open');
    if (filled) back.focus(); else form.elements.name.focus();
  }

  function close() { dialog.close(); }

  dialog.addEventListener('close', function () {
    document.documentElement.classList.remove('book-open');
    if (opener && typeof opener.focus === 'function') opener.focus();
  });
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) close();
  });

  document.addEventListener('click', function (e) {
    var closeBtn = e.target.closest('[data-close]');
    if (closeBtn && dialog.contains(closeBtn)) { close(); return; }
    var trigger = e.target.closest('[data-book]');
    if (!trigger || dialog.contains(trigger)) return;
    // Let modifier clicks open Cal.com in a new tab as the link says.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
    e.preventDefault();
    open();
  });

  // Case study pages link to /#book to open the popup straight away.
  if (window.location.hash === '#book') {
    history.replaceState(null, '', window.location.pathname + window.location.search);
    open();
  } else if (!window.location.hash && !store('sessionStorage', SEEN) && !store('localStorage', SENT)) {
    window.setTimeout(function () {
      if (document.visibilityState === 'visible' && !store('sessionStorage', SEEN) && !document.querySelector('dialog[open]')) open();
    }, 4000);
  }
})();
