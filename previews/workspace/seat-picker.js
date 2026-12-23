(function () {
  "use strict";

  var BOOK = "https://hi-coworking.com/book";
  var SEATS = {
    "seat-1": { id: "D1", name: "Basic seat", position: "Conference table, left end", features: ["Power at the seat", "TV display"], rates: [["Half day (morning or afternoon)", "$29"], ["Full day", "$49"]], href: BOOK, cta: "Book this seat" },
    "seat-2": { id: "D2", name: "Basic seat", position: "Conference table, right end", features: ["Power at the seat", "TV display"], rates: [["Half day (morning or afternoon)", "$29"], ["Full day", "$49"]], href: BOOK, cta: "Book this seat" },
    "seat-3": { id: "D3", name: "Window sit-stand seat", position: "Window pod, left", features: ["Window light", "Sit-stand desk", "Privacy divider", "Power at the seat"], rates: [["Half day (morning or afternoon)", "$39"], ["Full day", "$65"]], href: BOOK, cta: "Book this seat" },
    "seat-4": { id: "D4", name: "Window sit-stand seat", position: "Window pod, center", features: ["Window light", "Sit-stand desk", "Privacy divider", "Power at the seat"], rates: [["Half day (morning or afternoon)", "$39"], ["Full day", "$65"]], href: BOOK, cta: "Book this seat" },
    "seat-5": { id: "D5", name: "Equipped seat", position: "Window pod, right", features: ["Window light", "Sit-stand desk", "Curved monitor", "Laptop dock", "Privacy divider", "Power at the seat"], rates: [["Half day (morning or afternoon)", "$49"], ["Full day", "$79"]], href: BOOK, cta: "Book this seat" },
    "seat-6": { id: "D6", name: "Equipped seat", position: "Corner L-desk by the side door", features: ["Power at the seat", "Window light"], rates: [["Half day (morning or afternoon)", "$49"], ["Full day", "$79"]], href: BOOK, cta: "Book this seat" },
    "private-office": { id: "D7", name: "Private office", position: "Whole room, booked by the hour", features: ["Closing door", "TV display", "Power at the seat", "Window light"], rates: [["1 hour", "$49"]], note: "Members save 10%. Plus saves 15%.", href: BOOK + "?resource=private-office", cta: "Book the private office" },
    "mode-conference": { id: "Conference room", name: "Conference room", position: "Conference table, booked in 4-hour blocks", features: ["TV display", "Power at the seat"], rates: [["Weekday block", "$249"], ["Evenings & weekends", "$299"]], note: "Members save 10%. Plus saves 15%.", href: BOOK + "?resource=mode-conference", cta: "Book the conference room" }
  };

  var canvas = document.getElementById("ws-plan-canvas");
  var empty = document.getElementById("ws-seat-empty");
  var detail = document.getElementById("ws-seat-detail");
  var listButtons = Array.prototype.slice.call(document.querySelectorAll(".ws-seat-list [data-seat]"));
  var svgEl = null;

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

  function select(key) {
    var s = SEATS[key];
    if (!s) return;
    if (svgEl) {
      Array.prototype.forEach.call(svgEl.querySelectorAll("[data-resource-id]"), function (g) {
        var on = g.getAttribute("data-resource-id") === key;
        g.classList.toggle("is-selected", on);
        g.setAttribute("aria-pressed", String(on));
      });
    }
    listButtons.forEach(function (b) { b.classList.toggle("is-selected", b.getAttribute("data-seat") === key); });

    var idEl = document.getElementById("ws-seat-id");
    idEl.textContent = s.id;
    idEl.hidden = (s.id === s.name);
    document.getElementById("ws-seat-name").textContent = s.name;
    document.getElementById("ws-seat-position").textContent = s.position;
    document.getElementById("ws-seat-features").innerHTML = s.features.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("");
    document.getElementById("ws-seat-rates").innerHTML = s.rates.map(function (r) {
      return '<div class="ws-ledger-row"><span class="ws-ledger-key">' + esc(r[0]) + '</span><span class="ws-ledger-val">' + esc(r[1]) + "</span></div>";
    }).join("");
    var note = document.getElementById("ws-seat-note");
    note.hidden = !s.note;
    note.textContent = s.note || "";
    var book = document.getElementById("ws-seat-book");
    book.href = s.href;
    book.innerHTML = esc(s.cta) + ' <span aria-hidden="true">&rarr;</span>';
    empty.hidden = true;
    detail.hidden = false;
  }

  function wireSvg(svg) {
    svgEl = svg;
    svg.removeAttribute("width");
    svg.removeAttribute("height");
    Array.prototype.forEach.call(svg.querySelectorAll("[data-resource-id]"), function (g) {
      g.addEventListener("click", function () { select(g.getAttribute("data-resource-id")); });
      g.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(g.getAttribute("data-resource-id")); }
      });
    });
  }

  listButtons.forEach(function (b) {
    b.addEventListener("click", function () { select(b.getAttribute("data-seat")); });
  });

  fetch("../assets/floor-plan.svg")
    .then(function (r) { if (!r.ok) throw new Error("floor plan " + r.status); return r.text(); })
    .then(function (txt) {
      var doc = new DOMParser().parseFromString(txt, "image/svg+xml");
      var svg = doc.documentElement;
      if (!svg || svg.nodeName.toLowerCase() !== "svg") throw new Error("bad svg");
      canvas.innerHTML = "";
      canvas.appendChild(document.importNode(svg, true));
      wireSvg(canvas.querySelector("svg"));
    })
    .catch(function () { /* fallback image stays visible */ });
})();
