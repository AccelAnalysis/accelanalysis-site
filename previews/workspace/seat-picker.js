(function () {
  "use strict";

  var BOOK = "https://hi-coworking.com/book";
  var SEATS = {
    "seat-1": { id: "D1", name: "Basic seat", position: "Conference table, left end", features: ["Power at the seat", "TV display"], kind: "desk", half: 29, full: 49, rates: [["Half day (morning or afternoon)", "$29"], ["Full day", "$49"]], href: BOOK },
    "seat-2": { id: "D2", name: "Basic seat", position: "Conference table, right end", features: ["Power at the seat", "TV display"], kind: "desk", half: 29, full: 49, rates: [["Half day (morning or afternoon)", "$29"], ["Full day", "$49"]], href: BOOK },
    "seat-3": { id: "D3", name: "Window sit-stand seat", position: "Window pod, left", features: ["Window light", "Sit-stand desk", "Privacy divider", "Power at the seat"], kind: "desk", half: 39, full: 65, rates: [["Half day (morning or afternoon)", "$39"], ["Full day", "$65"]], href: BOOK },
    "seat-4": { id: "D4", name: "Window sit-stand seat", position: "Window pod, center", features: ["Window light", "Sit-stand desk", "Privacy divider", "Power at the seat"], kind: "desk", half: 39, full: 65, rates: [["Half day (morning or afternoon)", "$39"], ["Full day", "$65"]], href: BOOK },
    "seat-5": { id: "D5", name: "Equipped seat", position: "Window pod, right", features: ["Window light", "Sit-stand desk", "Curved monitor", "Laptop dock", "Privacy divider", "Power at the seat"], kind: "desk", half: 49, full: 79, rates: [["Half day (morning or afternoon)", "$49"], ["Full day", "$79"]], href: BOOK },
    "seat-6": { id: "D6", name: "Equipped seat", position: "Corner L-desk by the side door", features: ["Power at the seat", "Window light"], kind: "desk", half: 49, full: 79, rates: [["Half day (morning or afternoon)", "$49"], ["Full day", "$79"]], href: BOOK },
    "private-office": { id: "D7", name: "Private office", position: "Whole room, booked by the hour", features: ["Closing door", "TV display", "Power at the seat", "Window light"], kind: "office", hourly: 49, note: "Members save 10%. Plus saves 15%.", rates: [["1 hour", "$49"]], href: BOOK + "?resource=private-office" },
    "mode-conference": { id: "Conference room", name: "Conference room", position: "Conference table, booked in 4-hour blocks", features: ["TV display", "Power at the seat"], kind: "conference", weekday: 249, evening: 299, note: "Members save 10%. Plus saves 15%.", rates: [["Weekday block", "$249"], ["Evenings & weekends", "$299"]], href: BOOK + "?resource=mode-conference" }
  };
  var ORDER = ["seat-1", "seat-2", "seat-3", "seat-4", "seat-5", "seat-6", "private-office", "mode-conference"];
  var MEMBERS = [
    { key: "none", label: "No membership", desk: 0, room: 0 },
    { key: "connect", label: "Connect", desk: 0.10, room: 0 },
    { key: "member", label: "Member", desk: 0.20, room: 0.10 },
    { key: "plus", label: "Plus", desk: 0.30, room: 0.15 }
  ];

  var canvas = document.getElementById("ws-plan-canvas");
  var empty = document.getElementById("ws-seat-empty");
  var detail = document.getElementById("ws-seat-detail");
  var listButtons = Array.prototype.slice.call(document.querySelectorAll(".ws-seat-list [data-seat]"));
  var svgEl = null;

  var state = { seat: null, pass: null, hours: 1, member: "none", date: null, arrival: null, step: "seat", guest: null, ref: null };

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function money(n) { return "$" + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, ""); }
  function $(id) { return document.getElementById(id); }

  /* ---------- Seat selection on the floor plan / list ---------- */
  function select(key, opts) {
    var s = SEATS[key];
    if (!s) return;
    state.seat = key;
    if (svgEl) {
      Array.prototype.forEach.call(svgEl.querySelectorAll("[data-resource-id]"), function (g) {
        var on = g.getAttribute("data-resource-id") === key;
        g.classList.toggle("is-selected", on);
        g.setAttribute("aria-pressed", String(on));
      });
    }
    listButtons.forEach(function (b) {
      var on = b.getAttribute("data-seat") === key;
      b.classList.toggle("is-selected", on);
      b.setAttribute("aria-pressed", String(on));
    });

    var idEl = $("ws-seat-id");
    idEl.textContent = s.id;
    idEl.hidden = (s.id === s.name);
    $("ws-seat-name").textContent = s.name;
    $("ws-seat-position").textContent = s.position;
    $("ws-seat-features").innerHTML = s.features.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("");
    $("ws-seat-rates").innerHTML = s.rates.map(function (r) {
      return '<div class="ws-ledger-row"><span class="ws-ledger-key">' + esc(r[0]) + '</span><span class="ws-ledger-val">' + esc(r[1]) + "</span></div>";
    }).join("");
    var note = $("ws-seat-note");
    note.hidden = !s.note;
    note.textContent = s.note || "";
    var book = $("ws-seat-book");
    book.innerHTML = (s.kind === "desk" ? "Reserve this seat" : "Reserve this room") + ' <span aria-hidden="true">&rarr;</span>';
    empty.hidden = true;
    detail.hidden = false;

    // Reset dependent choices when the seat changes
    state.pass = passesFor(s)[0].key;
    state.hours = 1;
    if (state.step === "done") state.step = "pass";
    else if (state.step === "seat") state.step = "pass";
    renderBooking();
    if (opts && opts.scroll) {
      var panel = $("ws-seat-panel");
      if (window.innerWidth <= 1024 && panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function wireSvg(svg) {
    svgEl = svg;
    svg.removeAttribute("width");
    svg.removeAttribute("height");
    Array.prototype.forEach.call(svg.querySelectorAll("[data-resource-id]"), function (g) {
      g.setAttribute("aria-pressed", "false");
      g.addEventListener("click", function () { select(g.getAttribute("data-resource-id"), { scroll: true }); });
      g.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(g.getAttribute("data-resource-id"), { scroll: true }); }
      });
    });
    if (state.seat) select(state.seat);
  }

  listButtons.forEach(function (b) {
    b.addEventListener("click", function () { select(b.getAttribute("data-seat")); });
  });

  $("ws-seat-book").addEventListener("click", function () {
    if (state.step === "done") state.step = "pass";
    $("reserve").scrollIntoView({ behavior: "smooth", block: "start" });
    renderBooking();
  });

  /* ---------- Booking flow ---------- */
  function passesFor(s) {
    if (s.kind === "desk") return [
      { key: "morning", label: "Half day, morning", desc: "8 AM\u201312 PM", price: s.half },
      { key: "afternoon", label: "Half day, afternoon", desc: "1\u20135 PM", price: s.half },
      { key: "full", label: "Full day", desc: "8 AM\u20135 PM", price: s.full }
    ];
    if (s.kind === "office") return [
      { key: "hourly", label: "Hourly", desc: "$49 per hour, up to 4 hours", price: s.hourly }
    ];
    return [
      { key: "weekday", label: "Weekday block", desc: "4 hours, Monday\u2013Friday 8 AM\u20135 PM", price: s.weekday },
      { key: "evening", label: "Evening or weekend block", desc: "4 hours, by request", price: s.evening }
    ];
  }

  function currentPass() {
    var s = SEATS[state.seat];
    if (!s) return null;
    var list = passesFor(s);
    for (var i = 0; i < list.length; i++) if (list[i].key === state.pass) return list[i];
    return list[0];
  }

  function memberObj() {
    for (var i = 0; i < MEMBERS.length; i++) if (MEMBERS[i].key === state.member) return MEMBERS[i];
    return MEMBERS[0];
  }

  function pricing() {
    var s = SEATS[state.seat];
    var p = currentPass();
    if (!s || !p) return null;
    var qty = s.kind === "office" ? state.hours : 1;
    var subtotal = p.price * qty;
    var m = memberObj();
    var rate = s.kind === "desk" ? m.desk : m.room;
    var discount = Math.round(subtotal * rate * 100) / 100;
    return { subtotal: subtotal, discount: discount, total: subtotal - discount, rate: rate, qty: qty, pass: p };
  }

  function nextDates() {
    var out = [];
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    var allowSat = state.seat === "mode-conference" && state.pass === "evening";
    while (out.length < 10) {
      var day = d.getDay();
      if ((day >= 1 && day <= 5) || (allowSat && day === 6)) out.push(new Date(d));
      d.setDate(d.getDate() + 1);
    }
    return out;
  }

  function isoDate(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function longDate(iso) {
    if (!iso) return "";
    var parts = iso.split("-");
    var d = new Date(+parts[0], +parts[1] - 1, +parts[2], 12);
    return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  }

  function arrivals() {
    var s = SEATS[state.seat];
    if (!s) return [];
    if (s.kind === "desk") {
      if (state.pass === "afternoon") return ["1:00 PM", "1:30 PM", "2:00 PM", "2:30 PM", "3:00 PM"];
      if (state.pass === "full") return ["8:00 AM", "8:30 AM", "9:00 AM", "9:30 AM", "10:00 AM"];
      return ["8:00 AM", "8:30 AM", "9:00 AM", "9:30 AM", "10:00 AM"];
    }
    if (s.kind === "office") {
      var starts = ["8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM"];
      return starts.slice(0, Math.max(1, starts.length - (state.hours - 1)));
    }
    if (state.pass === "evening") return ["5:30 PM", "6:00 PM"];
    return ["8:00 AM", "9:00 AM", "1:00 PM"];
  }

  function seatLabel(key) {
    var s = SEATS[key];
    return s.id === s.name ? s.name : s.id + " \u00b7 " + s.name;
  }

  function renderChoices(container, options, selected, onPick, cls) {
    container.innerHTML = "";
    options.forEach(function (o) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "ws-choice" + (cls ? " " + cls : "");
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(o.key === selected));
      b.classList.toggle("is-selected", o.key === selected);
      b.innerHTML = o.html;
      b.addEventListener("click", function () { onPick(o.key); });
      container.appendChild(b);
    });
  }

  var STEPS = ["seat", "pass", "when", "details", "done"];

  function renderBooking() {
    var s = SEATS[state.seat];
    var step = s ? state.step : "seat";

    Array.prototype.forEach.call(document.querySelectorAll("#ws-steps li"), function (li) {
      var k = li.getAttribute("data-step");
      var i = STEPS.indexOf(k), cur = STEPS.indexOf(step);
      li.classList.toggle("is-current", i === cur);
      li.classList.toggle("is-done", i < cur);
      if (i === cur) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });

    $("ws-booking-empty").hidden = !!s;
    $("ws-step-pass").hidden = !(s && step === "pass");
    $("ws-step-when").hidden = !(s && step === "when");
    $("ws-step-details").hidden = !(s && step === "details");
    $("ws-step-done").hidden = !(s && step === "done");
    $("ws-booking-nav").hidden = !(s && step !== "done");

    if (!s) {
      renderChoices($("ws-booking-seat-choices"), ORDER.map(function (k) {
        return { key: k, html: '<span class="ws-choice-title">' + esc(SEATS[k].id) + '</span><span class="ws-choice-desc">' + esc(SEATS[k].name) + "</span>" };
      }), null, function (k) { select(k); }, "ws-choice-seat");
      renderSummary();
      return;
    }

    if (step === "pass") {
      $("ws-pass-seat").textContent = seatLabel(state.seat) + " \u00b7 " + s.position;
      renderChoices($("ws-pass-options"), passesFor(s).map(function (p) {
        return { key: p.key, html: '<span class="ws-choice-title">' + esc(p.label) + '</span><span class="ws-choice-desc">' + p.desc + '</span><span class="ws-choice-price">' + money(p.price) + (s.kind === "office" ? "/hr" : "") + "</span>" };
      }), state.pass, function (k) { state.pass = k; state.arrival = null; renderBooking(); });

      var hoursField = $("ws-hours-field");
      hoursField.hidden = s.kind !== "office";
      if (s.kind === "office") {
        var sel = $("ws-hours");
        sel.innerHTML = [1, 2, 3, 4].map(function (h) { return '<option value="' + h + '"' + (h === state.hours ? " selected" : "") + ">" + h + (h === 1 ? " hour" : " hours") + "</option>"; }).join("");
      }

      renderChoices($("ws-member-options"), MEMBERS.map(function (m) {
        return { key: m.key, html: '<span class="ws-choice-title">' + esc(m.label) + "</span>" };
      }), state.member, function (k) { state.member = k; renderBooking(); }, "ws-choice-compact");
    }

    if (step === "when") {
      var dates = nextDates();
      if (!state.date || !dates.some(function (d) { return isoDate(d) === state.date; })) state.date = isoDate(dates[0]);
      renderChoices($("ws-date-options"), dates.map(function (d) {
        return { key: isoDate(d), html: '<span class="ws-choice-dow">' + d.toLocaleDateString("en-US", { weekday: "short" }) + '</span><span class="ws-choice-day">' + d.getDate() + '</span><span class="ws-choice-mon">' + d.toLocaleDateString("en-US", { month: "short" }) + "</span>" };
      }), state.date, function (k) { state.date = k; renderBooking(); }, "ws-choice-date");
      var arr = arrivals();
      if (!state.arrival || arr.indexOf(state.arrival) < 0) state.arrival = arr[0];
      $("ws-arrival").innerHTML = arr.map(function (a) { return '<option' + (a === state.arrival ? " selected" : "") + ">" + a + "</option>"; }).join("");
    }

    var next = $("ws-next");
    next.innerHTML = (step === "details" ? "Confirm reservation" : "Continue") + ' <span aria-hidden="true">&rarr;</span>';
    renderSummary();
  }

  function summaryRows(includeGuest) {
    var s = SEATS[state.seat];
    if (!s) return [];
    var pr = pricing();
    var rows = [["Seat", seatLabel(state.seat)]];
    rows.push(["Pass", pr.pass.label + (s.kind === "office" ? " \u00b7 " + pr.qty + (pr.qty === 1 ? " hour" : " hours") : "")]);
    if (state.date && STEPS.indexOf(state.step) >= STEPS.indexOf("when")) rows.push(["Date", longDate(state.date)]);
    if (state.arrival && STEPS.indexOf(state.step) >= STEPS.indexOf("when")) rows.push(["Arrival", state.arrival]);
    if (state.member !== "none") rows.push(["Membership", memberObj().label]);
    rows.push(["Rate", money(pr.subtotal)]);
    if (pr.discount > 0) rows.push(["Member savings (" + Math.round(pr.rate * 100) + "%)", "\u2212" + money(pr.discount)]);
    if (includeGuest && state.guest) {
      rows.push(["Name", state.guest.name]);
      rows.push(["Email", state.guest.email]);
    }
    return rows;
  }

  function rowsHtml(rows) {
    return rows.map(function (r) {
      return '<div class="ws-ledger-row"><span class="ws-ledger-key">' + esc(r[0]) + '</span><span class="ws-ledger-val">' + esc(r[1]) + "</span></div>";
    }).join("");
  }

  function renderSummary() {
    var pr = pricing();
    if (!pr) {
      $("ws-summary-lines").innerHTML = '<div class="ws-ledger-row"><span class="ws-ledger-key">Seat</span><span class="ws-ledger-val">Not selected</span></div>';
      $("ws-summary-total").textContent = "\u2014";
      $("ws-summary-note").textContent = "";
      return;
    }
    $("ws-summary-lines").innerHTML = rowsHtml(summaryRows(false));
    $("ws-summary-total").textContent = money(pr.total);
    var s = SEATS[state.seat];
    $("ws-summary-note").innerHTML = 'Prefer to book on our live calendar? <a class="aa-link" href="' + s.href + '" target="_blank" rel="noopener noreferrer">Open live booking <span class="arrow" aria-hidden="true">&#8599;</span></a>';
  }

  $("ws-hours").addEventListener("change", function () { state.hours = +this.value || 1; state.arrival = null; renderBooking(); });
  $("ws-arrival").addEventListener("change", function () { state.arrival = this.value; renderSummary(); });

  $("ws-next").addEventListener("click", function () {
    if (!state.seat) return;
    if (state.step === "pass") { state.step = "when"; renderBooking(); }
    else if (state.step === "when") { state.step = "details"; renderBooking(); }
    else if (state.step === "details") {
      var name = $("ws-name").value.trim(), email = $("ws-email").value.trim(), phone = $("ws-phone").value.trim();
      var ok = name && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && phone.replace(/\D/g, "").length >= 7;
      $("ws-details-error").hidden = !!ok;
      if (!ok) return;
      state.guest = { name: name, email: email, phone: phone };
      state.ref = "AW-" + state.date.replace(/-/g, "").slice(4) + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
      state.step = "done";
      renderBooking();
      var pr = pricing();
      $("ws-done-sub").textContent = "Thank you, " + name.split(/\s+/)[0] + ". We look forward to seeing you at 15373 Carrollton Blvd on " + longDate(state.date) + ".";
      $("ws-done-summary").innerHTML = rowsHtml(summaryRows(true).concat([["Total", money(pr.total)]]));
      $("ws-done-ref").textContent = state.ref;
      try {
        localStorage.setItem("accel-workspace-last-reservation", JSON.stringify({ seat: state.seat, label: seatLabel(state.seat), pass: currentPass().label, date: state.date, dateLabel: longDate(state.date), arrival: state.arrival, total: money(pr.total), ref: state.ref, name: name }));
      } catch (e) {}
      $("ws-step-done").focus({ preventScroll: true });
    }
    $("reserve").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  $("ws-back").addEventListener("click", function () {
    if (state.step === "details") state.step = "when";
    else if (state.step === "when") state.step = "pass";
    else if (state.step === "pass") {
      $("ws-seat-panel").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    renderBooking();
  });

  $("ws-book-another").addEventListener("click", function () {
    state.step = "pass";
    state.guest = null;
    $("ws-details-form").reset();
    renderBooking();
    $("ws-seat-panel").scrollIntoView({ behavior: "smooth", block: "start" });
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

  // Deep link: /book/?seat=mode-conference
  var q = new URLSearchParams(location.search).get("seat");
  renderBooking();
  if (q && SEATS[q]) { select(q); setTimeout(function () { $("ws-seat-panel").scrollIntoView({ block: "start" }); }, 300); }
})();
