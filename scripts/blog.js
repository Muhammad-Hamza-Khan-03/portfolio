// Small enhancements for blog post pages. The page works fully without this file.
(function () {
  var toc = document.querySelector('.side-toc');
  var links = toc ? Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]')) : [];
  var heads = links.map(function (a) { return document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))); });

  // the small-screen contents box folds itself after a jump
  var inline = document.querySelector('.toc-inline');
  if (inline) inline.addEventListener('click', function (e) { if (e.target.tagName === 'A') inline.open = false; });

  var ticking = false;
  function update() {
    ticking = false;
    if (links.length) {
      var current = 0;
      for (var i = 0; i < heads.length; i++) if (heads[i] && heads[i].getBoundingClientRect().top < 140) current = i;
      links.forEach(function (a, i) { a.classList.toggle('is-active', i === current); });
    }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();

  // copy buttons on code blocks
  if (navigator.clipboard) {
    document.querySelectorAll('.code-block').forEach(function (block) {
      var btn = block.querySelector('.code-copy');
      var code = block.querySelector('code');
      if (!btn || !code) return;
      btn.hidden = false;
      btn.addEventListener('click', function () {
        navigator.clipboard.writeText(code.textContent).then(function () {
          btn.textContent = 'Copied';
          setTimeout(function () { btn.textContent = 'Copy'; }, 1600);
        });
      });
    });
  }

  // reading progress bar and gentle reveal while scrolling (post pages)
  var body = document.querySelector('.post-body');
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (body) {
    var bar = document.createElement('div');
    bar.className = 'read-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var drawing = false;
    var draw = function () {
      drawing = false;
      var r = body.getBoundingClientRect();
      var total = r.height - window.innerHeight * 0.6;
      var done = Math.min(1, Math.max(0, -r.top / (total > 0 ? total : 1)));
      bar.style.transform = 'scaleX(' + done.toFixed(4) + ')';
    };
    window.addEventListener('scroll', function () { if (!drawing) { drawing = true; requestAnimationFrame(draw); } }, { passive: true });
    window.addEventListener('resize', draw);
    draw();
  }
  if (!calm && 'IntersectionObserver' in window) {
    var items = document.querySelectorAll('.post-body > h2, .post-body > figure, .post-body > blockquote, .post-body > .table-wrap, .post-foot, .post-row:not(:first-child)');
    if (items.length) {
      document.documentElement.classList.add('blog-motion');
      var seen = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -8% 0px' });
      items.forEach(function (el) { el.classList.add('reveal'); seen.observe(el); });
    }
  }
})();
