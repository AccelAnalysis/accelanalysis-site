// Accel Analysis Portfolio portal. Public shell: contains no portfolio data.
// Data is read from Firestore (pmo_portfolio/current) only after Firebase Auth sign-in,
// and Firestore rules restrict reads to Jonathan's verified allowlisted account.

const CFG = window.PMO_CONFIG || {};
const $ = (id) => document.getElementById(id);
const STATUS = { done: "Done", active: "In progress", planned: "Planned", approval: "Awaiting approval", decision: "Awaiting decision", paused: "Paused" };
const ATTN = new Set(["approval", "decision"]);
const ZOOM = { day: 26, week: 11, month: 4.2 };
const DAY = 86400000;
const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
const previewMode = isLocal && new URLSearchParams(location.search).get("preview") === "1";
const mobile = () => window.matchMedia("(max-width: 759px)").matches;

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pd = (s) => { const a = s.split("-").map(Number); return Date.UTC(a[0], a[1] - 1, a[2]); };
const fmt = (s) => new Date(pd(s)).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const fmtShort = (s) => new Date(pd(s)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
function todayUTC() { const n = new Date(); const et = new Date(n.toLocaleString("en-US", { timeZone: "America/New_York" })); return Date.UTC(et.getFullYear(), et.getMonth(), et.getDate()); }

/* ---------------- Gate state helpers ---------------- */
function showGate(which, msg) {
  $("app").hidden = true;
  $("gate").hidden = false;
  $("gateLoading").hidden = which !== "loading";
  $("gateForm").hidden = which !== "form";
  $("gateDenied").hidden = which !== "denied";
  $("gateUnconfigured").hidden = which !== "unconfigured";
  $("gateMsg").textContent = msg || "";
  $("gateMsg").classList.remove("ok");
  $("gateSub").textContent = which === "denied" ? "Signed in, but this account isn't authorized." : "Sign in to view the portfolio timeline.";
}
function gateMsg(text, ok) { $("gateMsg").textContent = text; $("gateMsg").classList.toggle("ok", !!ok); }

/* ---------------- Boot ---------------- */
let fb = null; // { auth, db, mods }

const REDIRECT_FLAG = "pmo_google_redirect_pending";
const flagGet = () => { try { return sessionStorage.getItem(REDIRECT_FLAG); } catch { return null; } };
const flagSet = (v) => { try { if (v) sessionStorage.setItem(REDIRECT_FLAG, v); else sessionStorage.removeItem(REDIRECT_FLAG); } catch { /* storage unavailable */ } };
const sameOriginAuth = () => !!fb && fb.authDomain === location.hostname;
const REDIRECT_LOST = "Google sign-in didn't complete on this device. Please try again, or sign in with your email and password below.";
const POPUP_BLOCKED_MSG = "The Google sign-in window was blocked. Allow pop-ups for this site and try again, or sign in with your email and password below.";

async function boot() {
  if (previewMode) {
    try {
      const res = await fetch("/__preview/portfolio-gantt.json", { cache: "no-store" });
      if (!res.ok) throw new Error("preview data " + res.status);
      enterApp(await res.json(), "Local preview");
    } catch (e) {
      showGate("unconfigured");
      gateMsg("Preview data unavailable. Run sync-gantt.mjs --dry-run first.");
    }
    return;
  }
  const c = CFG.firebase || {};
  if (!c.apiKey || !c.projectId || !c.appId) { showGate("form"); wireAuthButtons(); return; }
  try {
    const v = CFG.sdkVersion || "12.8.0";
    const [appMod, authMod, fsMod] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${v}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${v}/firebase-auth.js`),
      import(`https://www.gstatic.com/firebasejs/${v}/firebase-firestore.js`),
    ]);
    const app = appMod.initializeApp(c);
    const auth = authMod.getAuth(app);
    const db = fsMod.getFirestore(app);
    fb = { auth, db, authMod, fsMod, authDomain: c.authDomain };
    // Keep the session across reloads; fall back gracefully if local storage is unavailable (e.g. private mode).
    try { await authMod.setPersistence(auth, authMod.browserLocalPersistence); }
    catch (e) { try { await authMod.setPersistence(auth, authMod.browserSessionPersistence); } catch (e2) { /* in-memory default */ } }
    wireAuthButtons();

    // Finish a pending Google redirect sign-in (if any) before deciding which gate to show.
    let redirectNote = "";
    const wasPending = !!flagGet();
    try {
      const result = await authMod.getRedirectResult(auth);
      flagSet(null);
      if (wasPending && !(result && result.user) && !auth.currentUser) redirectNote = REDIRECT_LOST;
    } catch (e) {
      flagSet(null);
      console.error(e);
      redirectNote = authError(e) || REDIRECT_LOST;
    }
    // Wait until the persisted session (if any) has been restored, so the login form never flashes or bounces.
    if (typeof auth.authStateReady === "function") { try { await auth.authStateReady(); } catch (e) { /* ignore */ } }
    let first = true;
    authMod.onAuthStateChanged(auth, (user) => {
      const note = first ? redirectNote : "";
      first = false;
      onUser(user, note);
    });
  } catch (e) {
    console.error(e);
    showGate("form");
    wireAuthButtons();
    gateMsg("Sign-in couldn't load. Check your connection and reload.");
  }
}

