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
    // The copper globe is the hero's one 3D visual.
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

    var aimX = 0, aimY = 0, curX = 0, curY = 0, clock = 0, sat = 0;
    var proj = [];
    // Light comes from the top left, slightly in front (the viewer looks along +z).
    var LX = -0.45, LY = -0.55, LZ = -0.7, LL = Math.sqrt(LX * LX + LY * LY + LZ * LZ);
    LX /= LL; LY /= LL; LZ /= LL;
    var F = 2.7; // perspective strength
    // The globe's turn is kept as a 3x3 matrix, so it can be turned freely in any direction.
    function matMul(A, B) {
      var C = [], r, c;
      for (r = 0; r < 3; r++) for (c = 0; c < 3; c++) C[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
      return C;
    }
    function rotYm(a) { var c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; }
    function rotXm(a) { var c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
    var orient = matMul(rotXm(0.38), rotYm(0.6));
    // Turn by a screen drag: right turns about the up axis, down tips it towards the viewer.
    function turn(ax, ay) {
      if (ax) orient = matMul(rotYm(ax), orient);
      if (ay) orient = matMul(rotXm(ay), orient);
    }
    function tidy() {
      // keep the matrix a clean rotation after many small turns
      var a = [orient[0], orient[1], orient[2]], b = [orient[3], orient[4], orient[5]], la, d, c;
      la = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]); a = [a[0] / la, a[1] / la, a[2] / la];
      d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; b = [b[0] - d * a[0], b[1] - d * a[1], b[2] - d * a[2]];
      la = Math.sqrt(b[0] * b[0] + b[1] * b[1] + b[2] * b[2]); b = [b[0] / la, b[1] / la, b[2] / la];
      c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      orient = [a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]];
    }
    // An orbit ring around the globe, tipped on its own axis.
    var RING = 72, ring = [];
    for (i = 0; i < RING; i++) { var ra = i / RING * 6.283; ring.push([Math.cos(ra) * 1.28, 0, Math.sin(ra) * 1.28]); }
    var ringTilt = [Math.cos(0.42), Math.sin(0.42)];
    function ringPoint(p, R) {
      // tip the ring plane, then apply the globe tilt so it shares the view
      var y = p[1] * ringTilt[0] - p[2] * ringTilt[1], z = p[1] * ringTilt[1] + p[2] * ringTilt[0];
      var x = p[0] * Math.cos(-0.35) - y * Math.sin(-0.35); y = p[0] * Math.sin(-0.35) + y * Math.cos(-0.35);
      var s = F / (F + z);
      return [W / 2 + x * R * s, H / 2 + y * R * s, z, s];
    }
    function project() {
      var M = matMul(rotXm(Math.sin(clock * 0.00045) * 0.07 + curY * 0.35), matMul(rotYm(curX * 0.5), orient));
      var R = Math.min(W, H) * 0.29;
      for (var n = 0; n < N; n++) {
        var p = pts[n], r = [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
        var s = F / (F + r[2]);
        var lit = Math.max(0, r[0] * LX + r[1] * LY + r[2] * LZ);
        proj[n] = [W / 2 + r[0] * R * s, H / 2 + r[1] * R * s, r[2], s, lit];
      }
      return R;
    }
    function drawRing(R, front) {
      for (var k = 0; k < RING; k++) {
        var A = ringPoint(ring[k], R), B = ringPoint(ring[(k + 1) % RING], R);
        var z = (A[2] + B[2]) / 2;
        if ((z < 0) !== front) continue;
        ctx.strokeStyle = 'rgba(184,105,47,' + (front ? 0.55 : 0.16).toFixed(2) + ')';
        ctx.lineWidth = front ? 1.4 : 1;
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
      }
      // a small moon travelling on the ring
      var M = ringPoint([Math.cos(sat) * 1.28, 0, Math.sin(sat) * 1.28], R);
      if ((M[2] < 0) === front) {
        var mr = (front ? 5 : 3.4) * M[3];
        var g = ctx.createRadialGradient(M[0] - mr * 0.35, M[1] - mr * 0.4, 0, M[0], M[1], mr * 2.6);
        g.addColorStop(0, front ? 'rgba(244,182,130,1)' : 'rgba(200,140,100,.5)');
        g.addColorStop(0.4, front ? 'rgba(184,105,47,.95)' : 'rgba(184,105,47,.35)');
        g.addColorStop(1, 'rgba(184,105,47,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(M[0], M[1], mr * 2.6, 0, 6.283); ctx.fill();
      }
    }
    function drawEdges(back) {
      for (var e = 0; e < edges.length; e++) {
        var A = proj[edges[e][0]], B = proj[edges[e][1]];
        var z = (A[2] + B[2]) / 2;
        if ((z > 0) !== back) continue;
        var near = 1 - (z + 1) / 2, lit = (A[4] + B[4]) / 2;
        ctx.strokeStyle = back
          ? 'rgba(176,98,42,' + (0.05 + near * 0.12).toFixed(3) + ')'
          : 'rgba(150,72,32,' + (0.22 + near * 0.3 + lit * 0.3).toFixed(3) + ')';
        ctx.lineWidth = back ? 0.8 : 0.9 + near * 1.1;
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
      }
    }
    function drawNodes(back) {
      for (var n = 0; n < N; n++) {
        var P = proj[n];
        if ((P[2] > 0) !== back) continue;
        var near = 1 - (P[2] + 1) / 2, r = (1 + near * 2.6) * P[3];
        if (back) {
          ctx.fillStyle = 'rgba(176,98,42,' + (0.12 + near * 0.15).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(P[0], P[1], r * 0.8, 0, 6.283); ctx.fill();
          continue;
        }
        // lit bead: darker clay base, warm highlight towards the light
        var l = P[4];
        ctx.fillStyle = 'rgb(' + (128 + l * 70 | 0) + ',' + (52 + l * 46 | 0) + ',' + (30 + l * 26 | 0) + ')';
        ctx.beginPath(); ctx.arc(P[0], P[1], r, 0, 6.283); ctx.fill();
        if (r > 2) {
          ctx.fillStyle = 'rgba(255,224,190,' + (0.25 + l * 0.6).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(P[0] - r * 0.32, P[1] - r * 0.36, r * 0.38, 0, 6.283); ctx.fill();
        }
      }
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      var R = project(), cxp = W / 2, cyp = H / 2;
      // soft warm halo behind the globe
      var halo = ctx.createRadialGradient(cxp, cyp, R * 0.8, cxp, cyp, R * 1.45);
      halo.addColorStop(0, 'rgba(214,150,100,.18)'); halo.addColorStop(1, 'rgba(214,150,100,0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cxp, cyp, R * 1.45, 0, 6.283); ctx.fill();
      drawRing(R, false);
      drawEdges(true); drawNodes(true);
      // the glassy body: lit from the top left, darker towards the lower right rim
      var body = ctx.createRadialGradient(cxp - R * 0.38, cyp - R * 0.42, R * 0.05, cxp, cyp, R * 1.09);
      body.addColorStop(0, 'rgba(255,250,243,.78)');
      body.addColorStop(0.45, 'rgba(242,226,208,.55)');
      body.addColorStop(0.85, 'rgba(206,160,120,.38)');
      body.addColorStop(1, 'rgba(176,110,64,.45)');
      ctx.fillStyle = body; ctx.beginPath(); ctx.arc(cxp, cyp, R * 1.075, 0, 6.283); ctx.fill();
      ctx.strokeStyle = 'rgba(176,98,42,.22)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cxp, cyp, R * 1.075, 0, 6.283); ctx.stroke();
      drawEdges(false);
      for (var q = 0; q < pulses.length; q++) {
        var pu = pulses[q], E = edges[pu.e], S = proj[E[0]], T = proj[E[1]];
        if ((S[2] + T[2]) / 2 > 0.1) continue; // only on the front face
        var px = S[0] + (T[0] - S[0]) * pu.t, py = S[1] + (T[1] - S[1]) * pu.t;
        var g = ctx.createRadialGradient(px, py, 0, px, py, 10);
        g.addColorStop(0, 'rgba(240,150,80,.95)'); g.addColorStop(1, 'rgba(184,105,47,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, 10, 0, 6.283); ctx.fill();
      }
      drawNodes(false);
      // a soft shine on the glass
      var shine = ctx.createRadialGradient(cxp - R * 0.42, cyp - R * 0.5, 0, cxp - R * 0.42, cyp - R * 0.5, R * 0.55);
      shine.addColorStop(0, 'rgba(255,255,255,.35)'); shine.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = shine; ctx.beginPath(); ctx.arc(cxp, cyp, R * 1.07, 0, 6.283); ctx.fill();
      drawRing(R, true);
    }

    // Visitors can turn the globe: drag it with a mouse or finger, or use the arrow keys.
    // It turns whichever way it is dragged. On touch screens a swipe that starts sideways turns it
    // (and can then go any direction); a swipe that starts up or down still scrolls the page.
    var still = reduced || lowPower;
    var spinV = 0, tiltV = 0, dragging = false, lastX = 0, lastY = 0, lastT = 0, pid = null;
    canvas.removeAttribute('aria-hidden');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('tabindex', '0');
    canvas.setAttribute('aria-label', 'Copper globe. Drag it, or use the arrow keys, to turn it.');
    if (stage) stage.removeAttribute('aria-hidden');
    function nudge() { if (still) draw(); else start(); }
    canvas.addEventListener('pointerdown', function (ev) {
      if (ev.button > 0) return;
      dragging = true; pid = ev.pointerId; lastX = ev.clientX; lastY = ev.clientY; lastT = performance.now();
      spinV = 0; tiltV = 0; canvas.classList.add('is-grabbing');
      try { canvas.setPointerCapture(pid); } catch (e) {}
    });
    canvas.addEventListener('pointermove', function (ev) {
      if (!dragging || ev.pointerId !== pid) return;
      var now = performance.now(), dt = Math.max(8, now - lastT);
      var dx = ev.clientX - lastX, dy = ev.clientY - lastY, k = 3.2 / Math.max(160, W);
      turn(dx * k, dy * k);
      spinV = (dx * k) / dt; tiltV = (dy * k) / dt;
      lastX = ev.clientX; lastY = ev.clientY; lastT = now;
      nudge();
    });
    function endDrag(ev) {
      if (!dragging || (ev && ev.pointerId !== pid)) return;
      dragging = false; canvas.classList.remove('is-grabbing');
      if (performance.now() - lastT > 90) { spinV = 0; tiltV = 0; }
      if (still) { spinV = 0; tiltV = 0; }
    }
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('lostpointercapture', endDrag);
    canvas.addEventListener('keydown', function (ev) {
      var step = 0.18, used = true;
      if (ev.key === 'ArrowLeft') turn(-step, 0);
      else if (ev.key === 'ArrowRight') turn(step, 0);
      else if (ev.key === 'ArrowUp') turn(0, -step);
      else if (ev.key === 'ArrowDown') turn(0, step);
      else used = false;
      if (used) { ev.preventDefault(); nudge(); }
    });

    if (still) { draw(); canvas.classList.add('on'); return; } // one still frame, turns only when someone drags it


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
    var minStep = small ? 22 : 0;
    function frame(now) {
      if (minStep && last && now - last < minStep) { raf = running ? requestAnimationFrame(frame) : 0; return; }
      var dt = Math.min(48, now - (last || now)); last = now;
      clock += dt; sat += dt * 0.0007;
      if (!dragging) {
        // After a drag the spin carries on a little, then eases back to one turn about every 18 seconds.
        turn(dt * (0.00034 + spinV), dt * tiltV);
        spinV *= Math.pow(0.94, dt / 16); tiltV *= Math.pow(0.94, dt / 16);
        if (Math.abs(spinV) < 0.00001) spinV = 0;
        if (Math.abs(tiltV) < 0.00001) tiltV = 0;
      }
      curX += (aimX - curX) * 0.05; curY += (aimY - curY) * 0.05;
      for (var q = 0; q < pulses.length; q++) {
        pulses[q].t += dt * 0.0006;
        if (pulses[q].t > 1) { pulses[q].t = 0; pulses[q].e = (Math.random() * edges.length) | 0; }
      }
      tidy(); draw();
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
