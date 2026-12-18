const $ = id => document.getElementById(id), app = $("app");
let me = JSON.parse(localStorage.getItem("me") || "null"), timer, cur = null, lastRs = [], saveT;
let pollT, liveT, bImgData = null;
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pc = r => r.percent ?? Math.round((r.score || 0) / (r.total || 1) * 100);
const filled = a => a !== null && a !== undefined && a !== "" && !(Array.isArray(a) && !a.length);

// ---------- tiny icon set ----------
const ICONS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h8"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15v3M12 10v8M17 6v12"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.1-1.55 1.7 1.7 0 0 0-1.88.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9v.09a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  play: '<path d="m6 3 14 9-14 9V3z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  live: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  inbox: '<path d="M4 4h16v16H4z"/><path d="M4 13h5l2 3h2l2-3h5"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-.9.7-1.5 1.2-1.5 2.5"/><path d="M12 17h.01"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  left: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="m8.2 13.3-1.7 8.2L12 18l5.5 3.5-1.7-8.2"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 8 5-5 5 5"/><path d="M12 3v12"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>',
  userplus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M20 8v6M23 11h-6"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  graduation: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.7 3 3 6 3s6-1.3 6-3v-5"/>',
  dot: '<circle cx="12" cy="12" r="3"/>'
};
const icon = (n, cls = "") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ICONS.dot}</svg>`;

const initials = name => String(name || "?").trim().split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase();
const cap = s => String(s || "").charAt(0).toUpperCase() + String(s || "").slice(1);
const firstName = name => String(name || "there").trim().split(/\s+/)[0];
const greeting = () => { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; };
const today = () => new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
const fmtDate = at => at ? new Date(at).toLocaleDateString(undefined, { day: "numeric", month: "short" }) : "—";
const fmtDateTime = at => at ? new Date(at).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "—";
const themeNow = () => document.documentElement.dataset.theme || "light";
const badge = (text, kind = "neutral") => `<span class="badge ${kind}">${esc(text)}</span>`;
const emptyState = (ic, title, text = "") => `<div class="empty"><div class="empty-ico">${icon(ic)}</div><b>${esc(title)}</b><p>${esc(text)}</p></div>`;
const kpi = (ic, tone, value, label, sub = "") => `<div class="stat"><span class="stat-ico ${tone}">${icon(ic)}</span><div><span class="stat-num">${esc(value)}</span><span class="stat-label">${esc(label)}</span>${sub ? `<span class="stat-trend">${esc(sub)}</span>` : ""}</div></div>`;
const barRow = (label, value, max, cls = "") => `<div class="bar-row"><span>${esc(label)}</span><div class="bar-track"><div class="bar-fill ${cls}" style="width:${max ? Math.round(value / max * 100) : 0}%"></div></div><span class="bar-num">${value}</span></div>`;

async function api(path, method = "GET", body) {
  let r, d;
  try { r = await fetch("/api/" + path, { method, headers: { "Content-Type": "application/json", "x-token": me?.token || "" }, body: body ? JSON.stringify(body) : undefined }); d = await r.json(); }
  catch { throw new Error("Cannot reach the server. Run npm start and open http://localhost:3000"); }
  if (r.status === 403 && path !== "login") { logout(); throw new Error("Please log in again"); }
  if (!r.ok) throw new Error(d.error || "Error");
  return d;
}
function logout() {
  if (cur && !cur.done) return toast("Submit the exam before logging out.", "error");
  clearInterval(timer); clearInterval(pollT); clearInterval(liveT); stopCam(); $("cam")?.remove(); cur = null;
  document.querySelectorAll(".scrim").forEach(x => x.remove());
  localStorage.removeItem("me"); me = null; home(false);
}

// ---------- theme, toasts, dialogs ----------
function toggleTheme() {
  const next = themeNow() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch {}
  document.querySelectorAll(".theme-toggle").forEach(b => {
    b.innerHTML = icon(next === "dark" ? "sun" : "moon");
    b.setAttribute("aria-label", next === "dark" ? "Switch to light theme" : "Switch to dark theme");
  });
}
function toast(msg, kind = "info") {
  const box = $("toasts"); if (!box) return;
  const el = document.createElement("div");
  el.className = "toast " + kind;
  el.textContent = String(msg);
  el.setAttribute("role", "status");
  el.onclick = () => el.remove();
  box.append(el);
  setTimeout(() => el.remove(), 4200);
}
window.alert = m => toast(String(m), "info");

function dialog({ title = "", text = "", inputs = [], cancel = true } = {}) {
  return new Promise(res => {
    let done = false;
    const scrim = document.createElement("div");
    scrim.className = "scrim";
    scrim.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}" style="max-width:430px">
      <div class="modal-head"><h3>${esc(title)}</h3><button class="iconbtn" data-x aria-label="Close">${icon("close")}</button></div>
      <div class="modal-body">${text ? `<p class="dialog-text">${esc(text)}</p>` : ""}
        ${inputs.map((l, i) => `<label class="field"><span>${esc(l)}</span><input type="password" class="pw-in" data-i="${i}" autocomplete="off" spellcheck="false"></label>`).join("")}
        ${inputs.length ? `<label class="switch"><input type="checkbox" data-show> Show password</label>` : ""}
      </div>
      <div class="modal-foot">${cancel ? '<button class="btn ghost" data-cancel>Cancel</button>' : ""}<button class="btn primary" data-ok>OK</button></div>
    </div>`;
    const finish = v => { if (done) return; done = true; scrim.remove(); document.removeEventListener("keydown", onKey); res(v); };
    scrim.querySelector("[data-x]").onclick = () => finish(cancel ? null : true);
    scrim.querySelector("[data-cancel]")?.addEventListener("click", () => finish(null));
    scrim.querySelector("[data-ok]").onclick = () => finish(inputs.length ? [...scrim.querySelectorAll(".pw-in")].map(i => i.value) : true);
    scrim.querySelector("[data-show]")?.addEventListener("change", e => scrim.querySelectorAll(".pw-in").forEach(i => i.type = e.target.checked ? "text" : "password"));
    scrim.addEventListener("click", e => { if (e.target === scrim && cancel) finish(null); });
    const onKey = e => {
      if (e.key === "Escape" && cancel) finish(null);
      else if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); scrim.querySelector("[data-ok]").click(); }
    };
    document.addEventListener("keydown", onKey);
    document.body.append(scrim);
    (scrim.querySelector(".pw-in") || scrim.querySelector("[data-ok]")).focus();
  });
}
function showPw(cb) {
  const box = cb.closest(".modal") || cb.closest(".card");
  box?.querySelectorAll("[data-pw],.pw-in").forEach(i => i.type = cb.checked ? "text" : "password");
}
const confirmBox = text => dialog({ text }).then(v => !!v);
async function changePw() {
  const v = await dialog({ title: "Change password", inputs: ["Current password", "New password (at least 6 characters)"] });
  if (!v) return;
  try { await api("password", "POST", { old: v[0], new: v[1] }); toast("Password changed.", "success"); } catch (x) { toast(x.message, "error"); }
}

// ---------- app chrome ----------
const NAVS = {
  admin: [{ id: "sec-overview", label: "Overview", icon: "grid" }, { id: "sec-users", label: "Users", icon: "users" }, { id: "sec-courses", label: "Courses", icon: "book" }, { id: "sec-announcements", label: "Notices", icon: "bell" }, { id: "sec-results", label: "Results", icon: "chart" }, { id: "sec-settings", label: "Settings", icon: "settings" }],
  teacher: [{ id: "sec-overview", label: "Overview", icon: "grid" }, { id: "sec-exams", label: "Exams", icon: "file" }, { id: "sec-builder", label: "Builder", icon: "plus" }, { id: "sec-grading", label: "Grading", icon: "edit" }, { id: "sec-bank", label: "Bank", icon: "inbox" }, { id: "sec-results", label: "Results", icon: "chart" }],
  student: [{ id: "sec-overview", label: "Overview", icon: "grid" }, { id: "sec-exams", label: "My exams", icon: "file" }, { id: "sec-results", label: "Results", icon: "chart" }, { id: "sec-announcements", label: "Notices", icon: "bell" }]
};
function topbar(opts = {}) {
  const nav = me && !opts.plain ? (NAVS[me.role] || []) : [];
  const menu = me ? `<details class="usermenu"><summary aria-label="Account menu"><span class="avatar">${esc(initials(me.name))}</span><span class="who"><b>${esc(me.name)}</b><small>${esc(me.role)}</small></span>${icon("chev")}</summary>
    <div class="menu"><button class="menuitem" onclick="changePw()">${icon("key")} Change password</button><button class="menuitem" onclick="logout()">${icon("out")} Log out</button></div></details>` : "";
  return `<header class="appbar"><div class="appbar-in">
    <a class="brand" href="#" onclick="brandHome();return false" aria-label="Go to dashboard">
      <img class="brand-logo" src="/logo.jpg" alt="">
      <span class="brand-text"><span class="brand-name">Bule Hora University</span><span class="brand-sub">Online Examination Portal</span></span>
    </a>
    ${nav.length ? `<nav class="qnav" aria-label="Page sections">${nav.map(n => `<button class="qlink" onclick="goSec('${n.id}')" aria-label="${n.label}" title="${n.label}">${icon(n.icon)}<span>${n.label}</span></button>`).join("")}</nav>` : `<div></div>`}
    <div class="appbar-actions">
      <button class="iconbtn theme-toggle" onclick="toggleTheme()" title="Switch color theme" aria-label="${themeNow() === "dark" ? "Switch to light theme" : "Switch to dark theme"}">${icon(themeNow() === "dark" ? "sun" : "moon")}</button>
      ${menu}
    </div>
  </div></header>`;
}
function brandHome() {
  if (cur && !cur.done) return toast("Submit the exam before leaving this page.", "error");
  home(false);
}
function shell(title, html, opts = {}) {
  document.title = title + " · Bule Hora Exam Portal";
  app.innerHTML = topbar(opts) + `<main class="wrap">${html}<footer class="foot">Bule Hora University · Online Examination Portal</footer></main>`;
}
function goSec(id) {
  const el = $(id); if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
}
function loading() {
  app.innerHTML = (me ? topbar() : "") + `<main class="wrap"><div class="skeleton-wrap"><div class="skel title"></div><div class="statgrid">${'<div class="skel kpi"></div>'.repeat(6)}</div><div class="skel block"></div><div class="skel block"></div></div></main>`;
}
function errorView(msg) {
  app.innerHTML = (me ? topbar() : "") + `<main class="wrap"><div class="state"><div class="state-ico">${icon("alert")}</div><h2>Couldn't load this page</h2><p>${esc(msg)}</p><button class="btn primary" onclick="home(false)">${icon("refresh")} Try again</button></div></main>`;
}
async function home(keepScroll = true) {
  const y = keepScroll ? window.scrollY : 0;
  clearInterval(timer); clearInterval(pollT);
  if (cur && !cur.done) cur = null;
  if (!me) return loginView();
  const view = ({ admin: adminView, teacher: teacherView, student: studentView })[me.role];
  if (!view) { localStorage.removeItem("me"); me = null; return loginView(); }
  loading();
  try { await view(); if (keepScroll) requestAnimationFrame(() => window.scrollTo({ top: y })); }
  catch (x) { errorView(x.message || "Something went wrong."); }
}