async function onUser(user, note) {
  if (!user) { showGate("form"); if (note) gateMsg(note); return; }
  showGate("loading");
  try {
    const ref = fb.fsMod.doc(fb.db, CFG.collection || "pmo_portfolio", CFG.document || "current");
    const snap = await fb.fsMod.getDoc(ref);
    if (!snap.exists()) { enterApp(null, user.email || ""); return; }
    enterApp(snap.data(), user.email || "");
  } catch (e) {
    if (e && (e.code === "permission-denied" || e.code === "unauthenticated")) {
      $("deniedEmail").textContent = user.email || "";
      showGate("denied");
    } else {
      console.error(e);
      showGate("form");
      gateMsg("The portfolio couldn't be loaded. Reload to try again.");
    }
  }
}

function authError(e) {
  const code = (e && e.code) || "";
  if (["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found", "auth/invalid-email"].includes(code)) return "Email or password is incorrect.";
  if (code === "auth/too-many-requests") return "Too many attempts. Try again later.";
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return "";
  if (code === "auth/popup-blocked") return POPUP_BLOCKED_MSG;
  if (code === "auth/network-request-failed") return "Network error. Check your connection.";
  if (code === "auth/operation-not-allowed") return "This sign-in method isn't enabled yet.";
  if (code === "auth/unauthorized-domain") return "Sign-in isn't authorized for this domain yet.";
  if (code === "auth/web-storage-unsupported" || code === "auth/missing-initial-state") return REDIRECT_LOST;
  if (code === "auth/user-disabled") return "This account has been disabled.";
  if (code === "auth/account-exists-with-different-credential") return "An account already exists with this email using a different sign-in method.";
  return "Sign-in failed" + (code ? " (" + code.replace(/^auth\//, "") + ")" : "") + ". Try again, or use your email and password below.";
}

const NOT_READY = "Sign-in isn't connected yet.";
function wireAuthButtons() {
  if (!fb) {
    $("googleBtn").onclick = () => gateMsg(NOT_READY);
    $("emailForm").onsubmit = (ev) => { ev.preventDefault(); gateMsg(NOT_READY); };
    $("resetBtn").onclick = () => gateMsg(NOT_READY);
    $("deniedSignOut").onclick = () => location.reload();
    const g = new URLSearchParams(location.search).get("gate");
    if (isLocal && g === "denied") { $("deniedEmail").textContent = "name@example.com"; showGate("denied"); }
    return;
  }
  const { auth, authMod } = fb;
  const startRedirect = async (provider) => {
    flagSet("1");
    try { await authMod.signInWithRedirect(auth, provider); }
    catch (e) { flagSet(null); gateMsg(authError(e)); }
  };
  $("googleBtn").onclick = async () => {
    gateMsg("");
    const provider = new authMod.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    $("googleBtn").disabled = true;
    try {
      if (mobile() && sameOriginAuth()) {
        // Same-origin handler: redirect is reliable on iOS Safari and avoids pop-up blocking.
        await startRedirect(provider);
        return;
      }
      // Popup first (called directly from the tap, so mobile Safari allows it).
      try {
        await authMod.signInWithPopup(auth, provider);
      } catch (e) {
        const code = (e && e.code) || "";
        if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
          if (sameOriginAuth()) { await startRedirect(provider); return; }
          // Cross-site redirect is what iOS Safari drops, so don't silently fall into it; show the reason instead.
          gateMsg(POPUP_BLOCKED_MSG);
          return;
        }
        if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") { gateMsg(""); return; }
        console.error(e);
        gateMsg(authError(e));
      }
    } finally {
      $("googleBtn").disabled = false;
    }
  };
  $("emailForm").onsubmit = async (ev) => {
    ev.preventDefault();
    const email = $("email").value.trim(), pw = $("password").value;
    if (!email || !pw) { gateMsg("Enter your email and password."); return; }
    $("emailBtn").disabled = true; gateMsg("");
    try { await authMod.signInWithEmailAndPassword(auth, email, pw); $("password").value = ""; }
    catch (e) { console.error(e); gateMsg(authError(e)); }
    finally { $("emailBtn").disabled = false; }
  };
  $("resetBtn").onclick = async () => {
    const email = $("email").value.trim();
    if (!email) { gateMsg("Enter your email first."); return; }
    try { await authMod.sendPasswordResetEmail(auth, email); } catch (e) { /* don't reveal account existence */ }
    gateMsg("If that email has an account, a reset link is on its way.", true);
  };
  $("deniedSignOut").onclick = () => authMod.signOut(auth);
}

/* ---------------- Portfolio rendering ---------------- */
let D = null;            // portfolio document
const state = { project: "all", owner: "all", status: "all", q: "", zoom: "week", view: "timeline", crit: false, collapsed: new Set(), sel: null };
let byKey = {};

function normalize(doc) {
  const projects = (doc.projects || []).map((p) => ({ ...p }));
  const tasks = (doc.tasks || []).map((t, i) => ({ ...t, key: t.key || t.id + "#" + i }));
  return { ...doc, projects, tasks };
}

function enterApp(doc, who) {
  $("gate").hidden = true;
  $("app").hidden = false;
  $("whoami").textContent = who || "";
  $("signOutBtn").hidden = previewMode;
  $("signOutBtn").onclick = () => { if (fb) fb.authMod.signOut(fb.auth).then(() => location.reload()); };
  if (!doc) {
    D = { projects: [], tasks: [], meta: {} };
    $("pageSub").textContent = "No portfolio has been published yet.";
  } else {
    D = normalize(doc);
  }
  byKey = {};
  D.tasks.forEach((t) => { byKey[t.key] = t; });
  state.view = mobile() ? "list" : "timeline";
  state.zoom = mobile() ? "week" : "day";
  buildHeader();
  buildFilters();
  wireControls();
  render();
}

function buildHeader() {
  const m = D.meta || {};
  $("pageSub").textContent = D.projects.length ? `${D.projects.length} active projects on one timeline.` : $("pageSub").textContent;
  $("asof").innerHTML = m.asOf ? `<b>${esc(m.asOf)}</b>${esc(m.baseline || "")}` : "";
  $("footNote").textContent = m.footer || "";
}

function projOf(id) { return D.projects.find((p) => p.id === id) || { id, short: id, name: id, color: "#8A8F9A" }; }

function taskDone(t) { return t.st === "done"; }
function isPaused(t) { return t.st === "paused" || /paused/i.test(t.note || "") || /\(paused/i.test(t.n || ""); }

function buildFilters() {
  const owners = D.owners && D.owners.length ? D.owners : [...new Set(D.tasks.flatMap((t) => t.o || []))];
  $("fOwner").innerHTML = '<option value="all">All owners</option>' + owners.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join("");
  const sts = Object.keys(STATUS).filter((k) => D.tasks.some((t) => t.st === k) || k !== "paused");
  $("fStatus").innerHTML = '<option value="all">All statuses</option>' + sts.map((k) => `<option value="${esc(k)}">${esc(STATUS[k])}</option>`).join("");
  $("legend").innerHTML = [
    ...Object.keys(STATUS).filter((k) => D.tasks.some((t) => t.st === k)).map((k) => `<span class="li"><span class="pill st-${k}">${STATUS[k]}</span></span>`),
    ...(D.tasks.some(isPaused) ? ['<span class="li"><span class="pill st-paused">Paused</span></span>'] : []),
    '<span class="li"><span class="dm"></span>Milestone</span>',
    '<span class="li"><span class="cr"></span>Critical path</span>',
  ].join("");
}

function wireControls() {
  $("viewSeg").querySelectorAll("button").forEach((b) => b.onclick = () => { state.view = b.dataset.view; render(); });
  $("zoomSeg").querySelectorAll("button").forEach((b) => b.onclick = () => { state.zoom = b.dataset.z; render(); });
  $("fStatus").onchange = (e) => { state.status = e.target.value; render(); };
  $("fOwner").onchange = (e) => { state.owner = e.target.value; render(); };
  $("fSearch").oninput = (e) => { state.q = e.target.value.trim().toLowerCase(); render(); };
  $("critOnly").onchange = (e) => { state.crit = e.target.checked; render(); };
  $("sheetClose").onclick = closeSheet;
  $("sheetBackdrop").onclick = closeSheet;
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });
  let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (state.view === "timeline") renderTimeline(filtered()); }, 120); });
}

