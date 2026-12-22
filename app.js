(function () {
  // Mobile menu toggle
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", function () {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileMenu.hidden = expanded;
    });

    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileMenu.hidden = true;
      });
    });
  }

  // Interactive Starting Point Selector
  const GOALS = {
    cbi: {
      mark: "./assets/brand/accel-analysis-a.png",
      markClass: "mark-tile-analysis",
      brand: "Accel Analysis · CBI Study",
      title: "Compare 387 U.S. metros and 720 Marketplace markets",
      desc: "Explore the 2027.1 Regional Competitive Benchmark Index (CBI) across 36 published indicators, compare overlapping metro and market geographies, and review regional Energy Insights for site selection and planning.",
      primaryLabel: "Open the CBI Study",
      primaryHref: "https://cbi.accelanalysis.com",
      secondaryLabel: "View Energy Insights",
      secondaryHref: "https://cbi.accelanalysis.com/energy-insights/",
      points: [
        "2027.1 profiles for 387 U.S. metros and 720 Accel Marketplace markets",
        "36 structured competitiveness indicators with peer comparisons",
        "Optional strategic advisory from Accel Analysis to turn findings into action"
      ]
    },
    ai: {
      mark: "./assets/brand/accel-analysis-a.png",
      markClass: "mark-tile-analysis",
      brand: "Accel Analysis · AI Readiness",
      title: "Set your team up before you scale up AI",
      desc: "We install the baseline business foundations that let your team and AI tools work cohesively—defining what AI handles, where human judgment stays, and how success is measured.",
      primaryLabel: "Book a Discovery Meeting",
      primaryHref: "https://outlook.office.com/book/AccelAnalysis1@NETORGFT15328873.onmicrosoft.com/s/Oru7j85iDEifvq8QNV5DjQ2?ismsaljsauthenabled",
      secondaryLabel: "Take Readiness Assessment",
      secondaryHref: "https://forms.office.com/r/bMSc12r3Bz",
      points: [
        "Redesign core workflows around people, processes, and AI",
        "Clear role ownership, documentation, training, and adoption support",
        "3-element scale readiness assessment to pinpoint your highest-value starting point"
      ]
    },
    marketplace: {
      mark: "./assets/brand/accel-marketplace-a.png",
      markClass: "mark-tile-marketplace",
      brand: "Accel Marketplace",
      title: "Run structured procurement across 720 local & regional markets",
      desc: "Accel Marketplace simplifies RFx workflows and connects buyers with qualified suppliers across the same 720 market boundaries benchmarked in CBI.",
      primaryLabel: "Visit Accel Marketplace",
      primaryHref: "https://rfx.accelanalysis.com",
      secondaryLabel: "Explore CBI Markets",
      secondaryHref: "https://cbi.accelanalysis.com",
      points: [
        "Clear, structured RFx and supplier discovery",
        "Aligned with CBI’s 720 Marketplace market geographies",
        "Built to connect organizations with capable regional suppliers"
      ]
    },
    workspace: {
      mark: "./assets/brand/accel-workspace-a.png",
      markClass: "mark-tile-workspace",
      brand: "Accel Workspace · Carrollton, VA",
      title: "Establish a flexible office, virtual address, and local presence",
      desc: "Accel Workspace offers virtual office, registered agent, coworking, and “Get Found” directory setup so growing companies operate from a credible foundation.",
      primaryLabel: "Visit Accel Workspace",
      primaryHref: "https://hi-coworking.com",
      secondaryLabel: "Book a Discovery Meeting",
      secondaryHref: "https://outlook.office.com/book/AccelAnalysis1@NETORGFT15328873.onmicrosoft.com/s/Oru7j85iDEifvq8QNV5DjQ2?ismsaljsauthenabled",
      points: [
        "Virtual office and registered agent services in Carrollton, VA",
        "Intimate coworking and meeting space for focused work",
        "“Get Found” local business directory setup"
      ]
    },
    displays: {
      mark: "./assets/brand/accel-digitaldisplays-a.png",
      markClass: "mark-tile-displays",
      brand: "Accel DigitalDisplays",
      title: "Set up and run self-serve digital menu boards and displays",
      desc: "Manage your own screens, menus, and promotional schedules directly from one simple self-serve platform—no outside management required.",
      primaryLabel: "Open Accel DigitalDisplays",
      primaryHref: "https://displays.accelanalysis.com",
      secondaryLabel: "Contact Our Team",
      secondaryHref: "#contact",
      points: [
        "Self-serve screen setup and live content updates",
        "Built for digital menu boards and customer-facing displays",
        "Direct control over schedules and screens whenever you need changes"
      ]
    }
  };

  const goalButtons = document.querySelectorAll("[data-goal]");
  const goalMark = document.getElementById("goal-mark");
  const goalMarkWrap = document.getElementById("goal-mark-wrap");
  const goalBrand = document.getElementById("goal-brand");
  const goalTitle = document.getElementById("goal-title");
  const goalDesc = document.getElementById("goal-desc");
  const goalPrimary = document.getElementById("goal-primary-cta");
  const goalSecondary = document.getElementById("goal-secondary-cta");
  const goalPoints = document.getElementById("goal-points");

  goalButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const key = btn.getAttribute("data-goal");
      const data = GOALS[key];
      if (!data) return;

      goalButtons.forEach(function (b) {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      goalMark.src = data.mark;
      goalMarkWrap.className = "mark-tile mark-tile-sm " + data.markClass;
      goalBrand.textContent = data.brand;
      goalTitle.textContent = data.title;
      goalDesc.textContent = data.desc;

      goalPrimary.textContent = data.primaryLabel;
      goalPrimary.href = data.primaryHref;

      goalSecondary.textContent = data.secondaryLabel;
      goalSecondary.href = data.secondaryHref;
      if (data.secondaryHref.startsWith("#")) {
        goalSecondary.removeAttribute("target");
        goalSecondary.removeAttribute("rel");
      } else {
        goalSecondary.setAttribute("target", "_blank");
        goalSecondary.setAttribute("rel", "noopener noreferrer");
      }

      goalPoints.innerHTML = "";
      data.points.forEach(function (pt) {
        const li = document.createElement("li");
        li.textContent = pt;
        goalPoints.appendChild(li);
      });
    });
  });

  // Audience Switcher
  const AUDIENCES = {
    enterprise: {
      title: "Existing Enterprises",
      desc: "Clarify revenue streams, strengthen lead conversion, and redesign core workflows so your team can adopt AI without overwhelm.",
      tools: "Accel Analysis Advisory · 3-Element Scale Assessment · Accel Marketplace"
    },
    econdev: {
      title: "Economic Developers & Localities",
      desc: "Benchmark regional competitiveness across 36 indicators, identify target-industry advantages, and activate local supplier networks.",
      tools: "CBI 2027.1 Study · Energy Insights · Accel Marketplace"
    },
    realestate: {
      title: "Real Estate Investors & Developers",
      desc: "Evaluate metros and local markets for site selection, understand regional energy and economic fundamentals, and support commercial tenants.",
      tools: "CBI 2027.1 Study · Site Selection Advisory · Accel Workspace"
    },
    operators: {
      title: "Sector-Focused Operators",
      desc: "Build practical workflows, dashboards, and customer-facing tools across Defense, Manufacturing, Construction, and multi-location hospitality.",
      tools: "Systems & Performance Advisory · Accel DigitalDisplays · Accel Workspace"
    }
  };

  const audButtons = document.querySelectorAll("[data-audience]");
  const audTitle = document.getElementById("aud-title");
  const audDesc = document.getElementById("aud-desc");
  const audTools = document.getElementById("aud-tools");

  audButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const key = btn.getAttribute("data-audience");
      const data = AUDIENCES[key];
      if (!data) return;

      audButtons.forEach(function (b) {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      audTitle.textContent = data.title;
      audDesc.textContent = data.desc;
      audTools.textContent = data.tools;
    });
  });
})();
