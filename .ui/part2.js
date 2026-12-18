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