function filtered() {
  return D.tasks.filter((t) =>
    (state.project === "all" || t.p === state.project) &&
    (state.owner === "all" || (t.o || []).includes(state.owner)) &&
    (state.status === "all" || t.st === state.status) &&
    (!state.crit || t.c) &&
    (!state.q || (t.n + " " + t.id + " " + (t.ph || "") + " " + (t.o || []).join(" ")).toLowerCase().includes(state.q))
  );
}

function render() {
  $("viewSeg").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === state.view)));
  $("zoomSeg").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.z === state.zoom)));
  $("zoomSeg").style.display = state.view === "timeline" ? "" : "none";
  renderStats();
  renderSwitcher();
  const list = filtered();
  $("emptyMsg").hidden = list.length > 0 || !D.tasks.length;
  $("timelineView").hidden = state.view !== "timeline" || list.length === 0;
  $("listView").hidden = state.view !== "list" || list.length === 0;
  if (state.view === "timeline") renderTimeline(list); else renderList(list);
}

function renderStats() {
  const scope = D.tasks.filter((t) => state.project === "all" || t.p === state.project);
  const today = todayUTC();
  const done = scope.filter(taskDone).length;
  const active = scope.filter((t) => t.st === "active").length;
  const attn = scope.filter((t) => ATTN.has(t.st)).length;
  const upcoming = scope.filter((t) => t.ms && !taskDone(t) && pd(t.e) >= today).sort((a, b) => pd(a.e) - pd(b.e))[0];
  $("stats").innerHTML = [
    `<div class="stat"><b>${done} / ${scope.length}</b><span>Tasks done</span></div>`,
    `<div class="stat"><b>${active}</b><span>In progress</span></div>`,
    `<div class="stat${attn ? " attn" : ""}"><b>${attn}</b><span>Awaiting approval or decision</span></div>`,
    `<div class="stat"><b>${upcoming ? esc(fmtShort(upcoming.e)) : "None"}</b><span>${upcoming ? "Next milestone: " + esc(upcoming.n) : "Next milestone"}</span></div>`,
  ].join("");
}

