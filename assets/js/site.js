/* lxinfox.com — site.js (no dependencies, no tracking) */
(function () {
  var WA = "8618166126621", MAIL = "litenglong@lxinfox.com";
  var wa = function (t) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(t); };
  var X = function (s, v) { s = (window.LXT && window.LXT[s]) || s; return v ? s.replace(/\{(\w+)\}/g, function (m, k) { return v[k] === undefined ? m : v[k]; }) : s; };   // 9zx: text in the language of the page (i18n-xx.js)
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  // 9zh: where the visit came from (video, social post, search), so an enquiry can be traced to it. First page of the visit only: utm_* or the
  // referring site, plus the landing page. Kept in sessionStorage (gone when the tab closes); in Europe nothing is stored and only the
  // current page's own address is used. Added to the request form and, as a short code, to the WhatsApp text the visitor can edit.
  var SRC = (function () {
    var q = function (n) { return (new URLSearchParams(location.search).get(n) || "").toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 40); };
    var host = "", keep = true, old = null, now = null;
    try { host = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : ""; } catch (e) {}
    var inside = host === location.hostname.replace(/^www\./, "");
    try { keep = !/^(Europe|Atlantic|Arctic)\//.test(Intl.DateTimeFormat().resolvedOptions().timeZone) && !/^Asia\/(Nicosia|Famagusta)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (e) { keep = false; }
    try { old = keep ? JSON.parse(sessionStorage.getItem("lx_src") || "null") : null; } catch (e) {}
    var us = q("utm_source");
    if (us || (!inside && (host || location.pathname === "/watch/"))) now = {s: us || host || "watch", m: q("utm_medium"), c: q("utm_campaign"), p: location.pathname};
    var r = us ? now : (old || now);
    if (keep && r && r !== old) { try { sessionStorage.setItem("lx_src", JSON.stringify(r)); } catch (e) {} }
    return r;
  })();
  var CODE = (function () {
    if (!SRC) return "";
    var L = [[/youtu/, "yt"], [/linkedin|lnkd/, "li"], [/facebook|^fb/, "fb"], [/instagram/, "ig"], [/tiktok/, "tt"], [/^x$|(^|\.)x\.com$|twitter|^t\.co$/, "x"], [/^vk$|(^|\.)vk\.(com|ru)$/, "vk"], [/^pdf$/, "pdf"], [/^watch$/, "watch"],
      [/gemini/, "gemini"], [/chatgpt|openai/, "chatgpt"], [/perplexity/, "perplexity"], [/google/, "google"], [/bing/, "bing"]];
    for (var i = 0; i < L.length; i++) if (L[i][0].test(SRC.s)) return L[i][1] + (SRC.c ? "-" + SRC.c : "");
    return "";
  })();
  window.lxRef = function (t) { if (CODE && /\(ref: (tr|ar|ru)\)/.test(t)) return t.replace(/\(ref: (tr|ar|ru)\)/, "(ref: $1-" + CODE + ")"); return CODE && t.indexOf("(ref: ") < 0 ? t.replace(/\s+$/, "") + " (ref: " + CODE + ")" : t; };
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="https://wa.me/"]') : null; if (!a) return;
    try {
      var u = new URL(a.href), t = u.searchParams.get("text") || X("Hello INFOX, I have a question about: {x}.", {x: document.title.replace(/ \| INFOX$/, "")});
      a.href = u.origin + u.pathname + "?text=" + encodeURIComponent(window.lxRef(t));
    } catch (x) {}
  }, true);

  // mobile menu
  var btn = document.querySelector(".menu-btn"), nav = document.getElementById("nav");
  if (btn && nav) btn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.textContent = X(open ? "Close" : "Menu");
  });

  // product selector (/products/)
  var pd = document.getElementById("pdata");
  if (pd) {
    var P = JSON.parse(pd.textContent);
    var f = function (id) { return document.getElementById(id); };
    var kg = function (g) { var l = document.documentElement.lang, s = g >= 1000 ? (Math.round(g / 10) / 100) + (l === "ru" ? " кг" : " kg") : g + (l === "ru" ? " г" : " g"); return l === "ru" || l === "tr" ? s.replace(".", ",") : s; };
    var run = function () {
      var j = +f("fJ").value, s = f("fS").value, w = +f("fP").value, g = f("fG").value;
      var r = P.filter(function (p) { return p.j >= j && (s === "any" || p.a) && p.w <= w && (g === "any" || p.g); });
      var out = f("selout");
      if (!r.length) {
        out.innerHTML = '<div class="sel-res"><span>' + X("No single terminal matches all of these. We may be able to adapt one.") + '</span><a class="btn wa sm" target="_blank" rel="noopener" href="' +
          wa(X("Hello INFOX, I need a terminal for up to {j} jammers{as}, platform limit {w}.", {j: j, as: s === "yes" ? X(" with anti-spoofing") : "", w: w > 99999 ? X("none") : kg(w)})) + '">' + X("Ask us on WhatsApp") + "</a></div>";
        return;
      }
      out.innerHTML = r.slice(0, 3).map(function (p) {
        return '<div class="sel-res"><div><span class="mono">' + esc(p.m) + '</span>' + (p.a ? ' <span class="tag as">AJ + AS</span>' : ' <span class="tag">AJ</span>') +
          '<br><span class="note">' + X("{e} elements · up to {j} jammers · ≤ {w} · ≤ {p} W · {s}", {e: p.e, j: p.j, w: kg(p.w), p: p.p, s: esc(p.sig)}) + '</span></div>' +
          '<div class="btns" style="margin:0"><a class="btn sm" href="' + (window.LXP || "") + '/products/' + p.s + '/">' + X("View") + '</a><a class="btn wa sm" target="_blank" rel="noopener" href="' +
          wa(X("Hello INFOX, I'm interested in {m}.", {m: p.m})) + '">WhatsApp</a></div></div>';
      }).join("") + (r.length > 3 ? '<p class="note">' + X("+{n} more match.", {n: r.length - 3}) + ' <a href="' + (window.LXP || "") + '/products/compare/">' + X("Compare all") + "</a></p>" : "");
    };
    ["fJ", "fS", "fP", "fG"].forEach(function (id) { f(id).addEventListener("change", run); });
    run();
  }

  // contact form (/contact/): ?model= prefill. With a Web3Forms access key (data-key) it posts to Web3Forms,
  // which emails the request to the inbox the key was created for; without a key, or if the post fails, it opens the visitor's email app.
  var form = document.getElementById("rfq");
  if (form) {
    var m = new URLSearchParams(location.search).get("model"), sel = document.getElementById("fmodel");
    if (m && sel && sel.querySelector('option[value="' + m.replace(/[^a-z0-9-]/g, "") + '"]')) sel.value = m;
    var key = form.getAttribute("data-key"), btn = form.querySelector('button[type="submit"]');
    function fallback(model, body) {
      location.href = "mailto:" + MAIL + "?subject=" + encodeURIComponent("Request – " + model) + "&body=" + encodeURIComponent(body);
      document.getElementById("rfq-ok").style.display = "block";
      try { if (window.clarity) window.clarity("event", "rfq_mailto"); } catch (x) {}
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.elements["website"].value) return; // honeypot
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var model = sel.options[sel.selectedIndex].getAttribute("data-m") || "Not sure yet", v = function (n) { return form.elements[n] ? form.elements[n].value.trim() : ""; };
      var rows = [["Name", "name"], ["Company", "company"], ["Email", "email"], ["Phone / WhatsApp", "phone"], ["Country / region", "country"],
        ["Platform", "platform"], ["Quantity", "quantity"], ["Mounting space / weight", "envelope"], ["Interference expected", "rf_environment"]];
      var body = rows.map(function (r) { return r[0] + ": " + v(r[1]); }).join("\n") + "\nTerminal: " + model + "\n\n" + v("message") + "\n\n(sent from lxinfox.com" + (CODE ? ", ref: " + CODE : "") + ")";
      if (!key) { fallback(model, body); return; }
      btn.disabled = true; btn.textContent = X("Sending…");
      // 9p: only the email is required (Owner: no hurdles for any interested visitor); the subject names whoever is known
      var who = v("company") || v("name") || v("email");
      var data = {access_key: key, subject: "lxinfox.com request – " + model + " – " + who, from_name: "lxinfox.com", replyto: v("email")};
      rows.forEach(function (r) { if (r[1] !== "name" && r[1] !== "email") data[r[0]] = v(r[1]); });
      data["Terminal of interest"] = model; data["What must the system do"] = v("message"); data["Page"] = location.href;
      data["Came from"] = document.referrer || "direct or not passed";   // 9w: which page or site sent the visitor to the form
      if (SRC) { data["First source"] = [SRC.s, SRC.m, SRC.c].filter(Boolean).join(" / "); data["Landing page"] = SRC.p; }   // 9zh
      data.email = v("email"); data.name = v("name");
      fetch("https://api.web3forms.com/submit", {method: "POST", headers: {"Content-Type": "application/json", "Accept": "application/json"},
        body: JSON.stringify(data)})
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.success) throw new Error("send failed");
          form.querySelectorAll("label,button,h2,p.note").forEach(function (x) { x.style.display = "none"; });
          var ok = document.getElementById("rfq-sent"); if (ok) ok.style.display = "block";
          try { if (window.clarity) window.clarity("event", "rfq_sent"); } catch (x) {}
        })
        .catch(function () { btn.disabled = false; btn.textContent = X("Send request"); fallback(model, body); });
    });
  }
})();

