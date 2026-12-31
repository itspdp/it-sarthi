// ================================================================
// IT SARTHI CBSE — TEACHER ADMIN DASHBOARD MODULE
// Zero Admin Email in Code: verified privately via Firestore admins/{uid}
// ================================================================
import { firebaseConfig } from "./firebase-keys.js";

const DEFAULT_BATCH = "10th A";

// Catalog of all playable syllabus nodes (expandable as new worlds ship)
const NODE_CATALOG = [
  { id: "w3_keys", short: "W3: Keys", label: "World 3 • Primary & Foreign Keys", max: 3 },
  { id: "w3_sql",  short: "W3: SQL Lab", label: "World 3 • Interactive SQL Sandbox", max: 3 },
  { id: "w3_rel",  short: "W3: Relations", label: "World 3 • Relationships & Base Objects", max: 3 },
  { id: "w3_boss", short: "W3: Boss PYQ", label: "World 3 • 8-PYQ Boss Battle", max: 8 }
];

const RUBRIC_PRESETS = ["2/2", "1.5/2", "1/2", "0.5/2"];
const REMARK_PRESETS = [
  "Crisp board-ready answer!",
  "Good concept — add a clear real-life example.",
  "Remember key terms: Unique & NOT NULL.",
  "Great effort! Revise the Board Exam Box once."
];

let auth = null;
let db = null;
let fbAuth = null;
let fbStore = null;

let allStudents = [];
let allAttempts = [];
let activeBatch = DEFAULT_BATCH;
let activeGradeFilter = "pending";
let charts = { nodes: null, readiness: null, activity: null };

// ================================================================
// UTILITIES
// ================================================================
function toast(msg) {
  const box = document.getElementById("admin-toast-container");
  if (!box) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}

function csvCell(val) {
  let s = String(val ?? "");
  // Prevent CSV formula injection in Excel/Calc
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

function toISTDateStr(dateObj) {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(dateObj);
    const y = parts.find((p) => p.type === "year").value;
    const m = parts.find((p) => p.type === "month").value;
    const d = parts.find((p) => p.type === "day").value;
    return `${y}-${m}-${d}`;
  } catch {
    return dateObj.toISOString().slice(0, 10);
  }
}

function getTodayIST() {
  return toISTDateStr(new Date());
}

function getLast7DaysIST() {
  const days = [];
  const base = Date.parse(`${getTodayIST()}T00:00:00Z`);
  for (let i = 6; i >= 0; i--) {
    days.push(new Date(base - i * 86400000).toISOString().slice(0, 10));
  }
  return days;
}

function getFilteredStudents() {
  if (activeBatch === "ALL") return allStudents;
  return allStudents.filter((s) => (s.batchCode || DEFAULT_BATCH) === activeBatch);
}

function getFilteredAttempts() {
  if (activeBatch === "ALL") return allAttempts;
  return allAttempts.filter((a) => (a.batchCode || DEFAULT_BATCH) === activeBatch);
}

function friendlyError(err) {
  const code = err && (err.code || err.message) ? String(err.code || err.message) : "";
  if (code.includes("permission-denied")) {
    return "Permission denied — publish the updated firestore.rules in Firebase Console.";
  }
  if (code.includes("popup-closed")) return "Sign-in popup closed.";
  return code || "Unexpected Firebase error.";
}