function renderSwitcher() {
  const today = todayUTC();
  const card = (id, label, color, tasks) => {
    const done = tasks.filter(taskDone).length;
    const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
    const next = tasks.filter((t) => !taskDone(t) && pd(t.e) >= today).sort((a, b) => pd(a.e) - pd(b.e))[0];
    return `<button type="button" class="pcard" role="tab" data-p="${esc(id)}" aria-selected="${state.project === id}">
      <span class="t">${color ? `<i class="dot" style="background:${esc(color)}"></i>` : ""}<span>${esc(label)}</span></span>
      <span class="prog"><i style="width:${pct}%;background:${esc(color || "#1459FF")}"></i></span>
      <span class="m"><span>${done}/${tasks.length} done</span><span>${next ? esc(fmtShort(next.e)) : ""}</span></span>
    </button>`;
  };
  $("switcher").innerHTML = card("all", "All projects", "", D.tasks) +
    D.projects.map((p) => card(p.id, p.short || p.name, p.color, D.tasks.filter((t) => t.p === p.id))).join("");
  $("switcher").querySelectorAll(".pcard").forEach((b) => b.onclick = () => {
    state.project = b.dataset.p; render();
    if (mobile()) b.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  });
}

/* Timeline */
function renderTimeline(list) {
  const grid = $("grid");
  if (!D.tasks.length) { grid.innerHTML = ""; return; }
  const dayW = ZOOM[state.zoom];
  const allS = Math.min(...D.tasks.map((t) => pd(t.s))), allE = Math.max(...D.tasks.map((t) => pd(t.e)));
  const start = allS - 3 * DAY, end = allE + 4 * DAY;
  const days = Math.round((end - start) / DAY);
  const W = days * dayW;
  const x = (ms) => ((ms - start) / DAY) * dayW;

  // header
  let months = "", weeks = "";
  for (let d = new Date(start); d.getTime() < end; ) {
    const ms = d.getTime();
    const nextM = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
    const w = (Math.min(nextM, end) - ms) / DAY * dayW;
    months += `<span style="left:${x(ms)}px;width:${w}px">${new Date(ms).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })}</span>`;
    d = new Date(nextM);
  }
  const step = state.zoom === "day" ? 1 : state.zoom === "week" ? 7 : 14;
  let first = start;
  if (step === 7) { const dow = new Date(start).getUTCDay(); first = start + ((8 - dow) % 7) * DAY; } // Mondays
  if (state.zoom === "day" || first > start) {
    // leading partial
  }
  for (let ms = first; ms < end; ms += step * DAY) {
    const w = step * dayW;
    const lbl = state.zoom === "month" ? fmtShortDate(ms) : (state.zoom === "week" ? fmtShortDate(ms) : String(new Date(ms).getUTCDate()));
    weeks += `<span style="left:${x(ms)}px;width:${w}px">${lbl}</span>`;
  }
  let bg = "";
  if (state.zoom === "day") for (let ms = start; ms < end; ms += DAY) { const dow = new Date(ms).getUTCDay(); if (dow === 0 || dow === 6) bg += `<span class="wknd" style="left:${x(ms)}px;width:${dayW}px"></span>`; }
  const today = todayUTC();
  const showToday = today >= start && today <= end;
  const todayLine = showToday ? `<span class="today" style="left:${x(today) + dayW / 2}px"></span>` : "";
  const todayHead = showToday ? `<span class="today" style="left:${x(today) + dayW / 2}px"><i>Today</i></span>` : "";

  let rows = `<div class="head"><div class="lblcol">Task</div><div class="time" style="width:${W}px"><div class="months">${months}</div><div class="weeks">${weeks}${todayHead}</div></div></div>`;
  const projects = D.projects.filter((p) => list.some((t) => t.p === p.id));
  const rowH = () => (mobile() ? 42 : 40);
  for (const p of projects) {
    const pts = list.filter((t) => t.p === p.id);
    const ps = Math.min(...pts.map((t) => pd(t.s))), pe = Math.max(...pts.map((t) => pd(t.e)));
    const collapsed = state.collapsed.has(p.id);
    rows += `<div class="grp${collapsed ? " collapsed" : ""}" data-grp="${esc(p.id)}"><div class="lblcol"><svg class="chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><i class="dot" style="background:${esc(p.color)}"></i><span>${esc(p.short || p.name)}</span><span class="cnt">${pts.length}</span></div><div class="track" style="width:${W}px">${bg}<span class="bar sum" style="left:${x(ps)}px;width:${Math.max(6, x(pe + DAY) - x(ps))}px;background:${esc(p.color)}"></span>${todayLine}</div></div>`;
    if (collapsed) continue;
    const phases = [...new Set(pts.map((t) => t.ph))];
    for (const ph of phases) {
      if (phases.length > 1) rows += `<div class="subgrp"><div class="lblcol">${esc(ph)}</div><div class="track" style="width:${W}px">${bg}${todayLine}</div></div>`;
      for (const t of pts.filter((q) => q.ph === ph)) {
        const s = pd(t.s), e = pd(t.e);
        const color = esc(p.color);
        const shape = t.ms || s === e && t.ms
          ? `<span class="ms${t.c ? " crit" : ""}" data-k="${esc(t.key)}" style="left:${x(s) + dayW / 2 - 9}px;background:${color}" title="${esc(t.n)}"></span>`
          : `<span class="bar${t.c ? " crit" : ""}" data-k="${esc(t.key)}" style="left:${x(s)}px;width:${Math.max(6, x(e + DAY) - x(s) - 2)}px;background:${color};${t.st === "planned" ? "opacity:.78" : ""}${isPaused(t) ? "opacity:.45" : ""}" title="${esc(t.n)}"></span>`;
        rows += `<div class="row"><div class="lblcol" data-k="${esc(t.key)}"><span class="id">${esc(t.id)}</span><span class="nm">${esc(t.n)}</span><i class="sd sd-${esc(t.st)}"></i></div><div class="track" style="width:${W}px">${bg}${shape}${todayLine}</div></div>`;
      }
    }
  }
  grid.innerHTML = rows;
  grid.querySelectorAll("[data-k]").forEach((el) => el.onclick = () => openSheet(el.dataset.k));
  grid.querySelectorAll("[data-grp]").forEach((el) => el.onclick = () => { const id = el.dataset.grp; state.collapsed.has(id) ? state.collapsed.delete(id) : state.collapsed.add(id); renderTimeline(filtered()); });
  scrollToToday();
}
function fmtShortDate(ms) { return new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }); }
let didScroll = false;
function scrollToToday() {
  if (didScroll) return;
  didScroll = true;
  const t = $("grid").querySelector(".today");
  if (!t) return;
  const sc = $("scroll");
  const labelw = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--labelw")) || 300;
  sc.scrollLeft = Math.max(0, t.offsetLeft - labelw - (sc.clientWidth - labelw) * 0.25);
}

