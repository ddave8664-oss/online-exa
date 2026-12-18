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
