/* ARNOE — cadran vivant : cadran dessiné en SVG (1 unité = 0,1 mm), à l'heure de l'appareil,
   sous un boîtier et un bracelet détourés d'une image de la gamme (assets/img/boitier*.webp, cadran-fond.webp) */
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
  /* Compteur en creux : sillons concentriques, bord ombré en haut à gauche et éclairé en bas à droite */
  function compteur(x, y, r, nom, dedans) {
    var h = '<g transform="translate(' + x + " " + y + ')"><circle r="' + r + '" fill="#EDEFF2"/>', k;
    for (k = 6; k < r - 1; k += 2.1) h += '<circle r="' + k.toFixed(1) + '" fill="none" stroke="' + (Math.round(k / 2.1) % 2 ? "#fff" : "#DADEE4") + '" stroke-width=".9"/>';
    h += '<circle r="' + r + '" fill="url(#cad-reflet)"/><circle r="' + r + '" fill="none" stroke="url(#cad-bord)" stroke-width="1.8"/>' + dedans;
    return h + '<g class="petite"><g data-m="' + nom + '"><path data-f="g" d="M0 0H-2L-1.7 -' + (r * 0.5).toFixed(1) + "L0 -" + (r * 0.82).toFixed(1) + 'Z"/><path data-f="d" d="M0 0H2L1.7 -' + (r * 0.5).toFixed(1) + "L0 -" + (r * 0.82).toFixed(1) + 'Z"/></g><circle r="6" fill="url(#cad-moyeu)"/><circle r="1.6" fill="#93A3B8"/></g></g>';
  }
  function gradue(r, n, gros) { var h = ""; for (var i = 0; i < n; i++) h += trait(i * 360 / n, i % gros ? r - 4 : r - 7, r - 1, i % gros ? 0.7 : 1.3, N); return h; }
  function vingtQuatre(r, gmt) { return gradue(r, 24, 6) + [["24", 0], ["6", 90], ["12", 180], ["18", 270]].map(function (v) { var p = pt(v[1], r - 14); return texte(p[0], p[1], v[0], 11, 0, N); }).join("") + (gmt ? texte(0, 14, "GMT", 8, 0, N) : ""); }
  /* Guichet biseauté : le disque de date est en retrait sous le cadran */
  function guichet(x, w, id) {
    return '<rect x="' + (x - 2) + '" y="-14" width="' + (w + 4) + '" height="28" rx="1.5" fill="url(#cad-biseau)"/><rect x="' + x + '" y="-12" width="' + w + '" height="24" fill="#F6F6F4"/><path d="M' + x + " 12V-12H" + (x + w) + "V-9.4H" + (x + 2.2) + 'V12Z" fill="#1B2230" opacity=".26"/><text data-t="' + id + '" transform="translate(' + (x + w / 2) + ' .8) scale(.86 1)" font-size="19" font-weight="500" fill="#16181D" text-anchor="middle" dominant-baseline="central"></text>';
  }

  function boitier(o) { return o.poussoirs ? "boitier-poussoirs.webp" : "boitier.webp"; }
  function dessine(ref, base) {
    var o = OPT[ref], u = "c" + (++no), h = "", i, p;
    h += '<defs><linearGradient id="cad-bord" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A3ABB6"/><stop offset=".5" stop-color="#D5DAE0"/><stop offset="1" stop-color="#fff"/></linearGradient>' +
      '<linearGradient id="cad-biseau" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9BA3AE"/><stop offset=".5" stop-color="#CDD2D9"/><stop offset="1" stop-color="#fff"/></linearGradient>' +
      '<linearGradient id="cad-reflet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8D97A5" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".55"/></linearGradient>' +
      '<radialGradient id="cad-moyeu" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#7FA3D6"/><stop offset=".35" stop-color="#1F4B8C"/><stop offset="1" stop-color="#081A38"/></radialGradient>' +
      '<linearGradient id="cad-verre" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".34" stop-color="#fff" stop-opacity=".06"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="cad-lune" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="#F8E7B4"/><stop offset=".55" stop-color="#E3BE66"/><stop offset="1" stop-color="#B98C35"/></radialGradient>' +
      '<clipPath id="' + u + 'l"><path d="M-42 75A42 42 0 0 1 42 75A14 14 0 0 0 14 75Q0 88 -14 75A14 14 0 0 0 -42 75Z"/></clipPath><clipPath id="' + u + 'v"><circle r="163"/></clipPath></defs>';
    h += '<g clip-path="url(#' + u + 'v)"><image href="' + base + 'assets/img/cadran-fond.webp" x="-165.6" y="-165.6" width="331.2" height="331.2"/></g>';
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
      h += '<g clip-path="url(#' + u + 'l)"><rect x="-45" y="30" width="90" height="60" fill="' + B + '"/><g fill="#DCE6F2"><circle cx="-24" cy="58" r="1.4"/><circle cx="-9" cy="44" r="1.1"/><circle cx="8" cy="56" r="1.5"/><circle cx="22" cy="49" r="1.1"/><circle cx="-2" cy="70" r="1.2"/><circle cx="31" cy="60" r="1.2"/><circle cx="-33" cy="66" r="1"/></g><circle data-lune r="13" fill="url(#cad-lune)"/></g><path d="M-42 75A42 42 0 0 1 42 75A14 14 0 0 0 14 75Q0 88 -14 75A14 14 0 0 0 -42 75Z" fill="none" stroke="url(#cad-bord)" stroke-width="2"/>';
    }
    if (o.ps) h += compteur(0, 66, 52, "ps", gradue(52, 60, 5) + [["60", 0], ["15", 90], ["30", 180], ["45", 270]].map(function (v) { p = pt(v[1], 36); return texte(p[0], p[1], v[0], 13, 0, N); }).join(""));
    if (o.cj) h += compteur(-o.cj, 0, 45, "cj", ["DIM", "LUN", "MAR", "MER", "JEU", "VEN", "SAM"].map(function (t, k) { var a = k * 360 / 7; p = pt(a, 36); return texte(p[0], p[1], t, 9.5, a > 90 && a < 270 ? a + 180 : a, N); }).join(""));
    if (o.cd) h += compteur(o.cd, 0, 45, "cd", gradue(45, 31, 5) + [1, 6, 11, 16, 21, 26].map(function (t) { p = pt((t - 1) * 360 / 31, 32); return texte(p[0], p[1], t, 9.5, 0, N); }).join(""));
    if (o.c24) h += compteur(o.c24[0], o.c24[1], 45, "c24", vingtQuatre(45));
    if (o.gmt) h += compteur(0, o.gmt, 45, "gmt", vingtQuatre(45, 1));
    /* Aiguilles à deux facettes : regle() éclaire chaque facette selon son angle */
    h += '<g class="aig basse"><g data-m="h"><path data-f="g" d="M0 0H-4.2L-6.6 -64L0 -88Z"/><path data-f="d" d="M0 0H4.2L6.6 -64L0 -88Z"/></g></g>' +
      '<g class="aig"><g data-m="m"><path data-f="g" d="M0 0H-3.2L-5.2 -108L0 -135Z"/><path data-f="d" d="M0 0H3.2L5.2 -108L0 -135Z"/></g><circle r="12" fill="url(#cad-moyeu)"/><circle r="9" fill="none" stroke="#06142C" stroke-opacity=".55" stroke-width=".8"/></g>' +
      '<g class="aig haute">' + (o.s ? '<g data-m="s"><path d="M-2.7 34H2.7L.9 0L.45 -136H-.45L-.9 0Z" fill="#173E78"/></g>' : "") + '<circle r="6.4" fill="url(#cad-moyeu)"/><circle r="2.1" fill="#AEBBCB"/><circle r=".9" fill="#38465C"/></g>';
    h += '<path d="M-163 0A163 163 0 0 1 163 0A163 163 0 0 1 -163 0" fill="url(#cad-verre)"/>';
    h += '<image href="' + base + "assets/img/" + boitier(o) + '" x="-212.3" y="-340.8" width="456.6" height="739.1"/>';
    return '<svg xmlns="' + NS + '" viewBox="-232 -346 464 750" font-family="Inter,sans-serif" aria-hidden="true" focusable="false">' + h + "</svg>";
  }

  function fuseau(d) {
    try { var f = new Intl.DateTimeFormat("en-GB", { timeZone: FUSEAU, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d).split(":"); return +f[0] + f[1] / 60; } catch (e) { return d.getUTCHours() - 5 + d.getMinutes() / 60; }
  }
  /* Lumière en haut à gauche : la facette tournée vers elle s'éclaircit */
  function facettes(g, a) {
    [].forEach.call(g.children, function (f) {
      var c = f.getAttribute("data-f"); if (!c) return;
      var l = (Math.cos((a + (c === "g" ? -90 : 90) + 45) * Math.PI / 180) + 1) / 2; l = l * l;
      f.setAttribute("fill", "rgb(" + [[9, 74], [30, 120], [66, 186]].map(function (v) { return Math.round(v[0] + (v[1] - v[0]) * l); }).join() + ")");
    });
  }
  function regle(el, d) {
    var s = d.getSeconds(), m = d.getMinutes() + s / 60, h = d.getHours() + m / 60;
    var A = { h: h * 30, m: m * 6, s: s * 6, ps: s * 6, cj: d.getDay() * 360 / 7, cd: (d.getDate() - 1) * 360 / 31, c24: h * 15, gmt: fuseau(d) * 15 };
    el.querySelectorAll("[data-m]").forEach(function (g) { var k = g.getAttribute("data-m"); if (calme && (k === "s" || k === "ps")) A[k] = 210; g.setAttribute("transform", "rotate(" + A[k].toFixed(2) + ")"); facettes(g, A[k]); });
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
    new Image().src = "assets/img/" + boitier({ poussoirs: 1 }); /* prête avant le premier essai de la GMT */
    var lien = document.querySelector("[data-essai-lien]"), dit = document.querySelector("[data-essai-texte]");
    choix.addEventListener("click", function (ev) {
      var b = ev.target.closest("button"); if (!b) return;
      choix.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      arrivee = false; pose(hero, b.value); lien.href = "montres/" + b.value.toLowerCase() + ".html"; dit.textContent = b.getAttribute("data-dit");
      if (!calme && hero.animate) hero.animate([{ transform: "rotate(-5deg) scale(.985)" }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.16,1,.3,1)" });
    });
  }
})();
