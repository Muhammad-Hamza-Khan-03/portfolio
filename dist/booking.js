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
    Cal('init', NS, { origin: 'https://cal.com' });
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
    cal('on', { action: 'linkReady', callback: function () { slot.classList.add('ready'); } });
    var booked = function () { store('localStorage', SENT, '1'); };
    cal('on', { action: 'bookingSuccessful', callback: booked });
    cal('on', { action: 'bookingSuccessfulV2', callback: booked });
  }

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
