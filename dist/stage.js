// Loads the stone and copper 3D scene in the hero, only when it helps:
// not with reduced motion, data saver or very low memory, and only after the page has loaded.
// Phones get a lighter scene (no shadows, fewer segments, lower resolution, draws only while moving).
(function () {
  var stage = document.querySelector('.stage');
  if (!stage || !window.matchMedia) return;
  // add ?stage-debug to the address to see why the 3D did or did not start
  var dbg = /stage-debug/.test(location.search) ? document.createElement('p') : null;
  if (dbg) { dbg.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99;background:#292118;color:#f6efe6;padding:6px 10px;font:12px/1.3 monospace;border-radius:4px'; document.body.appendChild(dbg); }
  var say = function (m) { if (dbg) dbg.textContent = '3D: ' + m + ' (mem ' + navigator.deviceMemory + ', cores ' + navigator.hardwareConcurrency + ')'; };
  say('checking');
  var mq = function (q) { return window.matchMedia(q).matches; };
  if (mq('(prefers-reduced-motion: reduce)')) return say('off, reduced motion');
  var force = /stage-force/.test(location.search);
  var conn = navigator.connection || {};
  if (!force && (conn.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2))) return say('off, low power device');
  try { var t = document.createElement('canvas'); if (!(t.getContext('webgl2') || t.getContext('webgl'))) return say('off, no WebGL'); } catch (e) { return say('off, WebGL error'); }
  var lite = !mq('(min-width: 901px)') || mq('(pointer: coarse)');
  if (/stage-full/.test(location.search)) lite = false;
  var canvas = stage.querySelector('canvas');
  var hero = stage.closest('section') || document.body;
  function progress() {
    var r = hero.getBoundingClientRect();
    return Math.min(1, Math.max(0, -r.top / (r.height * 0.7)));
  }
  var started = false;
  function go() {
    if (started) return; started = true; say('loading');
    import('/assets/js/stone-scene.js').then(function (m) {
      var o = { lite: lite, onReady: function () { stage.classList.add('is-live'); say('live' + (lite ? ', light version' : ', full version')); } };
      try { m.start(canvas, o); } catch (e) { return say('error ' + e.message); }
      var tick = false;
      var send = function () { tick = false; if (o.onProgress) o.onProgress(progress()); };
      window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(send); } }, { passive: true });
      send();
    }).catch(function (e) { say('error ' + (e && e.message)); });
  }
  function whenIdle() { (window.requestIdleCallback || function (f) { return setTimeout(f, 300); })(go, { timeout: 2500 }); }
  function ready() {
    if (!('IntersectionObserver' in window)) return whenIdle();
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); whenIdle(); } }, { rootMargin: '200px' });
    io.observe(stage);
  }
  if (document.readyState === 'complete') ready(); else window.addEventListener('load', ready, { once: true });
})();
