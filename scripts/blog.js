// Small enhancements for blog post pages. The page works fully without this file.
(function () {
  var bar = document.querySelector('.read-progress span');
  var body = document.querySelector('.post-body');
  var toc = document.querySelector('.post-toc');
  var links = toc ? Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]')) : [];
  var heads = links.map(function (a) { return document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))); });
  var wide = window.matchMedia('(min-width: 1101px)');

  // table of contents: always open on wide screens, folded on small screens
  if (toc) {
    var setOpen = function () { toc.open = wide.matches; };
    setOpen();
    if (wide.addEventListener) wide.addEventListener('change', setOpen);
    toc.addEventListener('click', function (e) {
      if (e.target.tagName === 'SUMMARY' && wide.matches) e.preventDefault();
      if (e.target.tagName === 'A' && !wide.matches) toc.open = false;
    });
  }

  var ticking = false;
  function update() {
    ticking = false;
    if (bar && body) {
      var r = body.getBoundingClientRect();
      var total = r.height - window.innerHeight * 0.6;
      var done = Math.min(1, Math.max(0, (-r.top + window.innerHeight * 0.25) / (total > 0 ? total : 1)));
      bar.style.transform = 'scaleX(' + done + ')';
    }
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
})();