// ================================================================
// INITIALIZATION & PRIVATE ADMIN VERIFICATION
// ================================================================
document.addEventListener("DOMContentLoaded", async () => {
  wireUIEvents();

  if (!firebaseConfig || !firebaseConfig.apiKey || firebaseConfig.apiKey.startsWith("PASTE_")) {
    setGateState("⚙️", "Firebase Keys Missing", "Paste your Firebase Web App keys inside js/firebase-keys.js first.", true);
    return;
  }

  try {
    const appMod = await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js");
    fbAuth = await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js");
    fbStore = await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js");

    const app = appMod.initializeApp(firebaseConfig);
    auth = fbAuth.getAuth(app);
    db = fbStore.getFirestore(app);

    fbAuth.onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        showGate();
        setGateState("🛡️", "Teacher Admin Portal", "Sign in with your verified Teacher Google account to access Batch 10th A analytics & grading.", false);
        document.getElementById("admin-status-sub").textContent = "Sign in required";
        return;
      }

      document.getElementById("admin-status-sub").textContent = "Checking Admin registry...";
      const isAdmin = await verifyAdminDoc(fbUser.uid);

      if (!isAdmin) {
        showGate();
        setGateState(
          "🔒",
          "Teacher Admin Access Only",
          "This Google account is not listed in the private Firestore admins collection. Students should use the Student App.",
          false,
          `Signed in UID: ${fbUser.uid}`
        );
        document.getElementById("admin-status-sub").textContent = "Not an Admin account";
        document.getElementById("admin-signout-btn").classList.remove("hidden");
        return;
      }

      // Verified Teacher Admin!
      document.getElementById("admin-gate").classList.add("hidden");
      document.getElementById("admin-app").classList.remove("hidden");
      document.getElementById("refresh-data-btn").classList.remove("hidden");
      document.getElementById("export-csv-btn").classList.remove("hidden");
      document.getElementById("admin-signout-btn").classList.remove("hidden");
      document.getElementById("admin-status-sub").textContent = `Verified Teacher • ${fbUser.email || ""}`;

      await loadDashboardData();
    });
  } catch (err) {
    console.error(err);
    setGateState("⚠️", "Firebase Load Failed", friendlyError(err), true);
  }
});

async function verifyAdminDoc(uid) {
  try {
    const snap = await fbStore.getDoc(fbStore.doc(db, "admins", uid));
    return snap.exists() && snap.data().active !== false;
  } catch {
    return false;
  }
}

function showGate() {
  document.getElementById("admin-gate").classList.remove("hidden");
  document.getElementById("admin-app").classList.add("hidden");
  document.getElementById("refresh-data-btn").classList.add("hidden");
  document.getElementById("export-csv-btn").classList.add("hidden");
}

function setGateState(icon, title, desc, hideSignIn, uidNote = "") {
  document.getElementById("gate-icon").textContent = icon;
  document.getElementById("gate-title").textContent = title;
  document.getElementById("gate-desc").textContent = desc;
  document.getElementById("admin-signin-btn").classList.toggle("hidden", Boolean(hideSignIn));
  const noteEl = document.getElementById("gate-uid-note");
  if (uidNote) {
    noteEl.textContent = uidNote;
    noteEl.classList.remove("hidden");
  } else {
    noteEl.classList.add("hidden");
  }
}

// ================================================================
// SPARK-SAFE DATA LOADER (Bounded Reads on Load / Manual Refresh)
// ================================================================
async function loadDashboardData() {
  const refreshBtn = document.getElementById("refresh-data-btn");
  refreshBtn.disabled = true;

  try {
    const usersQ = fbStore.query(fbStore.collection(db, "users"), fbStore.orderBy("xp", "desc"), fbStore.limit(150));
    const attemptsQ = fbStore.query(fbStore.collection(db, "attempts"), fbStore.orderBy("createdAt", "desc"), fbStore.limit(200));

    const [uSnap, aSnap, noticeSnap] = await Promise.all([
      fbStore.getDocs(usersQ),
      fbStore.getDocs(attemptsQ).catch(() => ({ docs: [] })),
      fbStore.getDoc(fbStore.doc(db, "meta", "announcement")).catch(() => null)
    ]);

    allStudents = uSnap.docs.map((d) => ({ uid: d.id, ...d.data() }));
    allAttempts = aSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    // Populate Notice tab
    const noticeData = noticeSnap && noticeSnap.exists() ? noticeSnap.data() : null;
    syncNoticePreview(noticeData && noticeData.active ? noticeData.text : "");

    renderDashboard();
    toast(`Loaded ${allStudents.length} students & ${allAttempts.length} attempts.`);
  } catch (err) {
    console.error("Admin load error:", err);
    toast(friendlyError(err));
  } finally {
    refreshBtn.disabled = false;
  }
}

