// Services: on wide screens the drawing for the service you are reading sits on a stone plinth beside the list.
(function () {
  var list = document.querySelector('#solutions .offer-list');
  if (!list || !window.matchMedia) return;
  var arts = list.querySelectorAll('article > .offer-art');
  if (!arts.length) return;
  var plinth = document.createElement('div');
  plinth.className = 'offer-plinth'; plinth.setAttribute('aria-hidden', 'true');
  var inner = document.createElement('div'); inner.className = 'offer-plinth-inner'; plinth.appendChild(inner);
  arts.forEach(function (a, i) { var c = a.cloneNode(true); c.dataset.i = i; if (!i) c.classList.add('is-on'); inner.appendChild(c); });
  var num = document.createElement('span'); num.className = 'offer-plinth-num'; num.textContent = '01'; inner.appendChild(num);
  list.prepend(plinth); list.classList.add('has-plinth');
  var rows = list.querySelectorAll('article');
  function set(i) {
    inner.querySelectorAll('.offer-art').forEach(function (c) { c.classList.toggle('is-on', +c.dataset.i === i); });
    rows.forEach(function (r, k) { r.classList.toggle('is-on', k === i); });
    num.textContent = (i < 9 ? '0' : '') + (i + 1);
  }
  set(0);
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) set([].indexOf.call(rows, e.target)); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    rows.forEach(function (r) { io.observe(r); });
  }
  rows.forEach(function (r, k) { r.addEventListener('mouseenter', function () { set(k); }); r.addEventListener('focusin', function () { set(k); }); });
})();
