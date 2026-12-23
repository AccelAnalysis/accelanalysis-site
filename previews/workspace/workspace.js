(function () {
  "use strict";

  var header = document.getElementById("ws-header");
  var toggle = document.getElementById("ws-menu-toggle");
  var mobileMenu = document.getElementById("ws-mobile-menu");
  var megaPanel = document.getElementById("ws-mega-panel");
  var megaInner = document.getElementById("ws-mega-inner");

  // Relative prefix from this page to the workspace root ("" or "../").
  var depth = /\/(spaces|memberships|meetings|book|location|bookstore|portal)\/?$/.test(location.pathname.replace(/index\.html$/, "")) ? "../" : "";
  function u(path) { return depth + path; }

  var MEGA = {
    spaces: {
      title: "Spaces for focused work.",
      desc: "Day desks, the lounge, and private rooms on one calm floor plan in Carrollton.",
      cta: "Explore the spaces", href: "spaces/",
      items: [
        ["Day desks", "Basic, window sit-stand, and equipped seats. Half days from $29.", "spaces/#desks-heading"],
        ["Lounge", "An open lounge seating area within the workspace.", "spaces/#rooms-heading"],
        ["Private office", "D7, the whole room by the hour from $49.", "meetings/"],
        ["Conference room", "The conference table for group meetings, in 4-hour blocks.", "meetings/"]
      ]
    },
    memberships: {
      title: "Memberships that flex with your month.",
      desc: "Three plans with desk hours included every month. Renews monthly, cancel anytime.",
      cta: "Compare memberships", href: "memberships/",
      items: [
        ["Connect", "$69 a month with 10 included hours and 10% off regular rates.", "memberships/"],
        ["Member", "$159 a month with 20 included hours and 20% off regular rates.", "memberships/"],
        ["Plus", "$289 a month with 30 included hours and 30% off regular rates.", "memberships/"],
        ["Member portal", "Your membership, reservations, and door access in one place.", "portal/"]
      ]
    },
    meetings: {
      title: "Rooms for meetings that matter.",
      desc: "Host clients in Carrollton without crossing the James River Bridge.",
      cta: "View meeting rooms", href: "meetings/",
      items: [
        ["Conference room", "$249 weekday block, $299 evenings and weekends.", "meetings/"],
        ["Private meeting office", "D7 by the hour, $49 for 1 hour, with a closing door.", "meetings/"],
        ["Book on the floor plan", "Choose a room on the building floor plan and reserve it.", "book/?seat=mode-conference"],
        ["Plan a meeting", "Tell us about your group and we will help you choose a room.", "meetings/#meeting-inquiry"]
      ]
    }
  };

  var openMegaKey = null;
  var closeTimer = null;

  function syncHeader() {
    if (!header) return;
    var scrolled = window.scrollY > 40;
    var overHero = header.getAttribute("data-hero") !== "light";
    var menuOpen = mobileMenu && !mobileMenu.hidden;
    header.classList.toggle("is-transparent", overHero && !scrolled && !menuOpen && !openMegaKey);
    header.classList.toggle("is-mega-open", !!openMegaKey);
  }
  window.addEventListener("scroll", syncHeader, { passive: true });
  syncHeader();

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

  function renderMega(key) {
    var cfg = MEGA[key];
    if (!cfg || !megaInner) return;
    var cols = cfg.items.map(function (it) {
      return '<a class="ws-mega-item" href="' + u(it[2]) + '">' +
        '<span class="ws-mega-item-title">' + esc(it[0]) + '</span>' +
        '<span class="ws-mega-item-desc">' + esc(it[1]) + '</span></a>';
    }).join("");
    megaInner.innerHTML =
      '<div class="ws-mega-grid"><div class="ws-mega-lead"><h3>' + esc(cfg.title) + '</h3><p>' + esc(cfg.desc) + '</p>' +
      '<a class="ws-mega-cta" href="' + u(cfg.href) + '"><span>' + esc(cfg.cta) + '</span> <span class="arrow" aria-hidden="true">&rarr;</span></a></div>' +
      '<div class="ws-mega-cols">' + cols + '</div></div>';
  }

  function setExpanded(key) {
    document.querySelectorAll(".ws-nav-item[data-mega]").forEach(function (el) {
      var on = el.getAttribute("data-mega") === key;
      el.classList.toggle("is-open", on);
      var link = el.querySelector("a");
      if (link) link.setAttribute("aria-expanded", String(on));
    });
  }

  function openMega(key) {
    clearTimeout(closeTimer);
    if (openMegaKey !== key) renderMega(key);
    openMegaKey = key;
    if (megaPanel) { megaPanel.classList.add("is-open"); megaPanel.setAttribute("aria-hidden", "false"); }
    setExpanded(key);
    syncHeader();
  }

  function closeMega() {
    clearTimeout(closeTimer);
    openMegaKey = null;
    if (megaPanel) { megaPanel.classList.remove("is-open"); megaPanel.setAttribute("aria-hidden", "true"); }
    setExpanded(null);
    syncHeader();
  }

  var coarse = window.matchMedia && window.matchMedia("(hover: none)").matches;
  var lastPointerType = null;
  document.addEventListener("pointerdown", function (e) { lastPointerType = e.pointerType; }, true);

  document.querySelectorAll(".ws-nav-item[data-mega]").forEach(function (item) {
    var key = item.getAttribute("data-mega");
    var link = item.querySelector("a");
    item.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") openMega(key); });
    item.addEventListener("mouseleave", function () { closeTimer = setTimeout(closeMega, 180); });
    item.addEventListener("focusin", function () { openMega(key); });
    if (link) {
      link.addEventListener("click", function (e) {
        // Touch at desktop widths: first tap opens the panel, second follows the link.
        var touchLike = lastPointerType === "touch" || (lastPointerType === null && coarse);
        if (touchLike && openMegaKey !== key) { e.preventDefault(); openMega(key); }
      });
      link.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          openMega(key);
          setTimeout(function () {
            var first = megaInner && megaInner.querySelector("a");
            if (first) first.focus();
          }, 0);
        }
      });
    }
  });

  document.querySelectorAll(".ws-nav-item:not([data-mega])").forEach(function (item) {
    item.addEventListener("mouseenter", function () { closeTimer = setTimeout(closeMega, 120); });
  });

  if (megaPanel) {
    megaPanel.addEventListener("mouseenter", function () { clearTimeout(closeTimer); });
    megaPanel.addEventListener("mouseleave", function () { closeTimer = setTimeout(closeMega, 140); });
    megaPanel.addEventListener("click", function (e) { if (e.target.closest("a")) closeMega(); });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && openMegaKey) {
      var item = document.querySelector('.ws-nav-item[data-mega="' + openMegaKey + '"] a');
      closeMega();
      if (item) item.focus();
    }
    if (e.key === "Escape" && mobileMenu && !mobileMenu.hidden && toggle) {
      toggle.setAttribute("aria-expanded", "false");
      mobileMenu.hidden = true;
      syncHeader();
      toggle.focus();
    }
  });

  document.addEventListener("focusin", function (e) {
    if (!openMegaKey) return;
    if (megaPanel && megaPanel.contains(e.target)) return;
    if (e.target.closest && e.target.closest(".ws-nav-item[data-mega]")) return;
    closeMega();
  });

  document.addEventListener("click", function (e) {
    if (!openMegaKey) return;
    if (megaPanel && megaPanel.contains(e.target)) return;
    if (e.target.closest && e.target.closest(".ws-nav-item[data-mega]")) return;
    closeMega();
  });

  if (toggle && mobileMenu) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      mobileMenu.hidden = open;
      toggle.setAttribute("aria-label", open ? "Open menu" : "Close menu");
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

  // Interactive hairline tabs
  var tabs = Array.from(document.querySelectorAll(".ws-tab[data-tab]"));
  var panels = Array.from(document.querySelectorAll(".ws-panel[data-panel]"));
  function activateTab(key) {
    tabs.forEach(function (tab) {
      var active = tab.getAttribute("data-tab") === key;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.setAttribute("tabindex", active ? "0" : "-1");
    });
    panels.forEach(function (panel) { panel.hidden = panel.getAttribute("data-panel") !== key; });
  }
  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () { activateTab(tab.getAttribute("data-tab")); });
    tab.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        var next = tabs[(index + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        activateTab(next.getAttribute("data-tab"));
        next.focus();
      }
    });
  });

  // Inquiry forms: tour, membership, meeting room, contact
  document.querySelectorAll("form[data-confirm]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var target = document.getElementById(form.getAttribute("data-confirm"));
      if (!target) return;
      var nameField = form.querySelector("[name=name]");
      var first = nameField && nameField.value.trim().split(/\s+/)[0];
      var greet = target.querySelector("[data-confirm-name]");
      if (greet) greet.textContent = first ? "Thank you, " + first + "." : "Thank you.";
      form.hidden = true;
      target.hidden = false;
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });
  document.querySelectorAll("[data-confirm-reset]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = btn.closest("[data-confirm-panel]");
      var form = document.querySelector('form[data-confirm="' + target.id + '"]');
      if (form) { form.reset(); form.hidden = false; }
      target.hidden = true;
    });
  });
})();
