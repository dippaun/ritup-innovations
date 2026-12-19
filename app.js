/* =========================================================
   RITUP INNOVATIONS — interactions & generative cosmos
   ========================================================= */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  /* ---------------- Cinematic opening (~1.3s, never traps) ---------------- */
  var intro = document.getElementById('intro');
  function finishIntro() {
    doc.classList.add('is-ready');
    if (!intro || intro.classList.contains('is-done')) return;
    intro.classList.add('is-done');
    setTimeout(function () { intro.classList.add('is-gone'); }, 1100);
  }
  if (reduceMotion) {
    finishIntro();
  } else {
    // Curtains lift at ~1.3s after load; hard fallback guarantees release.
    window.addEventListener('load', function () { setTimeout(finishIntro, 1250); });
    setTimeout(finishIntro, 2400);
  }

  /* ---------------- Generative cosmos canvas ---------------- */
  var canvas = document.getElementById('cosmos');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = 1;
    var stars = [], dust = [], orbits = [];
    var pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: false };
    var scrollP = 0, targetScrollP = 0;
    var t0 = performance.now();
    var running = true;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr);
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    }

    function build() {
      var area = W * H;
      var small = W < 700;
      var nStars = Math.round(clamp(area / (small ? 9000 : 6500), 70, 260));
      var nDust = Math.round(clamp(area / (small ? 26000 : 16000), 24, 110));
      stars = [];
      for (var i = 0; i < nStars; i++) {
        stars.push({
          x: Math.random(), y: Math.random(),
          r: Math.random() * 1.1 + 0.25,
          d: Math.random() * 0.8 + 0.2,          // depth
          tw: Math.random() * Math.PI * 2,
          ts: Math.random() * 0.9 + 0.3,
          gold: Math.random() < 0.22
        });
      }
      dust = [];
      for (var j = 0; j < nDust; j++) {
        dust.push({
          a: Math.random() * Math.PI * 2,
          rad: Math.pow(Math.random(), 0.6),
          sp: (Math.random() * 0.06 + 0.02) * (Math.random() < 0.5 ? 1 : -1),
          r: Math.random() * 1.4 + 0.4,
          ecc: 0.42 + Math.random() * 0.18,
          tilt: (Math.random() - 0.5) * 0.5,
          gold: Math.random() < 0.7
        });
      }
      orbits = [
        { rx: 0.46, ry: 0.17, rot: -0.38, sp: 0.018 },
        { rx: 0.62, ry: 0.24, rot: -0.30, sp: -0.012 },
        { rx: 0.80, ry: 0.33, rot: -0.22, sp: 0.008 }
      ];
    }

    function drawSingularity(cx, cy, time, scale) {
      var R = Math.min(W, H) * 0.42 * scale;
      // volumetric glow
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.6);
      g.addColorStop(0, 'rgba(243,220,155,0.16)');
      g.addColorStop(0.18, 'rgba(217,182,107,0.07)');
      g.addColorStop(0.55, 'rgba(120,130,160,0.025)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - R * 1.6, cy - R * 1.6, R * 3.2, R * 3.2);

      // orbital rings
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var k = 0; k < orbits.length; k++) {
        var o = orbits[k];
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(o.rot + Math.sin(time * 0.05 + k) * 0.03);
        ctx.beginPath();
        ctx.ellipse(0, 0, R * o.rx * 2.0, R * o.ry * 2.0, 0, 0, Math.PI * 2);
        var lg = ctx.createLinearGradient(-R, 0, R, 0);
        lg.addColorStop(0, 'rgba(217,182,107,0)');
        lg.addColorStop(0.5, 'rgba(232,236,242,' + (0.10 - k * 0.02) + ')');
        lg.addColorStop(1, 'rgba(217,182,107,0)');
        ctx.strokeStyle = lg;
        ctx.lineWidth = 1;
        ctx.stroke();
        // travelling light on ring
        var ang = time * o.sp * 6 + k * 2;
        var px = Math.cos(ang) * R * o.rx * 2.0, py = Math.sin(ang) * R * o.ry * 2.0;
        var pg = ctx.createRadialGradient(px, py, 0, px, py, 10);
        pg.addColorStop(0, 'rgba(255,244,214,0.9)');
        pg.addColorStop(1, 'rgba(217,182,107,0)');
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.arc(px, py, 10, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // golden dust orbiting the singularity
      for (var d = 0; d < dust.length; d++) {
        var p = dust[d];
        var a = p.a + time * p.sp;
        var rr = (0.12 + p.rad * 0.95) * R * 1.7;
        var ex = Math.cos(a) * rr, ey = Math.sin(a) * rr * p.ecc;
        var rot = -0.32 + p.tilt;
        var x = cx + ex * Math.cos(rot) - ey * Math.sin(rot);
        var y = cy + ex * Math.sin(rot) + ey * Math.cos(rot);
        var depth = (Math.sin(a) + 1) / 2; // front/back
        var alpha = 0.18 + depth * 0.6;
        var size = p.r * (0.6 + depth * 0.8);
        ctx.fillStyle = p.gold ? 'rgba(243,220,155,' + alpha + ')' : 'rgba(232,236,242,' + alpha * 0.8 + ')';
        ctx.beginPath(); ctx.arc(x, y, size, 0, Math.PI * 2); ctx.fill();
      }

      // core
      var core = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.16);
      core.addColorStop(0, 'rgba(255,250,235,0.55)');
      core.addColorStop(0.25, 'rgba(243,220,155,0.28)');
      core.addColorStop(1, 'rgba(217,182,107,0)');
      ctx.fillStyle = core;
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.16, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function frame(now) {
      if (!running) return;
      var time = (now - t0) / 1000;
      if (reduceMotion) time = 0;
      pointer.x = lerp(pointer.x, pointer.tx, 0.05);
      pointer.y = lerp(pointer.y, pointer.ty, 0.05);
      scrollP = lerp(scrollP, targetScrollP, 0.08);

      ctx.clearRect(0, 0, W, H);

      // deep atmospheric base
      var base = ctx.createRadialGradient(W * 0.5, H * 0.35, 0, W * 0.5, H * 0.5, Math.max(W, H) * 0.8);
      base.addColorStop(0, 'rgba(16,16,24,0.55)');
      base.addColorStop(1, 'rgba(4,4,6,0)');
      ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);

      var ox = (pointer.x - 0.5), oy = (pointer.y - 0.5);

      // starfield with parallax + gentle drift; scroll shifts depth
      var linkPts = [];
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var drift = reduceMotion ? 0 : time * 0.004 * s.d;
        var sx = ((s.x + drift) % 1) * W - ox * 40 * s.d;
        var sy = ((s.y - scrollP * 0.35 * s.d) % 1 + 1) % 1 * H - oy * 30 * s.d;
        var tw = reduceMotion ? 0.8 : 0.55 + 0.45 * Math.sin(time * s.ts + s.tw);
        var al = (0.25 + s.d * 0.55) * tw;
        ctx.fillStyle = s.gold ? 'rgba(243,220,155,' + al + ')' : 'rgba(232,236,242,' + al + ')';
        ctx.beginPath(); ctx.arc(sx, sy, s.r * (0.7 + s.d * 0.5), 0, Math.PI * 2); ctx.fill();
        if (s.d > 0.62) linkPts.push([sx, sy, s.gold]);
      }

      // constellation links between nearer stars
      var maxD = W < 700 ? 90 : 130;
      ctx.lineWidth = 0.6;
      for (var a = 0; a < linkPts.length; a++) {
        for (var b = a + 1; b < linkPts.length; b++) {
          var dx = linkPts[a][0] - linkPts[b][0], dy = linkPts[a][1] - linkPts[b][1];
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < maxD) {
            var la = (1 - dist / maxD) * 0.16;
            ctx.strokeStyle = (linkPts[a][2] || linkPts[b][2]) ? 'rgba(217,182,107,' + la + ')' : 'rgba(200,208,222,' + la * 0.8 + ')';
            ctx.beginPath(); ctx.moveTo(linkPts[a][0], linkPts[a][1]); ctx.lineTo(linkPts[b][0], linkPts[b][1]); ctx.stroke();
          }
        }
      }

      // pointer constellation: links near cursor
      if (pointer.active && finePointer) {
        var mx = pointer.x * W, my = pointer.y * H;
        for (var c = 0; c < linkPts.length; c++) {
          var ddx = linkPts[c][0] - mx, ddy = linkPts[c][1] - my;
          var dd = Math.sqrt(ddx * ddx + ddy * ddy);
          if (dd < 180) {
            ctx.strokeStyle = 'rgba(243,220,155,' + (1 - dd / 180) * 0.28 + ')';
            ctx.beginPath(); ctx.moveTo(linkPts[c][0], linkPts[c][1]); ctx.lineTo(mx, my); ctx.stroke();
          }
        }
      }

      // singularity: sits right-of-centre in hero, drifts upward & shrinks as we scroll
      var heroPresence = 1 - clamp(scrollP * 2.2, 0, 0.85);
      var cx = W * (W < 700 ? 0.5 : 0.74) + ox * 30;
      var cy = H * (W < 700 ? 0.30 : 0.46) - scrollP * H * 0.9 + oy * 20;
      drawSingularity(cx, cy, time, (W < 700 ? 0.8 : 1) * (0.6 + heroPresence * 0.4));

      // second, faint singularity rising near the end of the page
      if (scrollP > 0.55) {
        var k2 = clamp((scrollP - 0.55) / 0.45, 0, 1);
        ctx.save(); ctx.globalAlpha = k2 * 0.8;
        drawSingularity(W * 0.5 - ox * 20, H * (1.25 - k2 * 0.55), -time * 0.7, 1.1);
        ctx.restore();
      }

      if (!reduceMotion) requestAnimationFrame(frame);
    }

    function updateScroll() {
      var max = Math.max(1, doc.scrollHeight - window.innerHeight);
      targetScrollP = clamp(window.scrollY / max, 0, 1);
    }

    window.addEventListener('resize', function () { resize(); if (reduceMotion) frame(performance.now()); });
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('pointermove', function (e) {
      pointer.tx = e.clientX / W; pointer.ty = e.clientY / H; pointer.active = true;
    }, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (reduceMotion) return;
      if (document.hidden) { running = false; }
      else if (!running) { running = true; requestAnimationFrame(frame); }
    });

    resize(); updateScroll();
    requestAnimationFrame(frame);
  }

  /* ---------------- Nav state, progress, active link ---------------- */
  var nav = document.getElementById('nav');
  var bar = document.getElementById('progressBar');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__links a'));
  var sections = navLinks.map(function (l) { return document.querySelector(l.getAttribute('href')); });

  function onScrollUI() {
    var y = window.scrollY;
    if (nav) nav.classList.toggle('is-scrolled', y > 24);
    if (bar) {
      var max = Math.max(1, doc.scrollHeight - window.innerHeight);
      bar.style.width = (clamp(y / max, 0, 1) * 100) + '%';
    }
    var current = -1;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i] && sections[i].getBoundingClientRect().top <= window.innerHeight * 0.4) current = i;
    }
    navLinks.forEach(function (l, i) { l.classList.toggle('is-active', i === current); });
  }
  window.addEventListener('scroll', onScrollUI, { passive: true });
  window.addEventListener('resize', onScrollUI);
  onScrollUI();

  /* ---------------- Mobile menu ---------------- */
  var toggle = document.getElementById('navToggle');
  var menu = document.getElementById('mobileMenu');
  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.classList.toggle('locked', open);
  }
  if (toggle) toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  if (menu) menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });

  /* ---------------- Scroll reveals ---------------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) {
      // Hero reveals wait for the curtain, others observe
      if (el.closest('.hero')) return;
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }
  // Hero copy reveals after intro
  var heroReveals = document.querySelectorAll('.hero .reveal');
  var heroObserver = new MutationObserver(function () {
    if (doc.classList.contains('is-ready')) {
      heroReveals.forEach(function (el) { el.classList.add('is-in'); });
      heroObserver.disconnect();
    }
  });
  heroObserver.observe(doc, { attributes: true, attributeFilter: ['class'] });
  if (doc.classList.contains('is-ready')) heroReveals.forEach(function (el) { el.classList.add('is-in'); });

  /* ---------------- Kinetic manifesto typography ---------------- */
  var kinetic = document.getElementById('kinetic');
  var words = [];
  if (kinetic) {
    var splitNode = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w'; w.textContent = part;
            frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          if (child.classList.contains('gold-text')) {
            var wrap = document.createElement('span'); wrap.className = 'w';
            child.parentNode.replaceChild(wrap, child); wrap.appendChild(child);
          } else {
            splitNode(child);
          }
        }
      });
    };
    splitNode(kinetic);
    words = Array.prototype.slice.call(kinetic.querySelectorAll('.w'));
  }
  function updateKinetic() {
    if (!words.length || reduceMotion) return;
    var rect = kinetic.getBoundingClientRect();
    var vh = window.innerHeight;
    var start = vh * 0.85, end = vh * 0.35;
    var p = clamp((start - rect.top) / (start - end + rect.height * 0.5), 0, 1);
    var lit = Math.round(p * (words.length + 2));
    words.forEach(function (w, i) { w.classList.toggle('is-lit', i < lit); });
  }

  /* ---------------- Parallax ---------------- */
  var parallaxEls = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  function updateParallax() {
    if (reduceMotion) return;
    var vh = window.innerHeight;
    parallaxEls.forEach(function (el) {
      var speed = parseFloat(el.getAttribute('data-parallax')) || 0;
      var r = el.getBoundingClientRect();
      var offset = (r.top + r.height / 2 - vh / 2) * -speed;
      if (el.classList.contains('hero__emblem')) offset = window.scrollY * speed;
      el.style.transform = 'translate3d(0,' + offset.toFixed(2) + 'px,0)';
    });
  }
  var ticking = false;
  function onScrollFx() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { updateKinetic(); updateParallax(); ticking = false; });
  }
  window.addEventListener('scroll', onScrollFx, { passive: true });
  window.addEventListener('resize', onScrollFx);
  onScrollFx();

  /* ---------------- Card spotlight borders ---------------- */
  document.querySelectorAll('.card').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------------- Magnetic buttons + custom cursor (desktop) ---------------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('.magnetic').forEach(function (btn) {
      var strength = 0.28;
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - (r.left + r.width / 2)) * strength;
        var y = (e.clientY - (r.top + r.height / 2)) * strength;
        btn.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });

    var cursor = document.getElementById('cursor');
    if (cursor) {
      var dot = cursor.querySelector('.cursor__dot');
      var ring = cursor.querySelector('.cursor__ring');
      var cx = -100, cy = -100, rx = -100, ry = -100, shown = false;
      document.body.classList.add('has-cursor');
      window.addEventListener('pointermove', function (e) {
        cx = e.clientX; cy = e.clientY;
        if (!shown) { shown = true; rx = cx; ry = cy; cursor.classList.add('is-on'); }
        var t = e.target;
        cursor.classList.toggle('is-hover', !!(t && t.closest && t.closest('a,button,.card')));
      }, { passive: true });
      document.addEventListener('mouseleave', function () { cursor.classList.remove('is-on'); shown = false; });
      (function loop() {
        rx = lerp(rx, cx, 0.16); ry = lerp(ry, cy, 0.16);
        dot.style.left = cx + 'px'; dot.style.top = cy + 'px';
        ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
        requestAnimationFrame(loop);
      })();
    }
  }

  /* ---------------- Contact modal ---------------- */
  var modal = document.getElementById('modal');
  var lastFocus = null;
  function openModal() {
    if (!modal) return;
    setMenu(false);
    lastFocus = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('locked');
    var closeBtn = modal.querySelector('.modal__close');
    if (closeBtn) setTimeout(function () { closeBtn.focus(); }, 60);
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.querySelectorAll('[data-open-modal]').forEach(function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); openModal(); });
  });
  if (modal) modal.querySelectorAll('[data-close-modal]').forEach(function (el) { el.addEventListener('click', closeModal); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (modal && modal.classList.contains('is-open')) closeModal();
      else setMenu(false);
    }
    if (e.key === 'Tab' && modal && modal.classList.contains('is-open')) {
      var f = modal.querySelectorAll('a[href],button:not([disabled])');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  var copyBtn = document.getElementById('copyEmail');
  var copyStatus = document.getElementById('copyStatus');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    var email = 'founders@ritupinnovations.com';
    var done = function () { if (copyStatus) copyStatus.textContent = 'Email copied to clipboard.'; };
    var fail = function () { if (copyStatus) copyStatus.textContent = email; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(email).then(done, fail);
    else fail();
  });
})();
