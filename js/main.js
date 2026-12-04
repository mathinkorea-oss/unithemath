(function () {
  "use strict";

  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const siteNav = document.querySelector(".site-nav");
  const navLinks = document.querySelectorAll(
    ".nav-link, .nav-sublink:not(.nav-sublink--muted)"
  );

  function setNavOpen(open) {
    if (!navToggle || !siteNav) return;
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    siteNav.classList.toggle("is-open", open);
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setNavOpen(!isOpen);
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        setNavOpen(false);
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setNavOpen(false);
    });
  }

  function onScroll() {
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    }
    updateActiveNav();
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const sectionIds = [
    "hero",
    "highlights",
    "about",
    "philosophy",
    "director-profile",
    "classes",
    "textbook-approach",
    "parents",
    "learning-update",
    "notices",
    "contact",
  ];

  const sections = sectionIds
    .map(function (id) {
      if (id === "contact") {
        return document.querySelector(".section.contact");
      }
      return document.getElementById(id);
    })
    .filter(Boolean);

  const navSectionMap = {
    hero: "hero",
    highlights: "hero",
    about: "about",
    philosophy: "about",
    "director-profile": "about",
    classes: "classes",
    "class-middle": "classes",
    "class-high": "classes",
    "elementary-math": "classes",
    "class-pace": "classes",
    "tuition-fees": "classes",
    "textbook-approach": "classes",
    parents: "parents",
    "learning-update": "parents",
    notices: "parents",
    contact: "contact",
  };

  function updateActiveNav() {
    const offset = (header ? header.offsetHeight : 0) + 48;
    let current = "hero";

    sections.forEach(function (section) {
      const top = section.getBoundingClientRect().top;
      if (top - offset <= 0) {
        current = section.id;
      }
    });

    const activeTop = navSectionMap[current] || current;

    document.querySelectorAll(".nav-link").forEach(function (link) {
      const href = link.getAttribute("href");
      const id = href && href.startsWith("#") ? href.slice(1) : "";
      const mapped = navSectionMap[id] || id;
      link.classList.toggle("is-active", mapped === activeTop);
    });
  }
})();