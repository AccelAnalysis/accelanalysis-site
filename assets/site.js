(function () {
  const BOOKING_URL = "https://outlook.office.com/book/AccelAnalysis1@NETORGFT15328873.onmicrosoft.com/s/Oru7j85iDEifvq8QNV5DjQ2?ismsaljsauthenabled";
  const SUPPORTED = ["en", "es", "fr"];

  const body = document.body;
  const root = body.getAttribute("data-root") || ".";
  const currentPage = body.getAttribute("data-page") || "home";
  const titleKey = body.getAttribute("data-title-key") || "title.home";

  function href(path) {
    if (root === "/") return "/" + path;
    if (path === "") return root === "." ? "./" : "../";
    return root + "/" + path;
  }

  function detectLang() {
    const params = new URLSearchParams(window.location.search);
    const q = (params.get("lang") || "").toLowerCase();
    if (SUPPORTED.includes(q)) {
      try { localStorage.setItem("accel_lang", q); } catch (e) {}
      return q;
    }
    try {
      const saved = (localStorage.getItem("accel_lang") || "").toLowerCase();
      if (SUPPORTED.includes(saved)) return saved;
    } catch (e) {}
    return "en";
  }

  let activeLang = detectLang();

  function t(key) {
    const dict = (window.ACCEL_I18N && window.ACCEL_I18N[activeLang]) || window.ACCEL_I18N.en;
    return (dict && dict[key]) || (window.ACCEL_I18N.en && window.ACCEL_I18N.en[key]) || key;
  }

  // Mega-menu definitions
  const MEGA_MENUS = {
    research: {
      titleKey: "mega.res.title",
      descKey: "mega.res.desc",
      ctaHref: "research/",
      ctaKey: "home.res.all",
      items: [
        { titleKey: "res.cat.s1.title", descKey: "home.res.c1.desc", url: "https://cbi.accelanalysis.com", ext: true },
        { titleKey: "res.cat.s2.title", descKey: "home.res.c2.desc", url: "https://cbi.accelanalysis.com/energy-insights/", ext: true },
        { titleKey: "res.cat.s3.title", descKey: "res.cat.s3.desc", url: "research/", ext: false }
      ]
    },
    capabilities: {
      titleKey: "mega.cap.title",
      descKey: "mega.cap.desc",
      ctaHref: "capabilities/",
      ctaKey: "nav.capabilities",
      items: [
        { titleKey: "cap.b1.title", descKey: "cap.b1.desc", url: "capabilities/", ext: false },
        { titleKey: "cap.b2.title", descKey: "cap.b2.desc", url: "capabilities/", ext: false },
        { titleKey: "cap.b3.title", descKey: "cap.b3.desc", url: "capabilities/#ai-readiness", ext: false }
      ]
    },
    industries: {
      titleKey: "mega.ind.title",
      descKey: "mega.ind.desc",
      ctaHref: "industries/",
      ctaKey: "home.ind.link",
      items: [
        { titleKey: "home.ind.t1", descKey: "home.ind.d1", url: "industries/", ext: false },
        { titleKey: "home.ind.t2", descKey: "home.ind.d2", url: "industries/", ext: false },
        { titleKey: "home.ind.t3", descKey: "home.ind.d3", url: "industries/", ext: false }
      ]
    },
    platforms: {
      titleKey: "mega.plat.title",
      descKey: "mega.plat.desc",
      ctaHref: "platforms/",
      ctaKey: "home.plat.link",
      items: [
        { rawTitle: "Accel Marketplace", descKey: "home.plat.mp", url: "https://rfx.accelanalysis.com", ext: true },
        { rawTitle: "Accel Workspace", descKey: "home.plat.ws", url: "https://hi-coworking.com", ext: true },
        { rawTitle: "Accel DigitalDisplays", descKey: "home.plat.dd", url: "https://displays.accelanalysis.com", ext: true }
      ]
    }
  };

  // Render Header + Mega-Menu
  const headerSlot = document.getElementById("site-header-slot");
  if (headerSlot) {
    const navItems = [
      { id: "research", path: "research/", key: "nav.research", mega: true },
      { id: "capabilities", path: "capabilities/", key: "nav.capabilities", mega: true },
      { id: "industries", path: "industries/", key: "nav.industries", mega: true },
      { id: "platforms", path: "platforms/", key: "nav.platforms", mega: true },
      { id: "about", path: "about/", key: "nav.about", mega: false },
      { id: "speaker", path: "speaker/", key: "nav.speaker", mega: false },
      { id: "contact", path: "contact/", key: "nav.contact", mega: false }
    ];

    const desktopNavHtml = navItems.map(function (item) {
      const current = item.id === currentPage ? ' aria-current="page"' : "";
      const megaAttr = item.mega ? ' data-mega="' + item.id + '"' : "";
      return '<div class="nav-item"' + megaAttr + '><a class="nav-link" href="' + href(item.path) + '"' + current + ' data-internal="1" data-i18n="' + item.key + '">' + t(item.key) + "</a></div>";
    }).join("");

    const mobileNavHtml = navItems.map(function (item) {
      return '<a href="' + href(item.path) + '" data-internal="1" data-i18n="' + item.key + '">' + t(item.key) + "</a>";
    }).join("");

    const langHtml =
      '<div class="lang-switcher" role="group" aria-label="Language">' +
      '<button type="button" class="lang-btn" data-lang="en">EN</button>' +
      '<span class="lang-sep" aria-hidden="true">/</span>' +
      '<button type="button" class="lang-btn" data-lang="es">ES</button>' +
      '<span class="lang-sep" aria-hidden="true">/</span>' +
      '<button type="button" class="lang-btn" data-lang="fr">FR</button>' +
      "</div>";

    const initialTrans = currentPage === "home" ? " is-transparent" : "";

    headerSlot.innerHTML =
      '<a class="skip-link" href="#main-content" data-i18n="skip">' + t("skip") + "</a>" +
      '<header class="site-header' + initialTrans + '" id="site-header" role="banner">' +
        '<div class="container header-inner">' +
          '<a class="brand-lockup" href="' + href("") + '" data-internal="1" aria-label="Accel Analysis">' +
            '<span class="brand-mark-pad"><img src="' + href("assets/brand/accel-analysis-a.png") + '" alt="" width="30" height="30" class="brand-mark"></span>' +
            '<span class="brand-wordmark">Accel Analysis</span>' +
          "</a>" +
          '<nav class="primary-nav" aria-label="Primary navigation">' + desktopNavHtml + "</nav>" +
          '<div class="header-right">' +
            langHtml +
            '<a class="btn btn-header btn-header-adaptive" href="' + BOOKING_URL + '" target="_blank" rel="noopener noreferrer" data-i18n="nav.book">' + t("nav.book") + "</a>" +
            '<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="' + t("nav.menu") + '">' +
              '<span class="menu-bar"></span><span class="menu-bar"></span>' +
            "</button>" +
          "</div>" +
        "</div>" +
        '<div id="mobile-menu" class="mobile-menu" hidden>' +
          '<div class="container">' +
            '<nav class="mobile-nav" aria-label="Mobile navigation">' + mobileNavHtml + "</nav>" +
            '<div class="mobile-tools">' +
              langHtml +
              '<a class="btn btn-solid-dark" href="' + BOOKING_URL + '" target="_blank" rel="noopener noreferrer" data-i18n="nav.book">' + t("nav.book") + "</a>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</header>" +
      '<div id="mega-panel" class="mega-panel" aria-hidden="true"><div class="container" id="mega-panel-inner"></div></div>';
  }

  // Render Obsidian Footer
  const footerSlot = document.getElementById("site-footer-slot");
  if (footerSlot) {
    footerSlot.innerHTML =
      '<footer class="site-footer" role="contentinfo">' +
        '<div class="container footer-grid">' +
          '<div>' +
            '<a class="brand-lockup" href="' + href("") + '" data-internal="1">' +
              '<span class="brand-mark-pad"><img src="' + href("assets/brand/accel-analysis-a.png") + '" alt="" width="30" height="30" class="brand-mark"></span>' +
              '<span class="brand-wordmark">Accel Analysis</span>' +
            "</a>" +
            '<p class="footer-note" data-i18n="footer.tagline">' + t("footer.tagline") + "</p>" +
            '<div class="footer-meta">' +
              "<span>15373 Carrollton Blvd, Carrollton, VA 23314</span>" +
              '<a href="tel:+17572360651">(757) 236-0651</a>' +
              '<a href="mailto:hello@accelanalysis.com">hello@accelanalysis.com</a>' +
            "</div>" +
          "</div>" +
          '<div class="footer-col">' +
            '<h4 data-i18n="footer.col.research">' + t("footer.col.research") + "</h4>" +
            "<ul>" +
              '<li><a href="' + href("research/") + '" data-internal="1" data-i18n="footer.allStudies">' + t("footer.allStudies") + "</a></li>" +
              '<li><a href="https://cbi.accelanalysis.com" target="_blank" rel="noopener noreferrer" data-i18n="footer.cbi">' + t("footer.cbi") + "</a></li>" +
              '<li><a href="https://cbi.accelanalysis.com/energy-insights/" target="_blank" rel="noopener noreferrer" data-i18n="footer.energy">' + t("footer.energy") + "</a></li>" +
            "</ul>" +
          "</div>" +
          '<div class="footer-col">' +
            '<h4 data-i18n="footer.col.platforms">' + t("footer.col.platforms") + "</h4>" +
            "<ul>" +
              '<li><a href="https://rfx.accelanalysis.com" target="_blank" rel="noopener noreferrer">Accel Marketplace</a></li>' +
              '<li><a href="https://hi-coworking.com" target="_blank" rel="noopener noreferrer">Accel Workspace</a></li>' +
              '<li><a href="https://displays.accelanalysis.com" target="_blank" rel="noopener noreferrer">Accel DigitalDisplays</a></li>' +
            "</ul>" +
          "</div>" +
          '<div class="footer-col">' +
            '<h4 data-i18n="footer.col.company">' + t("footer.col.company") + "</h4>" +
            "<ul>" +
              '<li><a href="' + href("capabilities/") + '" data-internal="1" data-i18n="nav.capabilities">' + t("nav.capabilities") + "</a></li>" +
              '<li><a href="' + href("industries/") + '" data-internal="1" data-i18n="nav.industries">' + t("nav.industries") + "</a></li>" +
              '<li><a href="' + href("about/") + '" data-internal="1" data-i18n="nav.about">' + t("nav.about") + "</a></li>" +
              '<li><a href="' + href("speaker/") + '" data-internal="1" data-i18n="nav.speaker">' + t("nav.speaker") + "</a></li>" +
              '<li><a href="' + href("contact/") + '" data-internal="1" data-i18n="nav.contact">' + t("nav.contact") + "</a></li>" +
              '<li><a href="' + href("terms/") + '" data-internal="1" data-i18n="footer.terms">' + t("footer.terms") + "</a></li>" +
              '<li><a href="' + href("privacy/") + '" data-internal="1" data-i18n="footer.privacy">' + t("footer.privacy") + "</a></li>" +
            "</ul>" +
          "</div>" +
        "</div>" +
        '<div class="container footer-bottom">' +
          '<p data-i18n="footer.copyright">' + t("footer.copyright") + "</p>" +
          '<p data-i18n="footer.photos">' + t("footer.photos") + "</p>" +
        "</div>" +
      "</footer>";
  }

  // Transparent-to-Solid Header Scroll + Mega-Menu Logic
  const headerEl = document.getElementById("site-header");
  const megaPanel = document.getElementById("mega-panel");
  const megaInner = document.getElementById("mega-panel-inner");
  let openMegaKey = null;
  let megaCloseTimer = null;

  function syncHeaderStyle() {
    if (!headerEl || currentPage !== "home") return;
    const scrolled = window.scrollY > 40;
    const mobileOpen = document.getElementById("mobile-menu") && !document.getElementById("mobile-menu").hidden;
    headerEl.classList.toggle("is-transparent", !scrolled && !openMegaKey && !mobileOpen);
  }

  window.addEventListener("scroll", syncHeaderStyle, { passive: true });

  function renderMega(key) {
    const cfg = MEGA_MENUS[key];
    if (!cfg || !megaInner) return;
    const colsHtml = cfg.items.map(function (it) {
      const targetUrl = it.ext ? it.url : href(it.url);
      const attrs = it.ext ? ' target="_blank" rel="noopener noreferrer"' : ' data-internal="1"';
      const titleText = it.rawTitle || t(it.titleKey);
      return (
        '<a class="mega-item" href="' + targetUrl + '"' + attrs + '>' +
          '<span class="mega-item-title">' + titleText + (it.ext ? " ↗" : "") + "</span>" +
          '<span class="mega-item-desc">' + t(it.descKey) + "</span>" +
        "</a>"
      );
    }).join("");

    megaInner.innerHTML =
      '<div class="mega-grid">' +
        '<div class="mega-lead">' +
          "<h3>" + t(cfg.titleKey) + "</h3>" +
          "<p>" + t(cfg.descKey) + "</p>" +
          '<a class="editorial-link" href="' + href(cfg.ctaHref) + '" data-internal="1"><span>' + t(cfg.ctaKey) + '</span> <span class="arrow" aria-hidden="true">&rarr;</span></a>' +
        "</div>" +
        '<div class="mega-cols">' + colsHtml + "</div>" +
      "</div>";
    syncInternalLinks();
  }

  function openMega(key) {
    clearTimeout(megaCloseTimer);
    openMegaKey = key;
    renderMega(key);
    if (megaPanel) {
      megaPanel.classList.add("is-open");
      megaPanel.setAttribute("aria-hidden", "false");
    }
    document.querySelectorAll(".nav-item[data-mega]").forEach(function (el) {
      el.classList.toggle("is-open", el.getAttribute("data-mega") === key);
    });
    syncHeaderStyle();
  }

  function closeMega() {
    openMegaKey = null;
    if (megaPanel) {
      megaPanel.classList.remove("is-open");
      megaPanel.setAttribute("aria-hidden", "true");
    }
    document.querySelectorAll(".nav-item[data-mega]").forEach(function (el) {
      el.classList.remove("is-open");
    });
    syncHeaderStyle();
  }

  document.querySelectorAll(".nav-item[data-mega]").forEach(function (item) {
    const key = item.getAttribute("data-mega");
    item.addEventListener("mouseenter", function () { openMega(key); });
    item.addEventListener("mouseleave", function () {
      megaCloseTimer = setTimeout(closeMega, 180);
    });
  });

  if (megaPanel) {
    megaPanel.addEventListener("mouseenter", function () { clearTimeout(megaCloseTimer); });
    megaPanel.addEventListener("mouseleave", function () {
      megaCloseTimer = setTimeout(closeMega, 140);
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && openMegaKey) closeMega();
  });

  // Mobile Menu Toggle
  const toggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  if (toggle && mobileMenu) {
    toggle.addEventListener("click", function () {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      mobileMenu.hidden = open;
      syncHeaderStyle();
    });
  }

  // 3-Slide Kinetic Hero Carousel (Home)
  const heroCarousel = document.getElementById("hero-carousel");
  const HERO_SLIDES = [
    { h1: "hero.s1.h1", sub: "hero.s1.sub", cta: "hero.s1.cta", ctaHref: "research/", ext: false },
    { h1: "hero.s2.h1", sub: "hero.s2.sub", cta: "hero.s2.cta", ctaHref: "https://cbi.accelanalysis.com/energy-insights/", ext: true },
    { h1: "hero.s3.h1", sub: "hero.s3.sub", cta: "hero.s3.cta", ctaHref: "capabilities/#ai-readiness", ext: false }
  ];
  let slideIdx = 0;
  let slideTimer = null;
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function renderHeroSlide(idx) {
    if (!heroCarousel) return;
    slideIdx = idx;
    const s = HERO_SLIDES[slideIdx];
    heroCarousel.querySelectorAll(".hero-slide").forEach(function (el, i) {
      el.classList.toggle("is-active", i === slideIdx);
    });
    heroCarousel.querySelectorAll(".hero-tab").forEach(function (tab, i) {
      const active = i === slideIdx;
      tab.classList.remove("is-active");
      tab.setAttribute("aria-selected", String(active));
      // Force animation restart on active progress bar
      if (active) {
        void tab.offsetWidth;
        tab.classList.add("is-active");
      }
    });
    const hEl = document.getElementById("hero-h1");
    const pEl = document.getElementById("hero-sub");
    const cEl = document.getElementById("hero-cta");
    if (hEl) hEl.textContent = t(s.h1);
    if (pEl) pEl.textContent = t(s.sub);
    if (cEl) {
      cEl.querySelector("span").textContent = t(s.cta);
      if (s.ext) {
        cEl.removeAttribute("data-internal");
        cEl.href = s.ctaHref;
        cEl.target = "_blank";
        cEl.rel = "noopener noreferrer";
      } else {
        cEl.setAttribute("data-internal", "1");
        cEl.setAttribute("data-base-href", href(s.ctaHref));
        cEl.removeAttribute("target");
        cEl.removeAttribute("rel");
        cEl.href = href(s.ctaHref);
        syncInternalLinks();
      }
    }
  }

  function startCarousel() {
    if (!heroCarousel || reducedMotion) return;
    clearInterval(slideTimer);
    slideTimer = setInterval(function () {
      renderHeroSlide((slideIdx + 1) % HERO_SLIDES.length);
    }, 7000);
  }

  if (heroCarousel) {
    heroCarousel.querySelectorAll(".hero-tab").forEach(function (tab, i) {
      tab.addEventListener("click", function () {
        renderHeroSlide(i);
        startCarousel();
      });
    });
    heroCarousel.addEventListener("mouseenter", function () {
      heroCarousel.classList.add("is-paused");
      clearInterval(slideTimer);
    });
    heroCarousel.addEventListener("mouseleave", function () {
      heroCarousel.classList.remove("is-paused");
      startCarousel();
    });
    startCarousel();
  }

  // LIVE 387-Metro CBI Intelligence Bar (Home & Research)
  const cbiWidget = document.getElementById("cbi-live-widget");
  let cbiMetros = [];
  let selectedMetro = null;

  function selectMetro(m) {
    if (!m || !cbiWidget) return;
    selectedMetro = m;
    const nameEl = document.getElementById("cbi-metro-name");
    const regEl = document.getElementById("cbi-metro-region");
    const rankEl = document.getElementById("cbi-metro-rank");
    const scoreEl = document.getElementById("cbi-metro-score");
    const p1Val = document.getElementById("cbi-p1-val");
    const p2Val = document.getElementById("cbi-p2-val");
    const p3Val = document.getElementById("cbi-p3-val");
    const p1Bar = document.getElementById("cbi-p1-bar");
    const p2Bar = document.getElementById("cbi-p2-bar");
    const p3Bar = document.getElementById("cbi-p3-bar");
    const linkEl = document.getElementById("cbi-profile-link");

    if (nameEl) nameEl.textContent = m.name;
    if (regEl) regEl.textContent = m.region + " " + t("cbi.live.region") + " · CBSA " + m.cbsa;
    if (rankEl) rankEl.textContent = "#" + m.rank + " / 387";
    if (scoreEl) scoreEl.textContent = Number(m.cbi).toFixed(1);
    if (p1Val) p1Val.textContent = m.foundations != null ? Number(m.foundations).toFixed(1) : "—";
    if (p2Val) p2Val.textContent = m.agents != null ? Number(m.agents).toFixed(1) : "—";
    if (p3Val) p3Val.textContent = m.outcomes != null ? Number(m.outcomes).toFixed(1) : "—";
    if (p1Bar) p1Bar.style.width = (m.foundations != null ? Math.min(100, m.foundations) : 0) + "%";
    if (p2Bar) p2Bar.style.width = (m.agents != null ? Math.min(100, m.agents) : 0) + "%";
    if (p3Bar) p3Bar.style.width = (m.outcomes != null ? Math.min(100, m.outcomes) : 0) + "%";
    if (linkEl) linkEl.href = "https://cbi.accelanalysis.com/#metro/" + m.slug;

    cbiWidget.querySelectorAll(".cbi-quick-btn").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-cbsa") === m.cbsa);
    });
  }

  if (cbiWidget) {
    const searchInput = document.getElementById("cbi-search-input");
    const resultsBox = document.getElementById("cbi-search-results");

    fetch(href("assets/cbi-index.json"))
      .then(function (r) { return r.json(); })
      .then(function (rows) {
        cbiMetros = rows;
        const austin = rows.find(function (r) { return r.cbsa === "12420"; }) || rows[0];
        selectMetro(austin);
      })
      .catch(function () {});

    cbiWidget.querySelectorAll(".cbi-quick-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const cbsa = btn.getAttribute("data-cbsa");
        const found = cbiMetros.find(function (r) { return r.cbsa === cbsa; });
        if (found) {
          selectMetro(found);
          if (searchInput) searchInput.value = "";
          if (resultsBox) resultsBox.hidden = true;
        }
      });
    });

    if (searchInput && resultsBox) {
      searchInput.addEventListener("input", function () {
        const q = searchInput.value.trim().toLowerCase();
        if (!q) {
          resultsBox.hidden = true;
          resultsBox.innerHTML = "";
          return;
        }
        const matches = cbiMetros.filter(function (r) {
          return r.name.toLowerCase().includes(q) || r.cbsa.includes(q);
        }).slice(0, 8);

        if (!matches.length) {
          resultsBox.innerHTML = '<div class="cbi-result-btn" style="cursor:default;opacity:0.65">' + t("cbi.live.noMatch") + "</div>";
          resultsBox.hidden = false;
          return;
        }

        resultsBox.innerHTML = matches.map(function (m) {
          return '<button type="button" class="cbi-result-btn" data-pick-cbsa="' + m.cbsa + '"><span>' + m.name + '</span><span class="cbi-result-rank">#' + m.rank + " · " + Number(m.cbi).toFixed(1) + "</span></button>";
        }).join("");
        resultsBox.hidden = false;

        resultsBox.querySelectorAll("[data-pick-cbsa]").forEach(function (b) {
          b.addEventListener("click", function () {
            const cbsa = b.getAttribute("data-pick-cbsa");
            const chosen = cbiMetros.find(function (r) { return r.cbsa === cbsa; });
            if (chosen) {
              selectMetro(chosen);
              searchInput.value = chosen.name;
              resultsBox.hidden = true;
            }
          });
        });
      });

      document.addEventListener("click", function (e) {
        if (!cbiWidget.contains(e.target)) resultsBox.hidden = true;
      });
    }
  }

  // Home Industry Switcher (using bespoke art-directed visuals)
  const INDUSTRY_DATA = [
    { titleKey: "home.ind.t1", descKey: "home.ind.d1", img: "assets/editorial/editorial-advisory.jpg" },
    { titleKey: "home.ind.t2", descKey: "home.ind.d2", img: "assets/editorial/hero-skyline.jpg" },
    { titleKey: "home.ind.t3", descKey: "home.ind.d3", img: "assets/editorial/hero-energy.jpg" },
    { titleKey: "home.ind.t4", descKey: "home.ind.d4", img: "assets/editorial/editorial-platforms.jpg" }
  ];
  let activeIndustryIdx = 0;

  function renderIndustryStage() {
    const imgEl = document.getElementById("ind-stage-img");
    const titleEl = document.getElementById("ind-stage-title");
    const descEl = document.getElementById("ind-stage-desc");
    if (!imgEl || !titleEl || !descEl) return;
    const item = INDUSTRY_DATA[activeIndustryIdx];
    imgEl.src = href(item.img);
    imgEl.alt = t(item.titleKey);
    titleEl.textContent = t(item.titleKey);
    descEl.textContent = t(item.descKey);
  }

  const indTabs = document.querySelectorAll("[data-industry-idx]");
  indTabs.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeIndustryIdx = Number(btn.getAttribute("data-industry-idx")) || 0;
      indTabs.forEach(function (b, idx) {
        const isOn = idx === activeIndustryIdx;
        b.classList.toggle("is-active", isOn);
        b.setAttribute("aria-selected", String(isOn));
      });
      renderIndustryStage();
    });
  });

  // Scroll Reveal Observer
  const revealEls = document.querySelectorAll("[data-reveal]");
  if (!reducedMotion && "IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  function syncInternalLinks() {
    document.querySelectorAll('a[data-internal="1"]').forEach(function (a) {
      const raw = a.getAttribute("data-base-href") || a.getAttribute("href");
      a.setAttribute("data-base-href", raw);
      const parts = raw.split("#");
      const basePath = parts[0].split("?")[0];
      const hash = parts[1] ? "#" + parts[1] : "";
      a.setAttribute("href", activeLang === "en" ? basePath + hash : basePath + "?lang=" + activeLang + hash);
    });
  }

  function applyLang(lang, updateUrl) {
    if (!SUPPORTED.includes(lang)) lang = "en";
    activeLang = lang;
    try { localStorage.setItem("accel_lang", lang); } catch (e) {}

    document.documentElement.lang = lang;
    document.title = t(titleKey);

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const k = el.getAttribute("data-i18n");
      if (k) el.textContent = t(k);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      const k = el.getAttribute("data-i18n-placeholder");
      if (k) el.setAttribute("placeholder", t(k));
    });

    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      const isActive = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    syncInternalLinks();

    if (updateUrl && window.history && window.history.replaceState) {
      const url = new URL(window.location.href);
      if (lang === "en") url.searchParams.delete("lang");
      else url.searchParams.set("lang", lang);
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    }

    renderHeroSlide(slideIdx);
    renderIndustryStage();
    if (selectedMetro) selectMetro(selectedMetro);
    if (openMegaKey) renderMega(openMegaKey);
  }

  document.querySelectorAll(".lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyLang(btn.getAttribute("data-lang"), true);
    });
  });

  applyLang(activeLang, false);
  syncHeaderStyle();
})();
