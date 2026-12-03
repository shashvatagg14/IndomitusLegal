(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Bar Council disclaimer gate ---------- */
  var root = document.documentElement;
  var gate = document.getElementById("disclaimer");
  var enterBtn = document.getElementById("disclaimerEnter");
  if (gate && enterBtn && root.classList.contains("is-gated")) {
    var mainEl = document.getElementById("top");
    var headerEl = document.getElementById("siteHeader");
    [mainEl, headerEl].forEach(function (el) { if (el) el.setAttribute("aria-hidden", "true"); });
    setTimeout(function () { enterBtn.focus({ preventScroll: true }); }, 50);

    gate.addEventListener("keydown", function (e) {
      if (e.key === "Tab") { e.preventDefault(); enterBtn.focus(); }
    });

    enterBtn.addEventListener("click", function () {
      try { sessionStorage.setItem("il-disclaimer", "1"); } catch (e) {}
      [mainEl, headerEl].forEach(function (el) { if (el) el.removeAttribute("aria-hidden"); });
      function done() {
        root.classList.remove("is-gated", "gate-leaving");
        window.scrollTo(0, 0);
      }
      if (reducedMotion) { done(); return; }
      root.classList.add("gate-leaving");
      setTimeout(done, 450);
    });
  }

  /* ---------- Header: solid after leaving the hero ---------- */
  var header = document.getElementById("siteHeader");
  var hero = document.querySelector(".hero");

  function setHeaderState() {
    var threshold = hero ? hero.offsetHeight - 80 : 80;
    header.classList.toggle("is-solid", window.scrollY > threshold);
  }
  setHeaderState();
  window.addEventListener("scroll", setHeaderState, { passive: true });

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById("menuToggle");
  var menu = document.getElementById("mobileMenu");

  function closeMenu() {
    menu.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    header.classList.remove("menu-open");
    document.body.style.overflow = "";
    setHeaderState();
  }

  toggle.addEventListener("click", function () {
    var open = menu.hidden;
    if (open) {
      menu.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
      header.classList.add("is-solid", "menu-open");
      document.body.style.overflow = "hidden";
    } else {
      closeMenu();
    }
  });

  menu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !menu.hidden) closeMenu();
  });

  /* ---------- Accordion ---------- */
  document.querySelectorAll(".acc-trigger").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".acc-item");
      var isOpen = item.classList.contains("is-open");
      item.classList.toggle("is-open", !isOpen);
      btn.setAttribute("aria-expanded", String(!isOpen));
    });
  });

  /* ---------- Scroll reveal (opt-in: content is visible without JS) ---------- */
  if (!reducedMotion && "IntersectionObserver" in window) {
    var revealEls = [];
    document.querySelectorAll(".reveal").forEach(function (el) {
      // Anything already on screen stays visible; only ease in what's below.
      if (el.getBoundingClientRect().top > window.innerHeight) revealEls.push(el);
    });
    if (revealEls.length) {
      revealEls.forEach(function (el) { el.classList.add("will-reveal"); });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
      revealEls.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- Image band: gentle parallax ---------- */
  var band = document.querySelector(".image-band img");
  if (band && !reducedMotion) {
    var ticking = false;
    function parallax() {
      var rect = band.parentElement.getBoundingClientRect();
      var vh = window.innerHeight;
      if (rect.bottom > 0 && rect.top < vh) {
        var progress = (rect.top + rect.height / 2 - vh / 2) / vh; // -0.5 .. 0.5
        band.style.transform = "translateY(" + (progress * -9).toFixed(2) + "%)";
      }
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { window.requestAnimationFrame(parallax); ticking = true; }
    }, { passive: true });
    parallax();
  }

  /* ---------- Contact form → email ---------- */
  var form = document.getElementById("contactForm");
  var status = document.getElementById("formStatus");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      status.textContent = "Please complete all mandatory fields before sending.";
      form.reportValidity();
      return;
    }
    var first = form.first.value.trim();
    var last = form.last.value.trim();
    var email = form.email.value.trim();
    var subject = form.subject.value.trim();
    var message = form.message.value.trim();

    var body =
      "Name: " + first + " " + last + "\n" +
      "Email: " + email + "\n\n" +
      message;

    window.location.href =
      "mailto:indomituslaw@gmail.com" +
      "?subject=" + encodeURIComponent("[Website] " + subject) +
      "&body=" + encodeURIComponent(body);

    status.textContent = "Opening your email client. Your message is addressed to indomituslaw@gmail.com.";
  });
})();
