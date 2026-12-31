// EES FivePD - fælles script for alle sider
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobilmenu
  var btn = $(".menu-btn"), nav = $(".site-nav");
  if (btn && nav) {
    var setMenu = function (open) {
      nav.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Luk menu" : "Åbn menu");
    };
    btn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    document.addEventListener("click", function (e) { if (!e.target.closest(".site-header")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  }

  // Til toppen
  var top = $(".to-top");
  if (top) {
    var check = function () { top.hidden = window.scrollY < 600; };
    window.addEventListener("scroll", check, { passive: true });
    top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }); });
    check();
  }

  // Baggrundsvideo hentes kun på store skærme; telefoner får et stillbillede
  var bg = $(".bg video[data-src]");
  if (bg && !reduced && window.matchMedia("(min-width: 761px)").matches) {
    bg.src = bg.getAttribute("data-src");
    bg.play().catch(function () {});
  }

  // Bannervideoer afspilles kun, når de er på skærmen
  var videos = $$("video.banner-video");
  if (videos.length && !reduced && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) e.target.play().catch(function () {});
        else e.target.pause();
      });
    }, { threshold: 0.25 });
    videos.forEach(function (v) { io.observe(v); });
  }

  // Billedkarrusel med pile og swipe
  var slider = $(".slider");
  if (slider) {
    var slides = Array.prototype.slice.call(slider.querySelectorAll("img"));
    var i = 0, timer, startX = null;
    var show = function (n) {
      slides[i].classList.remove("on");
      i = (n + slides.length) % slides.length;
      slides[i].loading = "eager";
      slides[i].classList.add("on");
      clearTimeout(timer);
      if (!reduced) timer = setTimeout(function () { show(i + 1); }, 5000);
    };
    slider.querySelector(".prev").addEventListener("click", function () { show(i - 1); });
    slider.querySelector(".next").addEventListener("click", function () { show(i + 1); });
    slider.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1));
    });
    show(0);
  }

  // Tryk på et billede for at se det stort
  var box = $(".lightbox");
  if (box && box.showModal) {
    var big = box.querySelector("img");
    $$(".gallery button").forEach(function (b) {
      b.addEventListener("click", function () {
        var img = b.querySelector("img");
        big.src = img.src; big.alt = img.alt;
        box.showModal();
      });
    });
    box.addEventListener("click", function (e) { if (e.target !== big) box.close(); });
  }

  // Kontakt: kopiér beskeden og åbn Discord-kanalen (siden har ingen server til at sende den)
  var form = $(".form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = function (id) { return document.getElementById(id).value.trim(); };
      var text = "Navn: " + v("name") + "\nE-mail: " + v("email") + "\nEmne: " + v("subject") + "\n\n" + v("message");
      var note = $(".note");
      var done = function (msg) { note.textContent = msg; };
      window.open(form.getAttribute("data-channel"), "_blank", "noopener");
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(
          function () { done("Din besked er kopieret. Sæt den ind i Discord og send den."); },
          function () { done("Kunne ikke kopiere. Markér din tekst, og sæt den selv ind i Discord."); });
      } else {
        done("Kunne ikke kopiere. Markér din tekst, og sæt den selv ind i Discord.");
      }
    });
  }
})();

// Åbn en guide, når man linker direkte til den (fx afdelinger.html#tape)
(function () {
  function openFromHash() {
    var el = location.hash && document.getElementById(location.hash.slice(1));
    if (el && el.tagName === "DETAILS") { el.open = true; el.scrollIntoView(); }
  }
  window.addEventListener("hashchange", openFromHash);
  openFromHash();
})();
