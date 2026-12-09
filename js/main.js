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

  function onScroll() {
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    }
    updateActiveNav();
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const scrollReturnStack = [];
  let pendingScrollReturn = null;

  function currentHashId() {
    const hash = window.location.hash;
    if (!hash || hash.length < 2) return "";
    return decodeURIComponent(hash.slice(1));
  }

  function isInternalHashLink(anchor) {
    if (!anchor || anchor.target === "_blank") return false;
    const href = anchor.getAttribute("href");
    if (!href || !href.startsWith("#")) return false;
    if (href === "#" || href === "#top") return false;
    const id = decodeURIComponent(href.slice(1));
    return Boolean(document.getElementById(id));
  }

  function findTitleForAnchorId(id) {
    const target = document.getElementById(id);
    if (!target) return null;
    if (target.matches("h1, h2, h3")) return target;

    const labelledBy = target.getAttribute("aria-labelledby");
    if (labelledBy) {
      const labelled = document.getElementById(labelledBy);
      if (labelled) return labelled;
    }

    const host = target.closest("section, article");
    if (host) {
      const labelled = host.getAttribute("aria-labelledby");
      if (labelled) {
        const el = document.getElementById(labelled);
        if (el) return el;
      }
      const heading = host.querySelector(
        "h2.section-title, h2[id], h3.class-card-title, h2.class-card-title"
      );
      if (heading) return heading;
    }

    return target.querySelector("h1, h2, h3");
  }

  function removeScrollBackLinks() {
    document.querySelectorAll(".scroll-back").forEach(function (node) {
      node.remove();
    });
  }

  function updateScrollBackLink() {
    removeScrollBackLinks();
    if (!scrollReturnStack.length) return;

    const entry = scrollReturnStack[scrollReturnStack.length - 1];
    const here = currentHashId();
    if (!entry || entry.toId !== here) return;

    const title = findTitleForAnchorId(entry.toId);
    if (!title || !title.parentNode) return;

    const wrap = document.createElement("p");
    wrap.className = "scroll-back";

    const back = document.createElement("a");
    back.href = "#";
    back.className = "scroll-back-link";
    back.textContent = "← 이전 위치로";
    back.addEventListener("click", onScrollBackClick);

    wrap.appendChild(back);
    title.parentNode.insertBefore(wrap, title);
  }

  function onScrollBackClick(e) {
    e.preventDefault();
    if (!scrollReturnStack.length) return;

    const entry = scrollReturnStack.pop();
    setNavOpen(false);

    const nextUrl =
      window.location.pathname +
      window.location.search +
      (entry.fromHash || "");

    history.replaceState(null, "", nextUrl);
    window.scrollTo({ top: entry.scrollY, behavior: "smooth" });

    removeScrollBackLinks();

    window.setTimeout(function () {
      updateScrollBackLink();
      const focusId = currentHashId();
      const focusTarget = focusId
        ? findTitleForAnchorId(focusId)
        : document.getElementById("hero-title");
      if (focusTarget) {
        focusTarget.setAttribute("tabindex", "-1");
        focusTarget.focus({ preventScroll: true });
        focusTarget.addEventListener(
          "blur",
          function () {
            focusTarget.removeAttribute("tabindex");
          },
          { once: true }
        );
      }
    }, 320);
  }

  function onInternalLinkClick(e) {
    const anchor = e.target.closest("a");
    if (!isInternalHashLink(anchor)) return;

    const toId = decodeURIComponent(anchor.getAttribute("href").slice(1));
    if (toId === currentHashId()) return;

    pendingScrollReturn = {
      scrollY: window.scrollY,
      fromHash: window.location.hash || "",
      toId: toId,
    };

    window.setTimeout(commitPendingScrollReturn, 60);
  }

  function commitPendingScrollReturn() {
    if (!pendingScrollReturn) return;
    if (pendingScrollReturn.toId !== currentHashId()) return;
    scrollReturnStack.push(pendingScrollReturn);
    pendingScrollReturn = null;
    updateScrollBackLink();
  }

  function onHashChange() {
    commitPendingScrollReturn();
    setNavOpen(false);
    window.requestAnimationFrame(updateScrollBackLink);
  }

  document.addEventListener("click", onInternalLinkClick, true);
  window.addEventListener("hashchange", onHashChange);

  window.addEventListener("popstate", function () {
    if (pendingScrollReturn) {
      commitPendingScrollReturn();
      setNavOpen(false);
      return;
    }
    if (scrollReturnStack.length) scrollReturnStack.pop();
    removeScrollBackLinks();
    window.requestAnimationFrame(updateScrollBackLink);
  });

  if (window.location.hash) {
    window.requestAnimationFrame(updateScrollBackLink);
  }

})();