// Free consultation popup with the Cal.com calendar inside it.
// Any [data-book] link opens the popup. The calendar script loads only when
// the popup first opens. Without JavaScript the links still go to Cal.com.
(function () {
  var dialog = document.getElementById('book-call');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  var title = document.getElementById('book-title');
  var slot = document.getElementById('cal-inline');
  var CAL_LINK = 'hamza-khan-nubzsy/consultation';
  var NS = 'consultation';
  var SEEN = 'bookCallSeen';
  var SENT = 'bookCallSent';
  var opener = null;
  var calStarted = false;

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

  function startCal() {
    if (calStarted || !slot) return;
    calStarted = true;
    loadCal();
    var Cal = window.Cal;
    if (!Cal.ns || !Cal.ns[NS]) Cal('init', NS, { origin: 'https://cal.com' });
    var cal = Cal.ns[NS];
    cal('inline', {
      elementOrSelector: '#cal-inline',
      calLink: CAL_LINK,
      config: { layout: 'month_view', theme: 'dark' }
    });
    cal('ui', {
      theme: 'dark',
      hideEventTypeDetails: true,
      layout: 'month_view',
      cssVarsPerTheme: { dark: { 'cal-brand': '#c4f16b', 'cal-brand-emphasis': '#d4f78f', 'cal-brand-text': '#15200a' } }
    });
    // The skeleton stays underneath until Cal.com has drawn the calendar,
    // so the frame never shows as an empty box while it paints.
    var shown = function () { slot.classList.add('shown'); };
    var ready = function () { shown(); slot.classList.add('ready'); slot.classList.remove('slow'); };
    cal('on', { action: 'linkReady', callback: ready });
    cal('on', { action: '__iframeReady', callback: function () { shown(); setTimeout(ready, 3500); } });
    cal('on', { action: 'linkFailed', callback: function () { slot.classList.add('failed'); } });
    // Slow connections: say so after a while, and offer the direct page.
    setTimeout(function () { if (!slot.classList.contains('ready')) slot.classList.add('slow'); }, 9000);
    // Never leave the calendar hidden if Cal.com's ready signal is missed.
    setTimeout(ready, 20000);
    var booked = function () { store('localStorage', SENT, '1'); };
    cal('on', { action: 'bookingSuccessful', callback: booked });
    cal('on', { action: 'bookingSuccessfulV2', callback: booked });
  }

  // Warm up Cal.com's files while the visitor reads, so the calendar shows
  // quickly when the popup opens. Skipped for people saving data.
  var warmed = false;
  function warm() {
    var c = navigator.connection;
    if (warmed || calStarted || (c && (c.saveData || /2g/.test(c.effectiveType || '')))) return;
    warmed = true;
    loadCal();
    window.Cal('init', NS, { origin: 'https://cal.com' });
    window.Cal.ns[NS]('preload', { calLink: CAL_LINK });
  }
  window.addEventListener('load', function () {
    (window.requestIdleCallback || function (f) { setTimeout(f, 1500); })(warm, { timeout: 2500 });
  });
  document.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('[data-book]')) warm(); }, { passive: true });

  function open() {
    if (dialog.open) return;
    opener = document.activeElement;
    store('sessionStorage', SEEN, '1');
    startCal();
    dialog.showModal();
    document.documentElement.classList.add('book-open');
    title.focus();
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

  // Case study pages link to /#book to open the calendar straight away.
  if (window.location.hash === '#book') {
    history.replaceState(null, '', window.location.pathname + window.location.search);
    open();
  } else if (!window.location.hash && !store('sessionStorage', SEEN) && !store('localStorage', SENT)) {
    window.setTimeout(function () {
      if (document.visibilityState === 'visible' && !store('sessionStorage', SEEN) && !document.querySelector('dialog[open]')) open();
    }, 4000);
  }
})();