// ---------- authentication ----------
function loginView() {
  document.title = "Log in · Bule Hora University";
  app.innerHTML = `<div class="auth">
    <aside class="auth-hero">
      <img src="/logo.jpg" alt="Bule Hora University logo" class="auth-logo">
      <span class="eyebrow">${icon("shield")} Secure online assessment</span>
      <h1>Exams, without the paper chase.</h1>
      <p>Start exams, receive instant results and follow academic progress — all in one portal built for Bule Hora University.</p>
      <ul class="auth-points">
        <li>${icon("check")} Instant marking for objective questions</li>
        <li>${icon("check")} Live exam monitoring and autosave</li>
        <li>${icon("check")} Results, feedback and question review</li>
      </ul>
      <p class="auth-note" id="auth-note">Accounts are issued by the university. Contact your administrator if you need access.</p>
    </aside>
    <section class="auth-panel">
      <div class="auth-card">
        <h2 id="sn">Bule Hora University</h2>
        <p class="auth-sub">Online Examination Portal</p>
        <label class="field"><span>Username / Student ID</span><input id="u" name="username" placeholder="Enter your username" autocomplete="username" autofocus></label>
        <label class="field"><span>Password</span><div class="pw"><input id="p" type="password" name="password" placeholder="Enter your password" autocomplete="current-password"><button type="button" class="pw-toggle" onclick="togglePassword('p',this)">SHOW</button></div></label>
        <p id="e" class="err" role="alert"></p>
        <button class="btn primary block" id="lg" onclick="login()">Log in</button>
        <p class="auth-foot" id="auth-foot" hidden>Need an account? <a onclick="signupView()">Sign up</a></p>
      </div>
    </section>
  </div>`;
  $("p").onkeydown = e => { if (e.key === "Enter") login(); };
  $("u").onkeydown = e => { if (e.key === "Enter") $("p").focus(); };
  fetch("/api/public").then(r => r.json()).then(d => {
    if (d.siteName && $("sn")) { $("sn").textContent = d.siteName; document.title = "Log in · " + d.siteName; }
    const foot = $("auth-foot"); if (foot) foot.hidden = !d.allowSignup;
    const note = $("auth-note"); if (note && d.allowSignup) note.textContent = "New students can create an account below. Staff accounts are issued by the administrator.";
  }).catch(() => {});
}
async function login() {
  const btn = $("lg");
  try {
    if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Signing in…'; }
    me = await api("login", "POST", { username: $("u").value.trim(), password: $("p").value });
    localStorage.setItem("me", JSON.stringify(me));
    toast(`Welcome back, ${firstName(me.name)}.`, "success");
    home(false);
  } catch (x) {
    if ($("e")) $("e").textContent = x.message;
    if (btn) { btn.disabled = false; btn.textContent = "Log in"; }
  }
}
let signupCfg = { open: false, needsCode: false };
function signupView() {
  app.innerHTML = `<div class="auth">
    <aside class="auth-hero">
      <img src="/logo.jpg" alt="Bule Hora University logo" class="auth-logo">
      <span class="eyebrow">${icon("graduation")} Student access</span>
      <h1>Create your student account.</h1>
      <p>Register once, then log in to see your courses, sit exams and track every result.</p>
      <ul class="auth-points">
        <li>${icon("check")} Use your Student ID as the username</li>
        <li>${icon("check")} Pick a password of at least 6 characters</li>
        <li>${icon("check")} Ask your instructor if a sign-up code is required</li>
      </ul>
    </aside>
    <section class="auth-panel">
      <div class="auth-card">
        <h2>Create an account</h2>
        <p class="auth-sub" id="su-sub">Checking whether sign-up is open…</p>
        <div id="su-form" hidden>
          <label class="field"><span>Full name</span><input id="su_name" placeholder="e.g. Chala Bekele" autocomplete="name" maxlength="60"></label>
          <label class="field"><span>Username / Student ID</span><input id="su_user" placeholder="3–30 letters, numbers, dots" autocomplete="username" maxlength="30"></label>
          <label class="field"><span>Password</span><div class="pw"><input id="su_pass" type="password" placeholder="At least 6 characters" autocomplete="new-password"><button type="button" class="pw-toggle" onclick="togglePassword('su_pass',this)">SHOW</button></div></label>
          <label class="field" id="su-code-wrap" hidden><span>Sign-up code</span><input id="su_code" placeholder="Code from your instructor" autocomplete="off"></label>
        </div>
        <p id="su_err" class="err" role="alert"></p>
        <button class="btn primary block" id="su-btn" onclick="signup()" disabled>Create account</button>
        <p class="auth-foot"><button class="auth-back" onclick="loginView()">${icon("left")} Back to log in</button></p>
      </div>
    </section>
  </div>`;
  fetch("/api/public").then(r => r.json()).then(d => {
    signupCfg = { open: !!d.allowSignup, needsCode: !!d.needsCode };
    const sub = $("su-sub");
    if (!signupCfg.open) {
      if (sub) sub.textContent = "Self sign-up is closed. Ask your instructor or the portal administrator to create your account with your full name and Student ID.";
      const btn = $("su-btn"); if (btn) btn.textContent = "Contact the administrator";
      return;
    }
    if (sub) sub.textContent = "Register as a student — it takes less than a minute.";
    $("su-form").hidden = false;
    $("su-code-wrap").hidden = !signupCfg.needsCode;
    $("su-btn").disabled = false;
  }).catch(() => { const sub = $("su-sub"); if (sub) sub.textContent = "Could not check the portal settings. Make sure the server is running."; });
}
async function signup() {
  if (!signupCfg.open) return toast("Self sign-up is closed. Ask your administrator for an account.", "error");
  const name = $("su_name").value.trim(), username = $("su_user").value.trim(), password = $("su_pass").value;
  const err = m => { $("su_err").textContent = m; };
  err("");
  if (name.length < 2) return err("Enter your full name.");
  if (!/^[A-Za-z0-9._-]{3,30}$/.test(username)) return err("Username must be 3–30 letters, numbers, dots or underscores.");
  if (password.length < 6) return err("Password must be at least 6 characters.");
  const btn = $("su-btn");
  try {
    btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Creating account…';
    await api("signup", "POST", { name, username, password, code: signupCfg.needsCode ? $("su_code").value.trim() : "" });
    toast("Account created. You can log in now.", "success");
    loginView();
    const u = $("u"); if (u) { u.value = username; $("p").focus(); }
  } catch (x) {
    err(x.message);
    btn.disabled = false; btn.textContent = "Create account";
  }
}
function togglePassword(inputId, btn) {
  const input = $(inputId); if (!input) return;
  input.type = input.type === "password" ? "text" : "password";
  btn.textContent = input.type === "password" ? "SHOW" : "HIDE";
}

// ---------- results ----------
function resultState(r) {
  if (r.pending) return "pending";
  return (r.passed ?? pc(r) >= 50) ? "pass" : "fail";
}
function resTable(rs, showStudent = true) {
  lastRs = rs;
  if (!rs.length) return emptyState("chart", "No results yet", "Results appear here as soon as students submit an exam.");
  const rows = rs.map(r => {
    const p = pc(r), state = resultState(r);
    const label = state === "pending" ? "Pending" : state === "pass" ? "Pass" : "Fail";
    const search = `${r.student || ""} ${r.exam || ""} ${r.course || ""}`.toLowerCase();
    return `<tr class="rrow" data-status="${state}" data-search="${esc(search)}">
      ${showStudent ? `<td><div class="person"><span class="avatar">${esc(initials(r.student))}</span><span><b>${esc(r.student)}</b><small>${esc(r.course || "General")}</small></span></div></td>` : ""}
      <td><b>${esc(r.exam)}</b>${!showStudent && r.course ? `<div class="muted" style="font-size:.76rem">${esc(r.course)}</div>` : ""}</td>
      <td><div class="score"><b>${p}%</b><div class="score-bar ${state === "fail" ? "low" : ""}"><i style="width:${Math.min(100, Math.max(0, p))}%"></i></div><small>${r.score}/${r.total} pts</small></div></td>
      <td><span class="badge ${state}">${label}</span></td>
      <td>${r.violations || 0}</td>
      ${showStudent ? `<td>${r.snaps ? `<button class="btn tiny ghost" onclick="showSnaps(${r.examId},${r.studentId})">${icon("camera")} ${r.snaps}</button>` : '<span class="muted">—</span>'}</td>` : ""}
      ${showStudent && me.role === "teacher" ? `<td><button class="btn tiny ghost" onclick="retake(${r.examId},${r.studentId})">Allow retake</button></td>` : ""}
      ${!showStudent ? `<td><button class="btn tiny ghost" onclick="reviewResult(${r.examId})">Review</button></td>` : ""}
    </tr>`;
  }).join("");
  return `<div class="table-card" data-filter="all">
    <div class="toolbar">
      <div class="toolbar-left">
        <div class="search">${icon("search")}<input class="res-search" placeholder="Search student or exam…" oninput="applyFilter(this)" aria-label="Search results"></div>
        <div class="segmented" role="group" aria-label="Filter results">
          <button class="on" onclick="setFilter(this,'all')">All</button>
          <button onclick="setFilter(this,'pass')">Passed</button>
          <button onclick="setFilter(this,'fail')">Failed</button>
          <button onclick="setFilter(this,'pending')">Pending</button>
        </div>
      </div>
      <span class="result-count"></span>
    </div>
    <div class="tablewrap"><table class="table"><thead><tr>${showStudent ? "<th>Student</th>" : ""}<th>Exam</th><th>Score</th><th>Result</th><th>Warnings</th>${showStudent ? "<th>Photos</th>" : ""}${showStudent && me.role === "teacher" ? "<th>Retake</th>" : ""}${!showStudent ? "<th></th>" : ""}</tr></thead>
      <tbody>${rows}<tr class="no-results" hidden><td colspan="8">No results match this search.</td></tr></tbody></table></div>
  </div>`;
}
function filterTable(card) {
  const q = (card.querySelector(".res-search")?.value || "").toLowerCase().trim();
  const f = card.dataset.filter || "all";
  let shown = 0, total = 0;
  card.querySelectorAll(".rrow").forEach(r => {
    total++;
    const ok = (f === "all" || r.dataset.status === f) && (!q || (r.dataset.search || "").includes(q));
    r.hidden = !ok; if (ok) shown++;
  });
  const count = card.querySelector(".result-count");
  if (count) count.textContent = `${shown} of ${total} result${total === 1 ? "" : "s"}`;
  const none = card.querySelector(".no-results");
  if (none) none.hidden = shown > 0;
}
function applyFilter(el) { const card = el.closest(".table-card"); if (card) filterTable(card); }
function setFilter(btn, f) {
  const card = btn.closest(".table-card"); if (!card) return;
  card.dataset.filter = f;
  card.querySelectorAll(".segmented button").forEach(b => b.classList.toggle("on", b === btn));
  filterTable(card);
}
function exportCsv() {
  const rows = [["Student", "Course", "Exam", "Score", "Total", "Percent", "Result", "Warnings", "Date"],
    ...lastRs.map(r => [r.student, r.course || "", r.exam, r.score, r.total, pc(r), resultState(r) === "pending" ? "Pending" : resultState(r) === "pass" ? "Pass" : "Fail", r.violations || 0, r.at])];
  const b = new Blob([rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "results.csv"; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast("Results exported as CSV.", "success");
}
function distChart(rs) {
  const bands = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90];
  const counts = bands.map(b => rs.filter(r => { const p = pc(r); return p >= b && (b === 90 ? p <= 100 : p < b + 10); }).length);
  const max = Math.max(1, ...counts);
  return `<div class="dist" role="img" aria-label="Score distribution by 10-point band">${bands.map((b, i) =>
    `<div class="dbar" title="${counts[i]} result(s) between ${b}% and ${b + 10}%"><b>${counts[i]}</b><div class="dbar-track"><i style="height:${Math.round(counts[i] / max * 100)}%"></i></div><small>${b}–${b + 10}</small></div>`).join("")}</div>`;
}
function chartCard(rs, title = "Score distribution") {
  const pass = rs.filter(r => !r.pending && (r.passed ?? pc(r) >= 50)).length;
  const rate = rs.length ? Math.round(pass / rs.length * 100) : 0;
  return `<div class="card"><div class="card-head"><div><h3>${esc(title)}</h3><p>Share of results in each 10-point band.</p></div><span class="chip teal">${rate}% pass rate</span></div>${rs.length ? distChart(rs) : emptyState("chart", "Nothing to chart yet", "Once students submit exams, the score spread appears here.")}</div>`;
}
function tickDeadlines() {
  document.querySelectorAll("[data-deadline]").forEach(el => {
    const diff = +el.dataset.deadline - Date.now();
    el.textContent = diff <= 0 ? "Closed" : fmtLeftMs(diff);
  });
}
function fmtLeftMs(ms) {
  const m = Math.floor(ms / 60000), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), mm = m % 60;
  return d ? `${d}d ${h}h left` : h ? `${h}h ${mm}m left` : `${mm}m left`;
}
// ================= ADMIN =================
function userRow(u) {
  const search = `${u.name} ${u.username} ${u.role}`.toLowerCase();
  const kind = u.role === "teacher" ? "info" : u.role === "admin" ? "pending" : "pass";
  return `<div class="item urow" data-role="${esc(u.role)}" data-search="${esc(search)}">
    <div class="person"><span class="avatar">${esc(initials(u.name))}</span><span><b>${esc(u.name)}</b><small>@${esc(u.username)} · ${esc(u.role)}</small></span></div>
    <div class="item-actions">${badge(u.role, kind)}
      <button class="btn tiny ghost" onclick="resetPw(${u.id})">Reset password</button>
      <button class="btn tiny danger" onclick="delUser(${u.id})">Delete</button></div>
  </div>`;
}
function filterUsers(el) {
  if (!el) return;
  const card = el.closest(".card"); if (!card) return;
  const q = (el.value || "").toLowerCase().trim();
  const role = card.dataset.userFilter || "all";
  let shown = 0, total = 0;
  card.querySelectorAll(".urow").forEach(r => {
    total++;
    const ok = (role === "all" || r.dataset.role === role) && (!q || (r.dataset.search || "").includes(q));
    r.hidden = !ok; if (ok) shown++;
  });
  const c = card.querySelector("#userCount");
  if (c) c.textContent = `${shown} of ${total} account${total === 1 ? "" : "s"}`;
}
function setUserFilter(btn, role) {
  const card = btn.closest(".card"); if (!card) return;
  card.dataset.userFilter = role;
  card.querySelectorAll(".segmented button").forEach(b => b.classList.toggle("on", b === btn));
  filterUsers(card.querySelector(".user-search"));
}