/* product gallery: thumbnails swap the main photo (A-02) */
(function () {
  var g = document.querySelector(".gallery[data-base]");
  if (!g) return;
  var base = g.getAttribute("data-base"), main = g.querySelector(".gmain");
  g.addEventListener("click", function (e) {
    var t = e.target.closest(".gthumb");
    if (!t) return;
    var k = t.getAttribute("data-k"), src = main.querySelector("source"), img = main.querySelector("img");
    src.srcset = base + k + "-600.webp 600w, " + base + k + ".webp 1200w";
    img.srcset = base + k + "-600.jpg 600w, " + base + k + ".jpg 1200w";
    img.src = base + k + "-600.jpg";
    img.alt = t.getAttribute("aria-label").replace("Show ", "").replace(" view", "") + (window.LXT ? "" : " view");
    g.querySelectorAll(".gthumb").forEach(function (x) { x.classList.toggle("on", x === t); });
  });
})();

// phase 7b: start looping videos only when they scroll into view (preload="none" in the HTML)
(function () {
  var vs = document.querySelectorAll("video[autoplay][preload=none]");
  if (!vs.length) return;
  if (!("IntersectionObserver" in window)) { vs.forEach(function (v) { v.preload = "auto"; v.play && v.play().catch(function () {}); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { v.preload = "auto"; var p = v.play(); if (p) p.catch(function () {}); } else { v.pause(); }
    });
  }, {rootMargin: "200px"});
  vs.forEach(function (v) { v.removeAttribute("autoplay"); io.observe(v); });
})();

