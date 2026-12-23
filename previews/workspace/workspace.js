(function () {
  "use strict";

  const header = document.getElementById("ws-header");
  const toggle = document.getElementById("ws-menu-toggle");
  const mobileMenu = document.getElementById("ws-mobile-menu");

  function syncHeader() {
    if (!header) return;
    const scrolled = window.scrollY > 40;
    const overHero = header.getAttribute("data-hero") !== "light";
    const menuOpen = mobileMenu && !mobileMenu.hidden;
    header.classList.toggle("is-transparent", overHero && !scrolled && !menuOpen);
  }

  window.addEventListener("scroll", syncHeader, { passive: true });
  syncHeader();

  if (toggle && mobileMenu) {
    toggle.addEventListener("click", function () {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      mobileMenu.hidden = open;
      syncHeader();
    });

    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        toggle.setAttribute("aria-expanded", "false");
        mobileMenu.hidden = true;
        syncHeader();
      });
    });
  }

  // Interactive Spaces & Plans Hairline Tabs
  const tabs = Array.from(document.querySelectorAll(".ws-tab[data-tab]"));
  const panels = Array.from(document.querySelectorAll(".ws-panel[data-panel]"));

  function activateTab(key) {
    tabs.forEach(function (tab) {
      const active = tab.getAttribute("data-tab") === key;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.setAttribute("tabindex", active ? "0" : "-1");
    });
    panels.forEach(function (panel) {
      const active = panel.getAttribute("data-panel") === key;
      panel.hidden = !active;
    });
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      activateTab(tab.getAttribute("data-tab"));
    });
    tab.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        const next = tabs[(index + 1) % tabs.length];
        activateTab(next.getAttribute("data-tab"));
        next.focus();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const prev = tabs[(index - 1 + tabs.length) % tabs.length];
        activateTab(prev.getAttribute("data-tab"));
        prev.focus();
      }
    });
  });

  // Nav shortcuts that jump directly to a specific tab
  document.querySelectorAll("[data-open-tab]").forEach(function (el) {
    el.addEventListener("click", function () {
      const targetTab = el.getAttribute("data-open-tab");
      if (targetTab) activateTab(targetTab);
    });
  });
})();
