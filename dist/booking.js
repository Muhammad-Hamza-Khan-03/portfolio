// Free consultation popup, times first.
// The popup shows the free times straight away. Cal.com asks for a name and
// email only after the visitor picks a time. The calendar starts loading
// quietly once the page is idle, so it is ready when someone opens the popup.
// Nothing opens by itself: the popup opens from the "Book a free call" links,
// and a small corner prompt appears after the visitor scrolls, which they can
// hide. Without JavaScript the links go to Cal.com.
(function () {
  var dialog = document.getElementById('book-call');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  var slot = document.getElementById('cal-inline');
  if (!slot) return;
  var CAL_LINK = 'hamza-khan-nubzsy/consultation';
  var SEEN = 'bookCallSeen';
  var SENT = 'bookCallSent';
  var HIDE = 'bookNudgeHidden';
  var opener = null;
  var drawn = false;

  function store(kind, key, value) {
    try { return value === undefined ? window[kind].getItem(key) : window[kind].setItem(key, value); } catch (e) { return null; }
  }
  function lightData() {
    var c = navigator.connection;
    return !!(c && (c.saveData || /2g/.test(c.effectiveType || '')));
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

  // Draws the calendar once. The loader shows until it is ready.
  function draw() {
    if (drawn) return;
    drawn = true;
    loadCal();
    var box = document.createElement('div');
    box.className = 'cal-frame';
    box.id = 'cal-frame';
    slot.appendChild(box);
    window.Cal('init', 'consultation', { origin: 'https://cal.com' });
    var cal = window.Cal.ns.consultation;
    cal('inline', { elementOrSelector: '#cal-frame', calLink: CAL_LINK, config: { layout: 'month_view', theme: 'light' } });
    cal('ui', {
      theme: 'light',
      hideEventTypeDetails: true,
      layout: 'month_view',
      cssVarsPerTheme: { light: { 'cal-brand': '#b54a33', 'cal-brand-emphasis': '#9a3d29', 'cal-brand-text': '#ffffff' } }
    });
    var ready = function () { slot.classList.add('shown', 'ready'); slot.classList.remove('slow', 'failed'); };
    cal('on', { action: 'linkReady', callback: ready });
    cal('on', { action: '__iframeReady', callback: function () { slot.classList.add('shown'); setTimeout(ready, 3500); } });
    cal('on', { action: 'linkFailed', callback: function () { slot.classList.add('failed'); } });
    setTimeout(function () { if (!slot.classList.contains('ready')) slot.classList.add('slow'); }, 9000);
    var booked = function () { store('localStorage', SENT, '1'); hideNudge(); };
    cal('on', { action: 'bookingSuccessful', callback: booked });
    cal('on', { action: 'bookingSuccessfulV2', callback: booked });
  }

  // Start the calendar while the visitor reads the page. Skipped for people
  // saving data; for them it starts when they reach for a booking link.
  window.addEventListener('load', function () {
    if (lightData()) return;
    (window.requestIdleCallback || function (f) { setTimeout(f, 1500); })(draw, { timeout: 3000 });
  });
  document.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('[data-book]')) draw(); }, { passive: true });

  function open() {
    if (dialog.open) return;
    opener = document.activeElement;
    store('sessionStorage', SEEN, '1');
    hideNudge();
    draw();
    dialog.showModal();
    document.documentElement.classList.add('book-open');
    var title = document.getElementById('book-title');
    if (title) title.focus();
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

  // Corner prompt: shows once the visitor has scrolled past the first screen,
  // stays away while the booking section is on screen, and is gone for the
  // visit once they hide it, open the booking or book a call.
  var nudge = document.getElementById('book-nudge');
  var nudgeOff = !nudge || store('sessionStorage', HIDE) || store('sessionStorage', SEEN) || store('localStorage', SENT);
  var contactInView = false;
  function hideNudge() {
    nudgeOff = true;
    if (!nudge) return;
    nudge.classList.remove('is-shown');
    setTimeout(function () { nudge.hidden = true; }, 300);
  }
  function checkNudge() {
    if (nudgeOff) return;
    var show = window.scrollY > window.innerHeight * 0.9 && !contactInView && !dialog.open;
    if (show && nudge.hidden) {
      nudge.hidden = false;
      requestAnimationFrame(function () { nudge.classList.add('is-shown'); });
    } else if (!show && !nudge.hidden) {
      nudge.classList.remove('is-shown');
      nudge.hidden = true;
    }
  }
  if (!nudgeOff) {
    nudge.querySelector('.book-nudge-close').addEventListener('click', function () {
      store('sessionStorage', HIDE, '1');
      hideNudge();
    });
    var contact = document.getElementById('contact');
    if (contact && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        contactInView = entries[0].isIntersecting;
        checkNudge();
      }).observe(contact);
    }
    window.addEventListener('scroll', checkNudge, { passive: true });
  }

  // Case study pages link to /#book to open the popup straight away.
  if (window.location.hash === '#book') {
    history.replaceState(null, '', window.location.pathname + window.location.search);
    open();
  }
})();