async function adminView() {
  const [us, rs, st, courses, cfg, notes] = await Promise.all([api("users"), api("results"), api("stats"), api("courses"), api("settings"), api("notices")]);
  const teachers = us.filter(u => u.role === "teacher"), students = us.filter(u => u.role === "student"), admins = us.filter(u => u.role === "admin");
  const passed = rs.filter(r => resultState(r) === "pass").length;
  const pending = rs.filter(r => r.pending).length;
  const avg = rs.length ? Math.round(rs.reduce((s, r) => s + pc(r), 0) / rs.length) : 0;
  const warnings = rs.reduce((s, r) => s + (r.violations || 0), 0);
  const rate = rs.length ? Math.round(passed / rs.length * 100) : 0;
  const peopleMax = Math.max(1, students.length, teachers.length, admins.length);
  shell("Admin", `
  <div id="sec-overview">
    <div class="hero"><div class="hero-in">
      <div><span class="eyebrow">${icon("spark")} Administrator workspace</span><h1>${greeting()}, ${esc(firstName(me.name))}</h1>
      <p>${today()} · ${st.students} students, ${st.teachers} teachers and ${st.courses} courses on the portal.</p></div>
      <div class="hero-side"><button class="btn ghost" onclick="exportCsv()">${icon("download")} Export results</button><button class="btn primary" onclick="goSec('add-user')">${icon("userplus")} Add a user</button></div>
    </div></div>
    <div class="statgrid">
      ${kpi("users", "tone-teal", st.students, "Students", "Enrolled accounts")}
      ${kpi("graduation", "tone-blue", st.teachers, "Teachers", "Teaching staff")}
      ${kpi("book", "tone-violet", st.courses, "Courses", "Active classes")}
      ${kpi("file", "tone-amber", st.exams, "Exams", "Created in total")}
      ${kpi("live", "tone-green", st.taken, "Attempts", "Submissions recorded")}
      ${kpi("award", "tone-rose", st.avg + "%", "Average score", "Across all results")}
    </div>
  </div>
  <div class="grid-2">
    ${chartCard(rs, "Overall performance")}
    <div class="card">
      <div class="card-head"><div><h3>Portal health</h3><p>People, outcomes and integrity at a glance.</p></div></div>
      <div class="bars">
        ${barRow("Students", students.length, peopleMax)}
        ${barRow("Teachers", teachers.length, peopleMax, "blue")}
        ${barRow("Admins", admins.length, peopleMax, "violet")}
      </div>
      <div class="mini-stats">
        <div><b>${rate}%</b><small>Pass rate</small></div>
        <div><b>${avg}%</b><small>Average score</small></div>
        <div><b>${pending}</b><small>Awaiting grading</small></div>
        <div><b>${warnings}</b><small>Exam warnings</small></div>
      </div>
    </div>
  </div>
  <div class="card" id="sec-users">
    <div class="card-head"><div><h3>People</h3><p>${us.length} accounts · ${students.length} students · ${teachers.length} teachers</p></div><span class="chip">${admins.length} admin${admins.length === 1 ? "" : "s"}</span></div>
    <div class="toolbar">
      <div class="toolbar-left">
        <div class="search">${icon("search")}<input class="user-search" placeholder="Search name, username or role…" oninput="filterUsers(this)" aria-label="Search users"></div>
        <div class="segmented" role="group" aria-label="Filter users">
          <button class="on" onclick="setUserFilter(this,'all')">All</button>
          <button onclick="setUserFilter(this,'student')">Students</button>
          <button onclick="setUserFilter(this,'teacher')">Teachers</button>
          <button onclick="setUserFilter(this,'admin')">Admins</button>
        </div>
      </div>
      <span class="result-count" id="userCount"></span>
    </div>
    <div id="usersList">${us.map(userRow).join("")}</div>
    <div class="subcard" id="add-user" style="margin-top:18px">
      <h4>Add one user</h4>
      <div class="form-row">
        <label class="field"><span>Full name</span><input id="n" placeholder="e.g. Chala Bekele"></label>
        <label class="field"><span>Username / Student ID</span><input id="un" placeholder="e.g. chala"></label>
        <label class="field"><span>Temporary password</span><input id="pw" type="password" placeholder="At least 6 characters"></label>
        <label class="field"><span>Role</span><select id="r"><option>student</option><option>teacher</option><option>admin</option></select></label>
      </div>
      <p id="m" class="err"></p>
      <button class="btn primary sm" onclick="addUser()">${icon("plus")} Add user</button>
    </div>
    <details class="disclose">
      <summary>${icon("upload")} Add many students at once</summary>
      <p class="muted" style="font-size:.82rem;margin:0 0 8px">One student per line: Full name, username, password. Paste straight from Excel.</p>
      <label class="field"><span>Student list</span><textarea id="bulk" rows="5" placeholder="Chala Bekele, chala, pass5678&#10;Hawi Town, hawi, pass5679"></textarea></label>
      <label class="field"><span>Enroll them in a course (optional)</span><select id="bc2"><option value="">— none —</option>${courses.map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join("")}</select></label>
      <p id="bm2" class="err"></p>
      <button class="btn soft sm" onclick="bulkAdd()">${icon("userplus")} Add students</button>
    </details>
  </div>
  ${courseCard(courses, teachers, true, "sec-courses")}
  ${noticeCard(courses, notes, "sec-announcements")}
  <div class="card" id="sec-results">
    <div class="card-head"><div><h3>All results</h3><p>Every attempt across the portal.</p></div><button class="btn ghost sm" onclick="exportCsv()">${icon("download")} Export CSV</button></div>
    ${resTable(rs)}
  </div>
  <div class="card" id="sec-settings">
    <div class="card-head"><div><h3>Portal settings</h3><p>Defaults used when teachers create exams.</p></div></div>
    <label class="field"><span>School / site name</span><input id="sn2" value="${esc(cfg.siteName)}"></label>
    <div class="form-row">
      <label class="field"><span>Default exam minutes</span><input id="sm" type="number" value="${cfg.minutes}"></label>
      <label class="field"><span>Default pass mark (%)</span><input id="sp" type="number" value="${cfg.pass}"></label>
    </div>
    <div class="switches">
      <label class="switch"><input type="checkbox" id="ss" ${cfg.shuffle ? "checked" : ""}> Shuffle by default</label>
      <label class="switch"><input type="checkbox" id="sa2" ${cfg.showAnswers ? "checked" : ""}> Show answers after submit</label>
    </div>
    <h4 style="margin:18px 0 8px">Student self sign-up</h4>
    <div class="switches">
      <label class="switch"><input type="checkbox" id="sallow" ${cfg.allowSignup ? "checked" : ""}> Let students create their own account</label>
    </div>
    <label class="field"><span>Sign-up code (optional)</span><input id="scode" value="${esc(cfg.signupCode || "")}" placeholder="Students must type this code to register" maxlength="40"></label>
    <p id="sm2" class="err"></p>
    <button class="btn primary sm" onclick="saveSettings()">${icon("check")} Save settings</button>
  </div>`);
  filterUsers(document.querySelector(".user-search"));
}
async function addUser() {
  try {
    await api("users", "POST", { name: $("n").value, username: $("un").value, password: $("pw").value, role: $("r").value });
    toast("User added.", "success"); home();
  } catch (x) { $("m").textContent = x.message; }
}
async function resetPw(id) {
  const v = await dialog({ title: "Reset password", inputs: ["New password for this user"] });
  if (!v || !v[0]) return;
  try { await api(`users/${id}/password`, "PUT", { password: v[0] }); toast("Password reset.", "success"); }
  catch (x) { toast(x.message, "error"); }
}
async function delUser(id) {
  if (!(await confirmBox("Delete this user? Their results will be removed too."))) return;
  try { await api("users/" + id, "DELETE"); toast("User deleted.", "success"); home(); }
  catch (x) { toast(x.message, "error"); }
}

