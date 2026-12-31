import { fx } from "./fx.js";
import { i18n } from "./i18n.js";
import { backend, DEFAULT_BATCH } from "./firebase-config.js";
import { WORLD3_META, createWorld3Runner } from "./labs/world3-dbms.js";

const FONT_STORAGE_KEY = "itsarthi_font_size";

const WORLDS = [
  WORLD3_META,
  {
    id: "w2",
    icon: "📊",
    accent: "var(--w2-accent)",
    bg: "var(--w2-bg)",
    marks: "10 Marks",
    title: { en: "World 2: Formula Forge (Calc)", hi_en: "World 2: Formula Forge (LibreOffice Calc)" },
    unit: { en: "Unit 2 • Consolidate, Goal Seek, Macros", hi_en: "Unit 2 • Subtotals, Goal Seek & Macros" },
    nodes: [
      {
        id: "w2_goalseek",
        status: "soon",
        title: { en: "Live Sheet + Goal Seek Puzzle", hi_en: "Live Mini-Sheet + Goal Seek Game" },
        sub: { en: "Shipping in Sprint 2B", hi_en: "Sprint 2B me Unlock hoga" }
      },
      {
        id: "w2_macros",
        status: "soon",
        title: { en: "Macros & Live Chart Visualizer", hi_en: "Macro Recorder + Live Graphs" },
        sub: { en: "Shipping in Sprint 2B", hi_en: "Sprint 2B me Unlock hoga" }
      }
    ]
  },
  {
    id: "w4",
    icon: "🦺",
    accent: "var(--w4-accent)",
    bg: "var(--w4-bg)",
    marks: "10 Marks",
    title: { en: "World 4: Safety Command", hi_en: "World 4: Workplace Safety Command" },
    unit: { en: "Unit 4 • Health, Safety & Security", hi_en: "Unit 4 • Ergonomics, Fire Classes & First Aid" },
    nodes: [
      {
        id: "w4_hazard",
        status: "soon",
        title: { en: "Office Hazard Hunter Game", hi_en: "Hazard Hunter Game + Fire Extinguishers" },
        sub: { en: "Shipping in Sprint 3", hi_en: "Sprint 3 me Unlock hoga" }
      }
    ]
  },
  {
    id: "w1",
    icon: "📝",
    accent: "var(--w1-accent)",
    bg: "var(--w1-bg)",
    marks: "8 Marks",
    title: { en: "World 1: Document Studio", hi_en: "World 1: Document Studio (Writer)" },
    unit: { en: "Unit 1 • Styles, Images, ToC, Templates", hi_en: "Unit 1 • Styles, Wrapping, Anchoring & ToC" },
    nodes: [
      {
        id: "w1_styles",
        status: "soon",
        title: { en: "Live Wrap & Styles Lab", hi_en: "Interactive Text Wrap & Styles Lab" },
        sub: { en: "Shipping in Sprint 3", hi_en: "Sprint 3 me Unlock hoga" }
      }
    ]
  },
  {
    id: "w0",
    icon: "💡",
    accent: "var(--w0-accent)",
    bg: "var(--w0-bg)",
    marks: "10 Marks",
    title: { en: "World 0: Soft Skills Basecamp", hi_en: "World 0: Employability Skills (Part A)" },
    unit: { en: "Part A • Comm, Self-Mgmt, ICT, Green Skills", hi_en: "Part A • 7 Cs, SMART Goals & SDGs" },
    nodes: [
      {
        id: "w0_comm",
        status: "soon",
        title: { en: "7 Cs & Green Skills Swipe Deck", hi_en: "Scenario Cards & Green Jobs Game" },
        sub: { en: "Shipping in Sprint 3", hi_en: "Sprint 3 me Unlock hoga" }
      }
    ]
  },
  {
    id: "w5",
    icon: "🏆",
    accent: "var(--w5-accent)",
    bg: "var(--w5-bg)",
    marks: "50 Marks",
    title: { en: "Final Arena: 2027 Board Simulator", hi_en: "Final Arena: 2027 Board Exam Simulator" },
    unit: { en: "Timed 2-Hr Paper + In-App Grading", hi_en: "Full 21-Question Paper + Teacher Grading" },
    nodes: [
      {
        id: "w5_mock",
        status: "soon",
        title: { en: "50-Mark Board Mock + Feb 23 Rapid Sprint", hi_en: "50-Mark Mock + 1-Day Gap Sure-Shot PYQs" },
        sub: { en: "Shipping in Sprint 4", hi_en: "Sprint 4 me Unlock hoga" }
      }
    ]
  }
];

