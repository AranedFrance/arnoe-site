/* ARNOE — couleurs de cadran : compare une montre dans toutes ses couleurs */
(function () {
  "use strict";
  var boite = document.querySelector(".compare");
  if (!boite || !boite.showModal) return; /* sans dialog, le lien ouvre la photo */
  var grandes = boite.querySelector(".grandes");
  document.querySelectorAll(".ligne a").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      document.getElementById("compare-titre").textContent = a.querySelector("b").textContent;
      grandes.textContent = "";
      document.querySelectorAll('.ligne a[data-modele="' + a.dataset.modele + '"]').forEach(function (b) {
        var f = document.createElement("figure"), i = new Image(900, 1125), c = document.createElement("figcaption");
        i.src = b.href; i.alt = b.querySelector("img").alt;
        c.textContent = b.dataset.serie + " · " + b.querySelector("small").textContent;
        f.append(i, c); grandes.append(f);
      });
      boite.showModal();
    });
  });
  boite.addEventListener("click", function (e) {
    if (e.target === boite || e.target.closest("[data-fermer]")) boite.close();
  });
})();
