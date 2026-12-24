/* ARNOE — interactions communes */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* En-tête : ombre au défilement */
  var header = document.querySelector(".header");
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Menu mobile */
  var burger = document.querySelector(".burger");
  var nav = document.getElementById("nav");
  function closeMenu() { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  burger.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMenu); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  /* Lien actif selon la section visible */
  var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]:not(.btn)'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute("href")); }).filter(Boolean);
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        links.forEach(function (a) {
          if (a.getAttribute("href") === "#" + en.target.id) a.classList.toggle("active", en.isIntersecting);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* Titre du hero : chaque mot monte à son tour */
  var h1 = document.querySelector(".hero h1");
  if (h1 && !reduce) {
    var i = 0;
    (function split(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var w = document.createElement("span");
            w.className = "w"; w.textContent = part; w.style.setProperty("--i", i++);
            frag.appendChild(w);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeName === "EM") {
          n.classList.add("w"); n.style.setProperty("--i", i++);
        }
      });
    })(h1);
  }

  /* Parallaxe souris sur le visuel du hero + halo qui suit le curseur */
  var visual = document.querySelector(".hero .v");
  if (visual && !reduce && window.matchMedia("(hover: hover)").matches) {
    visual.addEventListener("mousemove", function (e) {
      var r = visual.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      visual.style.setProperty("--tx", ((x - 0.5) * 14).toFixed(1) + "px");
      visual.style.setProperty("--ty", ((y - 0.5) * 10).toFixed(1) + "px");
      visual.style.setProperty("--gx", (x * 100).toFixed(1) + "%");
      visual.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
    });
    visual.addEventListener("mouseleave", function () {
      ["--tx", "--ty"].forEach(function (v) { visual.style.setProperty(v, "0px"); });
    });
  }

  /* Barre de progression de lecture */
  var progress = document.querySelector(".progress");
  var ticking = false;
  function onFrame() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.setProperty("--p", max > 0 ? (window.scrollY / max).toFixed(4) : 0);
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { requestAnimationFrame(onFrame); ticking = true; }
  }, { passive: true });
  onFrame();

  /* Apparition au défilement */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: "100000px 0px 0px 0px" });
    reveals.forEach(function (r) { io.observe(r); });
  } else {
    reveals.forEach(function (r) { r.classList.add("in"); });
  }

  /* Année du copyright */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