/* List */
function renderList(list) {
  const projects = D.projects.filter((p) => list.some((t) => t.p === p.id));
  $("listView").innerHTML = projects.map((p) => {
    const pts = list.filter((t) => t.p === p.id); // source order, grouped by phase as in the Gantt
    let lastPhase = null;
    const items = pts.map((t) => {
      const ph = t.ph !== lastPhase && new Set(pts.map((q) => q.ph)).size > 1 ? `<div class="lphase">${esc(t.ph)}</div>` : "";
      lastPhase = t.ph;
      const dates = t.s === t.e ? fmt(t.s) : `${fmtShort(t.s)} to ${fmt(t.e)}`;
      return `${ph}<button type="button" class="litem" data-k="${esc(t.key)}">
        <span class="n">${t.ms ? `<i class="msd" style="background:${esc(p.color)}"></i>` : ""}${esc(t.n)}</span>
        <span class="pill st-${isPaused(t) ? "paused" : esc(t.st)}">${isPaused(t) ? "Paused" : esc(STATUS[t.st] || t.st)}</span>
        <span class="meta"><span>${esc(dates)}</span><span>${esc((t.o || []).join(", "))}</span>${t.c ? '<span class="crit">Critical path</span>' : ""}</span>
        ${t.note ? `<span class="note">${esc(t.note)}</span>` : ""}
      </button>`;
    }).join("");
    return `<section class="lgroup"><h2><i class="dot" style="background:${esc(p.color)}"></i>${esc(p.name || p.short)}<span class="cnt">${pts.length}</span></h2>${items}</section>`;
  }).join("");
  $("listView").querySelectorAll("[data-k]").forEach((el) => el.onclick = () => openSheet(el.dataset.k));
}

