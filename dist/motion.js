// Gentle reveal as sections scroll into view. Only runs when the page set the
// "motion" class (the visitor has not asked for reduced motion); if this file
// fails to load, nothing is hidden.
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('motion')) return;
  if (!('IntersectionObserver' in window)) { root.classList.remove('motion'); return; }

  var sel = [
    '.section-heading', '.offer-list article', '.consult-strip', '.skills article', '.group-title',
    '.project', '.job', '.about > div', '.faq-list', '#engineering-notes p', '.contact',
    '.case-video', '.case-flow', '.gallery-head', '.gallery-grid figure', '.card-thumb', '.case-sections section', '.case-results', '.case-repos', '.case-faq'
  ].join(',');
  var els = Array.prototype.slice.call(document.querySelectorAll(sel));

  els.forEach(function (el) {
    el.classList.add('reveal');
    // Small stagger for items that sit side by side.
    var idx = Array.prototype.indexOf.call(el.parentElement.children, el);
    el.style.setProperty('--d', Math.min(idx, 4) * 70 + 'ms');
  });
  Array.prototype.forEach.call(document.querySelectorAll('.case-flow ol'), function (ol) {
    Array.prototype.forEach.call(ol.children, function (li, i) { li.style.setProperty('--i', i); });
  });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  els.forEach(function (el) { io.observe(el); });
})();
