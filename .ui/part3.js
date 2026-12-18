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
