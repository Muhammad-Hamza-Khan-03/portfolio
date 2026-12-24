// Free consultation prompt. All booking links open Cal.com directly.
// The existing once-per-visit prompt keeps the same booking destination.
(function () {
  var dialog = document.getElementById('book-call');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  var title = document.getElementById('book-title');
  var SEEN = 'bookCallSeen';
  var SENT = 'bookCallSent';
  var opener = null;

  function store(kind, key, value) {
    try { return value === undefined ? window[kind].getItem(key) : window[kind].setItem(key, value); } catch (e) { return null; }
  }

  function open() {
    if (dialog.open) return;
    opener = document.activeElement;
    store('sessionStorage', SEEN, '1');
    dialog.showModal();
    document.documentElement.classList.add('book-open');
    title.focus();
  }

  function close() {
    if (dialog.open) dialog.close();
  }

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
    if (trigger) {
      store('sessionStorage', SEEN, '1');
      if (dialog.contains(trigger)) close();
      // Do not prevent default: the anchor opens the live Cal.com booking page.
    }
  });

  if (!window.location.hash && !store('sessionStorage', SEEN) && !store('localStorage', SENT)) {
    window.setTimeout(function () {
      if (document.visibilityState === 'visible' && !store('sessionStorage', SEEN) && !document.querySelector('dialog[open]')) open();
    }, 4000);
  }
})();