// ================================================================
// RENDER ALL VIEWS FOR CURRENT BATCH FILTER
// ================================================================
function renderDashboard() {
  const students = getFilteredStudents();
  const attempts = getFilteredAttempts();

  renderKPIs(students, attempts);
  renderCharts(students, attempts);
  renderGradingQueue(students);
  renderRoster(students);
}

function renderKPIs(students, attempts) {
  const count = students.length;
  const last7 = new Set(getLast7DaysIST());
  const active7 = students.filter((s) => last7.has(s.lastActiveDate)).length;

  const totalXp = students.reduce((acc, s) => acc + (Number(s.xp) || 0), 0);
  const avgXp = count ? Math.round(totalXp / count) : 0;
  const topXp = count ? Math.max(...students.map((s) => Number(s.xp) || 0)) : 0;

  let totalQuests = 0;
  let scoreSum = 0;
  let maxSum = 0;
  let pendingRecalls = 0;
  let gradedRecalls = 0;

  students.forEach((s) => {
    const nodes = s.completedNodes || {};
    Object.values(nodes).forEach((n) => {
      totalQuests++;
      scoreSum += Number(n.score) || 0;
      maxSum += Number(n.max) || 0;
    });
    (s.recalls || []).forEach((r) => {
      if (r.teacherGrade) gradedRecalls++;
      else pendingRecalls++;
    });
  });

  const avgAcc = maxSum ? `${Math.round((scoreSum / maxSum) * 100)}%` : "—";

  document.getElementById("kpi-students").textContent = String(count);
  document.getElementById("kpi-active-sub").textContent = `${active7} active in last 7 days`;
  document.getElementById("kpi-avg-xp").textContent = String(avgXp);
  document.getElementById("kpi-top-xp").textContent = `Top score: ${topXp} XP`;
  document.getElementById("kpi-quests").textContent = String(totalQuests);
  document.getElementById("kpi-avg-accuracy").textContent = `Avg PYQ accuracy: ${avgAcc}`;
  document.getElementById("kpi-pending").textContent = String(pendingRecalls);
  document.getElementById("kpi-graded-sub").textContent = `${gradedRecalls} graded • Tap to review`;
  document.getElementById("pending-badge-count").textContent = String(pendingRecalls);
  document.getElementById("attempts-count-chip").textContent = `${attempts.length} attempts loaded`;
}