// ================= SHARED CARDS =================
function courseCard(courses, teachers, admin, id = "") {
  return `<div class="card"${id ? ` id="${id}"` : ""}>
    <div class="card-head"><div><h3>Courses</h3><p>Create a course, assign a teacher and enroll students.</p></div><span class="chip">${courses.length} course${courses.length === 1 ? "" : "s"}</span></div>
    <div class="form-row" style="margin-bottom:8px">
      <label class="field"><span>Course name</span><input id="cn" placeholder="e.g. Human Anatomy"></label>
      <label class="field"><span>Code</span><input id="cc" placeholder="e.g. BIO-201"></label>
      ${admin ? `<label class="field"><span>Teacher</span><select id="ct">${teachers.map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join("")}</select></label>` : ""}
    </div>
    <p id="cm" class="err"></p>
    <button class="btn soft sm" style="margin-bottom:16px" onclick="addCourse(${admin})">${icon("plus")} Create course</button>
    ${courses.length ? courses.map(k => `<div class="subcard course">
      <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center">
        <div><b>${esc(k.name)}</b> <span class="chip">${esc(k.code)}</span>${admin ? `<span class="muted" style="font-size:.8rem"> · ${esc(k.teacher)}</span>` : ""} <span class="muted" style="font-size:.8rem">· ${k.count} students</span></div>
        <button class="btn tiny danger" onclick="delCourse(${k.id})">Delete</button>
      </div>
      <textarea id="en${k.id}" rows="2" style="margin:10px 0 8px;min-height:auto" placeholder="Student usernames to enroll (one per line or comma separated)"></textarea>
      <div class="btn-row"><button class="btn tiny soft" onclick="enroll(${k.id})">Enroll listed</button><button class="btn tiny ghost" onclick="enroll(${k.id},true)">Enroll all students</button></div>
      <div class="roster">${k.students.map(s => `<span class="person-chip">${esc(s.name)}<button onclick="unenroll(${k.id},${s.id})" aria-label="Remove ${esc(s.name)}">×</button></span>`).join("") || '<span class="muted" style="font-size:.8rem">No students enrolled yet.</span>'}</div>
    </div>`).join("") : emptyState("book", "No courses yet", "Create the first course above, then enroll your students.")}
  </div>`;
}
function noticeList(nt) {
  if (!nt.length) return "";
  return `<div class="card" id="sec-announcements"><div class="card-head"><div><h3>Announcements</h3><p>Messages from your teachers and administrators.</p></div><span class="chip blue">${nt.length} notice${nt.length === 1 ? "" : "s"}</span></div>
    ${nt.map(n => `<div class="notice"><b>${esc(n.author)}</b> <small>· ${n.course ? esc(n.course) + " · " : ""}${fmtDateTime(n.at)}</small><p>${esc(n.text)}</p></div>`).join("")}</div>`;
}
function noticeCard(courses, notes, id = "") {
  return `<div class="card"${id ? ` id="${id}"` : ""}>
    <div class="card-head"><div><h3>Announcements</h3><p>Post a message to all students or one course.</p></div><span class="chip">${notes.length} posted</span></div>
    <label class="field"><span>Message</span><textarea id="nt" rows="2" placeholder="e.g. The lab exam moves to Thursday 9:00 AM."></textarea></label>
    <label class="field"><span>Send to</span><select id="nc"><option value="">All students</option>${courses.map(k => `<option value="${k.id}">${esc(k.name)}</option>`).join("")}</select></label>
    <p id="nm" class="err"></p>
    <button class="btn primary sm" onclick="postNotice()">${icon("bell")} Post announcement</button>
    <div style="margin-top:14px">${notes.length ? notes.map(n => `<div class="item"><div class="item-main"><b style="font-size:.88rem">${esc(n.text)}</b><div class="meta"><span>${n.course ? esc(n.course) : "All students"}</span><span>${fmtDateTime(n.at)}</span></div></div><button class="btn tiny danger" onclick="delNotice(${n.id})">Delete</button></div>`).join("") : emptyState("bell", "No announcements yet", "Messages you post appear on every student dashboard.")}</div>
  </div>`;
}