// phase 7d: TX-S65 3D assembly. The poster image is in the HTML; the interactive model (~6 MB) loads only on
// wide screens without reduced motion, once the figure comes near the viewport.
(function () {
  var fs = document.querySelectorAll("[data-asm]");
  if (!fs.length || !("IntersectionObserver" in window)) return;
  if (!window.matchMedia("(min-width: 901px)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      var fr = document.createElement("iframe");
      fr.src = e.target.getAttribute("data-src");
      fr.title = (window.LXT || {})["Interactive 3D model of the TX-S65-4CH-SNB"] || "Interactive 3D model of the TX-S65-4CH-SNB";
      var box = e.target.querySelector(".asm-box");
      // no WebGL (some locked-down or cloud browsers): the iframe never becomes ready; drop it after 60 s, the poster stays
      try { var c = document.createElement("canvas"); if (!(c.getContext("webgl2") || c.getContext("webgl"))) return; } catch (x) { return; }
      box.appendChild(fr);
      e.target.classList.add("live");
      setTimeout(function () { if (!e.target.classList.contains("is-ready") && fr.parentNode) fr.parentNode.removeChild(fr); }, 60000);
    });
  }, {rootMargin: "400px"});
  fs.forEach(function (f) { io.observe(f); });
})();

/* 9w: conversion events for Microsoft Clarity (already on the site; no extra tracker, nothing typed is sent).
   Dashboard → Filters → Custom events: whatsapp_click, email_click, pdf_download, quote_click, youtube_click, video_play, call_request, rfq_sent, rfq_mailto */
