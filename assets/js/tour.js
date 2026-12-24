/* ARNOE — vue à 360° : glisser, flèches du clavier, boutons ou vignettes */
document.querySelectorAll("[data-tour]").forEach(function (tour) {
  "use strict";
  var scene = tour.querySelector(".scene");
  var vues = scene.querySelectorAll("img"), pouces = tour.querySelectorAll(".pouces button");
  var cur = 0, x0 = null, PAS = 70;
  function voir(i) {
    cur = (i + vues.length) % vues.length;
    vues.forEach(function (v, k) { v.classList.toggle("on", k === cur); v.setAttribute("aria-hidden", k === cur ? "false" : "true"); });
    pouces.forEach(function (p, k) { p.setAttribute("aria-pressed", k === cur ? "true" : "false"); });
  }
  pouces.forEach(function (p, k) { p.addEventListener("click", function () { voir(k); }); });
  tour.querySelector(".g").addEventListener("click", function () { voir(cur - 1); });
  tour.querySelector(".d").addEventListener("click", function () { voir(cur + 1); });
  tour.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); voir(cur + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); voir(cur - 1); }
  });
  scene.addEventListener("pointerdown", function (e) {
    if (e.target.closest("button")) return;
    x0 = e.clientX; scene.setPointerCapture(e.pointerId); scene.classList.add("prise");
    vues.forEach(function (v) { v.loading = "eager"; });
  });
  scene.addEventListener("pointermove", function (e) {
    if (x0 === null) return;
    var n = Math.trunc((e.clientX - x0) / PAS);
    if (n) { voir(cur + (n > 0 ? 1 : -1)); x0 = e.clientX; }
  });
  ["pointerup", "pointercancel"].forEach(function (t) {
    scene.addEventListener(t, function () { x0 = null; scene.classList.remove("prise"); });
  });
  voir(0);
});
