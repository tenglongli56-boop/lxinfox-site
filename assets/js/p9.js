/* lxinfox.com — p9.js (phase 9, structure after infoxnavtech.com). No dependencies, no tracking. */
(function () {
  "use strict";
  var html = document.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)");
  var fine = matchMedia("(hover: hover) and (pointer: fine)");

  /* ---------- intro: loader -> frame expands -> copy -> fade (after infoxnavtech.com intro.js / React Bits ScrollExpand) ---------- */
  (function () {
    var dialog = document.getElementById("intro");
    if (!dialog) return;
    var KEY = "infox-intro-played:v1";
    try { if (sessionStorage.getItem(KEY) === "1") return; } catch (e) {}
    var q = function (s) { return dialog.querySelector(s); };
    var image = q(".intro__media img"), button = q(".intro__skip"), stage = q(".intro__stage"), frame = q("[data-se-frame]"),
        media = q("[data-se-media]"), scrim = q("[data-se-scrim]"), small = q("[data-se-small]"), full = q("[data-se-full]"),
        loader = q(".intro__loader"), rail = q(".intro__rail"), fill = rail && rail.querySelector("span");
    if (!fill || typeof dialog.showModal !== "function" || reduce.matches || location.hash || document.hidden || scrollY > 0) return;
    var smooth = function (a, b, p) { var t = Math.min(1, Math.max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t); };
    var interacted = false, onI = function () { interacted = true; };
    ["pointerdown", "keydown", "wheel", "touchstart"].forEach(function (t) { addEventListener(t, onI, { passive: true, once: true }); });
    var ready = Promise.race([image.decode().then(function () { return image.naturalWidth > 0; }, function () { return false; }),
      new Promise(function (r) { setTimeout(function () { r(false); }, 900); })]);
    ready.then(function (ok) {
      if (!ok || interacted || scrollY > 0 || document.hidden) return;
      var raf, progress = 0, done = false, expanded = false, fading = false, ix = 27, iy = 29, FADE = 280;
      function paint() {
        var p = smooth(0, 1, progress);
        frame.style.clipPath = "inset(" + iy * (1 - p) + "% " + ix * (1 - p) + "% round " + 14 * (1 - p) + "px)";
        media.style.transform = "scale(" + (1.28 - .28 * p) + ")";
        scrim.style.opacity = String(.36 * p);
        var out = smooth(.06, .34, progress), inn = smooth(.42, .8, progress);
        small.style.opacity = String(1 - out); small.style.transform = "translateY(" + (-10 * out) + "px)";
        full.style.opacity = String(inn); full.style.transform = "translateY(" + (12 * (1 - inn)) + "px)";
      }
      function size() {
        var w = stage.clientWidth || innerWidth, h = stage.clientHeight || innerHeight;
        var cw = Math.min(700, Math.max(300, w * .5)), ch = Math.min(h * .62, cw * .56);
        ix = (w - cw) / w * 50; iy = (h - ch) / h * 50; stage.style.setProperty("--card-w", cw + "px"); paint();
      }
      function finish() {
        if (done) return; done = true; clearTimeout(wd); cancelAnimationFrame(raf);
        if (dialog.open) dialog.close(); dialog.hidden = true; html.classList.remove("intro-lock");
        removeEventListener("resize", size);
      }
      var wd = setTimeout(finish, 3200);
      button.addEventListener("click", finish);
      dialog.addEventListener("cancel", function (e) { e.preventDefault(); finish(); });
      addEventListener("resize", size); addEventListener("pagehide", finish);
      try {
        dialog.hidden = false; dialog.showModal(); html.classList.add("intro-lock"); dialog.classList.add("is-loader-in"); size();
        try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
        rail.setAttribute("aria-valuenow", "100"); fill.style.transform = "scaleX(1)";
      } catch (e) { finish(); return; }
      var began = performance.now();
      raf = requestAnimationFrame(function step(now) {
        var el = now - began;
        if (el >= 360 && !expanded) { expanded = true; loader.classList.add("is-out"); dialog.classList.add("is-stage-in"); }
        var nx = Math.min(1, Math.max(0, (el - 580) / 600)); if (nx !== progress) { progress = nx; paint(); }
        if (el >= 1740 && !fading) { fading = true; html.classList.remove("intro-lock"); dialog.classList.add("is-done"); }
        if (el >= 1740 + FADE) finish(); else raf = requestAnimationFrame(step);
      });
    });
  })();

  /* ---------- mega menus: hover intent on desktop, click toggles on touch; product preview; application tabs ---------- */
  var items = [].slice.call(document.querySelectorAll(".nv"));
  var closeT;
  function closeAll(except) { items.forEach(function (n) { if (n !== except) n.classList.remove("open"); }); }
  var hdr = document.querySelector(".hdr");
  function openOne(n) {   // 9k: a switch between two open menus happens without the fade, so two panels never show through each other
    var sw = items.some(function (x) { return x !== n && x.classList.contains("open"); });
    if (sw && hdr) hdr.classList.add("mega-sw");
    closeAll(n); n.classList.add("open");
    if (sw && hdr) { void n.offsetWidth; requestAnimationFrame(function () { requestAnimationFrame(function () { hdr.classList.remove("mega-sw"); }); }); }
  }
  items.forEach(function (n) {
    var t = n.querySelector(".nv-t");
    n.addEventListener("mouseenter", function () { if (!fine.matches || innerWidth < 961) return; clearTimeout(closeT); openOne(n); });
    n.addEventListener("mouseleave", function () { if (!fine.matches) return; closeT = setTimeout(function () { n.classList.remove("open"); }, 160); });
    t.addEventListener("click", function (e) {
      if (innerWidth < 961 || fine.matches) return;           // touch on wide screens: first tap opens
      if (!n.classList.contains("open")) { e.preventDefault(); openOne(n); }
    });
    n.addEventListener("focusin", function () { if (innerWidth >= 961) openOne(n); });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(); });
  document.addEventListener("click", function (e) { if (!e.target.closest(".nv")) closeAll(); });
  var pmd = document.getElementById("pmdata");
  if (pmd) {
    var PM = JSON.parse(pmd.textContent), pv = document.querySelector(".pm-preview");
    var set = function (sel, v) { var el = pv.querySelector(sel); if (el) el.textContent = v; };
    document.querySelectorAll("[data-pm]").forEach(function (a) {
      a.addEventListener("mouseenter", function () {
        var d = PM[a.getAttribute("data-pm")]; if (!d) return;
        var img = pv.querySelector("[data-pm-img]"); if (d.img) img.src = d.img;
        set("[data-pm-name]", d.m); set("[data-pm-arr]", d.arr); set("[data-pm-bands]", d.bands); set("[data-pm-js]", d.js);
        set("[data-pm-pw]", d.pw); set("[data-pm-dim]", d.dim); set("[data-pm-as]", d.as); pv.querySelector("[data-pm-link]").href = d.u;
      });
    });
  }
  /* 9n: the menu pictures are lazy images, so on a slow line the first menu opened showed empty thumbnail boxes for a moment (Gemini).
     On desktop they start loading when the pointer first reaches the header or a menu gets focus, or once the page is idle after load. */
  var warmed = false;
  var warm = function () {
    if (warmed) return; warmed = true;
    document.querySelectorAll(".mega img[loading=lazy]").forEach(function (i) { i.loading = "eager"; });
    if (pmd) { try { var pd = JSON.parse(pmd.textContent); Object.keys(pd).forEach(function (k) { if (pd[k].img) (new Image()).src = pd[k].img; }); } catch (e) {} }
  };
  if (hdr && fine.matches && innerWidth >= 961) {
    hdr.addEventListener("pointerenter", warm); hdr.addEventListener("focusin", warm);
    var idle = function () { setTimeout(function () { (window.requestIdleCallback || setTimeout)(warm); }, 2500); };
    if (document.readyState === "complete") idle(); else addEventListener("load", idle);
  }
  document.querySelectorAll(".ap-tab").forEach(function (t) {
    var go = function () {
      var k = t.getAttribute("data-ap");
      document.querySelectorAll(".ap-tab").forEach(function (x) { x.classList.toggle("on", x === t); });
      document.querySelectorAll(".ap-pane").forEach(function (p) { p.classList.toggle("on", p.getAttribute("data-ap-pane") === k); });
    };
    t.addEventListener("mouseenter", go); t.addEventListener("focus", go); t.addEventListener("click", go);
  });

  /* ---------- text that lights up with scroll (statement line, why heading) ---------- */
  var lit = [].slice.call(document.querySelectorAll("[data-litline]"));
  lit.forEach(function (el) {
    var walk = function (node) {
      [].slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)(?![^\u2066]*\u2069)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            var s = document.createElement("span"); s.className = "lw"; s.textContent = w; frag.appendChild(s);
          });
          c.parentNode.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== "BR") walk(c);
      });
    };
    walk(el); el.classList.add("lit-ready");
  });

  /* ---------- circuit traces: red segments travel with scroll ---------- */
  var circ = document.querySelector(".circuit");
  var reds = circ ? [].slice.call(circ.querySelectorAll(".ct-red path")) : [];

  /* ---------- one scroll loop ---------- */
  var ticking = false;
  function onScroll() {
    ticking = false;
    var vh = innerHeight;
    lit.forEach(function (el) {
      var r = el.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return;
      var words = el.querySelectorAll(".lw"), p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (vh * .55)));
      var n = Math.round(p * words.length);
      for (var i = 0; i < words.length; i++) words[i].classList.toggle("on", i < n || reduce.matches);
    });
    if (circ) {
      var r = circ.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        var p = Math.min(1, Math.max(0, (vh - r.top) / (r.height + vh)));
        reds.forEach(function (path, i) { path.style.strokeDashoffset = String(1000 - p * 1000 * (1.1 + i * .25)); });
      }
    }
  }
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll); onScroll();

  /* ---------- click-to-cycle card stack (end of the application gallery) ---------- */
  document.querySelectorAll("[data-swap]").forEach(function (box) {
    var cards = [].slice.call(box.querySelectorAll(".swc")), cur = 0, n = box.querySelector(".swap-n em");
    var lay = function () { cards.forEach(function (c, i) { c.style.setProperty("--i", String((i - cur + cards.length) % cards.length)); }); if (n) n.textContent = ("0" + (cur + 1)).slice(-2); };
    cards.forEach(function (c) { c.addEventListener("click", function () { cur = (cur + 1) % cards.length; lay(); }); });
    lay();
  });

  /* ---------- Top link and page fade between internal pages ---------- */
  document.querySelectorAll("[data-top]").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); scrollTo({ top: 0, behavior: reduce.matches ? "auto" : "smooth" }); }); });
  if (!reduce.matches) {
    html.classList.add("pf-in");
    document.addEventListener("click", function (e) {
      var a = e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || a.target || a.hasAttribute("download")) return;
      var u = new URL(a.href, location.href);
      if (u.origin !== location.origin || /\.(pdf|zip|jpg|png|mp4)$/i.test(u.pathname) || (u.pathname === location.pathname && u.hash)) return;
      e.preventDefault(); html.classList.add("pf-out"); setTimeout(function () { location.href = a.href; }, 170);
    });
    addEventListener("pageshow", function () { html.classList.remove("pf-out"); });
  }
})();

