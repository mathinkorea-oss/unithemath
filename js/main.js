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
    if (target.matches("details.notice-details")) {
      return target.querySelector("summary");
    }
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

  function createScrollBackAnchor(labelText) {
    const wrap = document.createElement("p");
    wrap.className = "scroll-back";

    const back = document.createElement("a");
    back.href = "#";
    back.className = "scroll-back-link";
    back.textContent = labelText;
    back.addEventListener("click", onScrollBackClick);

    wrap.appendChild(back);
    return wrap;
  }

  function updateScrollBackLink() {
    removeScrollBackLinks();
    if (!scrollReturnStack.length) return;

    const entry = scrollReturnStack[scrollReturnStack.length - 1];
    const here = currentHashId();
    if (!entry || entry.toId !== here) return;

    if (entry.toId === "notice-elementary-experience") {
      const body = document.querySelector(
        "#notice-elementary-experience .notice-details-body"
      );
      if (!body) return;
      body.appendChild(
        createScrollBackAnchor("← 초등 수학체험으로 돌아가기")
      );
      return;
    }

    const title = findTitleForAnchorId(entry.toId);
    if (!title || !title.parentNode) return;

    title.parentNode.insertBefore(
      createScrollBackAnchor("← 이전 위치로"),
      title
    );
  }

  function focusReturnLink(link) {
    if (!link) return;
    link.setAttribute("tabindex", "-1");
    link.focus({ preventScroll: true });
    link.addEventListener(
      "blur",
      function () {
        link.removeAttribute("tabindex");
      },
      { once: true }
    );
  }

  function scrollToElementaryExperienceLink() {
    const link = document.getElementById("elementary-experience-example-link");
    if (!link) return;
    const headerEl = document.querySelector(".site-header");
    const offset = (headerEl ? headerEl.offsetHeight : 64) + 8;
    const top = link.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    window.setTimeout(function () {
      focusReturnLink(link);
    }, 320);
  }

  function onScrollBackClick(e) {
    e.preventDefault();
    if (!scrollReturnStack.length) return;

    const entry = scrollReturnStack.pop();
    setNavOpen(false);
    removeScrollBackLinks();

    if (entry.toId === "notice-elementary-experience") {
      history.replaceState(
        null,
        "",
        window.location.pathname +
          window.location.search +
          "#elementary-math"
      );
      scrollToElementaryExperienceLink();
      window.setTimeout(updateScrollBackLink, 360);
      return;
    }

    const nextUrl =
      window.location.pathname +
      window.location.search +
      (entry.fromHash || "");

    history.replaceState(null, "", nextUrl);
    window.scrollTo({ top: entry.scrollY, behavior: "smooth" });

    window.setTimeout(function () {
      updateScrollBackLink();
      const focusId = currentHashId();
      const focusTarget = focusId
        ? findTitleForAnchorId(focusId)
        : document.getElementById("hero-title");
      if (focusTarget) {
        focusReturnLink(focusTarget);
      }
    }, 320);
  }

  function openNoticeDetailsForHash() {
    const id = currentHashId();
    if (!id) return null;
    const el = document.getElementById(id);
    if (!el || !el.matches("details.notice-details")) return null;
    el.open = true;
    return el;
  }

  function scrollToNoticeTarget(detailsEl) {
    if (!detailsEl) return;
    const summary = detailsEl.querySelector("summary");
    if (!summary) return;
    const headerEl = document.querySelector(".site-header");
    const offset = (headerEl ? headerEl.offsetHeight : 64) + 8;
    const top = summary.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }

  function onInternalLinkClick(e) {
    const anchor = e.target.closest("a");
    if (!isInternalHashLink(anchor)) return;

    const toId = decodeURIComponent(anchor.getAttribute("href").slice(1));
    const noticeTarget = document.getElementById(toId);
    if (noticeTarget && noticeTarget.matches("details.notice-details")) {
      noticeTarget.open = true;
    }
    if (toId === currentHashId()) {
      if (noticeTarget && noticeTarget.matches("details.notice-details")) {
        window.setTimeout(function () {
          scrollToNoticeTarget(noticeTarget);
        }, 120);
      }
      return;
    }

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
    const notice = openNoticeDetailsForHash();
    if (notice) {
      window.setTimeout(function () {
        scrollToNoticeTarget(notice);
      }, 120);
    }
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
    const notice = openNoticeDetailsForHash();
    if (notice) {
      window.setTimeout(function () {
        scrollToNoticeTarget(notice);
      }, 120);
    }
    window.requestAnimationFrame(updateScrollBackLink);
  }

  function embedConstructionDiagramIfPresent() {
    const media = document.getElementById("notice-elementary-activity-media");
    if (!media || media.querySelector(".notice-media-item--construction")) {
      return;
    }

    const url = "assets/f-puzzle-construction-detail.webp";
    const probe = new Image();
    probe.onload = function () {
      const figure = document.createElement("figure");
      figure.className =
        "notice-media-item notice-media-item--construction";

      const img = document.createElement("img");
      img.className = "notice-media-photo notice-media-photo--construction";
      img.src = url;
      img.alt =
        "여러 원호와 직선의 교점을 이용해 F-퍼즐의 분할선을 찾는 작도 과정";
      img.width = 960;
      img.height = 640;
      img.decoding = "async";
      img.loading = "lazy";

      const caption = document.createElement("figcaption");
      caption.className = "notice-media-caption";
      caption.textContent =
        "① 작도하기 · 원호와 직선이 만나는 점을 찾아 퍼즐을 나눌 선을 그립니다.";

      figure.appendChild(img);
      figure.appendChild(caption);
      media.insertBefore(figure, media.firstChild);
    };
    probe.src = url;
  }

  embedConstructionDiagramIfPresent();

})();

// GA4: count visits and outbound consultation clicks on the live site only.
(function () {
  const id = "G-HG2LRKRK9G";
  if (location.hostname !== "unithemath.com" || window["ga-disable-" + id]) return;
  if (document.querySelector('script[src*="gtag/js?id=' + id + '"]')) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag("js", new Date());
  gtag("config", id, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  const tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
  document.head.appendChild(tag);

  document.addEventListener("click", function (event) {
    const link = event.target.closest && event.target.closest("a[href]");
    if (!link || link.origin !== "https://booking.naver.com") return;
    if (!/^\/booking\/6\/bizes\/1115546(?:\/|$)/.test(link.pathname)) return;
    gtag("event", "naver_booking_click", { send_to: id });
  }, true);
})();
