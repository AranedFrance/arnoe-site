/* ARNOE — page Design pack : copier les couleurs, rejouer l'animation, barre de proportions */
(function () {
  "use strict";

  /* Clic sur une couleur : copie du code hexadécimal */
  document.querySelectorAll(".swatch").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var hex = btn.getAttribute("data-hex");
      var label = btn.querySelector(".copy");
      function done() {
        btn.classList.add("copied");
        if (label) label.textContent = "Copié ✓";
        setTimeout(function () { btn.classList.remove("copied"); if (label) label.textContent = "Copier " + hex; }, 1600);
      }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(hex).then(done, done);
      else {
        var t = document.createElement("textarea"); t.value = hex; document.body.appendChild(t); t.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(t); done();
      }
    });
  });

  /* Rejouer l'animation du logo ; elle part aussi quand on arrive sur la section */
  var replay = document.querySelector(".replay");
  var anim = document.querySelector(".stage-anim .anim");
  if (replay && anim) {
    replay.addEventListener("click", function () {
      anim.classList.remove("play", "wait"); void anim.getBoundingClientRect(); anim.classList.add("play");
    });
    if ("IntersectionObserver" in window) {
      anim.classList.add("wait");
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { replay.click(); io.disconnect(); }
      }, { threshold: 0.4 });
      io.observe(anim);
    }
  }

  /* Barre des proportions : se remplit à l'apparition */
  var ratio = document.querySelector(".ratio");
  if (ratio && "IntersectionObserver" in window) {
    var ro = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { ratio.classList.add("in"); ro.disconnect(); }
    }, { threshold: 0.5 });
    ro.observe(ratio);
  } else if (ratio) ratio.classList.add("in");
})();

/* ---------- Aperçus ---------- */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Onglets accessibles (Modèles Google, Signatures) */
  function tabs(list, onChange) {
    var btns = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    function select(i, focus) {
      btns.forEach(function (b, k) {
        var on = k === i;
        b.setAttribute("aria-selected", on ? "true" : "false");
        b.tabIndex = on ? 0 : -1;
        var pane = document.getElementById(b.getAttribute("aria-controls"));
        if (pane) { pane.hidden = !on; pane.classList.toggle("on", on); }
      });
      if (focus) btns[i].focus();
      if (onChange) onChange(i);
    }
    btns.forEach(function (b, k) {
      b.addEventListener("click", function () { select(k); });
      b.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); select((k + 1) % btns.length, true); }
        if (e.key === "ArrowLeft") { e.preventDefault(); select((k - 1 + btns.length) % btns.length, true); }
      });
    });
  }

  /* Diaporama de la présentation : défile tout seul quand il est visible */
  var deck = document.querySelector(".deck");
  var deckApi = null;
  if (deck) {
    var slides = deck.querySelectorAll(".slide"), th = deck.querySelectorAll(".thumb");
    var cur = 0, DUR = 4000, timer = null, visible = false, paused = false;
    deck.style.setProperty("--deck", DUR + "ms");
    function show(i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle("on", k === cur); });
      th.forEach(function (t, k) { t.classList.toggle("on", k === cur); });
      restart();
    }
    function restart() {
      clearInterval(timer); timer = null; deck.classList.remove("run");
      if (!visible || paused || reduce || deck.closest(".pane").hidden) return;
      void deck.offsetWidth; deck.classList.add("run");
      timer = setInterval(function () { show(cur + 1); }, DUR);
    }
    deck.querySelector(".prev").addEventListener("click", function () { show(cur - 1); });
    deck.querySelector(".next").addEventListener("click", function () { show(cur + 1); });
    th.forEach(function (t, k) { t.addEventListener("click", function () { show(k); }); });
    deck.addEventListener("mouseenter", function () { paused = true; restart(); });
    deck.addEventListener("mouseleave", function () { paused = false; restart(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; restart(); }, { threshold: 0.4 }).observe(deck);
    }
    deckApi = restart;
  }
  var googleTabs = document.querySelector("#apercu-google .tabs");
  if (googleTabs) tabs(googleTabs, function () { if (deckApi) deckApi(); });

  /* Onglets de la feuille Sheets */
  document.querySelectorAll(".xls-tabs button").forEach(function (b) {
    b.addEventListener("click", function () {
      var n = b.getAttribute("data-sheet");
      document.querySelectorAll(".xls-tabs button").forEach(function (x) { x.classList.toggle("on", x === b); });
      document.querySelectorAll(".xls-body .sheetimg").forEach(function (im) { im.classList.toggle("on", im.getAttribute("data-sheet") === n); });
    });
  });

  /* Cartes de visite : clic pour retourner, et un retournement de démonstration à l'apparition */
  var cards = document.querySelectorAll(".bcard");
  cards.forEach(function (c) { c.addEventListener("click", function () { c.classList.toggle("flipped"); }); });
  var cardWrap = document.querySelector(".cards");
  if (cardWrap && !reduce && "IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      co.disconnect();
      setTimeout(function () { cards.forEach(function (c) { c.classList.add("flipped"); }); }, 500);
      setTimeout(function () { cards.forEach(function (c) { c.classList.remove("flipped"); }); }, 2300);
    }, { threshold: 0.6 });
    co.observe(cardWrap);
  }

  /* Signatures */
  var sigTabs = document.querySelector("#apercu-signature .tabs");
  if (sigTabs) tabs(sigTabs);
})();

/* ---------- Aperçu en grand (lettre, tableur) ---------- */
(function () {
  "use strict";
  var lb = document.getElementById("lightbox");
  if (!lb || typeof lb.showModal !== "function") return;
  var img = lb.querySelector("img"), opener = null;
  function open(src, alt, portrait, from) {
    opener = from;
    img.src = src; img.alt = alt || "";
    lb.classList.toggle("portrait", !!portrait);
    lb.showModal();
    lb.querySelector(".lb-scroll").scrollTop = 0;
    document.documentElement.style.overflow = "hidden";
  }
  lb.addEventListener("close", function () {
    document.documentElement.style.overflow = "";
    if (opener) opener.focus();
  });
  lb.querySelector(".lb-close").addEventListener("click", function () { lb.close(); });
  lb.querySelector(".lb-scroll").addEventListener("click", function (e) { if (e.target !== img) lb.close(); });
  document.querySelectorAll(".zoomable").forEach(function (b) {
    b.addEventListener("click", function () {
      if (b.hasAttribute("data-full")) return open(b.getAttribute("data-full"), b.getAttribute("data-alt"), true, b);
      var cur = b.querySelector(".sheetimg.on");
      if (cur) open(cur.getAttribute("data-full"), cur.alt, false, b);
    });
  });
})();