/* ---------- phase 9 batch 2: product range filter, product views, on-this-page, sticky model bar ---------- */
(function () {
  "use strict";
  var grid = document.getElementById("prgrid");
  if (grid) {
    var cards = [].slice.call(grid.querySelectorAll(".prc")), btns = [].slice.call(document.querySelectorAll(".pr-f button")), nEl = document.querySelector("[data-prn]");
    var apply = function (f, scroll) {
      var n = 0;
      cards.forEach(function (c) {
        var ok = f === "all" || c.dataset.g === f || (f === "as" && c.dataset.as === "1") || (f === "aj" && c.dataset.as === "0" && c.dataset.g !== "mod");
        c.hidden = !ok; if (ok) n++;
      });
      btns.forEach(function (b) { var on = b.dataset.f === f; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
      if (nEl) nEl.textContent = n;
      if (scroll) { var bar = document.getElementById("prbar"); if (bar) bar.scrollIntoView({ block: "start" }); }
    };
    btns.forEach(function (b) { b.addEventListener("click", function () { apply(b.dataset.f); try { history.replaceState(null, "", b.dataset.f === "all" ? location.pathname : "#f-" + b.dataset.f); } catch (e) {} }); });
    var fromHash = function () {
      var h = location.hash.replace("#", ""), map = { "anti-jamming": "aj", "anti-spoofing": "as", "modules": "mod" };
      var f = map[h] || (h.indexOf("f-") === 0 ? h.slice(2) : "");
      if (f && btns.some(function (b) { return b.dataset.f === f; })) apply(f, true);
    };
    fromHash(); addEventListener("hashchange", fromHash);
  }
  var views = document.querySelector("[data-views]");
  if (views) {
    var vb = [].slice.call(views.querySelectorAll(".pd-vbtn button")), vs = [].slice.call(views.querySelectorAll(".pd-view"));
    vb.forEach(function (b) {
      b.addEventListener("click", function () {
        vs.forEach(function (v) { var on = v.dataset.v === b.dataset.v; v.classList.toggle("on", on); v.hidden = !on; if (on) [].forEach.call(v.querySelectorAll("img[loading=lazy]"), function (i) { i.loading = "eager"; }); });
        vb.forEach(function (x) { var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
      });
    });
  }
  var toc = document.querySelector(".pd-toc");
  if (toc && "IntersectionObserver" in window) {
    var links = [].slice.call(toc.querySelectorAll("a[href^='#']"));
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    links.forEach(function (a) { var s = document.getElementById(a.getAttribute("href").slice(1)); if (s) io.observe(s); });
  }
  var bar = document.getElementById("pdbar"), hero = document.querySelector(".pd-hero");
  if (bar && hero) {
    bar.hidden = false; document.documentElement.classList.add("pdb");   // 9n: while the bar shows, the header slides away (p9.css)
    var onS = function () { var on = hero.getBoundingClientRect().bottom < 0; bar.classList.toggle("show", on); document.documentElement.classList.toggle("pdb-on", on); };
    addEventListener("scroll", onS, { passive: true }); onS();
  }
  var chain = document.querySelector(".pd-chain");
  if (chain && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var li = [].slice.call(chain.children), i = 0, t;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        clearInterval(t);
        if (e.isIntersecting) t = setInterval(function () { li.forEach(function (x, k) { x.classList.toggle("on", k === i); }); i = (i + 1) % li.length; }, 900);
      });
    }).observe(chain);
  }
})();

