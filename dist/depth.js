// Light 3D touches, written by hand with no library:
// 1. a slowly turning node network in the hero (canvas, simple perspective math),
// 2. depth layers in the hero that follow the pointer,
// 3. a gentle tilt with a soft light on cards and screenshots.
// Desktop only for movement. Reduced motion or low power devices get one still frame.
(function () {
  var mq = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  var reduced = mq('(prefers-reduced-motion: reduce)');
  var finePointer = mq('(hover: hover) and (pointer: fine)');
  var conn = navigator.connection || {};
  var lowPower = conn.saveData || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 2);

  function idle(fn) {
    var run = function () { (window.requestIdleCallback || function (f) { return setTimeout(f, 200); })(fn, { timeout: 2000 }); };
    if (document.readyState === 'complete') run(); else window.addEventListener('load', run, { once: true });
  }

  /* ---------- 1. Hero node network ---------- */
  function heroScene() {
    var hero = document.querySelector('.hero');
    if (!hero) return;
    // In the stone room the globe floats above the arches, like a copper moon.
    var stage = hero.querySelector('.stage');
    // Phones and tablets get a lighter version: fewer points, about 30 frames a second.
    var small = !mq('(min-width: 901px)');
    var canvas = document.createElement('canvas');
    canvas.className = stage ? 'hero-3d hero-globe' : 'hero-3d';
    canvas.setAttribute('aria-hidden', 'true');
    (stage || hero).appendChild(canvas);
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Points spread evenly on a sphere (Fibonacci sphere).
    var N = small ? 56 : 96, pts = [], i, j;
    var golden = Math.PI * (3 - Math.sqrt(5));
    for (i = 0; i < N; i++) {
      var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), t = golden * i;
      pts.push([Math.cos(t) * r, y, Math.sin(t) * r]);
    }
    // Join each point to its three nearest neighbours.
    var edges = [], seen = {};
    for (i = 0; i < N; i++) {
      var d = [];
      for (j = 0; j < N; j++) if (j !== i) {
        var a = pts[i], b = pts[j];
        d.push([(a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]) + (a[2] - b[2]) * (a[2] - b[2]), j]);
      }
      d.sort(function (p, q) { return p[0] - q[0]; });
      for (var k = 0; k < 3; k++) {
        var key = Math.min(i, d[k][1]) + '-' + Math.max(i, d[k][1]);
        if (!seen[key]) { seen[key] = 1; edges.push([i, d[k][1]]); }
      }
    }
    // A few signals travelling along the links.
    var pulses = [];
    for (i = 0; i < (small ? 4 : 7); i++) pulses.push({ e: (Math.random() * edges.length) | 0, t: Math.random() });

    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function size() {
      var rect = canvas.getBoundingClientRect();
      W = rect.width; H = rect.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    window.addEventListener('resize', size);

    var rotY = 0.6, tiltX = 0.38, aimX = 0, aimY = 0, curX = 0, curY = 0;
    var proj = [];
    function project() {
      var cy = Math.cos(rotY + curX * 0.5), sy = Math.sin(rotY + curX * 0.5);
      var cx = Math.cos(tiltX + curY * 0.35), sx = Math.sin(tiltX + curY * 0.35);
      var R = Math.min(W, H) * 0.36, f = 3.2;
      for (var n = 0; n < N; n++) {
        var p = pts[n];
        var x1 = p[0] * cy - p[2] * sy, z1 = p[0] * sy + p[2] * cy;
        var y2 = p[1] * cx - z1 * sx, z2 = p[1] * sx + z1 * cx;
        var s = f / (f + z2);
        proj[n] = [W / 2 + x1 * R * s, H / 2 + y2 * R * s, z2, s];
      }
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      project();
      ctx.lineWidth = stage ? 1.25 : 1;
      for (var e = 0; e < edges.length; e++) {
        var A = proj[edges[e][0]], B = proj[edges[e][1]];
        var depth = 1 - ((A[2] + B[2]) / 2 + 1) / 2; // 1 near, 0 far
        ctx.strokeStyle = 'rgba(176,98,42,' + (0.1 + depth * 0.42).toFixed(3) + ')';
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
      }
      var order = proj.map(function (p, n) { return n; }).sort(function (a, b) { return proj[b][2] - proj[a][2]; });
      for (var o = 0; o < order.length; o++) {
        var P = proj[order[o]], near = 1 - (P[2] + 1) / 2;
        ctx.fillStyle = 'rgba(142,59,34,' + (0.3 + near * 0.65).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(P[0], P[1], 1.1 + near * 2.2 * P[3], 0, 6.283); ctx.fill();
      }
      for (var q = 0; q < pulses.length; q++) {
        var pu = pulses[q], E = edges[pu.e], S = proj[E[0]], T = proj[E[1]];
        var px = S[0] + (T[0] - S[0]) * pu.t, py = S[1] + (T[1] - S[1]) * pu.t;
        var nz = 1 - ((S[2] + T[2]) / 2 + 1) / 2;
        var g = ctx.createRadialGradient(px, py, 0, px, py, 9);
        g.addColorStop(0, 'rgba(232,140,70,' + (0.45 + nz * 0.55).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(184,105,47,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, 9, 0, 6.283); ctx.fill();
      }
    }

    if (reduced || lowPower) { draw(); canvas.classList.add('on'); return; } // one still frame

    hero.addEventListener('pointermove', function (ev) {
      var r = hero.getBoundingClientRect();
      aimX = (ev.clientX - r.left) / r.width - 0.5;
      aimY = (ev.clientY - r.top) / r.height - 0.5;
    });
    hero.addEventListener('pointerleave', function () { aimX = 0; aimY = 0; });
    if (small) {
      // No mouse on phones: scrolling tips the network gently instead.
      window.addEventListener('scroll', function () {
        aimY = Math.max(-0.5, Math.min(0.5, window.scrollY / 900));
      }, { passive: true });
    }

    var running = false, last = 0, raf = 0;
    var minStep = small ? 32 : 0;
    function frame(now) {
      if (minStep && last && now - last < minStep) { raf = running ? requestAnimationFrame(frame) : 0; return; }
      var dt = Math.min(48, now - (last || now)); last = now;
      rotY += dt * 0.00012;
      curX += (aimX - curX) * 0.05; curY += (aimY - curY) * 0.05;
      for (var q = 0; q < pulses.length; q++) {
        pulses[q].t += dt * 0.0006;
        if (pulses[q].t > 1) { pulses[q].t = 0; pulses[q].e = (Math.random() * edges.length) | 0; }
      }
      draw();
      raf = running ? requestAnimationFrame(frame) : 0;
    }
    function start() { if (!running) { running = true; last = 0; raf = requestAnimationFrame(frame); } }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
    var visible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; visible && !document.hidden ? start() : stop(); }).observe(canvas);
    }
    document.addEventListener('visibilitychange', function () { document.hidden || !visible ? stop() : start(); });
    draw(); start();
    requestAnimationFrame(function () { canvas.classList.add('on'); });
  }

  /* ---------- 2. Hero depth layers ---------- */
  function heroDepth() {
    var hero = document.querySelector('.hero');
    if (!hero || reduced || !finePointer) return;
    var x = 0, y = 0, tx = 0, ty = 0, ticking = false;
    function apply() {
      x += (tx - x) * 0.12; y += (ty - y) * 0.12;
      hero.style.setProperty('--px', x.toFixed(3));
      hero.style.setProperty('--py', y.toFixed(3));
      if (Math.abs(tx - x) > 0.001 || Math.abs(ty - y) > 0.001) requestAnimationFrame(apply); else ticking = false;
    }
    function kick() { if (!ticking) { ticking = true; requestAnimationFrame(apply); } }
    hero.addEventListener('pointermove', function (ev) {
      var r = hero.getBoundingClientRect();
      tx = (ev.clientX - r.left) / r.width - 0.5; ty = (ev.clientY - r.top) / r.height - 0.5; kick();
    });
    hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; kick(); });
  }

  /* ---------- 3. Tilt with a soft light ---------- */
  // Uses the separate CSS "rotate" property, so it never fights the scroll reveal,
  // which animates "transform". The easing runs here, so no CSS transition is needed.
  function tilt() {
    if (reduced || !finePointer) return;
    var sel = '.project:not(.has-media), .has-media .card-media, .gallery-grid figure, .case-video, .about-photo';
    Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) {
      el.classList.add('tilt');
      var shine = document.createElement('span');
      shine.className = 'tilt-shine'; shine.setAttribute('aria-hidden', 'true');
      el.appendChild(shine);
      var max = el.offsetWidth > 700 ? 2.2 : 4.5;
      var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
      function step() {
        cx += (tx - cx) * 0.16; cy += (ty - cy) * 0.16;
        var mag = Math.sqrt(cx * cx + cy * cy);
        if (mag < 0.002 && tx === 0 && ty === 0) { el.style.removeProperty('rotate'); raf = 0; return; }
        // Axis lies in the screen plane, at right angles to the pointer offset.
        el.style.rotate = (-cy).toFixed(3) + ' ' + cx.toFixed(3) + ' 0 ' + (mag * max).toFixed(2) + 'deg';
        raf = requestAnimationFrame(step);
      }
      function kick() { if (!raf) raf = requestAnimationFrame(step); }
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var mx = (e.clientX - r.left) / r.width, my = (e.clientY - r.top) / r.height;
        tx = (mx - 0.5) * 2; ty = (my - 0.5) * 2;
        el.style.setProperty('--mx', (mx * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (my * 100).toFixed(1) + '%');
        el.classList.add('is-tilting'); kick();
      });
      el.addEventListener('pointerleave', function () { tx = 0; ty = 0; el.classList.remove('is-tilting'); kick(); });
    });
  }

  heroDepth();
  tilt();
  idle(heroScene);
})();