// ================================================================
// CHART.JS ANALYTICS (Cleanly destroys old instances on re-render)
// ================================================================
function renderCharts(students, attempts) {
  if (typeof window.Chart === "undefined") return;

  // 1. Quest Completion & Avg Score Chart
  const labels = NODE_CATALOG.map((n) => n.short);
  const totalCount = Math.max(1, students.length);
  const completionPct = NODE_CATALOG.map((n) => {
    const done = students.filter((s) => s.completedNodes && s.completedNodes[n.id]).length;
    return Math.round((done / totalCount) * 100);
  });
  const avgScorePct = NODE_CATALOG.map((n) => {
    const vals = students
      .map((s) => s.completedNodes && s.completedNodes[n.id])
      .filter((x) => x && x.max > 0)
      .map((x) => (x.score / x.max) * 100);
    return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
  });

  if (charts.nodes) charts.nodes.destroy();
  charts.nodes = new window.Chart(document.getElementById("chart-nodes"), {
    type: "bar",
    data: {
      labels,
      datasets: [
        { label: "Class Completion (%)", data: completionPct, backgroundColor: "#3B5BA9", borderRadius: 8 },
        { label: "Avg PYQ Score (%)", data: avgScorePct, backgroundColor: "#0F766E", borderRadius: 8 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { beginAtZero: true, max: 100, ticks: { callback: (v) => v + "%" } } },
      plugins: { legend: { position: "bottom" } }
    }
  });

  // 2. Class Readiness Distribution Doughnut
  const buckets = [0, 0, 0, 0]; // 0 done, 1 done, 2-3 done, 4+ done
  students.forEach((s) => {
    const c = Object.keys(s.completedNodes || {}).length;
    if (c === 0) buckets[0]++;
    else if (c === 1) buckets[1]++;
    else if (c <= 3) buckets[2]++;
    else buckets[3]++;
  });

  if (charts.readiness) charts.readiness.destroy();
  charts.readiness = new window.Chart(document.getElementById("chart-readiness"), {
    type: "doughnut",
    data: {
      labels: ["Not Started (0)", "Started (1)", "Progressing (2–3)", "World 3 Master (4+)"],
      datasets: [{
        data: buckets,
        backgroundColor: ["#CBD5E1", "#F59E0B", "#3B5BA9", "#15803D"],
        borderWidth: 2,
        borderColor: "#FFFFFF"
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "62%",
      plugins: { legend: { position: "bottom" } }
    }
  });

  // 3. 7-Day Activity Trend Line Chart
  const days = getLast7DaysIST();
  const dayCounts = days.map((dayStr) => {
    return attempts.filter((a) => {
      if (!a.createdAt) return false;
      return toISTDateStr(new Date(a.createdAt)) === dayStr;
    }).length;
  });

  if (charts.activity) charts.activity.destroy();
  charts.activity = new window.Chart(document.getElementById("chart-activity"), {
    type: "line",
    data: {
      labels: days.map((d) => d.slice(5)),
      datasets: [{
        label: "Quest & Quiz Submissions",
        data: dayCounts,
        borderColor: "#6C4AB6",
        backgroundColor: "rgba(108, 74, 182, 0.14)",
        fill: true,
        tension: 0.35,
        pointRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
      plugins: { legend: { display: false } }
    }
  });
}

// ================================================================
// IN-APP "OWN WORDS" GRADING QUEUE
// ================================================================
function renderGradingQueue(students) {
  const container = document.getElementById("grading-queue-list");
  const items = [];

  students.forEach((s) => {
    (s.recalls || []).forEach((r) => {
      const isGraded = Boolean(r.teacherGrade);
      if (activeGradeFilter === "pending" && isGraded) return;
      if (activeGradeFilter === "graded" && !isGraded) return;
      items.push({ student: s, recall: r });
    });
  });

  items.sort((a, b) => (b.recall.createdAt || 0) - (a.recall.createdAt || 0));

  if (!items.length) {
    container.innerHTML = `<p class="muted" style="padding:12px 0">No ${activeGradeFilter === "all" ? "" : activeGradeFilter} "Own Words" answers in this batch right now! 🎉</p>`;
    return;
  }

  container.innerHTML = items.map(({ student, recall }, idx) => {
    const isGraded = Boolean(recall.teacherGrade);
    const cardKey = `gc_${idx}`;
    const peekTag = recall.usedPeek
      ? `<span class="meta-pill warn">👀 Used 5s Peek</span>`
      : `<span class="meta-pill ok">🧠 No Peek</span>`;
    const kwTag = `<span class="meta-pill">Keywords: ${recall.hits || 0}/${recall.total || 0}</span>`;
    const statusTag = isGraded
      ? `<span class="meta-pill ok">✓ Graded: ${escapeHtml(recall.teacherGrade)}</span>`
      : `<span class="meta-pill warn">Pending Grade</span>`;

    const practiceHtml = recall.latestPracticeText
      ? `<div class="tiny-note" style="text-align:left"><b>Latest Revision Practice:</b> ${escapeHtml(recall.latestPracticeText)}</div>`
      : "";

    return `
      <article class="grade-card ${isGraded ? "is-graded" : ""}" data-card-key="${cardKey}" data-uid="${escapeHtml(student.uid)}" data-node-id="${escapeHtml(recall.nodeId)}">
        <div class="grade-card-top">
          <div class="student-chip">
            <div class="av-circle">${escapeHtml(student.avatar || "🧑‍🎓")}</div>
            <div>
              <strong>${escapeHtml(student.displayName || "Student")}</strong>
              <div class="muted" style="font-size:0.8rem">${escapeHtml(student.batchCode || DEFAULT_BATCH)} • ${escapeHtml(recall.topic || recall.nodeId)}</div>
            </div>
          </div>
          <div class="meta-pills">
            ${kwTag}
            ${peekTag}
            ${statusTag}
          </div>
        </div>

        <div class="student-answer-box">${escapeHtml(recall.text || "")}</div>
        ${practiceHtml}

        <div class="rubric-row">
          ${RUBRIC_PRESETS.map((sc) => `
            <button type="button" class="rubric-chip ${recall.teacherGrade === sc ? "active" : ""}" data-pick-score="${sc}">${sc}</button>
          `).join("")}
        </div>

        <div class="preset-row">
          ${REMARK_PRESETS.map((rm) => `
            <button type="button" class="preset-chip" data-pick-remark="${escapeHtml(rm)}">+ ${escapeHtml(rm)}</button>
          `).join("")}
        </div>

        <div class="grade-inputs-row">
          <input type="text" class="text-input grade-score-input" maxlength="16" placeholder="Score (e.g. 2/2)" value="${escapeHtml(recall.teacherGrade || "")}" />
          <input type="text" class="text-input grade-remark-input" maxlength="160" placeholder="Short CBSE feedback remark (optional)..." value="${escapeHtml(recall.teacherRemark || "")}" />
          <button type="button" class="pill-btn ${isGraded ? "success-btn" : "primary-btn"} publish-grade-btn">
            <span class="material-symbols-rounded icon-sm">publish</span>
            <span>${isGraded ? "Update Grade" : "Publish Grade"}</span>
          </button>
        </div>
      </article>
    `;
  }).join("");

  // Wire card controls
  container.querySelectorAll(".grade-card").forEach((card) => {
    const scoreInput = card.querySelector(".grade-score-input");
    const remarkInput = card.querySelector(".grade-remark-input");
    const pubBtn = card.querySelector(".publish-grade-btn");

    card.querySelectorAll(".rubric-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        card.querySelectorAll(".rubric-chip").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        scoreInput.value = btn.dataset.pickScore;
      });
    });

    card.querySelectorAll(".preset-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        remarkInput.value = btn.dataset.pickRemark;
      });
    });

    pubBtn.addEventListener("click", async () => {
      const gradeVal = scoreInput.value.trim();
      const remarkVal = remarkInput.value.trim();
      if (!gradeVal) {
        toast("Pick or enter a grade first (e.g. 2/2).");
        scoreInput.focus();
        return;
      }

      pubBtn.disabled = true;
      try {
        await publishTeacherGrade(card.dataset.uid, card.dataset.nodeId, gradeVal, remarkVal);
        toast(`Grade (${gradeVal}) published to student's Profile!`);
        renderDashboard();
      } catch (err) {
        console.error("Publish grade failed:", err);
        toast(friendlyError(err));
      } finally {
        pubBtn.disabled = false;
      }
    });
  });
}