/* ---------- phase 9 batch 3: technology dossier (cycling highlights, chapter indicator, pause) + beam demo ---------- */
(function () {
  "use strict";
  var X = function (s, v) { s = (window.LXT && window.LXT[s]) || s; return v ? s.replace(/\{(\w+)\}/g, function (m, k) { return v[k] === undefined ? m : v[k]; }) : s; };
  var html = document.documentElement, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var paused = reduce;
  var pb = document.querySelector("[data-pause]");
  if (pb) pb.addEventListener("click", function () {
    paused = !paused; html.classList.toggle("tc-paused", paused);
    pb.setAttribute("aria-pressed", paused ? "true" : "false"); pb.textContent = X(paused ? "Resume technical animations" : "Pause technical animations");
  });
  if ("IntersectionObserver" in window) {
    [].slice.call(document.querySelectorAll("[data-cycle]")).forEach(function (el) {
      var kids = [].slice.call(el.children), i = 0, t = null;
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          clearInterval(t);
          if (e.isIntersecting && !reduce) t = setInterval(function () {
            if (paused) return;
            kids.forEach(function (k, n) { k.classList.toggle("on", n === i); }); i = (i + 1) % kids.length;
          }, 1100);
        });
      }).observe(el);
    });
    var ind = document.querySelector(".tc-ind"), dos = document.getElementById("dossier");
    if (ind && dos) {
      var nEl = ind.querySelector("[data-ind-n]"), tEl = ind.querySelector("[data-ind-t]"), chs = [].slice.call(dos.querySelectorAll(".tc-ch")), tot = chs.length;
      var chIO = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { nEl.textContent = e.target.dataset.ch + "/" + (tot < 10 ? "0" : "") + tot; tEl.textContent = e.target.dataset.chn; } });
      }, { rootMargin: "-45% 0px -50% 0px" });
      chs.forEach(function (s) { chIO.observe(s); });
      new IntersectionObserver(function (es) { es.forEach(function (e) { ind.classList.toggle("show", e.isIntersecting); }); }, { rootMargin: "-40% 0px -40% 0px" }).observe(dos);
    }
  }

  /* beam demo: N-element half-wavelength line array, desired 0 deg, one interferer; adaptive = projection null (illustration) */
  var fig = document.querySelector("[data-beam]");
  if (!fig) return;
  var svg = fig.querySelector("svg"), path = fig.querySelector(".beam-p"), src = fig.querySelector(".beam-src circle"), ray = fig.querySelector(".beam-ray");
  var N = +fig.dataset.n || 8, cx = 200, cy = 210, R = 185, mode = "adaptive", ang = 40, dir = 1, auto = !reduce, drag = false;
  var bs = fig.querySelector("[data-bs]"), bn = fig.querySelector("[data-bn]");
  var g = fig.querySelector(".beam-grid"), gh = "";
  [0.25, 0.5, 0.75, 1].forEach(function (r) { gh += '<path d="M' + (cx - R * r) + " " + cy + " A" + R * r + " " + R * r + " 0 0 1 " + (cx + R * r) + " " + cy + '"/>'; });
  [-60, -30, 0, 30, 60].forEach(function (a) { var t = a * Math.PI / 180; gh += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + R * Math.sin(t)) + '" y2="' + (cy - R * Math.cos(t)) + '"/>'; });
  g.innerHTML = gh + '<line x1="' + (cx - R) + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '"/>';
  function sv(t) { var s = Math.sin(t * Math.PI / 180), re = [], im = []; for (var k = 0; k < N; k++) { re.push(Math.cos(Math.PI * k * s)); im.push(Math.sin(Math.PI * k * s)); } return [re, im]; }
  function draw() {
    var ai = sv(ang), wr = [], wi = [], k;
    for (k = 0; k < N; k++) { wr.push(1 / N); wi.push(0); }
    if (mode === "adaptive") {           // w = w0 - a_i (a_i^H w0)/N
      var pr = 0, pi = 0; for (k = 0; k < N; k++) { pr += ai[0][k] / N; pi -= ai[1][k] / N; }   // a^H w0 (w0 real)
      pr /= N; pi /= N;
      for (k = 0; k < N; k++) { wr[k] -= ai[0][k] * pr - ai[1][k] * pi; wi[k] -= ai[0][k] * pi + ai[1][k] * pr; }
    }
    var d = "";
    for (var t = -90; t <= 90; t += 1) {
      var a = sv(t), r = 0, im2 = 0;
      for (k = 0; k < N; k++) { r += wr[k] * a[0][k] + wi[k] * a[1][k]; im2 += wr[k] * a[1][k] - wi[k] * a[0][k]; }
      var db = 20 * Math.log10(Math.max(1e-6, Math.sqrt(r * r + im2 * im2))), m = Math.max(0, (db + 40) / 40), th = t * Math.PI / 180;
      d += (t === -90 ? "M" : "L") + (cx + R * m * Math.sin(th)).toFixed(1) + " " + (cy - R * m * Math.cos(th)).toFixed(1) + " ";
    }
    path.setAttribute("d", d + "Z");
    var th2 = ang * Math.PI / 180, sx = cx + (R - 10) * Math.sin(th2), sy = cy - (R - 10) * Math.cos(th2);
    src.setAttribute("cx", sx); src.setAttribute("cy", sy); ray.setAttribute("x2", sx); ray.setAttribute("y2", sy);
    bn.textContent = mode === "adaptive" ? X("Toward interference ({a}°)", {a: Math.round(ang)}) : X("None (fixed pattern)");
    bs.textContent = X(auto ? "Auto sweep" : (drag ? "Dragging" : "Manual"));
  }
  function tick() { if (auto) { ang += dir * 0.35; if (ang > 75 || ang < -75) dir = -dir; if (Math.abs(ang) < 12) ang += dir * 24; draw(); } requestAnimationFrame(tick); }
  function setAng(e) { var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * 400 / r.width - cx, y = cy - (e.clientY - r.top) * 230 / r.height; ang = Math.max(-85, Math.min(85, Math.atan2(x, Math.max(1, y)) * 180 / Math.PI)); draw(); }
  svg.addEventListener("pointerdown", function (e) { drag = true; auto = false; svg.setPointerCapture(e.pointerId); setAng(e); });
  svg.addEventListener("pointermove", function (e) { if (drag) setAng(e); });
  svg.addEventListener("pointerup", function () { drag = false; draw(); });
  svg.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { auto = false; ang = Math.max(-85, Math.min(85, ang + (e.key === "ArrowLeft" ? -3 : 3))); draw(); e.preventDefault(); } });
  [].slice.call(fig.querySelectorAll("[data-mode]")).forEach(function (b, _i, all) {
    b.addEventListener("click", function () { mode = b.dataset.mode; all.forEach(function (x) { var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); }); draw(); });
  });
  var pz = fig.querySelector("[data-bpause]"); pz.addEventListener("click", function () { auto = !auto; pz.textContent = X(auto ? "Pause motion" : "Resume motion"); draw(); });
  fig.querySelector("[data-breset]").addEventListener("click", function () { ang = 40; mode = "adaptive"; fig.querySelector('[data-mode="adaptive"]').click(); draw(); });
  if (reduce) pz.textContent = X("Resume motion");
  draw(); requestAnimationFrame(tick);
})();

