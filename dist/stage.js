// Loads the stone and copper 3D scene in the hero, only when it helps:
// not with reduced motion, data saver or very low memory, and only after the page has loaded.
// Phones get a lighter scene (no shadows, fewer segments, lower resolution, draws only while moving).
(function () {
  var stage = document.querySelector('.stage');
  if (!stage || !window.matchMedia) return;
  var mq = function (q) { return window.matchMedia(q).matches; };
  if (mq('(prefers-reduced-motion: reduce)')) return;
  var conn = navigator.connection || {};
  if (conn.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2)) return;
  try { var t = document.createElement('canvas'); if (!(t.getContext('webgl2') || t.getContext('webgl'))) return; } catch (e) { return; }
  var lite = !mq('(min-width: 901px)') || mq('(pointer: coarse)');
  var canvas = stage.querySelector('canvas');
  var hero = stage.closest('section') || document.body;
  function progress() {
    var r = hero.getBoundingClientRect();
    return Math.min(1, Math.max(0, -r.top / (r.height * 0.7)));
  }
  var started = false;
  function go() {
    if (started) return; started = true;
    import('/assets/js/stone-scene.js').then(function (m) {
      var o = { lite: lite, onReady: function () { stage.classList.add('is-live'); } };
      m.start(canvas, o);
      var tick = false;
      var send = function () { tick = false; if (o.onProgress) o.onProgress(progress()); };
      window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(send); } }, { passive: true });
      send();
    }).catch(function () {});
  }
  function whenIdle() { (window.requestIdleCallback || function (f) { return setTimeout(f, 300); })(go, { timeout: 2500 }); }
  function ready() {
    if (!('IntersectionObserver' in window)) return whenIdle();
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); whenIdle(); } }, { rootMargin: '200px' });
    io.observe(stage);
  }
  if (document.readyState === 'complete') ready(); else window.addEventListener('load', ready, { once: true });
})();
