/* ARNOE — cadran vivant : dessiné en SVG, 1 unité = 0,1 mm, à l'heure de l'appareil */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg", B = "#12315F", N = "#23262D", FUSEAU = "America/New_York";
  var calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var OPT = {
    "QBB-001": { s: 1, six: 1 }, "QDBB-001": { s: 1, six: 1, date: 1 }, "QJDBB-001": { s: 1, date: 1, jour: 1 },
    "QPSBB-001": { ps: 1 }, "QLBB-001": { s: 1, six: 1, lune: 1 }, "QJDLBB-001": { s: 1, six: 1, lune: 1, cj: 69, cd: 69 },
    "QJD24BB-001": { s: 1, cj: 69, cd: 69, c24: [0, 75] }, "QGMTBB-001": { s: 1, cj: 72, c24: [72, 0], gmt: 72, dateBiais: 1, poussoirs: 1 }
  };
  var no = 0;
  function pt(a, r) { a = (a - 90) * Math.PI / 180; return [Math.cos(a) * r, Math.sin(a) * r]; }
  function trait(a, r1, r2, w, c) { var p = pt(a, r1), q = pt(a, r2); return '<line x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" stroke="' + c + '" stroke-width="' + w + '"/>'; }
  function texte(x, y, t, taille, rot, c, poids) { return '<text transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + (rot || 0) + ') scale(.8 1)" font-size="' + taille + '" font-weight="' + (poids || 600) + '" fill="' + c + '" text-anchor="middle" dominant-baseline="central">' + t + "</text>"; }
  function compteur(x, y, r, nom, dedans) {
    return '<g transform="translate(' + x + " " + y + ')"><circle r="' + r + '" fill="#F3F5F8" stroke="#D3D9E1"/><circle r="' + r * 0.62 + '" fill="none" stroke="#E3E8EE"/>' + dedans + '<g data-m="' + nom + '"><path d="M-1.6 7L-1.6 0L-2.2 -' + (r * 0.55).toFixed(1) + "L0 -" + (r * 0.8).toFixed(1) + "L2.2 -" + (r * 0.55).toFixed(1) + 'L1.6 0L1.6 7Z" fill="' + B + '"/><circle r="3.6" fill="' + B + '"/></g></g>';
  }
  function gradue(r, n, gros) { var h = ""; for (var i = 0; i < n; i++) h += trait(i * 360 / n, i % gros ? r - 4 : r - 7, r - 1, i % gros ? 0.7 : 1.3, N); return h; }
  function vingtQuatre(r, gmt) { return gradue(r, 24, 6) + [["24", 0], ["6", 90], ["12", 180], ["18", 270]].map(function (v) { var p = pt(v[1], r - 14); return texte(p[0], p[1], v[0], 11, 0, N); }).join("") + (gmt ? texte(0, 14, "GMT", 8, 0, N) : ""); }
  function guichet(x, w, id) { return '<rect x="' + x + '" y="-12" width="' + w + '" height="24" rx="1.5" fill="#fff" stroke="#AEB6C1" stroke-width="1.4"/><text data-t="' + id + '" transform="translate(' + (x + w / 2) + ' .8) scale(.86 1)" font-size="19" font-weight="500" fill="#16181D" text-anchor="middle" dominant-baseline="central"></text>'; }

  function dessine(ref, base) {
    var o = OPT[ref], u = "c" + (++no), h = "", i, p;
    h += '<defs><linearGradient id="' + u + 'a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7F8FA"/><stop offset=".3" stop-color="#AEB5BE"/><stop offset=".5" stop-color="#EFF1F4"/><stop offset=".72" stop-color="#8C949F"/><stop offset="1" stop-color="#DDE1E6"/></linearGradient>' +
      '<radialGradient id="' + u + 'd"><stop offset=".7" stop-color="#fff"/><stop offset="1" stop-color="#E9EDF2"/></radialGradient>' +
      '<pattern id="' + u + 'c" width="66.6" height="46" patternUnits="userSpaceOnUse" x="-100"><rect width="66.6" height="46" fill="#17181C"/><rect x="2" y="2" width="62.6" height="42" rx="9" fill="#212329"/></pattern>' +
      '<clipPath id="' + u + 'l"><path d="M-42 75A42 42 0 0 1 42 75A14 14 0 0 0 14 75Q0 88 -14 75A14 14 0 0 0 -42 75Z"/></clipPath></defs>';
    h += '<g class="bracelet"><rect x="-100" y="-1000" width="200" height="840" fill="url(#' + u + 'c)"/><rect x="-100" y="160" width="200" height="840" fill="url(#' + u + 'c)"/><path d="M-90 -1000V-160M90 -1000V-160M-90 160V1000M90 160V1000" stroke="#5B606A" stroke-width="2" stroke-dasharray="11 7"/></g>';
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(function (k) { h += '<path transform="scale(' + k + ')" d="M96 -150L101 -236Q112 -246 123 -234Q136 -176 160 -120Z" fill="url(#' + u + 'a)" stroke="#7E8691" stroke-width="1"/>'; });
    h += '<g fill="url(#' + u + 'a)" stroke="#7E8691"><rect x="196" y="-19" width="33" height="38" rx="5"/><path d="M203 -12H227M203 -6H227M203 0H227M203 6H227M203 12H227" stroke-width="1.6"/>' + (o.poussoirs ? '<g transform="rotate(-32)"><rect x="196" y="-7" width="20" height="14"/><rect x="214" y="-13" width="17" height="26" rx="4"/></g><g transform="rotate(32)"><rect x="196" y="-7" width="20" height="14"/><rect x="214" y="-13" width="17" height="26" rx="4"/></g>' : "") + "</g>";
    h += '<circle r="202" fill="url(#' + u + 'a)" stroke="#7E8691"/><circle r="188" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/><circle r="168" fill="#8A929D"/><circle r="164" fill="url(#' + u + 'd)"/>';
    for (i = 0; i < 60; i++) h += trait(i * 6, i % 5 ? 151 : 149, 157, i % 5 ? 1.5 : 4, N);
    for (i = 1; i < 12; i += 2) {
      var court = (i === 3 && (o.date || o.cd || o.c24 && o.c24[0])) || (i === 9 && o.cj);
      if (o.dateBiais && i === 5) { h += trait(150, 118, 140, 5, B); continue; }
      h += trait(i * 30, court ? 121 : 111, 140, 5, B);
    }
    [[12, 0], [2, 60], [4, -60], [8, 60], [10, -60]].forEach(function (v) { p = pt(v[0] * 30, 123); h += texte(p[0], p[1], v[0], 37, v[1], B, 600); });
    h += o.six ? texte(0, 123, 6, 37, 0, B, 600) : trait(180, o.jour ? 111 : 126, 142, 5, B);
    h += '<image href="' + base + 'assets/img/logo-horizontal-couleur.svg" x="-36" y="-81" width="72" height="13"/>';
    if (o.date) h += guichet(86, 29, "date");
    if (o.jour) h += guichet(39, 47, "jour");
    if (o.dateBiais) { p = pt(135, 104); h += '<g transform="translate(' + p[0] + " " + p[1] + ') rotate(45) scale(.86) translate(-14.5 0)">' + guichet(0, 29, "date") + "</g>"; }
    if (o.lune) {
      h += '<g clip-path="url(#' + u + 'l)"><rect x="-45" y="30" width="90" height="60" fill="' + B + '"/><g fill="#DCE6F2"><circle cx="-24" cy="58" r="1.4"/><circle cx="-9" cy="44" r="1.1"/><circle cx="8" cy="56" r="1.5"/><circle cx="22" cy="49" r="1.1"/><circle cx="-2" cy="70" r="1.2"/><circle cx="31" cy="60" r="1.2"/><circle cx="-33" cy="66" r="1"/></g><circle data-lune r="13" fill="#E9C46A"/></g><path d="M-42 75A42 42 0 0 1 42 75A14 14 0 0 0 14 75Q0 88 -14 75A14 14 0 0 0 -42 75Z" fill="none" stroke="#8FA0B8" stroke-width="1.4"/>';
    }
    if (o.ps) h += compteur(0, 66, 52, "ps", gradue(52, 60, 5) + [["60", 0], ["15", 90], ["30", 180], ["45", 270]].map(function (v) { p = pt(v[1], 36); return texte(p[0], p[1], v[0], 13, 0, N); }).join(""));
    if (o.cj) h += compteur(-o.cj, 0, 45, "cj", ["DIM", "LUN", "MAR", "MER", "JEU", "VEN", "SAM"].map(function (t, k) { var a = k * 360 / 7; p = pt(a, 36); return texte(p[0], p[1], t, 9.5, a > 90 && a < 270 ? a + 180 : a, N); }).join(""));
    if (o.cd) h += compteur(o.cd, 0, 45, "cd", gradue(45, 31, 5) + [1, 6, 11, 16, 21, 26].map(function (t) { p = pt((t - 1) * 360 / 31, 32); return texte(p[0], p[1], t, 9.5, 0, N); }).join(""));
    if (o.c24) h += compteur(o.c24[0], o.c24[1], 45, "c24", vingtQuatre(45));
    if (o.gmt) h += compteur(0, o.gmt, 45, "gmt", vingtQuatre(45, 1));
    h += '<g class="aig" fill="' + B + '"><path data-m="h" d="M-4 14L-3.4 0L-6 -66L0 -86L6 -66L3.4 0L4 14Z"/><path data-m="m" d="M-3 16L-2.8 0L-4.6 -112L0 -133L4.6 -112L2.8 0L3 16Z"/><circle r="9"/>' + (o.s ? '<g data-m="s"><path d="M-2.6 32H2.6L.8 0L.5 -133H-.5L-.8 0Z"/><circle r="5.4"/></g>' : "") + '<circle r="2.2" fill="#8FB4CC"/></g>';
    return '<svg xmlns="' + NS + '" viewBox="-245 -260 490 520" font-family="Inter,sans-serif" aria-hidden="true" focusable="false">' + h + "</svg>";
  }

  function fuseau(d) {
    try { var f = new Intl.DateTimeFormat("en-GB", { timeZone: FUSEAU, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d).split(":"); return +f[0] + f[1] / 60; } catch (e) { return d.getUTCHours() - 5 + d.getMinutes() / 60; }
  }
  function regle(el, d) {
    var s = d.getSeconds(), m = d.getMinutes() + s / 60, h = d.getHours() + m / 60;
    var A = { h: h * 30, m: m * 6, s: s * 6, ps: s * 6, cj: d.getDay() * 360 / 7, cd: (d.getDate() - 1) * 360 / 31, c24: h * 15, gmt: fuseau(d) * 15 };
    el.querySelectorAll("[data-m]").forEach(function (g) { var k = g.getAttribute("data-m"); if (calme && (k === "s" || k === "ps")) A[k] = 210; g.setAttribute("transform", "rotate(" + A[k].toFixed(2) + ")"); });
    el.querySelectorAll("[data-t]").forEach(function (t) { t.textContent = t.getAttribute("data-t") === "date" ? d.getDate() : ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"][d.getDay()]; });
    var l = el.querySelector("[data-lune]");
    if (l) { var ph = ((d - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853 % 1 + 1) % 1, a = Math.PI * (1 + ph); l.setAttribute("cx", (28 * Math.cos(a)).toFixed(1)); l.setAttribute("cy", (75 + 28 * Math.sin(a)).toFixed(1)); }
  }

  var tous = [].slice.call(document.querySelectorAll("[data-cadran]"));
  function pose(el, ref) { el.innerHTML = dessine(ref, el.getAttribute("data-base") || ""); regle(el, new Date()); }
  tous.forEach(function (el) { pose(el, el.getAttribute("data-cadran")); });
  var arrivee = false;
  function bat() { if (!arrivee) tous.forEach(function (el) { regle(el, new Date()); }); setTimeout(bat, 1000 - Date.now() % 1000); }

  /* Ouverture : les aiguilles partent de 10 h 10 et rejoignent l'heure */
  var hero = document.querySelector(".ouverture [data-cadran]");
  if (hero && !calme) {
    arrivee = true;
    var t0 = performance.now(), cible = new Date(), dep = new Date(cible); dep.setHours(cible.getHours() >= 12 ? 22 : 10, 10, 35, 0);
    if (Math.abs(cible - dep) > 6 * 36e5) dep = new Date(+dep + (cible > dep ? 1 : -1) * 432e5);
    requestAnimationFrame(function pas(t) {
      var k = Math.min(1, Math.max(0, (t - t0) / 1700)), e = 1 - Math.pow(1 - k, 4), fin = new Date();
      regle(hero, new Date(+dep + (fin - dep) * e));
      if (k < 1) requestAnimationFrame(pas); else arrivee = false;
    });
    setTimeout(function () { arrivee = false; }, 2200);
  }
  bat();

  /* Essayage : un bouton par montre */
  var choix = document.querySelector("[data-essai]");
  if (choix && hero) {
    var lien = document.querySelector("[data-essai-lien]"), dit = document.querySelector("[data-essai-texte]");
    choix.addEventListener("click", function (ev) {
      var b = ev.target.closest("button"); if (!b) return;
      choix.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      arrivee = false; pose(hero, b.value); lien.href = "montres/" + b.value.toLowerCase() + ".html"; dit.textContent = b.getAttribute("data-dit");
      if (!calme && hero.animate) hero.animate([{ transform: "rotate(-5deg) scale(.985)" }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.16,1,.3,1)" });
    });
  }
})();