const BADGES = [
  { id: "first_login", icon: "🚀", name: { en: "Quest Starter", hi_en: "Quest Starter" }, desc: { en: "Set up your IT Sarthi profile", hi_en: "Apna IT Sarthi profile banaya" } },
  { id: "key_master", icon: "🔑", name: { en: "Key Master", hi_en: "Key Master" }, desc: { en: "Completed Primary & Foreign Key Quest", hi_en: "Primary & Foreign Key Quest jeeta" } },
  { id: "own_words_pro", icon: "✍️", name: { en: "Own Words Pro", hi_en: "Own Words Pro" }, desc: { en: "Hit Board Keywords in Own Words Recall", hi_en: "Own Words me Board Keywords hit kiye" } },
  { id: "sql_ninja", icon: "🗄️", name: { en: "SQL Ninja", hi_en: "SQL Ninja" }, desc: { en: "Beat all 4 SQL Missions or World 3 Boss Battle", hi_en: "4 SQL Missions ya World 3 Boss Battle jeeta" } },
  { id: "formula_guru", icon: "📊", name: { en: "Goal Seek Guru", hi_en: "Goal Seek Guru" }, desc: { en: "Beat World 2 Calc Puzzles (Sprint 2B)", hi_en: "World 2 Calc Puzzles solve karo" } },
  { id: "board_ready", icon: "🏆", name: { en: "2027 Board Slayer", hi_en: "2027 Board Slayer" }, desc: { en: "Score 80%+ in 50-Mark Mock (Sprint 4)", hi_en: "50-Mark Board Mock me 80%+ score karo" } }
];

let user = null;
let lbFilter = DEFAULT_BATCH;
let activeRunner = null;
let isSigningInWithPopup = false;

function splitGraphemes(str) {
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    const seg = new Intl.Segmenter("en", { granularity: "grapheme" });
    return Array.from(seg.segment(str), (s) => s.segment);
  }
  return Array.from(str);
}

function isEmojiGrapheme(g) {
  return /\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]{2}|^[0-9#*]\uFE0F?\u20E3$/u.test(g);
}

function parseAvatar(rawInput) {
  const trimmed = String(rawInput || "").trim();
  if (!trimmed) {
    return { valid: false, value: "🧑‍🎓", kind: "emoji1", msg: "Enter 1–2 emojis or 1–3 English letters/digits." };
  }

  const compactText = trimmed.replace(/\s+/g, "");
  if (/^[A-Za-z0-9]{1,3}$/.test(compactText)) {
    return { valid: true, value: compactText.toUpperCase(), kind: "text", msg: "Initials avatar ready!" };
  }

  const graphemes = splitGraphemes(trimmed).filter((g) => g.trim() !== "");
  const allEmojis = graphemes.length > 0 && graphemes.every(isEmojiGrapheme);

  if (allEmojis && graphemes.length <= 2) {
    return {
      valid: true,
      value: graphemes.join(""),
      kind: graphemes.length === 2 ? "emoji2" : "emoji1",
      msg: graphemes.length === 2 ? "Awesome 2-emoji combo!" : "Nice emoji avatar!"
    };
  }

  return {
    valid: false,
    value: trimmed,
    kind: "emoji1",
    msg: "Use ONLY 1–2 emojis (e.g. 🚀⚡) OR 1–3 English letters/digits (e.g. ARV)."
  };
}

function applyAvatar(el, value) {
  if (!el) return;
  const parsed = parseAvatar(value || "🧑‍🎓");
  el.textContent = parsed.valid ? parsed.value : "🧑‍🎓";
  el.dataset.avKind = parsed.valid ? parsed.kind : "emoji1";
}

function avatarSpanHtml(value) {
  const parsed = parseAvatar(value || "🧑‍🎓");
  const safeVal = escapeHtml(parsed.valid ? parsed.value : "🧑‍🎓");
  const kind = parsed.valid ? parsed.kind : "emoji1";
  return `<span class="av-render" data-av-kind="${kind}">${safeVal}</span>`;
}

