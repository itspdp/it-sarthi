import { fx } from "./fx.js";
import { i18n } from "./i18n.js";
import { backend, DEFAULT_BATCH } from "./firebase-config.js";

const FONT_STORAGE_KEY = "itsarthi_font_size";
const PEEK_DURATION_SEC = 5;

const WORLDS = [
  {
    id: "w3",
    icon: "🗄️",
    accent: "var(--w3-accent)",
    bg: "var(--w3-bg)",
    marks: "12 Marks",
    title: { en: "World 3: Data Vault (DBMS)", hi_en: "World 3: Data Vault (DBMS • High Marks)" },
    unit: { en: "Unit 3 • LibreOffice Base & SQL", hi_en: "Unit 3 • LibreOffice Base, Keys & SQL" },
    nodes: [
      {
        id: "w3_keys",
        status: "playable",
        title: { en: "Primary Key & Foreign Key", hi_en: "Primary Key & Foreign Key (Starter Quest)" },
        sub: { en: "Relatable Hook • Own Words • 3 PYQs", hi_en: "Insta Analogy • Own Words • 3 Board PYQs" }
      },
      {
        id: "w3_sql",
        status: "soon",
        title: { en: "Interactive SQL Sandbox", hi_en: "Interactive SQL Sandbox (SELECT / WHERE)" },
        sub: { en: "Shipping in Sprint 2", hi_en: "Sprint 2 me Unlock hoga" }
      },
      {
        id: "w3_rel",
        status: "soon",
        title: { en: "Relationships & Referential Integrity", hi_en: "1:1, 1:M, M:M Relationships Game" },
        sub: { en: "Shipping in Sprint 2", hi_en: "Sprint 2 me Unlock hoga" }
      }
    ]
  },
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
        sub: { en: "Shipping in Sprint 2", hi_en: "Sprint 2 me Unlock hoga" }
      },
      {
        id: "w2_macros",
        status: "soon",
        title: { en: "Macros & Live Chart Visualizer", hi_en: "Macro Recorder + Live Graphs" },
        sub: { en: "Shipping in Sprint 2", hi_en: "Sprint 2 me Unlock hoga" }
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

const STARTER_QUEST = {
  id: "w3_keys",
  worldLabel: { en: "World 3 • DBMS (12 Marks)", hi_en: "World 3 • DBMS (12 Marks)" },
  title: { en: "Primary Key vs. Foreign Key", hi_en: "Primary Key vs. Foreign Key" },
  hook: {
    en: "Think of Instagram: Your @username is your Primary Key—no two accounts can have the exact same @handle, and Instagram won't let you leave it blank. When your friend tags your @username in their Reel, that tag is a Foreign Key—it links their Reel table right back to your real profile!",
    hi_en: "Instagram example socho: Aapka @username aapki Primary Key hai—do logon ka same @handle nahi ho sakta, aur ise empty bhi nahi chhod sakte. Jab aapka friend apni Reel me aapka @username tag karta hai, toh woh tag Foreign Key ban jata hai—kyunki woh us Reel ko aapki real profile se link karta hai!"
  },
  boardBox: {
    en: "A Primary Key is a field (or set of fields) that uniquely identifies each record in a table. It cannot contain duplicate or NULL (empty) values. A Foreign Key is a field in one table that refers to the Primary Key of another table to establish a link/relationship between them.",
    hi_en: "Board Exam me aise likhna: A Primary Key is a field that uniquely identifies each record (row) in a table. It cannot have duplicate or NULL values. A Foreign Key is a field in one table that links to the Primary Key of another table to create a relationship."
  },
  recallPrompt: {
    en: "Card hidden! Explain Primary Key & Foreign Key in your own words (2–3 lines). You get only ONE 5-second peek (writing pauses while peeking).",
    hi_en: "Card chhup gaya! Ab Primary Key aur Foreign Key ko apne words me 2–3 lines me likho. Sirf EK 5-second ka Quick Peek milega (aur peek ke time typing pause rahegi)."
  },
  keywords: [
    { label: "Unique", match: ["unique", "alag", "different", "ek hi"] },
    { label: "Record / Row", match: ["record", "row", "tuple", "student", "entry"] },
    { label: "No Duplicate / NULL", match: ["duplicate", "null", "empty", "blank", "khali", "repeat", "same"] },
    { label: "Link / Another Table", match: ["link", "relate", "relationship", "connect", "another table", "doosri table", "dusri table", "refer", "tag"] }
  ],
  questions: [
    {
      pyq: "CBSE PYQ • 1 Mark",
      q: {
        en: "Which constraint is strictly TRUE for a Primary Key column in LibreOffice Base?",
        hi_en: "LibreOffice Base me Primary Key column ke liye kaun sa rule 100% TRUE hai?"
      },
      options: [
        { en: "It can have NULL values but no duplicates", hi_en: "NULL values ho sakti hain par duplicate nahi" },
        { en: "It must be unique and cannot contain NULL values", hi_en: "Har value unique honi chahiye aur NULL (khali) nahi ho sakti" },
        { en: "A table can have 3 separate Primary Keys", hi_en: "Ek table me 3 alag Primary Keys ho sakti hain" },
        { en: "It can only store text values", hi_en: "Isme sirf text store ho sakta hai" }
      ],
      ans: 1,
      explain: {
        en: "Spot on! A Primary Key enforces both Uniqueness (no duplicates) and NOT NULL (no empty cells), and a table can have only ONE Primary Key.",
        hi_en: "Bilkul sahi! Primary Key me do rules compulsory hain: Unique hona chahiye (no duplicate) aur khali (NULL) nahi ho sakta."
      }
    },
    {
      pyq: "CBSE SQP Pattern • 1 Mark",
      q: {
        en: "In a School DB, 'Roll_No' is the Primary Key in the STUDENTS table. When 'Roll_No' appears inside the FEES table to connect both tables, what is it called in the FEES table?",
        hi_en: "School DB me 'Roll_No' STUDENTS table ki Primary Key hai. Jab wahi 'Roll_No' FEES table me dono tables ko jodne ke liye use hota hai, toh FEES table me use kya bolenge?"
      },
      options: [
        { en: "Candidate Key", hi_en: "Candidate Key" },
        { en: "Alternate Key", hi_en: "Alternate Key" },
        { en: "Foreign Key", hi_en: "Foreign Key" },
        { en: "Composite Key", hi_en: "Composite Key" }
      ],
      ans: 2,
      explain: {
        en: "Correct! A field in a child table (FEES) that points to the Primary Key of a parent table (STUDENTS) is a Foreign Key.",
        hi_en: "Awesome! Jab ek table ki Primary Key doosri table me link banane ke liye aati hai, toh wahan woh Foreign Key kehlati hai—bilkul Insta tag jaisa!"
      }
    },
    {
      pyq: "CBSE Board Favorite • 1 Mark",
      q: {
        en: "When two or more columns are combined together to act as a single Primary Key, it is known as a:",
        hi_en: "Jab do ya zyada columns ko milakar ek single Primary Key banaya jata hai, toh use kya kehte hain?"
      },
      options: [
        { en: "Composite Primary Key", hi_en: "Composite Primary Key" },
        { en: "Foreign Key", hi_en: "Foreign Key" },
        { en: "Super Link Key", hi_en: "Super Link Key" },
        { en: "Duplicate Key", hi_en: "Duplicate Key" }
      ],
      ans: 0,
      explain: {
        en: "Yes! Combining multiple fields (like Class + Roll_No) to uniquely identify a row creates a Composite Primary Key.",
        hi_en: "Perfect! Jaise (Class + Roll_No) ko combine karke har student ko unique pehchanna = Composite Primary Key."
      }
    }
  ]
};

const BADGES = [
  { id: "first_login", icon: "🚀", name: { en: "Quest Starter", hi_en: "Quest Starter" }, desc: { en: "Set up your IT Sarthi profile", hi_en: "Apna IT Sarthi profile banaya" } },
  { id: "key_master", icon: "🔑", name: { en: "Key Master", hi_en: "Key Master" }, desc: { en: "Completed Primary & Foreign Key Quest", hi_en: "Primary & Foreign Key Quest jeeta" } },
  { id: "own_words_pro", icon: "✍️", name: { en: "Own Words Pro", hi_en: "Own Words Pro" }, desc: { en: "Hit 3+ Board Keywords in Recall", hi_en: "Own Words me 3+ Board Keywords hit kiye" } },
  { id: "sql_ninja", icon: "🗄️", name: { en: "SQL Ninja", hi_en: "SQL Ninja" }, desc: { en: "Master World 3 SQL Sandbox (Sprint 2)", hi_en: "World 3 SQL Sandbox complete karo" } },
  { id: "formula_guru", icon: "📊", name: { en: "Goal Seek Guru", hi_en: "Goal Seek Guru" }, desc: { en: "Beat World 2 Calc Puzzles (Sprint 2)", hi_en: "World 2 Calc Puzzles solve karo" } },
  { id: "board_ready", icon: "🏆", name: { en: "2027 Board Slayer", hi_en: "2027 Board Slayer" }, desc: { en: "Score 80%+ in 50-Mark Mock (Sprint 4)", hi_en: "50-Mark Board Mock me 80%+ score karo" } }
];

let user = null;
let lbFilter = DEFAULT_BATCH;
let questState = null;

// ================================================================
// AVATAR VALIDATOR & RENDERER (Any 1–2 Emojis OR 1–3 English Chars)
// Supports standard emojis, ZWJ combos, flags, hearts, & keycaps.
// ================================================================
function splitGraphemes(str) {
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    const seg = new Intl.Segmenter("en", { granularity: "grapheme" });
    return Array.from(seg.segment(str), (s) => s.segment);
  }
  return Array.from(str);
}

