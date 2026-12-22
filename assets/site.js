(function () {
  const BOOKING_URL = "https://outlook.office.com/book/AccelAnalysis1@NETORGFT15328873.onmicrosoft.com/s/Oru7j85iDEifvq8QNV5DjQ2?ismsaljsauthenabled";
  const SUPPORTED = ["en", "es", "fr"];

  const body = document.body;
  const root = body.getAttribute("data-root") || ".";
  const currentPage = body.getAttribute("data-page") || "home";
  const titleKey = body.getAttribute("data-title-key") || "title.home";

  function href(path) {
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

  // Render shared Header + Announcement Strip
  const headerSlot = document.getElementById("site-header-slot");
  if (headerSlot) {
    const navItems = [
      { id: "research", path: "research/", key: "nav.research" },
      { id: "capabilities", path: "capabilities/", key: "nav.capabilities" },
      { id: "industries", path: "industries/", key: "nav.industries" },
      { id: "platforms", path: "platforms/", key: "nav.platforms" },
      { id: "about", path: "about/", key: "nav.about" },
      { id: "contact", path: "contact/", key: "nav.contact" }
    ];

    const navHtml = navItems.map(function (item) {
      const current = item.id === currentPage ? ' aria-current="page"' : "";
      return '<a href="' + href(item.path) + '"' + current + ' data-internal="1" data-i18n="' + item.key + '">' + t(item.key) + "</a>";
    }).join("");

    const langHtml =
      '<div class="lang-switcher" role="group" aria-label="Language">' +
      '<button type="button" class="lang-btn" data-lang="en">EN</button>' +
      '<span class="lang-sep" aria-hidden="true">|</span>' +
      '<button type="button" class="lang-btn" data-lang="es">ES</button>' +
      '<span class="lang-sep" aria-hidden="true">|</span>' +
      '<button type="button" class="lang-btn" data-lang="fr">FR</button>' +
      "</div>";

    headerSlot.innerHTML =
      '<a class="skip-link" href="#main-content" data-i18n="skip">' + t("skip") + "</a>" +
      '<div class="announcement-bar">' +
        '<div class="container announcement-inner">' +
          '<a class="announcement-link" href="' + href("research/") + '" data-internal="1">' +
            '<span data-i18n="announce.text">' + t("announce.text") + "</span>" +
            '<span class="announcement-arrow" aria-hidden="true">&rarr;</span>' +
          "</a>" +
        "</div>" +
      "</div>" +
      '<header class="site-header" role="banner">' +
        '<div class="container header-inner">' +
          '<a class="brand-lockup" href="' + href("") + '" data-internal="1" aria-label="Accel Analysis">' +
            '<span class="brand-mark-pad"><img src="' + href("assets/brand/accel-analysis-a.png") + '" alt="" width="32" height="32" class="brand-mark"></span>' +
            '<span class="brand-wordmark">Accel Analysis</span>' +
          "</a>" +
          '<nav class="primary-nav" aria-label="Primary navigation">' + navHtml + "</nav>" +
          '<div class="header-right">' +
            langHtml +
            '<a class="btn btn-primary btn-header" href="' + BOOKING_URL + '" target="_blank" rel="noopener noreferrer" data-i18n="nav.book">' + t("nav.book") + "</a>" +
            '<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="' + t("nav.menu") + '">' +
              '<span class="menu-bar"></span><span class="menu-bar"></span><span class="menu-bar"></span>' +
            "</button>" +
          "</div>" +
        "</div>" +
        '<div id="mobile-menu" class="mobile-menu" hidden>' +
          '<div class="container">' +
            '<nav class="mobile-nav" aria-label="Mobile navigation">' + navHtml + "</nav>" +
            '<div class="mobile-tools">' +
              langHtml +
              '<a class="btn btn-primary" href="' + BOOKING_URL + '" target="_blank" rel="noopener noreferrer" data-i18n="nav.book">' + t("nav.book") + "</a>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</header>";
  }

  // Render shared Midnight Footer
  const footerSlot = document.getElementById("site-footer-slot");
  if (footerSlot) {
    footerSlot.innerHTML =
      '<footer class="site-footer" role="contentinfo">' +
        '<div class="container footer-grid">' +
          '<div class="footer-brand">' +
            '<a class="brand-lockup" href="' + href("") + '" data-internal="1">' +
              '<span class="brand-mark-pad"><img src="' + href("assets/brand/accel-analysis-a.png") + '" alt="" width="32" height="32" class="brand-mark"></span>' +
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
              '<li><a href="' + href("contact/") + '" data-internal="1" data-i18n="nav.contact">' + t("nav.contact") + "</a></li>" +
              '<li><a href="https://accelanalysis.com/terms" target="_blank" rel="noopener noreferrer" data-i18n="footer.terms">' + t("footer.terms") + "</a></li>" +
            "</ul>" +
          "</div>" +
        "</div>" +
        '<div class="container footer-bottom">' +
          '<p data-i18n="footer.copyright">' + t("footer.copyright") + "</p>" +
          '<p data-i18n="footer.photos">' + t("footer.photos") + "</p>" +
        "</div>" +
      "</footer>";
  }

  // Mobile Menu Toggle
  const toggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  if (toggle && mobileMenu) {
    toggle.addEventListener("click", function () {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      mobileMenu.hidden = open;
    });
  }

  // Home Industry Switcher State
  const INDUSTRY_DATA = [
    { key: "enterprise", titleKey: "home.ind.t1", descKey: "home.ind.d1", img: "assets/photos/metro-river-skyline.webp" },
    { key: "econdev", titleKey: "home.ind.t2", descKey: "home.ind.d2", img: "assets/photos/regional-aerial.webp" },
    { key: "realestate", titleKey: "home.ind.t3", descKey: "home.ind.d3", img: "assets/photos/downtown-towers.webp" },
    { key: "operators", titleKey: "home.ind.t4", descKey: "home.ind.d4", img: "assets/photos/coastal-pier.webp" }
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

  // Apply language across DOM, links, <html lang>, and <title>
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

    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      const isActive = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    // Preserve ?lang=... on internal links
    document.querySelectorAll('a[data-internal="1"]').forEach(function (a) {
      const raw = a.getAttribute("data-base-href") || a.getAttribute("href");
      a.setAttribute("data-base-href", raw);
      const parts = raw.split("#");
      const basePath = parts[0].split("?")[0];
      const hash = parts[1] ? "#" + parts[1] : "";
      a.setAttribute("href", lang === "en" ? basePath + hash : basePath + "?lang=" + lang + hash);
    });

    if (updateUrl && window.history && window.history.replaceState) {
      const url = new URL(window.location.href);
      if (lang === "en") url.searchParams.delete("lang");
      else url.searchParams.set("lang", lang);
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    }

    renderIndustryStage();
  }

  document.querySelectorAll(".lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyLang(btn.getAttribute("data-lang"), true);
    });
  });

  applyLang(activeLang, false);
})();