(function () {
  function ev(n) { try { if (window.clarity) window.clarity("event", n); } catch (e) {} }
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href]") : null; if (!a) return;
    var h = a.getAttribute("href") || "";
    if (/^https:\/\/wa\.me\//.test(h)) ev("whatsapp_click");
    else if (/^mailto:/.test(h)) ev("email_click");
    else if (/\.pdf(\?|#|$)/i.test(h)) ev("pdf_download");
    else if (/^(\/(tr|ar|ru))?\/contact\//.test(h)) ev("quote_click");
    else if (/youtube\.com|youtu\.be/.test(h)) ev("youtube_click");
  }, true);
  document.addEventListener("play", function (e) { var v = e.target; if (v && v.tagName === "VIDEO" && !v.muted) ev("video_play"); }, true);
  document.addEventListener("submit", function (e) { if (e.target && e.target.id === "callreq") ev("call_request"); }, true);
})();

/* 9z: /products/compare/ column filter (by element count or anti-spoofing); hides columns in both tables, data unchanged */
(function () {
  var bar = document.querySelector(".cmp-f");
  if (!bar) return;
  function keep(c, f) {
    var e = +c.getAttribute("data-e"), a = c.getAttribute("data-a") === "1";
    return f === "all" || (f === "4" && e === 4) || (f === "7-8" && (e === 7 || e === 8)) || (f === "16-32" && e >= 16) || (f === "as" && a);
  }
  bar.addEventListener("click", function (ev) {
    var btn = ev.target.closest("button[data-f]"); if (!btn) return;
    var f = btn.getAttribute("data-f");
    bar.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === btn); });
    document.querySelectorAll("table.cmp [data-e]").forEach(function (c) { c.style.display = keep(c, f) ? "" : "none"; });
    var hs = document.querySelectorAll("table.cmp thead th[data-e]"), all = hs.length / 2, shown = 0;
    hs.forEach(function (h, i) { if (i < all && h.style.display !== "none") shown++; });
    var n = bar.querySelector(".cmp-n"); if (n) n.textContent = ((window.LXT || {})["Showing {a} of {b}"] || "Showing {a} of {b}").replace("{a}", shown).replace("{b}", all);
    try { if (window.clarity) window.clarity("event", "compare_filter_" + f); } catch (x) {}
  });
})();

/* 9zc: confirmation when an INFOX device switches its own visits out of (or back into) the site statistics */
(function () {
  var m = /[?&]internal=([01])(&|$)/.exec(location.search); if (!m) return;
  var d = document.createElement("div"); d.setAttribute("role", "status");
  d.style.cssText = "position:fixed;left:16px;top:16px;z-index:9999;background:#0b1220;color:#fff;padding:12px 16px;border-radius:6px;font-size:15px";
  d.textContent = window.lxInternal ? "Internal device: visits from this browser are not counted." : "Visits from this browser are counted.";
  document.body.appendChild(d);
})();