// Safely reads fresh user doc & updates ONLY recalls (plus +15 XP bonus on first grade via atomic increment)
async function publishTeacherGrade(studentUid, nodeId, grade, remark) {
  const userRef = fbStore.doc(db, "users", studentUid);
  const freshSnap = await fbStore.getDoc(userRef);
  if (!freshSnap.exists()) throw new Error("Student record not found.");

  const freshData = freshSnap.data();
  const recalls = Array.isArray(freshData.recalls) ? [...freshData.recalls] : [];
  let wasUnGraded = false;

  const updatedRecalls = recalls.map((r) => {
    if (r.nodeId !== nodeId) return r;
    if (!r.teacherGrade) wasUnGraded = true;
    return {
      ...r,
      teacherGrade: grade,
      teacherRemark: remark || null,
      gradedAt: Date.now()
    };
  });

  const updatePayload = { recalls: updatedRecalls };
  if (wasUnGraded) {
    updatePayload.xp = fbStore.increment(15);
    updatePayload.weeklyXp = fbStore.increment(15);
  }

  await fbStore.updateDoc(userRef, updatePayload);

  // Update local cache cleanly
  const localStudent = allStudents.find((s) => s.uid === studentUid);
  if (localStudent) {
    localStudent.recalls = updatedRecalls;
    if (wasUnGraded) {
      localStudent.xp = (Number(localStudent.xp) || 0) + 15;
      localStudent.weeklyXp = (Number(localStudent.weeklyXp) || 0) + 15;
    }
  }
}