function applyFontSize(size, syncProfile = false) {
  const valid = ["normal", "large", "xlarge"].includes(size) ? size : "normal";
  document.documentElement.setAttribute("data-font", valid);
  localStorage.setItem(FONT_STORAGE_KEY, valid);

  document.querySelectorAll("[data-set-font]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.setFont === valid);
  });

  if (syncProfile && user && (!backend.isLive || backend.hasAuthUser())) {
    user.fontSize = valid;
    backend.saveUserProfile(user).catch((err) => {
      console.warn("Font size cloud sync skipped:", err);
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  applyFontSize(localStorage.getItem(FONT_STORAGE_KEY) || "normal", false);
  i18n.applyDOM();
  updateSoundIcon();
  startExamCountdown();
  wireEvents();

  backend.init(
    (loadedUser, isLive) => {
      if (isSigningInWithPopup) return;
      const modePill = document.getElementById("mode-pill");
      modePill.textContent = isLive
        ? "Class 10 • Code 402 • Live Cloud"
        : "Class 10 • Code 402 • Demo Mode";
      if (isLive) loadTeacherAnnouncement();

      if (!loadedUser) {
        user = createGuestTemplate();
        renderAll();
        openAuthModal();
      } else {
        user = loadedUser;
        if (user.lang) i18n.set(user.lang);
        if (user.fontSize) applyFontSize(user.fontSize, false);
        renderAll();
        if (user.isNew) openAuthModal();
      }
    },
    (err) => {
      fx.toast(friendlyFirebaseError(err));
    }
  );
});

function createGuestTemplate() {
  return {
    uid: "local_" + Math.random().toString(36).slice(2, 9),
    isGuest: true,
    displayName: "Champion",
    batchCode: DEFAULT_BATCH,
    avatar: "🧑‍🎓",
    lang: i18n.get(),
    fontSize: localStorage.getItem(FONT_STORAGE_KEY) || "normal",
    xp: 0,
    weeklyXp: 0,
    streak: 1,
    badges: [],
    completedNodes: {},
    recalls: [],
    isAdmin: false
  };
}

function friendlyFirebaseError(err) {
  const code = err && (err.code || err.message) ? String(err.code || err.message) : "";
  if (code.includes("permission-denied")) {
    return "Firestore Rules blocked saving! Check published firestore.rules in Firebase Console.";
  }
  if (code.includes("unauthorized-domain")) {
    return "Add your github.io domain in Firebase Auth -> Settings -> Authorized domains.";
  }
  if (code.includes("popup-closed")) {
    return "Google Sign-In popup was closed before finishing.";
  }
  if (code === "AUTH_REQUIRED") {
    return "Please click 'Continue with Google' first so your progress saves to the cloud.";
  }
  return "Sync error: " + (code || "Check your internet or Firebase config.");
}

function startExamCountdown() {
  const target = new Date("2027-02-24T10:30:00+05:30").getTime();
  function tick() {
    const diff = Math.max(0, target - Date.now());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    document.getElementById("cd-days").textContent = String(days);
    document.getElementById("cd-hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("cd-mins").textContent = String(mins).padStart(2, "0");
  }
  tick();
  setInterval(tick, 30000);
}

function getNextPlayableNodeId() {
  const playableNodes = [];
  WORLDS.forEach((w) => {
    w.nodes.forEach((n) => {
      if (n.status === "playable") playableNodes.push(n.id);
    });
  });
  const doneMap = (user && user.completedNodes) || {};
  return playableNodes.find((id) => !doneMap[id]) || playableNodes[0] || "w3_keys";
}

function setQuestModalHeader(worldLabel, stepsArray, activeStep) {
  document.getElementById("quest-world-pill").textContent = worldLabel;
  const bar = document.getElementById("quest-steps-bar");
  bar.innerHTML = stepsArray.map((lbl, idx) => {
    const stepNum = idx + 1;
    const cls = stepNum === activeStep ? "active" : stepNum < activeStep ? "done" : "";
    return `<span class="q-step ${cls}">${escapeHtml(lbl)}</span>`;
  }).join("");
}

function openQuest(nodeId) {
  closeQuestModal();
  const body = document.getElementById("quest-body");

  if (nodeId.startsWith("w3_")) {
    activeRunner = createWorld3Runner(nodeId, {
      fx,
      i18n,
      setHeader: setQuestModalHeader,
      closeModal: closeQuestModal,
      onComplete: handleQuestCompletion
    });
    document.getElementById("quest-modal").classList.remove("hidden");
    activeRunner.render(body);
    return;
  }

  fx.toast(i18n.get() === "en"
    ? "This interactive lab unlocks in the next Sprint! Complete all 4 quests in World 3 first."
    : "Yeh interactive lab next Sprint me unlock hoga! Abhi World 3 ke chaaro quests khelo.");
}

function closeQuestModal() {
  if (activeRunner && activeRunner.cleanup) {
    activeRunner.cleanup();
  }
  activeRunner = null;
  document.getElementById("quest-modal").classList.add("hidden");
}

async function handleQuestCompletion(payload) {
  const alreadyDone = Boolean(user.completedNodes && user.completedNodes[payload.nodeId]);
  const earnedXp = alreadyDone
    ? 25
    : (payload.baseXp || 60) + (payload.score || 0) * 15 + ((payload.recall && payload.recall.hits) || 0) * 5;

  user.xp = (user.xp || 0) + earnedXp;
  user.weeklyXp = (user.weeklyXp || 0) + earnedXp;

  const prevBest = (user.completedNodes && user.completedNodes[payload.nodeId] && user.completedNodes[payload.nodeId].score) || 0;
  user.completedNodes = {
    ...(user.completedNodes || {}),
    [payload.nodeId]: {
      score: Math.max(prevBest, payload.score || 0),
      max: payload.maxScore || 0,
      at: Date.now()
    }
  };

  const badges = new Set(user.badges || []);
  (payload.badgesToUnlock || []).forEach((b) => badges.add(b));
  user.badges = Array.from(badges);

  if (payload.recall) {
    const existingRecall = (user.recalls || []).find((r) => r.nodeId === payload.recall.nodeId);
    // Never wipe an already-published teacher grade when a student replays a quest for revision
    if (existingRecall && existingRecall.teacherGrade) {
      user.recalls = [
        {
          ...existingRecall,
          latestPracticeText: payload.recall.text,
          latestPracticeAt: Date.now()
        },
        ...(user.recalls || []).filter((r) => r.nodeId !== payload.recall.nodeId)
      ];
    } else {
      user.recalls = [
        {
          nodeId: payload.recall.nodeId,
          topic: payload.recall.topic,
          text: payload.recall.text,
          hits: payload.recall.hits,
          total: payload.recall.total,
          usedPeek: Boolean(payload.recall.usedPeek),
          teacherGrade: null,
          teacherRemark: null,
          createdAt: Date.now()
        },
        ...(user.recalls || []).filter((r) => r.nodeId !== payload.recall.nodeId)
      ];
    }
  }

  try {
    if (!backend.isLive || backend.hasAuthUser()) {
      user = await backend.saveUserProfile(user);
      await backend.logAttempt(user, {
        unitId: payload.unitId,
        nodeId: payload.nodeId,
        score: payload.score || 0,
        maxScore: payload.maxScore || 0,
        recallHits: payload.recall ? payload.recall.hits : null,
        usedPeek: payload.recall ? Boolean(payload.recall.usedPeek) : null,
        recallText: payload.recall ? payload.recall.text : null
      });
    } else {
      fx.toast("Sign in with Google to save your XP to the 10th A Leaderboard!");
    }
  } catch (err) {
    console.error("Quest save failed:", err);
    fx.toast(friendlyFirebaseError(err));
  }

  renderAll();
  fx.fanfare();
  fx.confetti();
  fx.floatXP(earnedXp);
  return earnedXp;
}

function renderAll() {
  if (!user) return;
  i18n.applyDOM();

  const signedIn = backend.hasAuthUser();

  document.getElementById("hdr-xp").textContent = user.xp || 0;
  document.getElementById("hdr-streak").textContent = user.streak || 1;
  document.getElementById("mob-xp").textContent = user.xp || 0;
  document.getElementById("mob-streak").textContent = user.streak || 1;
  applyAvatar(document.getElementById("hdr-avatar"), user.avatar);
  document.getElementById("hero-name").textContent = user.displayName || "Champion";
  document.getElementById("hero-batch-tag").textContent = `Batch: ${user.batchCode || DEFAULT_BATCH}`;

  const acctPill = document.getElementById("hero-account-pill");
  if (signedIn) {
    acctPill.classList.remove("hidden");
    acctPill.textContent = user.isAdmin ? "🛡️ Teacher Admin • Signed In" : "✓ Google Account Synced";
  } else {
    acctPill.classList.add("hidden");
  }

  const nextId = getNextPlayableNodeId();
  const nextLabelMap = {
    w3_keys: { en: "Play Quest 1: Keys", hi_en: "Quest 1 Khelo: Keys" },
    w3_sql: { en: "Play Quest 2: SQL Sandbox", hi_en: "Quest 2 Khelo: SQL Lab" },
    w3_rel: { en: "Play Quest 3: Relationships", hi_en: "Quest 3 Khelo: Relations" },
    w3_boss: { en: "Fight World 3 Boss Battle", hi_en: "World 3 Boss Battle Khelo" }
  };
  const nextLabelEl = document.getElementById("continue-quest-label");
  if (nextLabelEl && nextLabelMap[nextId]) {
    nextLabelEl.textContent = i18n.pick(nextLabelMap[nextId]);
  }

  document.getElementById("hero-login-btn-text").textContent = signedIn
    ? (i18n.get() === "en" ? "Edit Profile / Avatar" : "Profile / Avatar Edit")
    : i18n.t("btn_switch_profile");

  document.getElementById("admin-open-btn").classList.toggle("hidden", !user.isAdmin);
  document.getElementById("logout-btn").classList.toggle("hidden", !signedIn);

  const totalNodes = WORLDS.reduce((acc, w) => acc + w.nodes.length, 0);
  const doneCount = Object.keys(user.completedNodes || {}).length;
  const pct = Math.min(100, Math.round((doneCount / totalNodes) * 100));
  document.getElementById("readiness-pct").textContent = `${pct}%`;
  document.getElementById("readiness-bar").style.width = `${pct}%`;

  applyAvatar(document.getElementById("prof-avatar"), user.avatar);
  document.getElementById("prof-name").textContent = user.displayName || "Champion";
  document.getElementById("prof-admin-badge").classList.toggle("hidden", !user.isAdmin);
  document.getElementById("prof-meta").textContent = `Batch: ${user.batchCode} • ${
    signedIn ? "Google Verified" : backend.isLive ? "Not Signed In" : "Demo Mode"
  }`;

  const emailLine = document.getElementById("prof-email-line");
  if (signedIn && user.email) {
    emailLine.textContent = user.email;
    emailLine.classList.remove("hidden");
  } else {
    emailLine.classList.add("hidden");
  }

  const uidBox = document.getElementById("uid-helper-box");
  if (signedIn && user.uid) {
    document.getElementById("prof-uid-code").textContent = user.uid;
    uidBox.classList.remove("hidden");
  } else {
    uidBox.classList.add("hidden");
  }

  document.getElementById("prof-xp").textContent = user.xp || 0;
  document.getElementById("prof-streak").textContent = user.streak || 1;
  document.getElementById("prof-nodes").textContent = doneCount;

  syncAuthModalAccountState();
  renderWorlds();
  renderBadges();
  renderRecalls();
  const lbTab = document.getElementById("tab-leaderboard");
  if (lbTab && lbTab.classList.contains("active")) {
    renderLeaderboard();
  }
}

function syncAuthModalAccountState() {
  const signedIn = backend.hasAuthUser();
  const googleBtn = document.getElementById("google-signin-btn");
  const signedCard = document.getElementById("signed-in-account-card");
  const statusNote = document.getElementById("firebase-status-note");
  const form = document.getElementById("profile-form");
  const submitBtn = document.getElementById("save-profile-submit-btn");

  if (backend.isLive) {
    if (signedIn) {
      googleBtn.classList.add("hidden");
      signedCard.classList.remove("hidden");
      document.getElementById("modal-account-email").textContent = user.email || "Google Account";
      statusNote.textContent = user.isNew
        ? "Step 2: Pick your Display Name, Batch & Avatar below, then click Save."
        : "Changes to your Name, Batch, or Avatar sync instantly to Firebase.";
      form.classList.remove("dimmed");
      submitBtn.disabled = false;
    } else {
      googleBtn.classList.remove("hidden");
      signedCard.classList.add("hidden");
      statusNote.textContent = "Step 1: Sign in with Google first to save your profile & join 10th A.";
      form.classList.add("dimmed");
      submitBtn.disabled = true;
    }
  } else {
    googleBtn.classList.remove("hidden");
    signedCard.classList.add("hidden");
    statusNote.textContent = "Demo Mode active (paste keys in js/firebase-keys.js to go live).";
    form.classList.remove("dimmed");
    submitBtn.disabled = false;
  }
}

function renderWorlds() {
  const container = document.getElementById("worlds-container");
  container.innerHTML = "";

  WORLDS.forEach((w) => {
    const card = document.createElement("article");
    card.className = "world-card";

    const nodesHtml = w.nodes.map((n, idx) => {
      const doneData = user.completedNodes && user.completedNodes[n.id];
      const isDone = Boolean(doneData);
      const cls = isDone ? "done" : n.status;
      const tagText = isDone
        ? (doneData.max ? `${doneData.score}/${doneData.max} ✓` : "Done ✓")
        : n.status === "playable"
          ? (i18n.get() === "en" ? "Play ▶" : "Khelo ▶")
          : "Soon";
      const tagCls = isDone ? "tag-done" : n.status === "playable" ? "tag-play" : "tag-soon";

      return `
        <button class="quest-node ${cls}" data-node-id="${n.id}" data-status="${n.status}" type="button">
          <div class="node-left">
            <span class="node-dot">${isDone ? "✓" : idx + 1}</span>
            <div class="node-text-wrap">
              <span class="node-name">${i18n.pick(n.title)}</span>
              <span class="node-sub">${i18n.pick(n.sub)}</span>
            </div>
          </div>
          <span class="node-tag ${tagCls}">${tagText}</span>
        </button>
      `;
    }).join("");

    card.innerHTML = `
      <div class="world-top">
        <div class="world-icon" style="background:${w.bg}; color:${w.accent}">${w.icon}</div>
        <span class="world-marks" style="background:${w.bg}; color:${w.accent}">${w.marks}</span>
      </div>
      <div>
        <h3 class="world-title">${i18n.pick(w.title)}</h3>
        <p class="world-unit">${i18n.pick(w.unit)}</p>
      </div>
      <div class="node-list">${nodesHtml}</div>
    `;
    container.appendChild(card);
  });

  container.querySelectorAll(".quest-node").forEach((btn) => {
    btn.addEventListener("click", () => {
      fx.tap();
      openQuest(btn.dataset.nodeId);
    });
  });
}

function renderBadges() {
  const grid = document.getElementById("badges-grid");
  const unlockedSet = new Set(user.badges || []);
  document.getElementById("badges-count-pill").textContent = `${unlockedSet.size} / ${BADGES.length} Unlocked`;

  grid.innerHTML = BADGES.map((b) => {
    const isUnlocked = unlockedSet.has(b.id);
    return `
      <div class="badge-card ${isUnlocked ? "unlocked" : "locked"}">
        <div class="badge-medallion">${b.icon}</div>
        <h4>${i18n.pick(b.name)}</h4>
        <p class="muted" style="margin-top:4px; font-size:0.86rem">${i18n.pick(b.desc)}</p>
      </div>
    `;
  }).join("");
}

function renderRecalls() {
  const list = document.getElementById("saved-recalls-list");
  const recalls = user.recalls || [];
  if (!recalls.length) {
    list.innerHTML = `<p class="muted">${i18n.get() === "en"
      ? 'No answers yet. Complete Quest 1 or Quest 3 in World 3 to submit your first "Own Words" answer!'
      : "Abhi koi answer save nahi hai. World 3 ka Quest 1 ya Quest 3 khel kar apna pehla answer submit karo!"}</p>`;
    return;
  }

  list.innerHTML = recalls.map((r) => `
    <div class="recall-saved-item">
      <div class="recall-saved-head">
        <span>${escapeHtml(r.topic)}</span>
        <span class="recall-grade-pill" style="${r.teacherGrade ? "background:var(--md-success-bg); color:var(--md-success);" : ""}">${r.teacherGrade ? `✓ Teacher Grade: ${escapeHtml(r.teacherGrade)}` : `Keywords: ${r.hits}/${r.total} • Pending Grade`}</span>
      </div>
      <p style="font-size:0.94rem">${escapeHtml(r.text)}</p>
      ${r.teacherRemark ? `<p class="muted" style="margin-top:6px; font-size:0.84rem"><b>Teacher Remark:</b> ${escapeHtml(r.teacherRemark)}</p>` : ""}
    </div>
  `).join("");
}

async function renderLeaderboard() {
  const box = document.getElementById("leaderboard-list");
  const result = await backend.fetchLeaderboard(lbFilter, user);

  if (result.requiresAuth) {
    box.innerHTML = `
      <div class="empty-auth-box">
        <p class="muted">${i18n.get() === "en"
          ? "Sign in with Google to view the live Batch 10th A Leaderboard."
          : "Live Batch 10th A Leaderboard dekhne ke liye Google se Sign In karo."}</p>
        <button id="lb-signin-prompt" class="pill-btn primary-btn" type="button">
          <span class="material-symbols-rounded icon-sm">login</span>
          <span>${i18n.t("btn_google_signin")}</span>
        </button>
      </div>
    `;
    document.getElementById("lb-signin-prompt").addEventListener("click", () => {
      fx.tap();
      openAuthModal();
    });
    return;
  }

  if (result.error) {
    box.innerHTML = `<p class="muted">${escapeHtml(friendlyFirebaseError(result.error))}</p>`;
    return;
  }

  const rows = result.rows || [];
  if (!rows.length) {
    box.innerHTML = `<p class="muted">${i18n.get() === "en"
      ? "No students saved in this batch yet. Save your profile & earn XP to claim Rank #1!"
      : "Is batch me abhi koi student save nahi hai. Apna profile save karo aur XP kama kar Rank #1 lo!"}</p>`;
    return;
  }

  box.innerHTML = rows.map((r, i) => {
    const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`;
    const isMe = user && r.uid === user.uid;
    const demoTag = r.isDemo ? `<span class="demo-badge">DEMO</span>` : "";
    return `
      <div class="lb-row ${isMe ? "me" : ""}">
        <div class="lb-left">
          <span class="lb-rank">${medal}</span>
          <span class="lb-av">${avatarSpanHtml(r.avatar)}</span>
          <div class="lb-info">
            <div class="lb-name">${escapeHtml(r.displayName || "Student")} ${isMe ? "(You)" : ""} ${demoTag}</div>
            <div class="lb-batch">${escapeHtml(r.batchCode || DEFAULT_BATCH)} • 🔥 ${r.streak || 1}d</div>
          </div>
        </div>
        <div class="lb-xp">${r.xp || 0} XP</div>
      </div>
    `;
  }).join("");
}

async function openAdminQuickConsole() {
  if (!user || !user.isAdmin) {
    fx.wrong();
    return;
  }
  const modal = document.getElementById("admin-modal");
  const body = document.getElementById("admin-modal-body");
  modal.classList.remove("hidden");
  body.innerHTML = `<p class="muted">Loading registered students from Firestore...</p>`;

  try {
    const students = await backend.fetchAllStudentsForAdmin();
    const batch10A = students.filter((s) => s.batchCode === DEFAULT_BATCH);
    const totalPendingRecalls = students.reduce(
      (sum, s) => sum + ((s.recalls || []).filter((r) => !r.teacherGrade).length),
      0
    );

    const listHtml = students.length
      ? students.map((s) => {
          const done = Object.keys(s.completedNodes || {}).length;
          const pending = (s.recalls || []).filter((r) => !r.teacherGrade).length;
          return `
            <div class="lb-row">
              <div class="lb-left">
                <span class="lb-av">${avatarSpanHtml(s.avatar)}</span>
                <div class="lb-info">
                  <div class="lb-name">${escapeHtml(s.displayName || "Unnamed")}</div>
                  <div class="lb-batch">${escapeHtml(s.batchCode || "—")} • Quests: ${done} • Pending Grading: ${pending}</div>
                </div>
              </div>
              <div class="lb-xp">${s.xp || 0} XP</div>
            </div>
          `;
        }).join("")
      : `<p class="muted">No student profiles saved in Firestore yet.</p>`;

    body.innerHTML = `
      <div class="profile-stats-grid" style="margin-bottom:4px">
        <div class="mini-stat"><b>${batch10A.length}</b><span>Batch 10th A</span></div>
        <div class="mini-stat"><b>${students.length}</b><span>Total Users</span></div>
        <div class="mini-stat"><b>${totalPendingRecalls}</b><span>Answers to Grade</span></div>
      </div>
      <div class="leaderboard-card" style="margin-bottom:0; padding:12px">${listHtml}</div>
      <a href="admin.html" class="pill-btn primary-btn full-width">
        <span class="material-symbols-rounded icon-sm">monitoring</span>
        <span>Open Full Teacher Admin Dashboard (Charts, Grading & CSV) →</span>
      </a>
    `;
  } catch (err) {
    body.innerHTML = `<p class="muted">${escapeHtml(friendlyFirebaseError(err))}</p>`;
  }
}

function wireEvents() {
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      fx.tap();
      const tab = btn.dataset.tab;
      document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      document.querySelectorAll(".tab-view").forEach((v) => v.classList.remove("active"));
      document.getElementById(`tab-${tab}`).classList.add("active");
      if (tab === "leaderboard") renderLeaderboard();
    });
  });

  document.getElementById("lang-toggle").addEventListener("click", async () => {
    fx.tap();
    const next = i18n.toggle();
    if (user) {
      user.lang = next;
      if (!backend.isLive || backend.hasAuthUser()) {
        try {
          await backend.saveUserProfile(user);
        } catch (err) {
          console.warn("Language cloud sync failed:", err);
        }
      }
    }
    renderAll();
    if (activeRunner && !document.getElementById("quest-modal").classList.contains("hidden")) {
      activeRunner.render(document.getElementById("quest-body"));
    }
  });

  document.getElementById("settings-btn").addEventListener("click", () => {
    fx.tap();
    document.getElementById("settings-modal").classList.remove("hidden");
  });

  document.getElementById("admin-open-btn").addEventListener("click", () => {
    fx.tap();
    openAdminQuickConsole();
  });

  document.getElementById("copy-uid-btn").addEventListener("click", async () => {
    fx.tap();
    const uidText = document.getElementById("prof-uid-code").textContent;
    if (!uidText) return;
    try {
      await navigator.clipboard.writeText(uidText);
      fx.toast("UID copied!");
    } catch {
      fx.toast("Copy failed — select and copy the UID manually.");
    }
  });

  document.querySelectorAll("[data-set-font]").forEach((btn) => {
    btn.addEventListener("click", () => {
      fx.tap();
      applyFontSize(btn.dataset.setFont, true);
    });
  });

  document.getElementById("sound-toggle").addEventListener("click", () => {
    fx.toggleSound();
    updateSoundIcon();
  });

  document.getElementById("continue-quest-btn").addEventListener("click", () => {
    fx.tap();
    openQuest(getNextPlayableNodeId());
  });
  document.getElementById("play-weekly-preview-btn").addEventListener("click", () => {
    fx.tap();
    openQuest("w3_boss");
  });

  document.getElementById("profile-btn").addEventListener("click", () => { fx.tap(); openAuthModal(); });
  document.getElementById("open-signin-banner-btn").addEventListener("click", () => { fx.tap(); openAuthModal(); });
  document.getElementById("edit-profile-btn").addEventListener("click", () => { fx.tap(); openAuthModal(); });

  document.querySelectorAll(".modal-close").forEach((btn) => {
    btn.addEventListener("click", () => {
      fx.tap();
      if (btn.dataset.close === "quest-modal") closeQuestModal();
      else document.getElementById(btn.dataset.close).classList.add("hidden");
    });
  });

  ["settings-modal", "admin-modal"].forEach((modalId) => {
    const backdrop = document.getElementById(modalId);
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) {
          fx.tap();
          backdrop.classList.add("hidden");
        }
      });
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    ["auth-modal", "settings-modal", "admin-modal"].forEach((id) => {
      document.getElementById(id).classList.add("hidden");
    });
    if (!document.getElementById("quest-modal").classList.contains("hidden")) {
      closeQuestModal();
    }
  });

  document.querySelectorAll("#batch-chips .choice-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      fx.tap();
      document.querySelectorAll("#batch-chips .choice-chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      document.getElementById("input-batch").value = chip.dataset.batch;
    });
  });

  const avInput = document.getElementById("input-avatar");
  const avHint = document.getElementById("avatar-hint");
  const avPrev = document.getElementById("avatar-preview-val");

  const syncAvatarPreview = () => {
    const parsed = parseAvatar(avInput.value);
    if (parsed.valid) {
      applyAvatar(avPrev, parsed.value);
      avHint.textContent = parsed.msg;
      avHint.className = "avatar-hint ok";
    } else {
      avHint.textContent = parsed.msg;
      avHint.className = "avatar-hint err";
    }
  };

  avInput.addEventListener("input", syncAvatarPreview);

  document.querySelectorAll("#avatar-quick-row .av-quick").forEach((btn) => {
    btn.addEventListener("click", () => {
      fx.tap();
      avInput.value = btn.dataset.av;
      syncAvatarPreview();
    });
  });

  document.querySelectorAll("#lang-pref-chips .choice-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      fx.tap();
      document.querySelectorAll("#lang-pref-chips .choice-chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
    });
  });

  const handleGoogleSignIn = async () => {
    fx.tap();
    isSigningInWithPopup = true;
    try {
      const signedUser = await backend.signInWithGoogle();
      user = signedUser;
      if (user.lang) i18n.set(user.lang);
      if (user.fontSize) applyFontSize(user.fontSize, false);
      renderAll();

      if (!user.isNew) {
        document.getElementById("auth-modal").classList.add("hidden");
        fx.fanfare();
        fx.toast(`Welcome back, ${user.displayName}! 🚀`);
      } else {
        document.getElementById("input-name").value = user.displayName || "";
        avInput.value = user.avatar || "🧑‍🎓";
        syncAvatarPreview();
        fx.correct(1);
        fx.toast("Google connected! Confirm your Display Name & Avatar, then click Save.");
      }
    } catch (err) {
      if (err.message === "DEMO_MODE") {
        fx.toast("Running in Demo Mode — enter your name below, or paste keys in js/firebase-keys.js.");
      } else {
        fx.wrong();
        fx.toast(friendlyFirebaseError(err));
      }
    } finally {
      isSigningInWithPopup = false;
    }
  };

  document.getElementById("google-signin-btn").addEventListener("click", handleGoogleSignIn);
  document.getElementById("modal-switch-account-btn").addEventListener("click", handleGoogleSignIn);

  document.getElementById("profile-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("input-name").value.trim();
    if (!name) return;

    if (backend.isLive && !backend.hasAuthUser()) {
      fx.wrong();
      fx.toast("Please click 'Continue with Google' above first!");
      return;
    }

    const parsedAv = parseAvatar(avInput.value);
    if (!parsedAv.valid) {
      fx.wrong();
      syncAvatarPreview();
      fx.toast(parsedAv.msg);
      return;
    }

    const batch = document.getElementById("input-batch").value || DEFAULT_BATCH;
    const activeLang = document.querySelector("#lang-pref-chips .choice-chip.active");

    const badges = new Set(user.badges || []);
    badges.add("first_login");

    const submitBtn = document.getElementById("save-profile-submit-btn");
    submitBtn.disabled = true;

    try {
      const updated = {
        ...user,
        isGuest: false,
        displayName: name,
        batchCode: batch,
        avatar: parsedAv.value,
        lang: activeLang ? activeLang.dataset.lang : "hi_en",
        fontSize: document.documentElement.getAttribute("data-font") || "normal",
        badges: Array.from(badges)
      };

      i18n.set(updated.lang);
      user = await backend.saveUserProfile(updated);
      document.getElementById("auth-modal").classList.add("hidden");
      fx.fanfare();
      fx.toast(`Profile saved, ${user.displayName}! (${user.avatar})`);
      renderAll();
    } catch (err) {
      console.error("Profile save error:", err);
      fx.wrong();
      fx.toast(friendlyFirebaseError(err));
    } finally {
      submitBtn.disabled = false;
    }
  });

  document.getElementById("logout-btn").addEventListener("click", async () => {
    fx.tap();
    await backend.signOut();
    user = createGuestTemplate();
    renderAll();
    fx.toast("Signed out cleanly.");
    openAuthModal();
  });

  document.querySelectorAll(".seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      fx.tap();
      document.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      lbFilter = btn.dataset.lbFilter;
      renderLeaderboard();
    });
  });
}

function openAuthModal() {
  if (user) {
    document.getElementById("input-name").value = user.isGuest ? "" : (user.displayName || "");
    document.getElementById("input-batch").value = user.batchCode || DEFAULT_BATCH;
    document.querySelectorAll("#batch-chips .choice-chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.batch === (user.batchCode || DEFAULT_BATCH));
    });

    const avInput = document.getElementById("input-avatar");
    avInput.value = user.avatar || "🧑‍🎓";
    applyAvatar(document.getElementById("avatar-preview-val"), avInput.value);
    const avHint = document.getElementById("avatar-hint");
    avHint.className = "avatar-hint";
    avHint.textContent = i18n.t("avatar_hint_ok");

    document.querySelectorAll("#lang-pref-chips .choice-chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.lang === (user.lang || i18n.get()));
    });
  }
  syncAuthModalAccountState();
  document.getElementById("auth-modal").classList.remove("hidden");
}

function updateSoundIcon() {
  const icon = document.getElementById("sound-icon");
  if (icon) icon.textContent = fx.isSoundOn() ? "volume_up" : "volume_off";
}

async function loadTeacherAnnouncement() {
  if (!backend.fetchAnnouncement) return;
  const text = await backend.fetchAnnouncement();
  const existing = document.getElementById("teacher-notice-banner");
  if (!text) {
    if (existing) existing.remove();
    return;
  }
  const journeyTab = document.getElementById("tab-journey");
  if (!journeyTab) return;

  const banner = existing || document.createElement("div");
  banner.id = "teacher-notice-banner";
  banner.className = "board-box";
  banner.style.cssText = "display:flex; align-items:flex-start; gap:10px; margin-bottom:14px; padding:13px 16px;";
  banner.innerHTML = `<span style="font-size:1.15rem">📢</span><div><div class="board-label" style="margin-bottom:2px">Teacher Notice</div><p style="font-size:0.92rem">${escapeHtml(text)}</p></div>`;
  if (!existing) {
    journeyTab.prepend(banner);
  }
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}