// ================= TEACHER =================
async function teacherView() {
  const [ex, rs, bank, pend, courses, cfg, notes] = await Promise.all([api("exams"), api("results"), api("bank"), api("grading"), api("courses"), api("settings"), api("notices")]);
  const subjects = [...new Set(bank.map(b => b.subject))];
  extra = []; imgs = []; bankCache = bank; myExams = ex; editId = null; bEditIdx = null;
  const stText = id => {
    const r = rs.filter(x => x.examId === id);
    if (!r.length) return "No attempts yet";
    const p = Math.round(r.reduce((s, x) => s + pc(x), 0) / r.length);
    const ok = Math.round(r.filter(x => resultState(x) === "pass").length / r.length * 100);
    return `${r.length} taken · average ${p}% · ${ok}% passed`;
  };
  const avg = rs.length ? Math.round(rs.reduce((s, r) => s + pc(r), 0) / rs.length) : 0;
  const gradeCard = pend.length ? pend.map(p => `<div class="grade">
    <div class="grade-head">
      <div class="person"><span class="avatar">${esc(initials(p.student))}</span><span><b>${esc(p.student)}</b><small>${esc(p.exam)}</small></span></div>
      <span class="chip">${icon("award")} ${p.max} pts</span>
    </div>
    <div style="font-size:.88rem"><b>Q:</b> ${esc(p.q)}</div>
    ${p.guide ? `<div class="muted" style="font-size:.8rem;margin-top:3px"><b>Guide:</b> ${esc(p.guide)}</div>` : ""}
    <div class="answer">${esc(p.answer) || "(no answer)"}</div>
    <div class="grade-form">
      <input id="g${p.examId}_${p.studentId}_${p.k}" type="number" min="0" max="${p.max}" placeholder="Mark 0-${p.max}" aria-label="Mark">
      <input id="f${p.examId}_${p.studentId}_${p.k}" placeholder="Feedback for the student (optional)" aria-label="Feedback">
      <button class="btn primary sm" onclick="gradeEssay(${p.examId},${p.studentId},${p.k},${p.max})">Save mark</button>
    </div>
  </div>`).join("") : emptyState("check", "All caught up", "Written answers waiting for a mark will appear here.");
  shell("Teacher", `
  <div id="sec-overview">
    <div class="hero"><div class="hero-in">
      <div><span class="eyebrow">${icon("spark")} Teaching workspace</span><h1>${greeting()}, ${esc(firstName(me.name))}</h1>
      <p>${today()} · ${ex.length} exam${ex.length === 1 ? "" : "s"}, ${rs.length} attempts and ${pend.length} written answer${pend.length === 1 ? "" : "s"} to grade.</p></div>
      <div class="hero-side"><button class="btn ghost" onclick="goSec('sec-results')">${icon("chart")} Results</button><button class="btn primary" onclick="goSec('sec-builder')">${icon("plus")} New exam</button></div>
    </div></div>
    <div class="statgrid">
      ${kpi("file", "tone-teal", ex.length, "Exams created", "Across your courses")}
      ${kpi("users", "tone-blue", rs.length, "Attempts", "Submitted results")}
      ${kpi("edit", "tone-amber", pend.length, "Awaiting grading", pend.length ? "Action needed" : "Nothing pending")}
      ${kpi("award", "tone-violet", avg + "%", "Average score", "All your exams")}
    </div>
  </div>
  <div class="card" id="sec-live">
    <div class="card-head"><div><h3>Live exams</h3><p>Students currently writing — refreshed every 10 seconds.</p></div><button class="iconbtn" onclick="loadLive()" title="Refresh now" aria-label="Refresh live monitor">${icon("refresh")}</button></div>
    <div id="live" class="muted">Checking who is writing…</div>
  </div>
  <div class="grid-2">
    <div class="card" id="sec-grading">
      <div class="card-head"><div><h3>Written answers to grade</h3><p>${pend.length} answer${pend.length === 1 ? "" : "s"} waiting for a mark.</p></div><span class="chip ${pend.length ? "violet" : ""}">${pend.length} pending</span></div>
      ${gradeCard}
    </div>
    ${chartCard(rs, "Class performance")}
  </div>
  ${courseCard(courses, [], false)}
  <div id="sec-exams">${myExamsCard(ex, courses, stText)}</div>
  <div class="card" id="sec-builder">
    <div class="card-head"><div><h3 id="title2">New exam</h3><p>Set the rules, add questions, then publish.</p></div><div class="btn-row"><button class="btn ghost sm" onclick="$('fq').click()">${icon("upload")} Import CSV</button><button class="btn ghost sm" onclick="csvTemplate()">Template</button></div></div>
    <label class="field"><span>Exam title</span><input id="t" placeholder="e.g. Chapter 3 — Cell Biology"></label>
    <div class="form-row" style="margin-bottom:12px">
      <label class="field"><span>Course</span><select id="xc"><option value="">No course (open to all students)</option>${courses.map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join("")}</select></label>
      <label class="field"><span>Duration (minutes)</span><input id="mi" type="number" value="${cfg.minutes}" min="1"></label>
      <label class="field"><span>Pass mark (%)</span><input id="ps" type="number" value="${cfg.pass}" min="0" max="100"></label>
      <label class="field"><span>Access code (optional)</span><input id="ac" autocomplete="off" placeholder="e.g. BIO3X"></label>
      <label class="field"><span>Random question pick (optional)</span><input id="pk" type="number" min="0" placeholder="0 = all"></label>
    </div>
    <div class="form-row" style="margin-bottom:12px">
      <label class="field"><span>Opens (optional)</span><input id="op" type="datetime-local"></label>
      <label class="field"><span>Closes (optional)</span><input id="cl" type="datetime-local"></label>
    </div>
    <div class="switches">
      <label class="switch"><input type="checkbox" id="sh" ${cfg.shuffle ? "checked" : ""}> Shuffle questions and options</label>
      <label class="switch"><input type="checkbox" id="sa" ${cfg.showAnswers ? "checked" : ""}> Show answers after submit</label>
      <label class="switch"><input type="checkbox" id="pr"> Require webcam</label>
    </div>
    <div class="subcard">
      <h4>Add a question</h4>
      <div class="form-row" style="margin-bottom:12px">
        <label class="field"><span>Question type</span><select id="bt" onchange="bType()"><option value="mcq">Multiple choice (one answer)</option><option value="multi">Multiple choice (several answers)</option><option value="tf">True / False</option><option value="text">Short answer (checked automatically)</option><option value="essay">Essay / writing (teacher marks it)</option></select></label>
        <label class="field"><span>Points</span><input id="bp" type="number" min="1" value="1"></label>
      </div>
      <label class="field"><span>Question</span><textarea id="bq" rows="2" placeholder="Type the question…"></textarea></label>
      <div id="bf"></div>
      <label class="field"><span>Explanation shown in review (optional)</span><textarea id="bx" rows="2" placeholder="Why is this the answer?"></textarea></label>
      <div class="btn-row" style="margin-bottom:8px">
        <button class="btn ghost sm" onclick="$('bimg').click()">${icon("camera")} Add image</button>
        <input id="bimg" type="file" accept="image/*" hidden onchange="bImg(this)"><span id="bi" class="muted" style="font-size:.8rem"></span>
      </div>
      <p id="bm" class="err"></p>
      <button class="btn soft sm" id="badd" onclick="bAdd()">${icon("plus")} Add question to exam</button>
    </div>
    <div id="draft" style="margin-top:14px"></div>
    <details class="disclose" id="qd">
      <summary>${icon("list")} Quick add: paste many questions at once</summary>
      <textarea id="qs" rows="7" placeholder="One question per line:&#10;Multiple choice:  Question | A | B | C | D | correct number&#10;Several answers:  multi: Question | A | B | C | D | 1,3&#10;True/False:  Statement | true&#10;Short answer:  Question = answer&#10;Essay:  essay: Question | points"></textarea>
    </details>
    <div class="btn-row" style="margin-bottom:14px">
      <button class="btn ghost sm" onclick="$('fq').click()">${icon("upload")} Import CSV / Excel</button>
      <button class="btn ghost sm" onclick="csvTemplate()">CSV template</button>
      <button class="btn ghost sm" onclick="$('fi').click()">${icon("camera")} Add image</button>
      <input id="fq" type="file" accept=".csv,.xlsx" hidden onchange="importQs(this)">
      <input id="fi" type="file" accept="image/*" hidden onchange="addImg(this)">
    </div>
    <div class="form-row" style="align-items:end;margin-bottom:12px">
      <label class="field"><span>Add from question bank</span><select id="bs">${subjects.map(s => `<option>${esc(s)}</option>`).join("") || "<option value=''>(bank is empty)</option>"}</select></label>
      <label class="field"><span>How many</span><input id="bn" type="number" value="5" min="1"></label>
      <div><button class="btn ghost sm" onclick="addFromBank()">Add from bank</button></div>
    </div>
    <div class="form-row" style="align-items:end;margin-bottom:6px">
      <label class="switch"><input type="checkbox" id="sb"> Save typed questions to my bank</label>
      <label class="field"><span>Bank subject</span><input id="sj" placeholder="e.g. Biology"></label>
    </div>
    <p id="info" class="muted" style="font-size:.83rem"></p>
    <p id="m" class="err"></p>
    <div class="btn-row"><button class="btn primary" id="cb" onclick="addExam()">Create exam</button><button class="btn ghost" id="cx" hidden onclick="teacherView()">Cancel edit</button></div>
  </div>
  <div class="card" id="sec-bank">
    <div class="card-head"><div><h3>Question bank</h3><p>Reusable questions grouped by subject.</p></div><span class="chip">${subjects.length} subject${subjects.length === 1 ? "" : "s"}</span></div>
    ${subjects.length ? subjects.map(s => `<div class="item">
      <div class="person"><span class="avatar">${esc(initials(s))}</span><span><b>${esc(s)}</b><small>${bank.filter(b => b.subject === s).length} questions saved</small></span></div>
      <button class="btn tiny danger" onclick="delBank(${esc(JSON.stringify(s))})">Delete</button>
    </div>`).join("") : emptyState("inbox", "Your bank is empty", "Tick “Save typed questions to my bank” when creating an exam.")}
  </div>
  ${noticeCard(courses, notes, "sec-announcements")}
  <div class="card" id="sec-results">
    <div class="card-head"><div><h3>Student results</h3><p>Attempts on your exams, newest first.</p></div><button class="btn ghost sm" onclick="exportCsv()">${icon("download")} Export CSV</button></div>
    ${resTable(rs)}
  </div>`);
  bType(); renderDraft(); loadLive();
  clearInterval(liveT); liveT = setInterval(loadLive, 10000);
}
function myExamsCard(ex, courses, st) {
  const item = x => `<div class="exam">
    <span class="exam-ico tone-teal">${icon("file")}</span>
    <div class="exam-main"><b>${esc(x.title)}</b>
      <div class="meta"><span>${icon("list")} ${x.questions.length} questions</span><span>${icon("clock")} ${x.minutes} min</span><span>${icon("award")} pass ${x.pass ?? 50}%</span>${x.code ? `<span>${icon("lock")} code ${esc(x.code)}</span>` : ""}${x.pick ? `<span>random ${x.pick}</span>` : ""}</div>
      <div class="muted" style="font-size:.78rem;margin-top:3px">${esc(st(x.id))}</div>
    </div>
    <div class="exam-side">
      <button class="btn tiny ghost" onclick="showAnalysis(${x.id})">Analysis</button>
      <button class="btn tiny ghost" onclick="editExam(${x.id})">Edit</button>
      <button class="btn tiny ghost" onclick="dupExam(${x.id})">Copy</button>
      <button class="btn tiny danger" onclick="delExam(${x.id})">Delete</button>
    </div>
  </div>`;
  const grp = (title, list, cid) => `<div class="card">
    <div class="card-head"><div><h3>${title}</h3><p>${list.length} exam${list.length === 1 ? "" : "s"}</p></div><button class="btn ghost sm" onclick="newExamIn(${cid})">${icon("plus")} New exam</button></div>
    ${list.length ? list.map(item).join("") : emptyState("file", "No exams here yet", "Create an exam for this course.")}
  </div>`;
  const loose = ex.filter(x => !courses.some(k => k.id === x.courseId));
  return courses.map(k => grp(`${esc(k.name)} <span class="muted" style="font-size:.78rem">${esc(k.code)}</span>`, ex.filter(x => x.courseId === k.id), k.id)).join("")
    + (loose.length || !courses.length ? grp("Exams without a course", loose, 0) : "");
}
function openModal(html, cls = "") {
  const scrim = document.createElement("div");
  scrim.className = "scrim";
  scrim.innerHTML = `<div class="modal ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  const close = () => { scrim.remove(); document.removeEventListener("keydown", onKey); };
  const onKey = e => { if (e.key === "Escape") close(); };
  scrim.addEventListener("click", e => { if (e.target === scrim) close(); });
  scrim.querySelectorAll("[data-close]").forEach(b => b.onclick = close);
  document.addEventListener("keydown", onKey);
  document.body.append(scrim);
  return scrim;
}

// ================= EXAM PARSING / SAVING =================
function parseQs(t) {
  return parseLines(t).map(q => {
    const m = q.q.match(/^\[(img\d+|img:[^\]]+)\]\s*/);
    if (m) {
      q.q = q.q.slice(m[0].length);
      q.img = m[1].startsWith("img:") ? m[1].slice(4) : imgs[+m[1].slice(3) - 1];
      if (!q.img) throw new Error("Unknown image in: " + q.q);
    }
    return q;
  });
}
function parseLines(t) {
  return t.split("\n").map(l => l.trim()).filter(Boolean).map(l => {
    let m;
    if ((m = l.match(/^essay:\s*(.*?)(?:\|\s*(\d+))?\s*$/i))) return { type: "essay", q: m[1].trim(), pts: +m[2] || 5 };
    if (/^multi:/i.test(l)) {
      const p = l.slice(6).split("|").map(s => s.trim()), a = p.pop().split(",").map(n => +n - 1);
      if (p.length < 3 || a.some(i => !(i >= 0 && i < p.length - 1))) throw new Error("Check this line: " + l);
      return { type: "multi", q: p[0], o: p.slice(1), a };
    }
    if (l.includes("=") && !l.includes("|")) {
      const [q, ...r] = l.split("="), a = r.join("=").trim();
      if (!q.trim() || !a) throw new Error("Check this line: " + l);
      return { type: "text", q: q.trim(), a };
    }
    const p = l.split("|").map(s => s.trim());
    if (p.length === 2 && /^(true|false)$/i.test(p[1])) return { type: "tf", q: p[0], o: ["True", "False"], a: /^true$/i.test(p[1]) ? 0 : 1 };
    const a = +p.pop() - 1;
    if (p.length < 3 || !(a >= 0 && a < p.length - 1)) throw new Error("Check this line: " + l);
    return { type: "mcq", q: p[0], o: p.slice(1), a };
  });
}
async function addExam() {
  try {
    const typed = parseQs($("qs").value), questions = typed.concat(extra);
    if (!questions.length) throw new Error("Add at least one question");
    const ms = id => $(id).value ? new Date($(id).value).getTime() : null;
    await api(editId ? "exams/" + editId : "exams", editId ? "PUT" : "POST", {
      title: $("t").value, minutes: $("mi").value, pass: $("ps").value, shuffle: $("sh").checked, showAnswers: $("sa").checked,
      proctor: $("pr").checked, courseId: $("xc").value || null, code: $("ac").value, pick: $("pk").value,
      opensAt: ms("op"), closesAt: ms("cl"), questions
    });
    const fresh = questions.filter(q => !bankCache.some(b => b.q === q));
    if ($("sb").checked && fresh.length) await api("bank", "POST", { subject: $("sj").value.trim() || "General", questions: fresh });
    toast(editId ? "Exam updated." : "Exam created.", "success");
    editId = null;
    teacherView();
  } catch (x) { $("m").textContent = x.message; }
}
async function delExam(id) {
  if (!(await confirmBox("Delete this exam and all its results?"))) return;
  try { await api("exams/" + id, "DELETE"); toast("Exam deleted.", "success"); teacherView(); }
  catch (x) { toast(x.message, "error"); }
}

// ================= STUDENT =================
async function studentView() {
  const [ex, rs, cs, nt] = await Promise.all([api("exams"), api("results"), api("courses"), api("notices")]);
  const done = ex.filter(x => x.status === "done").length;
  const active = ex.filter(x => x.status === "inprogress").length;
  const best = rs.length ? Math.max(...rs.map(pc)) : 0;
  const next = ex.filter(x => x.status === "new" && x.closesAt && x.closesAt > Date.now()).sort((a, b) => a.closesAt - b.closesAt)[0];
  const item = x => `<div class="exam">
    <span class="exam-ico ${x.status === "done" ? "tone-green" : x.status === "inprogress" ? "tone-amber" : "tone-teal"}">${icon(x.status === "done" ? "check" : x.status === "inprogress" ? "live" : "file")}</span>
    <div class="exam-main"><b>${esc(x.title)}</b>
      <div class="meta"><span>${icon("list")} ${x.count} questions</span><span>${icon("clock")} ${x.minutes} min</span><span>${icon("award")} pass ${x.pass}%</span>${x.proctor ? `<span>${icon("camera")} webcam</span>` : ""}${x.needsCode ? `<span>${icon("lock")} access code</span>` : ""}${x.closesAt ? `<span>${icon("calendar")} closes ${fmtDateTime(x.closesAt)}</span>` : ""}</div>
    </div>
    <div class="exam-side">${examAction(x)}</div>
  </div>`;
  const sect = (title, sub, list) => `<div class="card"><div class="card-head"><div><h3>${title}</h3><p>${sub}</p></div><span class="chip">${list.length} exam${list.length === 1 ? "" : "s"}</span></div>${list.length ? list.map(item).join("") : emptyState("file", "No exams yet", "Your teacher has not published an exam for this course.")}</div>`;
  const other = ex.filter(x => !cs.some(k => k.id === x.courseId));
  shell("Student", `
  <div id="sec-overview">
    <div class="hero"><div class="hero-in">
      <div><span class="eyebrow">${icon("graduation")} Student dashboard</span><h1>${greeting()}, ${esc(firstName(me.name))}</h1>
      <p>${today()} · ${ex.length} exam${ex.length === 1 ? "" : "s"} on your dashboard${active ? ` · ${active} in progress` : ""}.</p></div>
      <div class="hero-side">${next
        ? `<div class="deadline">${icon("clock")}<div><b data-deadline="${next.closesAt}">${fmtLeftMs(next.closesAt - Date.now())}</b><small>${esc(next.title)} · closes ${fmtDateTime(next.closesAt)}</small></div></div>`
        : `<div class="deadline">${icon("check")}<div><b>No open deadlines</b><small>You are up to date</small></div></div>`}</div>
    </div></div>
    <div class="statgrid">
      ${kpi("file", "tone-teal", ex.filter(x => x.status === "new").length, "Available now", "Ready to start")}
      ${kpi("live", "tone-amber", active, "In progress", active ? "Resume when ready" : "Nothing running")}
      ${kpi("check", "tone-green", done, "Completed", "Exams submitted")}
      ${kpi("award", "tone-violet", best + "%", "Best score", "Across your results")}
    </div>
  </div>
  <div id="sec-exams">
    ${cs.map(k => sect(`${esc(k.name)}`, `${esc(k.code)} · ${esc(k.teacher)}`, ex.filter(x => x.courseId === k.id))).join("")}
    ${other.length || !cs.length ? sect("Other exams", "Open to every student", other) : ""}
  </div>
  <div class="card" id="sec-results">
    <div class="card-head"><div><h3>My results</h3><p>Every exam you have submitted.</p></div><button class="btn ghost sm" onclick="exportCsv()">${icon("download")} Export CSV</button></div>
    ${resTable(rs, false)}
  </div>
  ${noticeList(nt)}`);
}
function examAction(x) {
  const now = Date.now();
  if (x.status === "done") return `<span class="badge pass">${icon("check")} Completed</span>`;
  if (x.status === "new" && x.opensAt && now < x.opensAt) return `<span class="badge info">Opens ${fmtDateTime(x.opensAt)}</span>`;
  if (x.status === "new" && x.closesAt && now > x.closesAt) return `<span class="badge fail">Closed</span>`;
  return `<button class="btn primary sm" onclick="startExam(${x.id},'${x.status}',${x.proctor},${!!x.needsCode})">${icon("play")} ${x.status === "inprogress" ? "Resume" : "Start exam"}</button>`;
}

// ================= EXAM RUNNER =================
async function startExam(id, status, proctor, needsCode) {
  if (status === "new" && !(await confirmBox("Start this exam now?\n\n• The timer cannot be paused.\n• Leaving this tab gives a warning. After 3 warnings the exam is submitted automatically."))) return;
  try {
    let code = "";
    if (needsCode && status === "new") {
      const v = await dialog({ title: "Access code", inputs: ["Enter the code given by your teacher"] });
      if (!v) return; code = v[0];
    }
    if (proctor && !camStream) await startCam().catch(() => { throw new Error("This exam requires your webcam. Allow camera access and try again."); });
    const d = await api(`exams/${id}/start`, "POST", { code });
    cur = { id, title: d.title, qs: d.questions, ans: d.questions.map((_, k) => d.answers?.[k] ?? null), flag: [], i: 0, viol: d.violations || 0, end: Date.now() + d.remaining * 1000, done: false };
  } catch (x) { return toast(x.message, "error"); }
  clearInterval(timer); clearInterval(pollT);
  shell("Exam · " + cur.title, `
  <div class="page-head"><div><h1 class="page-title">${esc(cur.title)}</h1><p class="page-sub">Answer every question, then submit. Your work autosaves.</p></div>
    <div class="timer">${icon("clock")}<span id="tm">--:--</span></div></div>
  <div class="exam-shell">
    <div>
      <div class="exambar">
        <div class="progress"><div class="progress-top"><span id="prog">0/0 answered</span><span class="savestate" id="savestate">${icon("check")} All changes saved</span></div>
          <div class="progress-track"><i id="progbar"></i></div></div>
        <span class="muted" style="font-size:.75rem">Shortcuts: <span class="kbd">←</span> <span class="kbd">→</span> <span class="kbd">F</span></span>
      </div>
      <div class="qcard card" id="qbox"></div>
      <div class="qfoot btn-row" style="justify-content:space-between">
        <div class="btn-row">
          <button class="btn ghost" id="prev" onclick="goQ(cur.i-1)">${icon("left")} Previous</button>
          <button class="btn ghost" id="fl" onclick="toggleFlag()">Flag for review</button>
          <button class="btn ghost" id="next" onclick="goQ(cur.i+1)">Next ${icon("right")}</button>
        </div>
        <button class="btn primary" onclick="submitExam(true)">Submit exam</button>
      </div>
    </div>
    <aside class="palette card">
      <h4 style="margin-bottom:2px">Questions</h4>
      <p class="muted" style="font-size:.78rem;margin:0 0 4px">Jump to any question.</p>
      <div id="nav"></div>
      <div class="legend"><span class="lg ans"><i></i>Answered</span><span class="lg cur"><i></i>Current</span><span class="lg flag"><i></i>Flagged</span></div>
      <p id="warn" role="alert">${cur.viol ? `Warnings so far: ${cur.viol}/3` : ""}</p>
      <button class="btn primary block" onclick="submitExam(true)">Submit exam</button>
    </aside>
  </div>`, { plain: true });
  renderQ(); mountCam(); setSaveState("saved");
  pollT = setInterval(syncTime, 10000);
  clearInterval(timer);
  const tickTimer = () => {
    if (!cur) return clearInterval(timer);
    const left = Math.max(0, Math.round((cur.end - Date.now()) / 1000));
    const tm = $("tm");
    if (tm) { tm.textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0"); tm.classList.toggle("low", left <= 60); }
    if (!left) submitExam(false);
  };
  tickTimer();
  timer = setInterval(tickTimer, 1000);
}
function renderQ() {
  if (!cur) return;
  const q = cur.qs[cur.i], a = cur.ans[cur.i], p = q.pts || 1, letters = "ABCDEFGHIJ";
  const head = `<div class="qhead"><span class="chip">Question ${cur.i + 1} of ${cur.qs.length}</span><span class="chip teal">${p} point${p > 1 ? "s" : ""}</span></div>
    ${q.img ? `<img src="${esc(q.img)}" alt="Question image">` : ""}<p class="qtext">${esc(q.q)}</p>`;
  let body;
  if (q.type === "text") body = `<label class="field"><span>Your answer</span><input value="${esc(a)}" placeholder="Type your answer" autocomplete="off" oninput="setAns(this.value)"></label>`;
  else if (q.type === "essay") body = `<label class="field"><span>Your answer</span><textarea rows="9" placeholder="Write your answer here…" oninput="setAns(this.value);const w=$('wc');if(w)w.textContent=wordCount(this.value)">${esc(a)}</textarea></label><p class="blog-count"><span id="wc">${wordCount(a)}</span> words · marked by your teacher</p>`;
  else if (q.type === "multi") body = `<p class="muted" style="font-size:.82rem;margin:0 0 10px">Select all that apply.</p><div class="opts">${q.o.map((o, j) =>
    `<label class="opt"><input type="checkbox" ${(a || []).includes(j) ? "checked" : ""} onchange="toggleMulti(${j},this.checked)"><span class="opt-txt">${esc(o)}</span></label>`).join("")}</div>`;
  else body = `<div class="opts">${q.o.map((o, j) =>
    `<label class="opt"><input type="radio" name="r" ${a === j ? "checked" : ""} onchange="setAns(${j})"><span class="opt-key">${letters[j] || j + 1}</span><span class="opt-txt">${esc(o)}</span></label>`).join("")}</div>`;
  $("qbox").innerHTML = head + body;
  nav();
}
function nav() {
  if (!cur) return;
  $("nav").innerHTML = cur.qs.map((_, k) => `<button class="${filled(cur.ans[k]) ? "ans" : ""} ${k === cur.i ? "cur" : ""} ${cur.flag[k] ? "flag" : ""}" onclick="goQ(${k})" aria-label="Question ${k + 1}" aria-current="${k === cur.i ? "true" : "false"}">${k + 1}</button>`).join("");
  const done = cur.ans.filter(filled).length;
  $("prog").textContent = `${done}/${cur.qs.length} answered`;
  $("progbar").style.width = (cur.qs.length ? done / cur.qs.length * 100 : 0) + "%";
  $("prev").disabled = cur.i === 0;
  $("next").disabled = cur.i === cur.qs.length - 1;
  $("fl").textContent = cur.flag[cur.i] ? "Remove flag" : "Flag for review";
  $("fl").classList.toggle("soft", !!cur.flag[cur.i]);
}
const goQ = k => { if (!cur) return; cur.i = Math.max(0, Math.min(cur.qs.length - 1, k)); renderQ(); };
const toggleFlag = () => { if (!cur) return; cur.flag[cur.i] = !cur.flag[cur.i]; nav(); };
function setSaveState(kind) {
  const el = $("savestate"); if (!el) return;
  el.className = "savestate " + kind;
  el.innerHTML = kind === "saving" ? '<span class="spinner"></span> Saving…' : `${icon("check")} All changes saved`;
}
function persist() {
  clearTimeout(saveT);
  if (!cur || cur.done) return;
  setSaveState("saving");
  saveT = setTimeout(() => {
    if (!cur || cur.done) return;
    api(`exams/${cur.id}/save`, "POST", { answers: cur.ans, violations: cur.viol }).then(() => setSaveState("saved")).catch(() => {});
  }, 500);
}
function setAns(v) { if (!cur) return; cur.ans[cur.i] = v; persist(); nav(); }
function toggleMulti(j, on) {
  if (!cur) return;
  const s = new Set(cur.ans[cur.i] || []);
  on ? s.add(j) : s.delete(j);
  cur.ans[cur.i] = [...s].sort((a, b) => a - b);
  persist(); nav();
}
async function submitExam(manual) {
  if (!cur || cur.done) return;
  if (manual) {
    const left = cur.ans.filter(a => !filled(a)).length;
    if (!(await confirmBox(left ? `${left} question(s) are unanswered. Submit anyway?` : "Submit your exam now?"))) return;
  }
  clearInterval(timer); clearInterval(pollT); stopCam(); $("cam")?.remove(); cur.done = true;
  const id = cur.id;
  try { const r = await api(`exams/${id}/submit`, "POST", { answers: cur.ans, violations: cur.viol }); cur = null; resultView(r); }
  catch (x) { cur = null; toast(x.message, "error"); studentView(); }
}
function reviewRow(x, i) {
  return `<div class="review-row"><b>${i + 1}. ${esc(x.q)}</b>
    <p class="${x.ok === null ? "muted" : x.ok ? "pass" : "fail"}">Your answer: ${esc(x.yours) || "—"}</p>
    ${x.ok === false && x.right ? `<p class="pass">Correct answer: ${esc(x.right)}</p>` : ""}
    ${x.mark !== undefined ? `<p>Mark: <b>${x.mark === null ? "not graded yet" : x.mark + " / " + x.max}</b>${x.feedback ? ` · ${esc(x.feedback)}` : ""}</p>` : ""}
    ${x.explain ? `<p class="muted">${esc(x.explain)}</p>` : ""}
  </div>`;
}
function resultView(r) {
  const p = r.percent ?? 0, passed = r.passed ?? p >= 50;
  shell("Result", `
  <div class="card"><div class="result-hero">
    <div class="ring ${r.pending || passed ? "" : "fail"}" style="--p:${p}"><div class="ring-in"><b>${p}%</b><span>${r.pending ? "Pending" : passed ? "Passed" : "Not passed"}</span></div></div>
    <div class="result-copy"><h2>${esc(r.exam)}</h2>
      <p>${r.pending ? `Awaiting grading · ${r.pending} written answer(s) will be marked by your teacher. Score so far: <b>${r.score}/${r.total}</b> points.` : `<b>${r.score}</b> of <b>${r.total}</b> points${r.violations ? ` · ${r.violations} warning(s)` : ""}`}</p>
      <div class="btn-row"><button class="btn primary" onclick="studentView()">${icon("left")} Back to my exams</button>${r.examId ? `<button class="btn ghost" onclick="reviewResult(${r.examId})">Review answers</button>` : ""}</div>
    </div>
  </div></div>
  <div class="card"><div class="card-head"><div><h3>Answer review</h3><p>${r.review ? "Your answers and the correct ones." : "Your teacher has hidden the correct answers."}</p></div></div>
    ${r.review ? r.review.map(reviewRow).join("") : emptyState("lock", "Review unavailable", "Your teacher has hidden the correct answers for this exam.")}
  </div>`);
}
async function reviewResult(id) {
  try {
    const r = await api("review/" + id);
    shell("Review · " + r.exam, `
    <div class="card"><div class="card-head"><div><h3>${esc(r.exam)}</h3><p>${r.pending ? "<b>Awaiting grading</b> · " : ""}${r.score} of ${r.total} points</p></div><span class="chip ${r.passed ? "teal" : ""}">${r.percent}%</span></div>
      ${r.review ? r.review.map(reviewRow).join("") : emptyState("lock", "Review unavailable", "The question review is not available for this exam.")}
      <div class="btn-row" style="margin-top:16px"><button class="btn primary" onclick="studentView()">${icon("left")} Back to my exams</button></div>
    </div>`);
  } catch (x) { toast(x.message, "error"); }
}
async function showAnalysis(id) {
  try {
    const rows = await api("analysis/" + id);
    openModal(`<div class="modal-head"><h3>Question analysis</h3><button class="iconbtn" data-close aria-label="Close">${icon("close")}</button></div>
      <div class="modal-body analysis">
        <p class="muted" style="margin:0 0 14px;font-size:.84rem">Share of students who answered each question correctly. Very low means too hard or unclear; very high means too easy.</p>
        ${rows.length ? rows.map(r => `<div class="qrow"><b>${r.qi + 1}. ${esc(r.q)}</b>
          <div class="qbar"><i style="width:${r.pct === null ? 0 : Math.max(0, Math.min(100, r.pct))}%"></i></div>
          <span class="muted" style="font-size:.78rem">${r.n} answered · <span class="${r.pct === null ? "muted" : r.pct >= 60 ? "pass" : "fail"}">${r.pct === null ? "no data" : r.pct + "% correct"}</span></span></div>`).join("") : emptyState("chart", "No analysis yet", "Students need to submit this exam first.")}
      </div>`, "wide");
  } catch (x) { toast(x.message, "error"); }
}
async function showSnaps(e, s) {
  try {
    const list = await api(`snaps/${e}/${s}`);
    openModal(`<div class="modal-head"><h3>Webcam snapshots</h3><button class="iconbtn" data-close aria-label="Close">${icon("close")}</button></div>
      <div class="modal-body">${list.length ? `<div class="snaps">${list.map(p => `<figure class="snap"><img src="${p.img}" alt="Webcam snapshot"><figcaption>${new Date(p.t).toLocaleTimeString()}</figcaption></figure>`).join("")}</div>` : emptyState("camera", "No snapshots", "This attempt has no webcam images.")}</div>`, "wide");
  } catch (x) { toast(x.message, "error"); }
}
let extra = [], imgs = [], bankCache = [], camStream, snapT, myExams = [], editId = null, bEditIdx = null;
const typeName = { mcq: "Multiple choice", multi: "Several answers", tf: "True/False", text: "Short answer", essay: "Essay" };
const wordCount = t => (String(t ?? "").trim().match(/\S+/g) || []).length;

// ---- webcam proctoring ----
async function startCam() {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error("This browser cannot access the webcam.");
  camStream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } });
}
function stopCam() { clearInterval(snapT); camStream?.getTracks().forEach(t => t.stop()); camStream = null; }
function mountCam() {
  $("cam")?.remove(); if (!camStream) return;
  const v = document.createElement("video");
  v.id = "cam"; v.muted = true; v.autoplay = true; v.playsInline = true; v.srcObject = camStream;
  v.setAttribute("aria-label", "Webcam preview");
  v.style.cssText = "position:fixed;right:14px;bottom:14px;width:124px;border-radius:12px;border:2px solid var(--accent);z-index:5;box-shadow:var(--shadow);background:#000";
  document.body.append(v);
  clearInterval(snapT); snapT = setInterval(snap, 60000); setTimeout(snap, 4000);
}
function snap() {
  const v = $("cam"); if (!v || !v.videoWidth || !cur) return;
  const c = document.createElement("canvas"); c.width = 240; c.height = 180;
  c.getContext("2d").drawImage(v, 0, 0, 240, 180);
  api(`exams/${cur.id}/snap`, "POST", { img: c.toDataURL("image/jpeg", 0.5) }).catch(() => {});
}

// ---- teacher tools: images, CSV, question bank ----
function addImg(inp) {
  const f = inp.files[0]; if (!f) return;
  const im = new Image();
  im.onload = () => {
    const k = Math.min(1, 700 / im.width), c = document.createElement("canvas");
    c.width = im.width * k; c.height = im.height * k;
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    imgs.push(c.toDataURL("image/jpeg", 0.7));
    const t = $("qs");
    t.value += (t.value && !t.value.endsWith("\n") ? "\n" : "") + `[img${imgs.length}] `;
    $("qd").open = true; t.focus();
    $("info").textContent = `Image saved as [img${imgs.length}]. Finish that line with your question.`;
  };
  im.src = URL.createObjectURL(f); inp.value = "";
}
function csvRows(t) {
  const rows = []; let r = [], c = "", q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"' && t[i + 1] === '"') { c += '"'; i++; } else if (ch === '"') q = false; else c += ch; }
    else if (ch === '"') q = true;
    else if (ch === ",") { r.push(c); c = ""; }
    else if (ch === "\n") { r.push(c); rows.push(r); r = []; c = ""; }
    else if (ch !== "\r") c += ch;
  }
  r.push(c); rows.push(r); return rows;
}
async function importQs(inp) {
  const f = inp.files[0]; if (!f) return;
  let rows;
  try {
    if (/\.xlsx$/i.test(f.name)) {
      if (!window.XLSX) await new Promise((ok, no) => {
        const s = document.createElement("script");
        s.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
        s.onload = ok;
        s.onerror = () => no(new Error("Excel reader needs internet. Save the file as CSV and import that instead."));
        document.head.append(s);
      });
      const wb = XLSX.read(await f.arrayBuffer());
      rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 });
    } else rows = csvRows(await f.text());
    const lines = rows.slice(1).map(r => Array.from({ length: 7 }, (_, i) => String(r[i] ?? "").trim())).filter(r => r[1]).map(([t, q, a, b, c, d, ans]) => {
      q = q.replace(/\|/g, "/"); t = t.toLowerCase();
      return t === "text" ? `${q} = ${ans}` : t === "tf" ? `${q} | ${ans}` : `${q} | ${[a, b, c, d].filter(Boolean).join(" | ")} | ${ans}`;
    });
    const ta = $("qs");
    ta.value += (ta.value && !ta.value.endsWith("\n") ? "\n" : "") + lines.join("\n");
    $("info").textContent = `${lines.length} question(s) imported. Check them below, then create the exam.`;
    $("m").textContent = "";
    toast(`${lines.length} question(s) imported.`, "success");
  } catch (x) { $("m").textContent = x.message; }
  inp.value = "";
}
function csvTemplate() {
  const t = 'Type,Question,Option1,Option2,Option3,Option4,Answer\nmcq,What is 12 x 8?,96,88,108,86,1\ntf,The Earth is flat,,,,,false\ntext,Capital of Ethiopia,,,,,Addis Ababa\n';
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([t], { type: "text/csv" }));
  a.download = "questions-template.csv"; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function addFromBank() {
  const s = $("bs").value, n = Math.max(1, +$("bn").value || 5);
  const pool = bankCache.filter(b => b.subject === s && !extra.includes(b.q));
  if (!pool.length) { $("info").textContent = "No more questions in that subject."; return; }
  extra.push(...pool.sort(() => Math.random() - .5).slice(0, n).map(b => b.q));
  $("info").textContent = `${extra.length} question(s) added from the bank.`;
  renderDraft();
}
async function delBank(s) {
  if (!(await confirmBox(`Delete all "${s}" questions from your bank?`))) return;
  try { for (const b of bankCache.filter(x => x.subject === s)) await api("bank/" + b.id, "DELETE"); toast("Subject deleted from bank.", "success"); teacherView(); }
  catch (x) { toast(x.message, "error"); }
}
async function gradeEssay(e, s, k, max) {
  const v = $(`g${e}_${s}_${k}`).value;
  if (v === "" || +v < 0 || +v > max) return toast(`Enter a mark from 0 to ${max}.`, "error");
  try { await api("grade", "POST", { examId: e, studentId: s, k, mark: +v, feedback: $(`f${e}_${s}_${k}`).value }); toast("Mark saved.", "success"); teacherView(); }
  catch (x) { toast(x.message, "error"); }
}

// ---- question builder ----
function bType() {
  const t = $("bt").value;
  const opt = (i, kind) => `<div style="display:flex;gap:9px;align-items:center;margin-bottom:8px">
    <input type="${kind}" class="bk" name="bc" value="${i}" style="width:18px;height:18px;flex:none;margin:0;accent-color:var(--accent)">
    <input class="bo" placeholder="Option ${"ABCDEF"[i]}" style="margin:0"></div>`;
  $("bf").innerHTML = (t === "mcq" || t === "multi")
    ? `<p class="muted" style="font-size:.8rem;margin:0 0 8px">${t === "mcq" ? "Tick the one correct option." : "Tick every correct option."} Leave unused options empty.</p>` + [0, 1, 2, 3, 4, 5].map(i => opt(i, t === "mcq" ? "radio" : "checkbox")).join("")
    : t === "tf" ? `<div class="switches" style="margin:0 0 10px"><label class="switch"><input type="radio" name="tf" value="true" checked> True</label><label class="switch"><input type="radio" name="tf" value="false"> False</label></div>`
    : t === "text" ? `<label class="field"><span>Accepted answer(s) — separate alternatives with |</span><input id="ba" placeholder="e.g. Addis Ababa | Addis Abeba"></label>`
    : `<label class="field"><span>Marking guide / model answer (only teachers see this)</span><textarea id="bg" rows="3"></textarea></label>`;
  $("bp").value = t === "essay" ? 5 : 1;
}
function bImg(inp) {
  const f = inp.files[0]; if (!f) return;
  const im = new Image();
  im.onload = () => {
    const k = Math.min(1, 700 / im.width), c = document.createElement("canvas");
    c.width = im.width * k; c.height = im.height * k;
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    bImgData = c.toDataURL("image/jpeg", 0.7);
    $("bi").textContent = "Image attached";
  };
  im.src = URL.createObjectURL(f); inp.value = "";
}
function bAdd() {
  try {
    const type = $("bt").value, q = $("bq").value.trim(), item = { type, q, pts: Math.max(1, +$("bp").value || 1) };
    if (!q) throw new Error("Write the question first");
    if (type === "mcq" || type === "multi") {
      const txt = [...document.querySelectorAll(".bo")].map(i => i.value.trim());
      const on = [...document.querySelectorAll(".bk")].map(i => i.checked);
      const keep = txt.map((t, i) => t ? i : -1).filter(i => i >= 0);
      if (keep.length < 2) throw new Error("Give at least two options");
      const right = keep.map((i, k) => on[i] ? k : -1).filter(k => k >= 0);
      if (!right.length) throw new Error("Tick the correct answer");
      item.o = keep.map(i => txt[i]);
      item.a = type === "mcq" ? right[0] : right;
    } else if (type === "tf") {
      item.o = ["True", "False"];
      item.a = document.querySelector("input[name=tf]:checked").value === "true" ? 0 : 1;
    } else if (type === "text") {
      item.a = $("ba").value.split("|").map(s => s.trim()).filter(Boolean);
      if (!item.a.length) throw new Error("Enter the accepted answer");
    } else item.guide = $("bg").value.trim();
    if ($("bx").value.trim()) item.explain = $("bx").value.trim();
    if (bImgData) item.img = bImgData;
    if (bEditIdx !== null) { extra[bEditIdx] = item; bEditIdx = null; $("badd").textContent = "Add question to exam"; }
    else extra.push(item);
    bImgData = null;
    $("bi").textContent = ""; $("bq").value = ""; $("bx").value = ""; $("bm").textContent = "";
    bType(); renderDraft();
    toast("Question added to the exam.", "success");
  } catch (x) { $("bm").textContent = x.message; }
}
function renderDraft() {
  $("draft").innerHTML = extra.length ? `<h4>Questions in this exam (${extra.length})</h4><div class="subcard">` + extra.map((q, i) =>
    `<div class="item"><div class="item-main"><b>${i + 1}. ${esc(q.q)}</b><div class="meta"><span class="chip">${typeName[q.type || "mcq"]}</span><span>${q.pts || 1} point${(q.pts || 1) > 1 ? "s" : ""}</span>${q.img ? "<span>with image</span>" : ""}</div></div>
      <div class="item-actions"><button class="btn tiny ghost" onclick="bEdit(${i})">Edit</button><button class="btn tiny ghost" onclick="bMove(${i},-1)" aria-label="Move up">↑</button><button class="btn tiny ghost" onclick="bMove(${i},1)" aria-label="Move down">↓</button><button class="btn tiny danger" onclick="bRemove(${i})">Remove</button></div></div>`).join("") + `</div>` : "";
}
function bEdit(i) {
  const q = extra[i]; bEditIdx = i;
  $("bt").value = q.type || "mcq"; bType();
  $("bq").value = q.q; $("bx").value = q.explain || ""; $("bp").value = q.pts || 1;
  bImgData = q.img || null; $("bi").textContent = q.img ? "Image attached" : "";
  if (!q.type || q.type === "mcq" || q.type === "multi") {
    document.querySelectorAll(".bo").forEach((inp, k) => { inp.value = q.o[k] || ""; });
    document.querySelectorAll(".bk").forEach((inp, k) => { inp.checked = [].concat(q.a).includes(k); });
  } else if (q.type === "tf") document.querySelector(`input[name=tf][value=${q.a === 0 ? "true" : "false"}]`).checked = true;
  else if (q.type === "text") $("ba").value = [].concat(q.a).join(" | ");
  else $("bg").value = q.guide || "";
  $("badd").textContent = "Update question";
  $("bq").scrollIntoView({ behavior: "smooth", block: "center" });
}
function bMove(i, d) {
  const j = i + d; if (j < 0 || j >= extra.length) return;
  [extra[i], extra[j]] = [extra[j], extra[i]]; bEditIdx = null; renderDraft();
}
function bRemove(i) { extra.splice(i, 1); bEditIdx = null; renderDraft(); }

// ---- courses, settings, bulk import ----
async function addCourse(admin) {
  try {
    await api("courses", "POST", { name: $("cn").value, code: $("cc").value, teacherId: admin ? $("ct").value : undefined });
    toast("Course created.", "success"); home();
  } catch (x) { $("cm").textContent = x.message; }
}
async function delCourse(id) {
  if (!(await confirmBox("Delete this course? Its exams stay, but become open to all students."))) return;
  try { await api("courses/" + id, "DELETE"); toast("Course deleted.", "success"); home(); }
  catch (x) { toast(x.message, "error"); }
}
async function enroll(id, all) {
  const usernames = ($("en" + id).value || "").split(/[\n,;]+/).map(x => x.trim()).filter(Boolean);
  try {
    const r = await api(`courses/${id}/enroll`, "POST", { usernames, all: !!all });
    toast(`${r.added} student(s) enrolled.` + (r.missing.length ? ` Not found: ${r.missing.join(", ")}` : ""), "success");
    home();
  } catch (x) { toast(x.message, "error"); }
}
async function unenroll(cid, sid) {
  try { await api(`courses/${cid}/students/${sid}`, "DELETE"); toast("Student removed.", "success"); home(); }
  catch (x) { toast(x.message, "error"); }
}
async function saveSettings() {
  try {
    await api("settings", "PUT", { siteName: $("sn2").value, minutes: $("sm").value, pass: $("sp").value, shuffle: $("ss").checked, showAnswers: $("sa2").checked, allowSignup: $("sallow").checked, signupCode: $("scode").value });
    toast("Settings saved.", "success");
  } catch (x) { $("sm2").textContent = x.message; }
}
async function bulkAdd() {
  const users = $("bulk").value.split("\n").map(l => l.split(/\t|,/).map(x => x.trim())).filter(p => p.length >= 3 && p[0]).map(p => ({ name: p[0], username: p[1], password: p.slice(2).join(",") }));
  if (!users.length) { $("bm2").textContent = "Use the format: Full name, username, password"; return; }
  try {
    const r = await api("users/bulk", "POST", { users, courseId: $("bc2").value });
    toast(`${r.created} student(s) added.` + (r.skipped.length ? ` Skipped: ${r.skipped.join(", ")}` : ""), "success");
    home();
  } catch (x) { $("bm2").textContent = x.message; }
}

// ---- live monitor and time control ----
async function syncTime() {
  if (!cur || cur.done) { clearInterval(pollT); return; }
  try {
    const r = await api(`exams/${cur.id}/remaining`), was = Math.round((cur.end - Date.now()) / 1000);
    cur.end = Date.now() + r.remaining * 1000;
    const w = $("warn");
    if (Math.abs(r.remaining - was) > 30 && w) w.textContent = "Your teacher changed the time. Time left: " + Math.ceil(r.remaining / 60) + " min.";
    if (r.remaining <= 0) submitExam(false);
  } catch {}
}
async function loadLive() {
  const box = $("live"); if (!box) return clearInterval(liveT);
  try {
    const d = await api("live"), fmt = s => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    box.innerHTML = d.length ? d.map(e => `<div class="subcard" style="margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:8px">
        <div><b>${esc(e.title)}</b> <span class="muted" style="font-size:.78rem">· ${e.students.length} writing · ${e.minutes} min total</span></div>
        <div class="btn-row">${[-5, 5, 10, 15].map(n => `<button class="btn tiny ghost" onclick="adjustTime(${e.examId},${n})">${n > 0 ? "+" : ""}${n} min</button>`).join("")}</div>
      </div>
      <div class="tablewrap"><table class="table" style="min-width:520px"><thead><tr><th>Student</th><th>Time left</th><th>Answered</th><th>Warnings</th><th>Time control</th></tr></thead><tbody>
      ${e.students.map(s => `<tr><td>${esc(s.student)}</td><td><b>${fmt(s.remaining)}</b></td><td>${s.answered}/${s.total}</td><td>${s.violations}</td>
      <td><div class="btn-row">${[-5, 5, 10].map(n => `<button class="btn tiny ghost" onclick="adjustTime(${e.examId},${n},${s.studentId})">${n > 0 ? "+" : ""}${n}</button>`).join("")}</div></td></tr>`).join("")}
      </tbody></table></div>
    </div>`).join("") : emptyState("live", "No live exams", "Nobody is writing an exam right now.");
  } catch {}
}
async function adjustTime(examId, minutes, studentId) {
  const who = studentId ? "this student" : "everyone in this exam (this also changes the exam's total time)";
  if (!(await confirmBox(`${minutes > 0 ? "Add" : "Remove"} ${Math.abs(minutes)} minute(s) for ${who}?`))) return;
  try { await api(`exams/${examId}/time`, "POST", { minutes, studentId }); toast("Time updated.", "success"); loadLive(); }
  catch (x) { toast(x.message, "error"); }
}

// ---- announcements ----
async function postNotice() {
  try { await api("notices", "POST", { text: $("nt").value, courseId: $("nc").value || null }); toast("Announcement posted.", "success"); home(); }
  catch (x) { $("nm").textContent = x.message; }
}
async function delNotice(id) {
  try { await api("notices/" + id, "DELETE"); toast("Announcement deleted.", "success"); home(); }
  catch (x) { toast(x.message, "error"); }
}

// ---- edit, copy, move, retake ----
function editExam(id) {
  const x = myExams.find(e => e.id === id); if (!x) return;
  const ts = v => v ? new Date(v - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "";
  editId = id; extra = JSON.parse(JSON.stringify(x.questions)); bEditIdx = null;
  $("t").value = x.title; $("xc").value = x.courseId || ""; $("mi").value = x.minutes; $("ps").value = x.pass ?? 50;
  $("sh").checked = !!x.shuffle; $("sa").checked = !!x.showAnswers; $("pr").checked = !!x.proctor;
  $("op").value = ts(x.opensAt); $("cl").value = ts(x.closesAt);
  $("ac").value = x.code || ""; $("pk").value = x.pick || "";
  $("qs").value = ""; $("sb").checked = false;
  $("info").textContent = "Editing — change anything, then press Save changes.";
  $("title2").textContent = "Edit exam: " + x.title; $("cb").textContent = "Save changes"; $("cx").hidden = false;
  renderDraft(); $("title2").scrollIntoView({ behavior: "smooth", block: "start" });
}
function newExamIn(cid) { $("xc").value = cid || ""; $("title2").scrollIntoView({ behavior: "smooth", block: "start" }); $("t").focus(); }
function dupExam(id) {
  editExam(id); editId = null; $("t").value += " (copy)";
  $("title2").textContent = "New exam (copy)"; $("cb").textContent = "Create exam";
  $("info").textContent = "Copy loaded — change what you need, then press Create exam.";
}
async function retake(e, s) {
  if (!(await confirmBox("Delete this student's result so they can take the exam again? The old result will be lost."))) return;
  try { await api(`exams/${e}/reset`, "POST", { studentId: s }); toast("Retake allowed.", "success"); teacherView(); }
  catch (x) { toast(x.message, "error"); }
}

// ---- anti-cheat ----
document.addEventListener("visibilitychange", () => {
  if (!cur || cur.done || !document.hidden) return;
  cur.viol++; persist();
  const w = $("warn");
  if (w) w.textContent = `Warning ${cur.viol}/3: you left the exam tab. At 3 warnings the exam is submitted automatically.`;
  if (cur.viol >= 3) submitExam(false);
});
["copy", "cut", "paste", "contextmenu"].forEach(t => document.addEventListener(t, e => { if (cur && !cur.done) e.preventDefault(); }));

// ---- keyboard shortcuts ----
document.addEventListener("keydown", e => {
  if (document.querySelector(".scrim")) return;
  if (!cur || cur.done) return;
  if (e.target.matches("input, textarea, select")) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const q = cur.qs[cur.i];
  if (e.key === "ArrowRight") { e.preventDefault(); goQ(cur.i + 1); }
  else if (e.key === "ArrowLeft") { e.preventDefault(); goQ(cur.i - 1); }
  else if (e.key === "f" || e.key === "F") { e.preventDefault(); toggleFlag(); }
  else if (/^[1-9]$/.test(e.key) && (q.type === "mcq" || q.type === "tf" || q.type === "multi")) {
    const j = +e.key - 1;
    if (j >= (q.o || []).length) return;
    e.preventDefault();
    if (q.type === "multi") toggleMulti(j, !(cur.ans[cur.i] || []).includes(j));
    else setAns(j);
    renderQ();
  }
});

// ---- menus and startup ----
document.addEventListener("click", e => {
  if (!e.target.closest("details.usermenu")) {
    document.querySelectorAll("details.usermenu[open]").forEach(d => d.open = false);
  }
});
setInterval(tickDeadlines, 30000);
home(false);
