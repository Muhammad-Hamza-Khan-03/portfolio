// Service cards: a short press and glow when a card is clicked or tapped,
// then its service page opens. The page opens about a fifth of a second
// later so the animation is seen. Skipped for people who turn off motion,
// and for clicks that open a new tab.
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('.offer-list .service-more');
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (reduce && reduce.matches) return;
    var card = link.closest('article');
    if (!card) return;
    e.preventDefault();
    card.classList.remove('is-pressed');
    void card.offsetWidth;
    card.classList.add('is-pressed');
    setTimeout(function () { window.location.href = link.href; }, 220);
  });
  // Coming back with the browser's back button shows the card as normal.
  window.addEventListener('pageshow', function () {
    document.querySelectorAll('.offer-list article.is-pressed').forEach(function (c) { c.classList.remove('is-pressed'); });
  });
})();