function isEmojiGrapheme(g) {
  // Extended pictographic (most emojis), regional flags, or keycap emojis (1️⃣, #️⃣)
  return /\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]{2}|^[0-9#*]\uFE0F?\u20E3$/u.test(g);
}

function parseAvatar(rawInput) {
  const trimmed = String(rawInput || "").trim();
  if (!trimmed) {
    return { valid: false, value: "🧑‍🎓", kind: "emoji1", msg: "Enter 1–2 emojis or 1–3 English letters/digits." };
  }

  // Case 1: 1 to 3 English letters/digits (ignore spaces)
  const compactText = trimmed.replace(/\s+/g, "");
  if (/^[A-Za-z0-9]{1,3}$/.test(compactText)) {
    return { valid: true, value: compactText.toUpperCase(), kind: "text", msg: "Initials avatar ready!" };
  }

  // Case 2: 1 or 2 Emojis (strip spaces between emojis)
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

// ================================================================
// FONT SIZE MANAGER (Normal / Large / Extra Large)
// ================================================================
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

// ================================================================
// INITIALIZATION
// ================================================================
document.addEventListener("DOMContentLoaded", () => {
  applyFontSize(localStorage.getItem(FONT_STORAGE_KEY) || "normal", false);
  i18n.applyDOM();
  updateSoundIcon();
  startExamCountdown();
  wireEvents();

  backend.init(
    (loadedUser, isLive) => {
      const modePill = document.getElementById("mode-pill");
      if (isLive) {
        modePill.textContent = "Class 10 • Code 402 • Live Cloud";
      } else {
        modePill.textContent = "Class 10 • Code 402 • Demo Mode";
      }

      if (!loadedUser) {
        user = createGuestTemplate();
        renderAll();
        openAuthModal();
      } else {
        user = loadedUser;
        if (user.lang) i18n.set(user.lang);
        if (user.fontSize) applyFontSize(user.fontSize, false);
        renderAll();
        if (user.isNew) {
          openAuthModal();
        }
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
    return "Firestore Rules blocked saving! Publish the updated firestore.rules in Firebase Console.";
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

// ================================================================
// RENDER UI
// ================================================================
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

  // Clear signed-in account pill in Hero
  const acctPill = document.getElementById("hero-account-pill");
  if (signedIn) {
    acctPill.classList.remove("hidden");
    acctPill.textContent = user.isAdmin ? "🛡️ Teacher Admin • Signed In" : "✓ Google Account Synced";
  } else {
    acctPill.classList.add("hidden");
  }

  document.getElementById("hero-login-btn-text").textContent = signedIn
    ? (i18n.get() === "en" ? "Edit Profile / Avatar" : "Profile / Avatar Edit")
    : i18n.t("btn_switch_profile");

  // Admin Button visibility (verified via Firestore admins/{uid})
  document.getElementById("admin-open-btn").classList.toggle("hidden", !user.isAdmin);
  document.getElementById("logout-btn").classList.toggle("hidden", !signedIn);

  const totalNodes = WORLDS.reduce((acc, w) => acc + w.nodes.length, 0);
  const doneCount = Object.keys(user.completedNodes || {}).length;
  const pct = Math.min(100, Math.round((doneCount / totalNodes) * 100));
  document.getElementById("readiness-pct").textContent = `${pct}%`;
  document.getElementById("readiness-bar").style.width = `${pct}%`;

  // Profile Tab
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

  // Private UID helper box (only shown to signed-in user for easy Admin setup)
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
  renderLeaderboard();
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
      const isDone = Boolean(user.completedNodes && user.completedNodes[n.id]);
      const cls = isDone ? "done" : n.status;
      const tagText = isDone
        ? "Done ✓"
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
      const id = btn.dataset.nodeId;
      if (id === "w3_keys") {
        openStarterQuest();
      } else {
        fx.toast(i18n.get() === "en"
          ? "This interactive lab unlocks in the next Sprint! Try the Starter Quest in World 3."
          : "Yeh interactive lab next Sprint me unlock hoga! Abhi World 3 ka Starter Quest khelo.");
      }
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
      ? 'No answers yet. Complete the Starter Quest to submit your first "Own Words" answer!'
      : "Abhi koi answer save nahi hai. World 3 ka Starter Quest khel kar apna pehla answer submit karo!"}</p>`;
    return;
  }

  list.innerHTML = recalls.map((r) => `
    <div class="recall-saved-item">
      <div class="recall-saved-head">
        <span>${escapeHtml(r.topic)}</span>
        <span class="recall-grade-pill">${r.teacherGrade ? `Teacher: ${escapeHtml(r.teacherGrade)}` : `Keywords: ${r.hits}/${r.total} • Pending Grade`}</span>
      </div>
      <p style="font-size:0.94rem">${escapeHtml(r.text)}</p>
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

// ================================================================
// TEACHER ADMIN QUICK CONSOLE (Live Roster Preview)
// ================================================================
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
      <p class="tiny-note">Full Chart.js analytics, In-App Grading Queue & CSV Export ship in the dedicated Admin Dashboard sprint.</p>
    `;
  } catch (err) {
    body.innerHTML = `<p class="muted">${escapeHtml(friendlyFirebaseError(err))}</p>`;
  }
}

// ================================================================
// PLAYABLE STARTER QUEST ENGINE (WITH ANTI-CHEAT 5-SECOND PEEK)
// ================================================================
function clearPeekTimer() {
  if (questState && questState.peekTimer) {
    clearInterval(questState.peekTimer);
    questState.peekTimer = null;
  }
}

function openStarterQuest() {
  clearPeekTimer();
  questState = {
    step: 1,
    recallText: "",
    recallHits: 0,
    peekUsed: false,
    peekActive: false,
    peekLeft: 0,
    peekTimer: null,
    qIndex: 0,
    score: 0,
    combo: 0,
    answered: false
  };
  document.getElementById("quest-modal").classList.remove("hidden");
  renderQuestStep();
}

function closeQuestModal() {
  clearPeekTimer();
  if (questState) questState.peekActive = false;
  document.getElementById("quest-modal").classList.add("hidden");
}

function renderQuestStep() {
  const body = document.getElementById("quest-body");
  document.getElementById("quest-world-pill").textContent = i18n.pick(STARTER_QUEST.worldLabel);

  document.querySelectorAll(".q-step").forEach((el) => {
    const s = Number(el.dataset.step);
    el.classList.toggle("active", s === questState.step);
    el.classList.toggle("done", s < questState.step);
  });

  // STEP 1: Relatable Hook + Board Exam Box
  if (questState.step === 1) {
    body.innerHTML = `
      <h2 style="margin-bottom:14px">${i18n.pick(STARTER_QUEST.title)}</h2>
      <div class="hook-box">
        <div class="hook-label">⚡ ${i18n.get() === "en" ? "Relatable Real-Life Hook" : "Real-Life Fun Example"}</div>
        <p>${i18n.pick(STARTER_QUEST.hook)}</p>
      </div>
      <div class="board-box">
        <div class="board-label">📘 ${i18n.get() === "en" ? "CBSE Board Exam Box (Write This in Exam)" : "CBSE Board Exam Box (Exam me Yahi Likhna)"}</div>
        <p>${i18n.pick(STARTER_QUEST.boardBox)}</p>
      </div>
      <button id="q-to-recall" class="pill-btn primary-btn full-width" type="button">
        <span class="material-symbols-rounded icon-sm">visibility_off</span>
        <span>${i18n.get() === "en" ? "Got it! Hide Card & Write in My Own Words" : "Samajh Aa Gaya! Card Chhupao & Khud Likho"}</span>
      </button>
    `;
    document.getElementById("q-to-recall").addEventListener("click", () => {
      fx.tap();
      questState.step = 2;
      renderQuestStep();
    });
    return;
  }

  // STEP 2: Timed Anti-Cheat Quick Peek + Own Words Keyword Scanner
  if (questState.step === 2) {
    const peekBtnLabel = questState.peekUsed
      ? (i18n.get() === "en" ? "👀 Peek Used (0 left)" : "👀 Peek Khatam (0 left)")
      : (i18n.get() === "en" ? `👀 Quick Peek (1 left • ${PEEK_DURATION_SEC}s)` : `👀 Quick Peek (1 baar • ${PEEK_DURATION_SEC}s)`);

    body.innerHTML = `
      <h3 style="margin-bottom:6px">✍️ ${i18n.get() === "en" ? "Write in Your Own Words" : "Apne Words me Explain Karo"}</h3>
      <p class="muted" style="margin-bottom:12px">${i18n.pick(STARTER_QUEST.recallPrompt)}</p>

      <div id="peek-panel" class="peek-panel-box ${questState.peekActive ? "" : "hidden"}">
        <div class="peek-header">
          <span>👀 ${i18n.get() === "en" ? "Read fast! Closing in" : "Jaldi padho! Band hoga"} <b id="peek-secs">${questState.peekLeft}</b>s</span>
          <button id="peek-hide-early" class="choice-chip" type="button" style="padding:4px 10px; font-size:0.78rem">
            ${i18n.get() === "en" ? "Got it, Hide" : "Samajh Gaya"}
          </button>
        </div>
        <div class="peek-timer-track">
          <div id="peek-timer-fill" class="peek-timer-fill" style="width:${(questState.peekLeft / PEEK_DURATION_SEC) * 100}%"></div>
        </div>
        <p style="font-size:0.94rem">${i18n.pick(STARTER_QUEST.boardBox)}</p>
      </div>

      <div class="kw-pills" id="kw-pills">
        ${STARTER_QUEST.keywords.map((k, idx) => `<span class="kw-pill" data-kw="${idx}">○ ${k.label}</span>`).join("")}
      </div>

      <div id="textarea-wrap" class="textarea-wrap ${questState.peekActive ? "locked" : ""}">
        <textarea id="recall-input" rows="4" ${questState.peekActive ? "disabled" : ""} placeholder="${i18n.get() === "en"
          ? "Type your explanation here (paste is disabled so your brain locks it in)..."
          : "Yahan apne words me 2–3 lines likho (copy-paste off hai taaki yaad rahe)..."}">${escapeHtml(questState.recallText)}</textarea>
        <div id="textarea-lock-overlay" class="textarea-lock-overlay ${questState.peekActive ? "" : "hidden"}">
          🔒 ${i18n.get() === "en" ? "Writing paused while peeking — read first, then write!" : "Peek ke time typing paused hai — pehle padho, fir khud likho!"}
        </div>
      </div>

      <div style="display:flex; gap:10px; margin-top:14px; flex-wrap:wrap;">
        <button id="peek-btn" class="pill-btn outline-btn" type="button" ${questState.peekUsed ? "disabled" : ""}>${peekBtnLabel}</button>
        <button id="recall-submit-btn" class="pill-btn primary-btn" style="flex:1; justify-content:center" type="button" ${questState.peekActive ? "disabled" : ""}>
          ${i18n.get() === "en" ? "Check Keywords & Continue" : "Keywords Check Karo & Aage Badho"} →
        </button>
      </div>
    `;

    const textarea = document.getElementById("recall-input");
    textarea.addEventListener("paste", (e) => {
      e.preventDefault();
      fx.wrong();
      fx.toast(i18n.get() === "en" ? "No copy-paste! Type it in your own words." : "Copy-paste off hai! Khud ke words me likho.");
    });

    const scanKeywords = () => {
      const val = textarea.value.toLowerCase();
      let hits = 0;
      STARTER_QUEST.keywords.forEach((kw, idx) => {
        const matched = kw.match.some((m) => val.includes(m));
        const pill = document.querySelector(`[data-kw="${idx}"]`);
        if (matched) {
          hits++;
          if (!pill.classList.contains("hit")) fx.tap();
          pill.classList.add("hit");
          pill.textContent = `✓ ${kw.label}`;
        } else {
          pill.classList.remove("hit");
          pill.textContent = `○ ${kw.label}`;
        }
      });
      questState.recallHits = hits;
      questState.recallText = textarea.value;
    };

    textarea.addEventListener("input", scanKeywords);
    scanKeywords();

    const endPeek = () => {
      clearPeekTimer();
      questState.peekActive = false;
      questState.peekLeft = 0;
      const panel = document.getElementById("peek-panel");
      const wrap = document.getElementById("textarea-wrap");
      const overlay = document.getElementById("textarea-lock-overlay");
      const submitBtn = document.getElementById("recall-submit-btn");
      if (panel) panel.classList.add("hidden");
      if (wrap) wrap.classList.remove("locked");
      if (overlay) overlay.classList.add("hidden");
      if (textarea) {
        textarea.disabled = false;
        textarea.focus();
      }
      if (submitBtn) submitBtn.disabled = false;
    };

    document.getElementById("peek-hide-early").addEventListener("click", () => {
      fx.tap();
      endPeek();
    });

    document.getElementById("peek-btn").addEventListener("click", () => {
      if (questState.peekUsed) return;
      fx.tap();
      questState.peekUsed = true;
      questState.peekActive = true;
      questState.peekLeft = PEEK_DURATION_SEC;

      const peekBtn = document.getElementById("peek-btn");
      peekBtn.disabled = true;
      peekBtn.textContent = i18n.get() === "en" ? "👀 Peek Used (0 left)" : "👀 Peek Khatam (0 left)";

      document.getElementById("peek-panel").classList.remove("hidden");
      document.getElementById("textarea-wrap").classList.add("locked");
      document.getElementById("textarea-lock-overlay").classList.remove("hidden");
      textarea.disabled = true;
      document.getElementById("recall-submit-btn").disabled = true;

      const secsEl = document.getElementById("peek-secs");
      const fillEl = document.getElementById("peek-timer-fill");
      secsEl.textContent = String(questState.peekLeft);
      fillEl.style.width = "100%";

      requestAnimationFrame(() => {
        fillEl.style.width = `${((PEEK_DURATION_SEC - 1) / PEEK_DURATION_SEC) * 100}%`;
      });

      clearPeekTimer();
      questState.peekTimer = setInterval(() => {
        questState.peekLeft--;
        if (questState.peekLeft <= 0) {
          fx.tap();
          endPeek();
          return;
        }
        fx.tick();
        const sEl = document.getElementById("peek-secs");
        const fEl = document.getElementById("peek-timer-fill");
        if (sEl) sEl.textContent = String(questState.peekLeft);
        if (fEl) fEl.style.width = `${((questState.peekLeft - 1) / PEEK_DURATION_SEC) * 100}%`;
      }, 1000);
    });

    document.getElementById("recall-submit-btn").addEventListener("click", () => {
      if (questState.peekActive) return;
      if (textarea.value.trim().length < 18) {
        fx.wrong();
        fx.toast(i18n.get() === "en" ? "Write at least 1–2 proper sentences first!" : "Kam se kam 1–2 lines toh likho!");
        return;
      }
      clearPeekTimer();
      fx.correct(2);
      questState.step = 3;
      renderQuestStep();
    });
    return;
  }

  // STEP 3: PYQ Mini-Quiz
  if (questState.step === 3) {
    const qObj = STARTER_QUEST.questions[questState.qIndex];
    body.innerHTML = `
      <div class="quiz-q-card">
        <span class="pyq-tag">${qObj.pyq} • Q${questState.qIndex + 1}/${STARTER_QUEST.questions.length}</span>
        <h3>${i18n.pick(qObj.q)}</h3>
        <div class="options-stack" id="quiz-options">
          ${qObj.options.map((opt, idx) => `
            <button class="opt-btn" data-opt="${idx}" type="button">${String.fromCharCode(65 + idx)}. ${i18n.pick(opt)}</button>
          `).join("")}
        </div>
        <div id="quiz-explain" class="explain-box hidden"></div>
      </div>
      <button id="quiz-next-btn" class="pill-btn primary-btn full-width hidden" type="button">
        ${questState.qIndex < STARTER_QUEST.questions.length - 1
          ? (i18n.get() === "en" ? "Next Question →" : "Agla Sawaal →")
          : (i18n.get() === "en" ? "Finish & Claim XP 🏆" : "Finish Karo & XP Lo 🏆")}
      </button>
    `;

    const opts = body.querySelectorAll(".opt-btn");
    opts.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (questState.answered) return;
        questState.answered = true;
        const chosen = Number(btn.dataset.opt);
        opts.forEach((b) => (b.disabled = true));

        if (chosen === qObj.ans) {
          questState.score++;
          questState.combo++;
          btn.classList.add("correct");
          fx.correct(questState.combo);
        } else {
          questState.combo = 0;
          btn.classList.add("wrong");
          opts[qObj.ans].classList.add("correct");
          fx.wrong();
        }

        const exp = document.getElementById("quiz-explain");
        exp.textContent = i18n.pick(qObj.explain);
        exp.classList.remove("hidden");
        document.getElementById("quiz-next-btn").classList.remove("hidden");
      });
    });

    document.getElementById("quiz-next-btn").addEventListener("click", () => {
      fx.tap();
      questState.answered = false;
      if (questState.qIndex < STARTER_QUEST.questions.length - 1) {
        questState.qIndex++;
        renderQuestStep();
      } else {
        completeStarterQuest();
      }
    });
    return;
  }

  // STEP 4: Victory Screen
  if (questState.step === 4) {
    body.innerHTML = `
      <div class="victory-box">
        <div class="victory-emoji">🎉</div>
        <h2>${i18n.get() === "en" ? "Quest Completed!" : "Shabaash! Quest Complete!"}</h2>
        <p class="muted" style="margin:8px 0 18px">
          PYQ Score: <b>${questState.score}/${STARTER_QUEST.questions.length}</b> •
          Own Words Keywords: <b>${questState.recallHits}/${STARTER_QUEST.keywords.length}</b>
        </p>
        <div class="board-box" style="text-align:left">
          <b>+${questState.earnedXp} XP Earned!</b><br/>
          ${i18n.get() === "en"
            ? 'Your "Own Words" answer has been saved to your Profile & Teacher Grading Queue.'
            : 'Aapka "Own Words" answer Profile aur Teacher Grading Queue me save ho gaya hai.'}
        </div>
        <button id="victory-done-btn" class="pill-btn primary-btn full-width" type="button">
          ${i18n.get() === "en" ? "Back to Journey Map" : "Journey Map par Wapas Jao"}
        </button>
      </div>
    `;
    document.getElementById("victory-done-btn").addEventListener("click", () => {
      fx.tap();
      closeQuestModal();
    });
  }
}

async function completeStarterQuest() {
  const alreadyDone = Boolean(user.completedNodes && user.completedNodes[STARTER_QUEST.id]);
  const earnedXp = alreadyDone ? 25 : 60 + questState.score * 15 + questState.recallHits * 5;
  questState.earnedXp = earnedXp;

  user.xp = (user.xp || 0) + earnedXp;
  user.weeklyXp = (user.weeklyXp || 0) + earnedXp;
  user.completedNodes = {
    ...(user.completedNodes || {}),
    [STARTER_QUEST.id]: { score: questState.score, max: STARTER_QUEST.questions.length, at: Date.now() }
  };

  const badges = new Set(user.badges || []);
  badges.add("key_master");
  if (questState.recallHits >= 3) badges.add("own_words_pro");
  user.badges = Array.from(badges);

  user.recalls = [
    {
      nodeId: STARTER_QUEST.id,
      topic: "Primary Key vs. Foreign Key",
      text: questState.recallText.trim(),
      hits: questState.recallHits,
      total: STARTER_QUEST.keywords.length,
      usedPeek: questState.peekUsed,
      teacherGrade: null,
      createdAt: Date.now()
    },
    ...(user.recalls || []).filter((r) => r.nodeId !== STARTER_QUEST.id)
  ];

  try {
    if (!backend.isLive || backend.hasAuthUser()) {
      user = await backend.saveUserProfile(user);
      await backend.logAttempt(user, {
        unitId: "w3",
        nodeId: STARTER_QUEST.id,
        score: questState.score,
        maxScore: STARTER_QUEST.questions.length,
        recallHits: questState.recallHits,
        usedPeek: questState.peekUsed,
        recallText: questState.recallText.trim()
      });
    } else {
      fx.toast("Sign in with Google to save your XP to the 10th A Leaderboard!");
    }
  } catch (err) {
    console.error("Quest save failed:", err);
    fx.toast(friendlyFirebaseError(err));
  }

  questState.step = 4;
  renderQuestStep();
  renderAll();
  fx.fanfare();
  fx.confetti();
  fx.floatXP(earnedXp);
}

// ================================================================
// EVENTS & MODALS
// ================================================================
function wireEvents() {
  // Navigation Tabs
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

  // Language Toggle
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
    if (!document.getElementById("quest-modal").classList.contains("hidden") && questState) {
      renderQuestStep();
    }
  });

  // Settings Modal Trigger
  document.getElementById("settings-btn").addEventListener("click", () => {
    fx.tap();
    document.getElementById("settings-modal").classList.remove("hidden");
  });

  // Admin Quick Console Trigger
  document.getElementById("admin-open-btn").addEventListener("click", () => {
    fx.tap();
    openAdminQuickConsole();
  });

  // Copy UID helper button
  document.getElementById("copy-uid-btn").addEventListener("click", async () => {
    fx.tap();
    const uidText = document.getElementById("prof-uid-code").textContent;
    if (!uidText) return;
    try {
      await navigator.clipboard.writeText(uidText);
      fx.toast("UID copied! Paste it as Document ID under Firestore -> admins.");
    } catch {
      fx.toast("Copy failed — select and copy the UID manually.");
    }
  });

  // Font Size Pickers
  document.querySelectorAll("[data-set-font]").forEach((btn) => {
    btn.addEventListener("click", () => {
      fx.tap();
      applyFontSize(btn.dataset.setFont, true);
    });
  });

  // Sound Toggle
  document.getElementById("sound-toggle").addEventListener("click", () => {
    fx.toggleSound();
    updateSoundIcon();
  });

  // Quick Launch Buttons
  document.getElementById("continue-quest-btn").addEventListener("click", () => {
    fx.tap();
    openStarterQuest();
  });
  document.getElementById("play-weekly-preview-btn").addEventListener("click", () => {
    fx.tap();
    openStarterQuest();
  });

  // Profile & Auth Modal Triggers
  document.getElementById("profile-btn").addEventListener("click", () => { fx.tap(); openAuthModal(); });
  document.getElementById("open-signin-banner-btn").addEventListener("click", () => { fx.tap(); openAuthModal(); });
  document.getElementById("edit-profile-btn").addEventListener("click", () => { fx.tap(); openAuthModal(); });

  // Modal Close Buttons & Escape Key
  document.querySelectorAll(".modal-close").forEach((btn) => {
    btn.addEventListener("click", () => {
      fx.tap();
      if (btn.dataset.close === "quest-modal") closeQuestModal();
      else document.getElementById(btn.dataset.close).classList.add("hidden");
    });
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

  // Batch Chips
  document.querySelectorAll("#batch-chips .choice-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      fx.tap();
      document.querySelectorAll("#batch-chips .choice-chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      document.getElementById("input-batch").value = chip.dataset.batch;
    });
  });

  // Custom Avatar Live Input + Quick Chips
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

  // Language Pref Chips
  document.querySelectorAll("#lang-pref-chips .choice-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      fx.tap();
      document.querySelectorAll("#lang-pref-chips .choice-chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
    });
  });

  // Shared Google Sign-In Handler
  const handleGoogleSignIn = async () => {
    fx.tap();
    try {
      const signedUser = await backend.signInWithGoogle();
      user = signedUser;
      if (user.lang) i18n.set(user.lang);
      if (user.fontSize) applyFontSize(user.fontSize, false);
      renderAll();

      if (!user.isNew) {
        // Returning user: close modal immediately and welcome back!
        document.getElementById("auth-modal").classList.add("hidden");
        fx.fanfare();
        fx.toast(`Welcome back, ${user.displayName}! 🚀`);
      } else {
        // Brand-new Google user: pre-fill name & stay in modal for Step 2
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
    }
  };

  document.getElementById("google-signin-btn").addEventListener("click", handleGoogleSignIn);
  document.getElementById("modal-switch-account-btn").addEventListener("click", handleGoogleSignIn);

  // Save Profile Form (With Full Error Handling & Instant Visual Feedback)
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

  // Sign Out
  document.getElementById("logout-btn").addEventListener("click", async () => {
    fx.tap();
    await backend.signOut();
    user = createGuestTemplate();
    renderAll();
    fx.toast("Signed out cleanly.");
    openAuthModal();
  });

  // Leaderboard Batch Filter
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

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}