// ================================================================
// STUDENT ROSTER & DRILL-DOWN INSPECTOR
// ================================================================
function renderRoster(students) {
  const tbody = document.getElementById("roster-tbody");
  const q = (document.getElementById("student-search").value || "").trim().toLowerCase();
  const sortKey = document.getElementById("student-sort").value;

  let list = students.filter((s) => !q || String(s.displayName || "").toLowerCase().includes(q));

  list = [...list].sort((a, b) => {
    if (sortKey === "xp_desc") return (b.xp || 0) - (a.xp || 0);
    if (sortKey === "xp_asc") return (a.xp || 0) - (b.xp || 0);
    if (sortKey === "quests_desc") return Object.keys(b.completedNodes || {}).length - Object.keys(a.completedNodes || {}).length;
    if (sortKey === "pending_desc") {
      const pa = (a.recalls || []).filter((r) => !r.teacherGrade).length;
      const pb = (b.recalls || []).filter((r) => !r.teacherGrade).length;
      return pb - pa;
    }
    return String(a.displayName || "").localeCompare(String(b.displayName || ""));
  });

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:24px" class="muted">No matching students found.</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map((s) => {
    const done = Object.keys(s.completedNodes || {}).length;
    const recalls = s.recalls || [];
    const pending = recalls.filter((r) => !r.teacherGrade).length;
    const graded = recalls.length - pending;

    return `
      <tr>
        <td>
          <div class="student-chip">
            <div class="av-circle">${escapeHtml(s.avatar || "🧑‍🎓")}</div>
            <strong>${escapeHtml(s.displayName || "Unnamed")}</strong>
          </div>
        </td>
        <td>${escapeHtml(s.batchCode || DEFAULT_BATCH)}</td>
        <td><strong>${s.xp || 0}</strong></td>
        <td>🔥 ${s.streak || 1}d</td>
        <td>${done} / ${NODE_CATALOG.length}</td>
        <td>
          ${pending > 0
            ? `<span class="meta-pill warn">${pending} pending</span>`
            : graded > 0
              ? `<span class="meta-pill ok">${graded} graded</span>`
              : `<span class="muted">—</span>`}
        </td>
        <td>${escapeHtml(s.lastActiveDate || "—")}</td>
        <td>
          <button type="button" class="pill-btn outline-btn compact-pill inspect-btn" data-uid="${escapeHtml(s.uid)}">Inspect</button>
        </td>
      </tr>
    `;
  }).join("");

  tbody.querySelectorAll(".inspect-btn").forEach((btn) => {
    btn.addEventListener("click", () => openStudentInspector(btn.dataset.uid));
  });
}

