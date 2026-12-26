/* 9zq: jammer distance and J/S calculator (/tools/jammer-distance/ and its Russian twin). Same formula as part 2 of the CRPA checklist. */
(function () {
  "use strict";
  var root = document.getElementById("jd"); if (!root) return;
  var D = JSON.parse(document.getElementById("jd-data").textContent), T = D.t, dec = T.dec;
  var f = root.querySelector("form"), out = root.querySelector("[data-out]"), body = root.querySelector("[data-rows]"), wa = root.querySelector("[data-wa]"), none = root.querySelector("[data-none]"), tw = root.querySelector("[data-tw]"), msg = root.querySelector("[data-msg]");
  function num(n) { var v = parseFloat(String(f.elements[n].value).replace(",", ".")); return isFinite(v) ? v : NaN; }
  function fx(v, k) { return v.toFixed(k).replace("-", "\u2212").replace(".", dec); }
  function dist(m) { return m >= 995 ? fx(m / 1000, m < 9950 ? 1 : 0) + "\u00a0" + T.km : (m < 1 ? "< 1" : fx(m, m < 9.95 ? 1 : 0)) + "\u00a0" + T.m; }
  function sub(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function run() {
    var w = num("w"), d = num("d"), n = Math.round(num("n")), g = num("g"), as = f.elements.as.checked;
    var bad = !(w > 0 && w <= 1e6) ? T.badw : !(d >= 1 && d <= 1e6) ? T.badd : !(n >= 1) ? T.badn : (f.elements.g.value.trim() && !(g > 0)) ? T.badg : "";
    msg.textContent = bad; msg.hidden = !bad; out.parentNode.hidden = !!bad; tw.hidden = true; none.hidden = true;
    if (bad) { wa.href = "https://wa.me/" + D.wa + "?text=" + encodeURIComponent(T.wa0); return; }
    var tx = 10 * Math.log10(w * 1000), all = 10 * Math.log10(n), one = tx - (35 + 20 * Math.log10(d)), rx = one + all, js = rx + 130; // 9zv: n equal jammers add up at the antenna
    out.textContent = fx(js, 0) + "\u00a0" + T.db;
    root.querySelector("[data-rx]").textContent = sub(n > 1 ? T.rxn : T.rx, { n: n, one: fx(one, 0), tx: fx(tx, 0), pl: fx(35 + 20 * Math.log10(d), 0), rx: fx(rx, 0) });
    var list = D.m.filter(function (p) { return p.j >= n && (!as || p.as) && !(g > 0 && p.g > g); }).map(function (p) {
      var r = p.js.filter(function (x) { return x[0] >= n; })[0];
      return { p: p, r: r, mar: r[1] - js, min: Math.pow(10, (tx + all + 130 - 35 - r[1]) / 20) };
    });
    list.sort(function (a, b) { return (b.mar >= 0) - (a.mar >= 0) || a.p.g - b.p.g; });
    var ok = list.filter(function (x) { return x.mar >= 0; });
    body.innerHTML = list.map(function (x) {
      return '<tr class="' + (x.mar >= 0 ? "ok" : "no") + '"><td><a class="mono" href="' + x.p.u + '">' + esc(x.p.m) + '</a></td><td class="num"><b>' +
        (x.mar >= 0 ? sub(T.fit, { x: fx(x.mar, 0) }) : sub(T.close, { x: dist(x.min) })) + '</b></td><td class="num">\u2265\u00a0' + x.r[1] + "\u00a0" + x.p.ut + "<small>" + sub(T.at, { n: x.r[0] }) +
        '</small></td><td class="num">' + dist(x.min) + "</td><td>" + x.p.e + "</td><td>" + x.p.gt + "</td><td>" + (x.p.as ? T.yes : "\u2014") + "</td></tr>";
    }).join("");
    tw.hidden = !list.length;
    none.hidden = ok.length > 0; none.textContent = n > D.max ? sub(T.nmax, { x: D.max }) : list.length ? T.none : T.nolist;
    root.querySelector("[data-sum]").textContent = ok.length ? sub(T.sum, { k: ok.length, m: ok[0].p.m }) : "";
    wa.href = "https://wa.me/" + D.wa + "?text=" + encodeURIComponent(sub(T.wa, { w: fx(w, w % 1 ? 1 : 0), d: fx(d, 0), n: n, js: fx(js, 0), g: g > 0 ? sub(T.wag, { g: fx(g, 0) }) : "", as: as ? T.waas : "", m: ok.length ? ok.slice(0, 2).map(function (x) { return x.p.m; }).join(", ") : T.wam }));
  }
  f.addEventListener("input", run); f.addEventListener("submit", function (e) { e.preventDefault(); run(); });
  root.querySelectorAll("[data-w]").forEach(function (b) { b.addEventListener("click", function () { f.elements.w.value = b.getAttribute("data-w"); run(); }); });
  root.classList.add("js"); run();
})();
