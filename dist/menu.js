// Phone menu: a button in the header opens a full screen menu with every
// section, a Services row that opens to the service pages, the blog and the
// booking button. Shown at 760px and below.
// The service list is filled in at build time by scripts/add-menu.mjs.
(function () {
  var services = /*SERVICES*/[];
  var header = document.querySelector('header.nav');
  if (!header || document.getElementById('site-menu')) return;
  var nav = header.querySelector('nav');
  var here = location.pathname;
  var onHome = here === '/' || here === '/index.html';
  var arrow = '<svg class="menu-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var chevron = '<svg class="menu-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
  function row(href, text) {
    var a = el('a', 'menu-row');
    a.href = href;
    a.appendChild(document.createTextNode(text));
    a.insertAdjacentHTML('beforeend', arrow);
    if (href === here) a.setAttribute('aria-current', 'page');
    return a;
  }

  var btn = el('button', 'menu-toggle', '<span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>');
  btn.type = 'button';
  btn.setAttribute('aria-controls', 'site-menu');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-label', 'Open menu');
  (nav || header).appendChild(btn);

  var panel = el('div', 'menu-panel');
  panel.id = 'site-menu';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-label', 'Menu');
  panel.hidden = true;

  var top = el('div', 'menu-top wrap');
  var brand = header.querySelector('.brand');
  if (brand) top.appendChild(brand.cloneNode(true));
  var close = el('button', 'menu-close', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close menu');
  top.appendChild(close);
  panel.appendChild(top);

  var body = el('div', 'menu-body wrap');
  body.setAttribute('role', 'navigation');
  body.setAttribute('aria-label', 'Site sections');
  body.appendChild(row('/#about', 'How we work'));

  // Services: a row that opens to the service pages, grouped under small labels.
  var toggle = el('button', 'menu-row menu-group-toggle');
  toggle.type = 'button';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'menu-services');
  toggle.appendChild(document.createTextNode('Services'));
  toggle.insertAdjacentHTML('beforeend', chevron);
  var sub = el('div', 'menu-sub');
  sub.id = 'menu-services';
  sub.hidden = true;
  var allServices = el('a', 'menu-subrow menu-subrow-all');
  allServices.href = '/#solutions';
  allServices.textContent = 'All services';
  sub.appendChild(allServices);
  var lastGroup = null;
  services.forEach(function (s) {
    if (s[2] && s[2] !== lastGroup) { var l = el('p', 'menu-label'); l.textContent = s[2]; sub.appendChild(l); lastGroup = s[2]; }
    var a = el('a', 'menu-subrow');
    a.href = '/services/' + s[0] + '/';
    a.textContent = s[1];
    if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page');
    sub.appendChild(a);
  });
  toggle.addEventListener('click', function () {
    var openNow = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(openNow));
    sub.hidden = !openNow;
  });
  if (here.indexOf('/services/') === 0) { toggle.setAttribute('aria-expanded', 'true'); sub.hidden = false; }
  body.appendChild(toggle);
  body.appendChild(sub);

  [['/#projects', 'Work'], ['/#experience', 'Experience'], ['/#faq', 'Questions'], ['/blog/', 'Blog']]
    .forEach(function (x) { body.appendChild(row(x[0], x[1])); });
  var book = el('a', 'menu-book');
  book.href = onHome ? '#book' : '/#book';
  book.textContent = 'Book a free call';
  if (onHome) book.setAttribute('data-book', '');
  body.appendChild(book);
  panel.appendChild(body);
  document.body.appendChild(panel);

  var last = null;
  function open() {
    last = document.activeElement;
    panel.hidden = false;
    requestAnimationFrame(function () { document.documentElement.classList.add('menu-open'); });
    btn.setAttribute('aria-expanded', 'true');
    close.focus();
  }
  function shut(restore) {
    document.documentElement.classList.remove('menu-open');
    btn.setAttribute('aria-expanded', 'false');
    setTimeout(function () { panel.hidden = true; }, 200);
    if (restore !== false && last && last.focus) last.focus();
  }
  btn.addEventListener('click', open);
  close.addEventListener('click', function () { shut(); });
  panel.addEventListener('click', function (e) { if (e.target.closest('a')) shut(false); });
  document.addEventListener('keydown', function (e) {
    if (panel.hidden) return;
    if (e.key === 'Escape') { shut(); return; }
    if (e.key === 'Tab') {
      var items = [].filter.call(panel.querySelectorAll('a,button'), function (x) { return x.offsetParent !== null; });
      var first = items[0], end = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); end.focus(); }
      else if (!e.shiftKey && document.activeElement === end) { e.preventDefault(); first.focus(); }
    }
  });
  window.matchMedia('(min-width: 761px)').addEventListener('change', function (m) { if (m.matches && !panel.hidden) shut(false); });
})();