async function openStudentInspector(uid) {
  const s = allStudents.find((x) => x.uid === uid);
  if (!s) return;

  const modal = document.getElementById("inspector-modal");
  const body = document.getElementById("insp-body");
  document.getElementById("insp-avatar").textContent = s.avatar || "🧑‍🎓";
  document.getElementById("insp-title").textContent = s.displayName || "Student";
  document.getElementById("insp-sub").textContent = `${s.batchCode || DEFAULT_BATCH} • ${s.xp || 0} XP • 🔥 ${s.streak || 1}d Streak • Last Active: ${s.lastActiveDate || "—"}`;

  modal.classList.remove("hidden");
  body.innerHTML = `<p class="muted">Loading private teacher notes...</p>`;

  let savedNote = "";
  try {
    const noteSnap = await fbStore.getDoc(fbStore.doc(db, "adminNotes", uid));
    if (noteSnap.exists()) savedNote = noteSnap.data().note || "";
  } catch (err) {
    console.warn("Could not load adminNote:", err);
  }

  const nodesHtml = NODE_CATALOG.map((n) => {
    const rec = s.completedNodes && s.completedNodes[n.id];
    return `
      <div class="node-score-pill ${rec ? "done" : ""}">
        <strong style="font-size:0.86rem; display:block">${escapeHtml(n.short)}</strong>
        <span class="muted" style="font-size:0.8rem">${rec ? `Best Score: ${rec.score}/${rec.max} ✓` : "Not attempted yet"}</span>
      </div>
    `;
  }).join("");

  const recallsHtml = (s.recalls || []).length
    ? (s.recalls || []).map((r) => `
        <div class="grade-card ${r.teacherGrade ? "is-graded" : ""}" style="padding:12px">
          <div class="grade-card-top">
            <strong>${escapeHtml(r.topic || r.nodeId)}</strong>
            <span class="meta-pill ${r.teacherGrade ? "ok" : "warn"}">
              ${r.teacherGrade ? `Grade: ${escapeHtml(r.teacherGrade)}` : `Keywords: ${r.hits}/${r.total} • Pending`}
            </span>
          </div>
          <p style="font-size:0.9rem">${escapeHtml(r.text)}</p>
          ${r.teacherRemark ? `<p class="muted" style="font-size:0.82rem"><b>Remark:</b> ${escapeHtml(r.teacherRemark)}</p>` : ""}
        </div>
      `).join("")
    : `<p class="muted">No "Own Words" answers submitted yet.</p>`;

  body.innerHTML = `
    <div>
      <h4 style="margin-bottom:8px">Syllabus Quest Breakdown</h4>
      <div class="node-score-grid">${nodesHtml}</div>
    </div>

    <div>
      <h4 style="margin-bottom:8px">Submitted "Own Words" Answers</h4>
      <div class="grading-stack">${recallsHtml}</div>
    </div>

    <div class="field-label">
      <span>Private Teacher Assessment Note (Visible ONLY to Admin)</span>
      <textarea id="insp-private-note" rows="3" placeholder="e.g., Strong in SQL syntax, needs practice on Referential Integrity 2-mark questions...">${escapeHtml(savedNote)}</textarea>
      <div>
        <button id="insp-save-note-btn" type="button" class="pill-btn primary-btn compact-pill">Save Private Note</button>
      </div>
    </div>
  `;

  body.querySelector("#insp-save-note-btn").addEventListener("click", async () => {
    const btn = body.querySelector("#insp-save-note-btn");
    const noteText = body.querySelector("#insp-private-note").value.trim();
    btn.disabled = true;
    try {
      await fbStore.setDoc(fbStore.doc(db, "adminNotes", uid), {
        note: noteText,
        updatedAt: Date.now()
      }, { merge: true });
      toast("Private teacher note saved!");
    } catch (err) {
      toast(friendlyError(err));
    } finally {
      btn.disabled = false;
    }
  });
}

// ================================================================
// LIVE ANNOUNCEMENT BROADCASTER (meta/announcement)
// ================================================================
function syncNoticePreview(text) {
  const input = document.getElementById("notice-text");
  const wrap = document.getElementById("notice-preview-wrap");
  const prev = document.getElementById("notice-preview-text");
  input.value = text || "";
  if (text) {
    prev.textContent = text;
    wrap.classList.remove("hidden");
  } else {
    wrap.classList.add("hidden");
  }
}

async function saveAnnouncement(text, active) {
  await fbStore.setDoc(fbStore.doc(db, "meta", "announcement"), {
    text: text || "",
    active: Boolean(active && text),
    updatedAt: Date.now()
  });
  syncNoticePreview(active ? text : "");
}

