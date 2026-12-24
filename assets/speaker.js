/* Speaker request form: validates, then hands the request to the visitor's email client
   addressed to Accel Analysis (the site's existing inquiry channel: mailto:hello@accelanalysis.com). */
(function () {
  var form = document.getElementById("speaker-request-form");
  if (!form) return;
  var status = document.getElementById("speaker-form-status");
  var TO = "hello@accelanalysis.com";

  function t(key, fallback) {
    var lang = (document.documentElement.lang || "en").slice(0, 2);
    var dict = window.ACCEL_I18N || {};
    return (dict[lang] && dict[lang][key]) || (dict.en && dict.en[key]) || fallback;
  }

  function val(name) {
    var el = form.elements[name];
    return el ? String(el.value || "").trim() : "";
  }

  var checks = [
    { name: "name", err: "spk-name-err", ok: function (v) { return v.length > 0; } },
    { name: "organization", err: "spk-org-err", ok: function (v) { return v.length > 0; } },
    { name: "email", err: "spk-email-err", ok: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); } },
    { name: "region", err: "spk-region-err", ok: function (v) { return v.length > 0; } }
  ];

  function validate() {
    var firstBad = null;
    checks.forEach(function (c) {
      var el = form.elements[c.name];
      var errEl = document.getElementById(c.err);
      var good = c.ok(val(c.name));
      el.setAttribute("aria-invalid", good ? "false" : "true");
      if (errEl) errEl.hidden = good;
      if (!good && !firstBad) firstBad = el;
    });
    return firstBad;
  }

  checks.forEach(function (c) {
    form.elements[c.name].addEventListener("input", function () {
      if (form.elements[c.name].getAttribute("aria-invalid") === "true") validate();
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = validate();
    if (bad) { bad.focus(); return; }

    var audienceEl = form.elements.audience;
    var audience = audienceEl && audienceEl.selectedIndex > 0 ? audienceEl.options[audienceEl.selectedIndex].text : "";

    var lines = [
      "Speaker & Regional Deep-Dive Request",
      "Executive Regional Briefing & Stakeholder Deep-Dive Workshop ($10,000 + travel and expenses)",
      "",
      "Name: " + val("name"),
      "Organization: " + val("organization"),
      "Email: " + val("email"),
      "Phone: " + (val("phone") || "-"),
      "Region or metro: " + val("region"),
      "Audience: " + (audience || "-"),
      "Preferred dates: " + (val("dates") || "-"),
      "Expected attendance: " + (val("attendance") || "-"),
      "",
      "What the session should address:",
      val("notes") || "-"
    ];

    var subject = "Speaker & Regional Deep-Dive Request: " + val("organization");
    var href = "mailto:" + TO + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
    window.location.href = href;

    if (status) {
      status.textContent = t("spk.f.status", "Your email app should now be open with your request. If it did not open, email ") + TO + ".";
      status.hidden = false;
    }
  });
})();
