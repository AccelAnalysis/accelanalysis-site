(function () {
  "use strict";

  // Door pass
  var passToggle = document.getElementById("ws-pass-toggle");
  var pass = document.getElementById("ws-pass");
  if (passToggle && pass) {
    passToggle.addEventListener("click", function () {
      var show = pass.hidden;
      pass.hidden = !show;
      passToggle.setAttribute("aria-expanded", String(show));
      passToggle.textContent = show ? "Hide door pass" : "Show door pass";
    });
  }

  // Upcoming reservations: include the most recent reservation made on the seat picker
  var list = document.getElementById("ws-res-list");
  var emptyMsg = document.getElementById("ws-res-empty");
  try {
    var last = JSON.parse(localStorage.getItem("accel-workspace-last-reservation") || "null");
    if (last && list && last.date) {
      var parts = last.date.split("-");
      var d = new Date(+parts[0], +parts[1] - 1, +parts[2], 12);
      var li = document.createElement("li");
      li.className = "ws-res";
      var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); };
      li.innerHTML =
        '<div class="ws-res-date"><span>' + d.toLocaleDateString("en-US", { weekday: "short" }) + '</span><strong>' + d.getDate() + '</strong><span>' + d.toLocaleDateString("en-US", { month: "short" }) + '</span></div>' +
        '<div class="ws-res-body"><h3>' + esc(last.label) + '</h3><p>' + esc(last.pass) + ' &middot; arriving ' + esc(last.arrival || "") + ' &middot; ' + esc(last.ref || "") + '</p></div>' +
        '<div class="ws-res-actions"><button type="button" class="aa-link ws-res-cancel">Cancel</button></div>';
      list.insertBefore(li, list.firstChild);
    }
  } catch (e) {}

  function wireCancel(scope) {
    scope.querySelectorAll(".ws-res-cancel").forEach(function (btn) {
      if (btn.dataset.wired) return;
      btn.dataset.wired = "1";
      btn.addEventListener("click", function () {
        var li = btn.closest(".ws-res");
        if (li) li.remove();
        if (list && !list.querySelector(".ws-res") && emptyMsg) emptyMsg.hidden = false;
      });
    });
  }
  if (list) wireCancel(list);

  // Billing
  var manage = document.getElementById("ws-billing-manage");
  if (manage) manage.addEventListener("click", function () { document.getElementById("ws-billing-msg").hidden = false; });

  // Profile
  var profile = document.getElementById("ws-profile-form");
  if (profile) profile.addEventListener("submit", function (e) {
    e.preventDefault();
    document.getElementById("ws-profile-msg").textContent = "Your profile is saved.";
  });

  // Open a tab from the URL hash, e.g. #billing
  var hash = location.hash.replace("#", "");
  if (hash) {
    var t = document.querySelector('.ws-tab[data-tab="' + hash + '"]');
    if (t) t.click();
  }
})();
