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
