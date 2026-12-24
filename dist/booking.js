// Free call booking dialog: opens from any [data-book] link, and once per visit
// a few seconds after the home page loads. Sends to /api/book; if that is not set
// up yet, it opens a prefilled email instead so no request is lost.
(function () {
  var dialog = document.getElementById('book-call');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  var form = document.getElementById('book-form');
  var status = dialog.querySelector('.book-status');
  var done = dialog.querySelector('.book-done');
  var title = document.getElementById('book-title');
  var submit = form.querySelector('[type="submit"]');
  var EMAIL = 'hamzakhan102003@gmail.com';
  var SEEN = 'bookCallSeen';
  var SENT = 'bookCallSent';
  var opener = null;

  function store(kind, key, value) {
    try { return value === undefined ? window[kind].getItem(key) : window[kind].setItem(key, value); } catch (e) { return null; }
  }

  function open(fromUser) {
    if (dialog.open) return;
    opener = document.activeElement;
    store('sessionStorage', SEEN, '1');
    dialog.showModal();
    document.documentElement.classList.add('book-open');
    // A visitor who asked for the form gets the first field; an automatic
    // open only moves focus to the heading so phones do not pop the keyboard.
    var first = form.hidden ? null : form.querySelector('input[name="name"]');
    (fromUser && first ? first : title).focus();
  }

  function close() {
    if (dialog.open) dialog.close();
  }

  dialog.addEventListener('close', function () {
    document.documentElement.classList.remove('book-open');
    if (opener && typeof opener.focus === 'function') opener.focus();
  });

  // Click on the dimmed area outside the panel closes it.
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) close();
  });

  document.addEventListener('click', function (e) {
    var closeBtn = e.target.closest('[data-close]');
    if (closeBtn && dialog.contains(closeBtn)) { close(); return; }
    var trigger = e.target.closest('[data-book]');
    if (trigger) { e.preventDefault(); open(true); }
  });

  function mailtoFor(d) {
    var body = 'Name: ' + d.name + '\nEmail: ' + d.email + '\nPreferred time: ' + (d.time || 'Any') + '\n\n' + d.message;
    return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Free call request from ' + d.name) + '&body=' + encodeURIComponent(body);
  }

  function showDone() {
    form.hidden = true;
    done.hidden = false;
    store('localStorage', SENT, '1');
    done.querySelector('button').focus();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fd = new FormData(form);
    var d = {
      name: String(fd.get('name') || '').trim(),
      email: String(fd.get('email') || '').trim(),
      message: String(fd.get('message') || '').trim(),
      time: String(fd.get('time') || '').trim(),
      company: String(fd.get('company') || '')
    };
    submit.disabled = true;
    status.textContent = 'Sending your request…';
    fetch('/api/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(d)
    }).then(function (r) {
      if (r.ok) { status.textContent = ''; showDone(); return; }
      if (r.status === 400) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          status.textContent = j.message || 'Please check the details and try again.';
        });
      }
      throw new Error('unavailable');
    }).catch(function () {
      status.textContent = 'The form could not send right now, so your email app is opening with the details filled in. Just press send.';
      window.location.href = mailtoFor(d);
    }).then(function () {
      submit.disabled = false;
    });
  });

  // Once per visit, a short moment after the page opens. Skipped for people
  // who already sent a request, and for links that jump to a section.
  if (!window.location.hash && !store('sessionStorage', SEEN) && !store('localStorage', SENT)) {
    window.setTimeout(function () {
      if (document.visibilityState === 'visible' && !document.querySelector('dialog[open]')) open(false);
    }, 4000);
  }
})();
