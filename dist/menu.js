// Phone menu: a button in the header opens a side drawer with every section,
// the service pages, the blog and the booking button. Shown at 760px and below.
// The service list is filled in at build time by scripts/add-menu.mjs.
(function () {
  var services = /*SERVICES*/[];
  var header = document.querySelector('header.nav');
  if (!header || document.getElementById('site-menu')) return;
  var nav = header.querySelector('nav');
  var onHome = location.pathname === '/' || location.pathname === '/index.html';
  var here = location.pathname;
  function link(href, text, cls) {
    var a = document.createElement('a');
    a.href = href; a.textContent = text;
    if (cls) a.className = cls;
    if (href === here) a.setAttribute('aria-current', 'page');
    return a;
  }
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'menu-toggle';
  btn.setAttribute('aria-controls', 'site-menu');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-label', 'Open menu');
  btn.innerHTML = '<span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>';
  (nav || header).appendChild(btn);

  var shade = document.createElement('div');
  shade.className = 'menu-shade';
  shade.hidden = true;
  var panel = document.createElement('div');
  panel.id = 'site-menu';
  panel.className = 'menu-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-label', 'Menu');
  panel.hidden = true;
  var close = document.createElement('button');
  close.type = 'button';
  close.className = 'menu-close';
  close.setAttribute('aria-label', 'Close menu');
  close.innerHTML = '<span aria-hidden="true">×</span>';
  var main = document.createElement('div');
  main.setAttribute('role', 'navigation');
  main.className = 'menu-links';
  main.setAttribute('aria-label', 'Site sections');
  [['/#solutions', 'Services'], ['/#projects', 'Work'], ['/#experience', 'Experience'], ['/#about', 'How we work together'], ['/#faq', 'Questions'], ['/blog/', 'Blog']]
    .forEach(function (x) { main.appendChild(link(x[0], x[1])); });
  panel.appendChild(close);
  panel.appendChild(main);
  if (services.length) {
    var label = document.createElement('p');
    label.className = 'menu-label';
    label.textContent = 'Service pages';
    var list = document.createElement('div');
    list.className = 'menu-services';
    services.forEach(function (s) { list.appendChild(link('/services/' + s[0] + '/', s[1])); });
    panel.appendChild(label);
    panel.appendChild(list);
  }
  var book = link(onHome ? '#book' : '/#book', 'Book a free call', 'menu-book');
  if (onHome) book.setAttribute('data-book', '');
  panel.appendChild(book);
  document.body.appendChild(shade);
  document.body.appendChild(panel);

  var last = null;
  function open() {
    last = document.activeElement;
    shade.hidden = false; panel.hidden = false;
    requestAnimationFrame(function () { document.documentElement.classList.add('menu-open'); });
    btn.setAttribute('aria-expanded', 'true');
    close.focus();
  }
  function shut(restore) {
    document.documentElement.classList.remove('menu-open');
    btn.setAttribute('aria-expanded', 'false');
    setTimeout(function () { shade.hidden = true; panel.hidden = true; }, 220);
    if (restore !== false && last && last.focus) last.focus();
  }
  btn.addEventListener('click', open);
  close.addEventListener('click', function () { shut(); });
  shade.addEventListener('click', function () { shut(); });
  panel.addEventListener('click', function (e) { if (e.target.closest('a')) shut(false); });
  document.addEventListener('keydown', function (e) {
    if (panel.hidden) return;
    if (e.key === 'Escape') { shut(); return; }
    if (e.key === 'Tab') {
      var items = panel.querySelectorAll('a,button');
      var first = items[0], end = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); end.focus(); }
      else if (!e.shiftKey && document.activeElement === end) { e.preventDefault(); first.focus(); }
    }
  });
  window.matchMedia('(min-width: 761px)').addEventListener('change', function (m) { if (m.matches && !panel.hidden) shut(false); });
})();