/* Detail sheet */
function taskLabel(id) {
  const m = D.tasks.filter((t) => t.id === id);
  return m;
}
function openSheet(key) {
  const t = byKey[key]; if (!t) return;
  state.sel = key;
  const p = projOf(t.p);
  $("sheetTitle").textContent = t.n;
  const deps = (t.d || []).map((id) => {
    let m = taskLabel(id);
    if (m.length > 1) { const same = m.filter((q) => q.p === t.p && !isPaused(q)); if (same.length) m = same; }
    return m.length ? m.map((q) => `<button type="button" class="dep-link" data-k="${esc(q.key)}">${esc(id)} ${esc(q.n)}</button>`).join("") : esc(id);
  }).join("") || "None";
  const succ = D.tasks.filter((q) => (q.d || []).includes(t.id) && q.key !== t.key && !(t.id === q.id));
  const succHtml = succ.length ? succ.map((q) => `<button type="button" class="dep-link" data-k="${esc(q.key)}">${esc(q.id)} ${esc(q.n)}</button>`).join("") : "None";
  const dur = Math.round((pd(t.e) - pd(t.s)) / DAY) + 1;
  $("sheetBody").innerHTML = `
    <div class="proj"><i class="dot" style="background:${esc(p.color)}"></i>${esc(p.name || p.short)}</div>
    <span class="pill st-${isPaused(t) ? "paused" : esc(t.st)}">${isPaused(t) ? "Paused" : esc(STATUS[t.st] || t.st)}</span>
    <dl class="kv">
      <div><dt>ID</dt><dd>${esc(t.id)}</dd></div>
      <div><dt>Phase</dt><dd>${esc(t.ph || "")}</dd></div>
      <div><dt>Owner</dt><dd>${esc((t.o || []).join(", "))}</dd></div>
      <div><dt>Start</dt><dd>${esc(fmt(t.s))}</dd></div>
      <div><dt>Finish</dt><dd>${esc(fmt(t.e))}</dd></div>
      <div><dt>Duration</dt><dd>${t.ms ? "Milestone" : dur + (dur === 1 ? " day" : " days")}</dd></div>
      <div><dt>Critical path</dt><dd>${t.c ? "Yes" : "No"}</dd></div>
      ${t.note ? `<div><dt>Note</dt><dd>${esc(t.note)}</dd></div>` : ""}
      <div><dt>Depends on</dt><dd>${deps}</dd></div>
      <div><dt>Blocks</dt><dd>${succHtml}</dd></div>
    </dl>`;
  $("sheetBody").querySelectorAll("[data-k]").forEach((el) => el.onclick = () => openSheet(el.dataset.k));
  $("sheet").hidden = false; $("sheetBackdrop").hidden = false;
  $("sheetClose").focus();
}
function closeSheet() { $("sheet").hidden = true; $("sheetBackdrop").hidden = true; state.sel = null; }

boot();