/* ---------- phase 9 batch 4: "Talk to an engineer" call request -> WhatsApp with the text filled in (no data stored) ---------- */
(function () {
  "use strict";
  var X = function (s, v) { s = (window.LXT && window.LXT[s]) || s; return v ? s.replace(/\{(\w+)\}/g, function (m, k) { return v[k] === undefined ? m : v[k]; }) : s; };
  var f = document.getElementById("callreq");
  if (!f) return;
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var em = f.elements.cemail, tm = f.elements.ctime;
    // 9p: email optional (the request comes from the visitor's own WhatsApp); only a mistyped address is flagged
    if (em.value && !em.checkValidity()) { em.focus(); em.setAttribute("aria-invalid", "true"); return; }
    em.removeAttribute("aria-invalid");
    var txt = X("Hello INFOX, please call me to discuss a project.") + (em.value ? X(" Email: {x}.", {x: em.value}) : "") + (tm.value ? X(" Preferred time: {x}.", {x: tm.value}) : "");
    window.open("https://wa.me/" + f.dataset.wa + "?text=" + encodeURIComponent(window.lxRef ? window.lxRef(txt) : txt), "_blank", "noopener");
  });
})();

/* 9s: photos and videos: no context menu or drag-to-save (Owner 2026-12-20). Search engines read the files from the sitemaps. */
document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('video, img, picture, .pd-views, .gallery')) e.preventDefault(); });
document.addEventListener('dragstart', function (e) { if (e.target.closest && e.target.closest('video, img')) e.preventDefault(); });


/* 9zu: close the language menu on an outside click or Escape */
(function(){var d=document.querySelector("details.lang");if(!d)return;document.addEventListener("click",function(e){if(!d.contains(e.target))d.open=false});document.addEventListener("keydown",function(e){if(e.key==="Escape"&&d.open){d.open=false;d.querySelector("summary").focus()}})})();

/* 9zu: phones: say that a wide table scrolls sideways */
(function(){if(innerWidth>760)return;var t={en:"Swipe the table sideways to see all columns.",ru:"Прокрутите таблицу вбок, чтобы увидеть все столбцы.",ar:"اسحب الجدول جانبيًا لعرض جميع الأعمدة.",tr:"Tüm sütunları görmek için tabloyu yana kaydırın."}[(document.documentElement.lang||"en").slice(0,2)];if(!t)return;document.querySelectorAll("main .tbl-wrap").forEach(function(w){if(w.clientWidth&&w.scrollWidth-w.clientWidth>24){var p=document.createElement("p");p.className="note tbl-hint";p.textContent=t;w.parentNode.insertBefore(p,w)}})})();
