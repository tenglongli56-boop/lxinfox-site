/* Phase 8: motion and interaction modelled on infoxnavtech.com.
   Everything here is progressive: without JS, or with reduced motion, the page is complete and static. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var wide = window.matchMedia("(min-width: 901px)").matches;
  function webgl() { try { var c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } }

  /* ---- announcement bar: dismiss for this browser ---- */
  var ann = document.getElementById("ann");
  if (ann) {
    var key = "lx-ann:" + (ann.getAttribute("data-key") || "1");
    try { if (localStorage.getItem(key) === "1") ann.remove(); } catch (e) {}
    var until = Date.parse(ann.getAttribute("data-until") || "");   // 9j: the bar also expires without a rebuild
    if (until && Date.now() > until) ann.remove();
    var x = document.getElementById("ann-x");
    if (x) x.addEventListener("click", function () { try { localStorage.setItem(key, "1"); } catch (e) {} ann.remove(); });
  }

  /* ---- scroll progress (red hairline at the top) ---- */
  var bar = document.querySelector(".sprog span");
  if (bar) {
    var q = 0;
    var upd = function () { q = 0; var h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, scrollY / h) : 0) + ")"; };
    addEventListener("scroll", function () { if (!q) q = requestAnimationFrame(upd); }, {passive: true});
    upd();
  }

  /* ---- hero star field: drifting points that move away from the pointer ---- */
  var cv = document.querySelector(".hero canvas.stars");
  if (cv && !reduce) {
    var ctx = cv.getContext("2d"), hero = cv.parentNode, W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 1.5);
    var N = wide ? 380 : 140, P = [], mx = -9999, my = -9999, on = true, raf = 0;
    var COLS = ["157,180,216", "92,123,168", "216,226,240"];
    function size() { var r = hero.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size();
    for (var i = 0; i < N; i++) P.push({x: Math.random() * W, y: Math.random() * H, z: .3 + Math.random() * .7, ph: Math.random() * 6.28, c: COLS[i % 3], ox: 0, oy: 0});
    addEventListener("resize", size);
    hero.addEventListener("pointermove", function (e) { var r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    hero.addEventListener("pointerleave", function () { mx = my = -9999; });
    function tick(t) {
      raf = 0; ctx.clearRect(0, 0, W, H);
      for (var k = 0; k < N; k++) {
        var p = P[k];
        p.x -= .08 * p.z; if (p.x < -4) { p.x = W + 4; p.y = Math.random() * H; }
        var dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy, R = 150;
        if (d2 < R * R) { var d = Math.sqrt(d2) || 1, f = (1 - d / R) * 26 * p.z; p.ox += (dx / d * f - p.ox) * .12; p.oy += (dy / d * f - p.oy) * .12; }
        else { p.ox *= .94; p.oy *= .94; }
        var a = (.35 + .45 * Math.sin(t / 650 + p.ph)) * p.z;
        ctx.fillStyle = "rgba(" + p.c + "," + a.toFixed(3) + ")";
        ctx.fillRect(p.x + p.ox, p.y + p.oy, 1.6 * p.z, 1.6 * p.z);
      }
      if (on && !document.hidden) raf = requestAnimationFrame(tick);
    }
    new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on && !raf) raf = requestAnimationFrame(tick); }).observe(hero);
    document.addEventListener("visibilitychange", function () { if (!document.hidden && on && !raf) raf = requestAnimationFrame(tick); });
    raf = requestAnimationFrame(tick);
  }

  /* ---- count-up for the big numbers (phase 9j) ----
     The text in the page never changes: the running number is drawn by CSS (a registered <integer> property feeding a ::after counter),
     so a screen reader, a crawler or an AI agent reading the page mid-animation still gets "300", not "166". Ranges (4–32) are not animated.
     Without CSS.registerProperty the numbers simply stay static. */
  var counts = document.querySelectorAll("[data-count]"), cnOK = false;
  if (counts.length && !reduce && "IntersectionObserver" in window && window.CSS && CSS.registerProperty) {
    try { CSS.registerProperty({name: "--cn", syntax: "<integer>", inherits: false, initialValue: "0"}); cnOK = true; } catch (e) { cnOK = /already|registered/i.test(String(e)); }
  }
  if (cnOK) {
    var run = function (el) {
      var B = parseInt(el.getAttribute("data-count"), 10);
      if (!(B > 0) || el.textContent.trim() !== String(B)) return;
      el.style.setProperty("--cnc", getComputedStyle(el).color);
      el.style.setProperty("--cn", "0"); el.classList.add("cnt-run");
      void el.offsetWidth;
      el.style.setProperty("--cn", String(B));
      setTimeout(function () { el.classList.remove("cnt-run"); el.style.removeProperty("--cn"); el.style.removeProperty("--cnc"); }, 1700);
    };
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); run(e.target); } }); }, {threshold: .35});
    counts.forEach(function (el) { io.observe(el); });
  }

  /* ---- headings: words brighten as they come into view ---- */
  var heads = document.querySelectorAll(".sec h2.xl");
  if (heads.length && !reduce && "IntersectionObserver" in window) {
    var hio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { hio.unobserve(e.target); e.target.classList.add("rv-on"); } }); }, {threshold: .4});
    heads.forEach(function (h) {
      if (h.getBoundingClientRect().top < innerHeight * .9) return;   // already on screen: leave it alone
      var n = 0;
      (function wrap(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (c) {
          if (c.nodeType === 3 && c.textContent.trim()) {
            var frag = document.createDocumentFragment();
            c.textContent.split(/(\s+)(?![^\u2066]*\u2069)/).forEach(function (w) {
              if (!w.trim()) { frag.appendChild(document.createTextNode(w)); return; }
              var s = document.createElement("span"); s.className = "rv"; s.style.transitionDelay = (n++ * 45) + "ms"; s.textContent = w; frag.appendChild(s);
            });
            c.parentNode.replaceChild(frag, c);
          } else if (c.nodeType === 1 && c.tagName !== "BR") wrap(c);
        });
      })(h);
      h.classList.add("rv-arm"); hio.observe(h);
    });
  }

  /* ---- how-it-works figures: cards slide in, then the drawings animate ---- */
  var steps = document.querySelector(".steps4.figs");
  if (steps) {
    if (reduce || !("IntersectionObserver" in window)) steps.classList.add("is-live");
    else {
      if (steps.getBoundingClientRect().top > innerHeight * .92) steps.setAttribute("data-armed", "");
      var sio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { sio.disconnect(); requestAnimationFrame(function () { steps.classList.add("is-live"); }); } }, {threshold: .2});
      sio.observe(steps);
    }
  }

  /* ---- applications: a plain swipe strip (phase 9i). Arrows page through it; counter and progress follow the strip's own scroll. ---- */
  var gal = document.querySelector(".appgal");
  if (gal) {
    var view = gal.querySelector(".appgal-view"), track = gal.querySelector(".appgal-track"), prog = gal.querySelector(".appgal-prog span"), cur = gal.querySelector(".appgal-cur");
    var cards = [].slice.call(track.children), btns = [].slice.call(gal.querySelectorAll("[data-ag]")), gq = 0;
    var pad = function (n) { return n < 10 ? "0" + n : "" + n; };
    gal.classList.add("is-strip");
    var rtl = getComputedStyle(view).direction === "rtl", pad0 = function () { return parseFloat(getComputedStyle(view)[rtl ? "scrollPaddingRight" : "scrollPaddingLeft"]) || 0; };   // 9zx: Arabic runs from the right
    var off = function (c) { var a = view.getBoundingClientRect(), b = c.getBoundingClientRect(); return rtl ? a.right - pad0() - b.right : b.left - a.left - pad0(); };
    var upd = function () {
      gq = 0;
      var max = view.scrollWidth - view.clientWidth, x = Math.abs(view.scrollLeft), p = max > 0 ? Math.min(1, x / max) : 1;
      if (prog) prog.style.transform = "scaleX(" + Math.max(.04, p) + ")";
      var i = 0;
      cards.forEach(function (c, k) { if (off(c) <= 8) i = k; });
      if (p > .995) i = cards.length - 1;
      if (cur) cur.textContent = pad(i + 1);
      btns.forEach(function (bt) { bt.disabled = +bt.getAttribute("data-ag") < 0 ? x < 4 : x > max - 4; });
    };
    btns.forEach(function (bt) {
      bt.addEventListener("click", function () {   // jump to a card, about half the visible cards per click (cards differ in width)
        var dir = +bt.getAttribute("data-ag"), i = 0;
        cards.forEach(function (c, k) { if (off(c) <= 8) i = k; });
        var n = Math.max(1, Math.floor(view.clientWidth / cards[0].getBoundingClientRect().width / 2));
        var t = Math.max(0, Math.min(cards.length - 1, i + dir * n));
        view.scrollBy({left: (rtl ? -1 : 1) * off(cards[t]), behavior: reduce ? "auto" : "smooth"});
      });
    });
    view.addEventListener("scroll", function () { if (!gq) gq = requestAnimationFrame(upd); }, {passive: true});
    addEventListener("resize", upd); addEventListener("load", upd); upd();
  }

  /* ---- footer: interactive CRPA test cell (desktop, WebGL, loaded near the footer) ---- */
  var scene = document.querySelector("[data-scene]");
  if (scene && wide && fine && !reduce && "IntersectionObserver" in window && webgl()) {
    if (scene.closest(".ftr")) scene.closest(".ftr").classList.add("scene-ok");   // 9n: the footer keeps its 5th column only when the scene will load
    var fio = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      fio.disconnect();
      var fr = document.createElement("iframe");
      fr.src = scene.getAttribute("data-src"); fr.title = (window.LXT || {})["Interactive CRPA test cell, for illustration"] || "Interactive CRPA test cell, for illustration"; fr.loading = "eager";
      scene.appendChild(fr); scene.classList.add("live");
    }, {rootMargin: "300px"});
    fio.observe(scene);
  }
})();