// ================================================================
// FORMULA-SAFE CSV EXPORT
// ================================================================
function exportCurrentBatchCSV() {
  const students = getFilteredStudents();
  if (!students.length) {
    toast("No students to export for this filter.");
    return;
  }

  const headers = [
    "Display Name", "Batch", "XP", "Streak (Days)", "Quests Completed",
    "W3 Keys", "W3 SQL", "W3 Relations", "W3 Boss",
    "Pending Own Words", "Graded Own Words", "Badges Count", "Last Active"
  ];

  const rows = students.map((s) => {
    const nodes = s.completedNodes || {};
    const fmtNode = (id) => (nodes[id] ? `${nodes[id].score}/${nodes[id].max}` : "—");
    const recalls = s.recalls || [];
    const pending = recalls.filter((r) => !r.teacherGrade).length;
    const graded = recalls.length - pending;

    return [
      s.displayName || "Student",
      s.batchCode || DEFAULT_BATCH,
      s.xp || 0,
      s.streak || 1,
      Object.keys(nodes).length,
      fmtNode("w3_keys"),
      fmtNode("w3_sql"),
      fmtNode("w3_rel"),
      fmtNode("w3_boss"),
      pending,
      graded,
      (s.badges || []).length,
      s.lastActiveDate || "—"
    ].map(csvCell).join(",");
  });

  const csvContent = "\uFEFF" + [headers.map(csvCell).join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `IT-Sarthi-${activeBatch.replace(/\s+/g, "-")}-${getTodayIST()}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  toast(`Exported ${students.length} students to CSV!`);
}

// ================================================================
// UI EVENT WIRING
// ================================================================
function wireUIEvents() {
  document.getElementById("admin-signin-btn").addEventListener("click", async () => {
    if (!auth || !fbAuth) return;
    try {
      const provider = new fbAuth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await fbAuth.signInWithPopup(auth, provider);
    } catch (err) {
      toast(friendlyError(err));
    }
  });

  document.getElementById("admin-signout-btn").addEventListener("click", async () => {
    if (auth && fbAuth) await fbAuth.signOut(auth);
  });

  document.getElementById("refresh-data-btn").addEventListener("click", () => loadDashboardData());
  document.getElementById("export-csv-btn").addEventListener("click", () => exportCurrentBatchCSV());

  // Batch filters
  document.querySelectorAll("[data-batch-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-batch-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeBatch = btn.dataset.batchFilter;
      renderDashboard();
    });
  });

  // Main admin view tabs
  const switchAdminTab = (tabName) => {
    document.querySelectorAll("[data-admin-tab]").forEach((b) => {
      b.classList.toggle("active", b.dataset.adminTab === tabName);
    });
    document.querySelectorAll(".admin-view").forEach((v) => v.classList.remove("active"));
    document.getElementById(`view-${tabName}`).classList.add("active");
  };

  document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchAdminTab(btn.dataset.adminTab));
  });

  // Pending KPI card jumps directly into Grading Queue
  const kpiPending = document.getElementById("kpi-pending-card");
  kpiPending.addEventListener("click", () => switchAdminTab("grading"));
  kpiPending.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      switchAdminTab("grading");
    }
  });

  // Grading filter chips
  document.querySelectorAll("[data-grade-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-grade-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeGradeFilter = btn.dataset.gradeFilter;
      renderGradingQueue(getFilteredStudents());
    });
  });

  // Roster Search & Sort
  document.getElementById("student-search").addEventListener("input", () => renderRoster(getFilteredStudents()));
  document.getElementById("student-sort").addEventListener("change", () => renderRoster(getFilteredStudents()));

  // Notice Form
  document.getElementById("notice-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const txt = document.getElementById("notice-text").value.trim();
    if (!txt) {
      toast("Type a short announcement message first.");
      return;
    }
    const btn = document.getElementById("notice-save-btn");
    btn.disabled = true;
    try {
      await saveAnnouncement(txt, true);
      toast("Live announcement published to student app!");
    } catch (err) {
      toast(friendlyError(err));
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById("notice-clear-btn").addEventListener("click", async () => {
    const btn = document.getElementById("notice-clear-btn");
    btn.disabled = true;
    try {
      await saveAnnouncement("", false);
      toast("Announcement banner cleared.");
    } catch (err) {
      toast(friendlyError(err));
    } finally {
      btn.disabled = false;
    }
  });

  // Inspector modal close
  const inspModal = document.getElementById("inspector-modal");
  document.getElementById("insp-close-btn").addEventListener("click", () => inspModal.classList.add("hidden"));
  inspModal.addEventListener("click", (e) => {
    if (e.target === inspModal) inspModal.classList.add("hidden");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") inspModal.classList.add("hidden");
  });
}
