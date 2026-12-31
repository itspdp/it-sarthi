// ================================================================
// IT SARTHI CBSE — SPARK-SAFE FIREBASE DATA LAYER (Sprint 1 v3)
// Keys live in ./firebase-keys.js so updates never wipe your keys.
// Admin check uses private Firestore doc: admins/{uid}
// ================================================================
import { firebaseConfig } from "./firebase-keys.js";

export const DEFAULT_BATCH = "10th A";

const isConfigured = Boolean(
  firebaseConfig &&
  firebaseConfig.apiKey &&
  !firebaseConfig.apiKey.startsWith("PASTE_")
);

let app = null;
let auth = null;
let db = null;
let fbAuthMod = null;
let fbStoreMod = null;
let currentAuthUser = null;

const LOCAL_USER_KEY = "itsarthi_demo_user_v3";

// Shown ONLY in offline Demo Mode (0 demo rows once Firebase is connected)
const DEMO_PLACEHOLDERS = [
  { uid: "demo_1", displayName: "Alex Carter", batchCode: "10th A", avatar: "🦊", xp: 340, streak: 4, isDemo: true },
  { uid: "demo_2", displayName: "Mia Brooks", batchCode: "10th A", avatar: "🚀", xp: 260, streak: 3, isDemo: true },
  { uid: "demo_3", displayName: "Liam Vance", batchCode: "Open Learner", avatar: "LV", xp: 210, streak: 2, isDemo: true }
];

function getTodayIST() {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date());
    const y = parts.find((p) => p.type === "year").value;
    const m = parts.find((p) => p.type === "month").value;
    const d = parts.find((p) => p.type === "day").value;
    return `${y}-${m}-${d}`;
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function computeNextStreak(prevDate, prevStreak) {
  const today = getTodayIST();
  const baseStreak = Number(prevStreak) || 1;
  if (!prevDate) return { streak: baseStreak, lastActiveDate: today };
  if (prevDate === today) return { streak: baseStreak, lastActiveDate: today };

  const prevMs = Date.parse(`${prevDate}T00:00:00Z`);
  const todayMs = Date.parse(`${today}T00:00:00Z`);
  const diffDays = Math.round((todayMs - prevMs) / 86400000);

  if (diffDays === 1) return { streak: baseStreak + 1, lastActiveDate: today };
  return { streak: 1, lastActiveDate: today };
}

export const backend = {
  isLive: false,

  hasAuthUser() {
    return Boolean(this.isLive && currentAuthUser);
  },

  async init(onAuthReady, onError) {
    if (!isConfigured) {
      this.isLive = false;
      currentAuthUser = null;
      const saved = this.getLocalProfile();
      onAuthReady(saved, false);
      return;
    }

    try {
      const appMod = await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js");
      fbAuthMod = await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js");
      fbStoreMod = await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js");

      app = appMod.initializeApp(firebaseConfig);
      auth = fbAuthMod.getAuth(app);
      db = fbStoreMod.getFirestore(app);
      this.isLive = true;

      fbAuthMod.onAuthStateChanged(auth, async (fbUser) => {
        currentAuthUser = fbUser || null;
        if (!fbUser) {
          onAuthReady(null, true);
          return;
        }
        try {
          const profile = await this.fetchUserProfile(fbUser);
          onAuthReady(profile, true);
        } catch (err) {
          console.error("Failed to load profile from Firestore:", err);
          if (onError) onError(err);
          // Fallback shell so user still sees they are signed in with Google
          onAuthReady(this.buildFreshProfile(fbUser, false), true);
        }
      });
    } catch (err) {
      console.warn("Firebase load failed, falling back to Demo Mode:", err);
      this.isLive = false;
      currentAuthUser = null;
      if (onError) onError(err);
      onAuthReady(this.getLocalProfile(), false);
    }
  },

  getLocalProfile() {
    try {
      const raw = localStorage.getItem(LOCAL_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  saveLocalProfile(profile) {
    localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(profile));
  },

  buildFreshProfile(fbUser, isAdmin) {
    return {
      uid: fbUser.uid,
      email: fbUser.email || "",
      googleName: fbUser.displayName || "",
      isAdmin: Boolean(isAdmin),
      isNew: true,
      displayName: fbUser.displayName ? fbUser.displayName.split(" ")[0] : "",
      batchCode: DEFAULT_BATCH,
      avatar: "🧑‍🎓",
      lang: "hi_en",
      fontSize: "normal",
      xp: 0,
      weeklyXp: 0,
      streak: 1,
      badges: [],
      completedNodes: {},
      recalls: [],
      lastActiveDate: getTodayIST()
    };
  },

  async checkIsAdmin(uid) {
    try {
      const adminRef = fbStoreMod.doc(db, "admins", uid);
      const adminSnap = await fbStoreMod.getDoc(adminRef);
      return adminSnap.exists() && adminSnap.data().active !== false;
    } catch {
      return false;
    }
  },

  async signInWithGoogle() {
    if (!this.isLive) {
      throw new Error("DEMO_MODE");
    }
    const provider = new fbAuthMod.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const res = await fbAuthMod.signInWithPopup(auth, provider);
    currentAuthUser = res.user;
    return this.fetchUserProfile(res.user);
  },

  async signOut() {
    if (this.isLive && auth) {
      await fbAuthMod.signOut(auth);
      currentAuthUser = null;
    } else {
      localStorage.removeItem(LOCAL_USER_KEY);
    }
  },

  async fetchUserProfile(fbUser) {
    const [userSnap, isAdmin] = await Promise.all([
      fbStoreMod.getDoc(fbStoreMod.doc(db, "users", fbUser.uid)),
      this.checkIsAdmin(fbUser.uid)
    ]);

    if (userSnap.exists()) {
      const data = userSnap.data();
      const nextStreak = computeNextStreak(data.lastActiveDate, data.streak);
      return {
        uid: fbUser.uid,
        email: fbUser.email || "",
        googleName: fbUser.displayName || "",
        isAdmin,
        isNew: false,
        ...data,
        streak: nextStreak.streak,
        lastActiveDate: nextStreak.lastActiveDate
      };
    }

    return this.buildFreshProfile(fbUser, isAdmin);
  },

  async saveUserProfile(profile) {
    const nextStreak = computeNextStreak(profile.lastActiveDate, profile.streak);
    const clean = {
      displayName: profile.displayName,
      batchCode: profile.batchCode || DEFAULT_BATCH,
      avatar: profile.avatar || "🧑‍🎓",
      lang: profile.lang || "hi_en",
      fontSize: profile.fontSize || "normal",
      xp: Number(profile.xp) || 0,
      weeklyXp: Number(profile.weeklyXp) || 0,
      streak: nextStreak.streak,
      badges: Array.isArray(profile.badges) ? profile.badges : [],
      completedNodes: profile.completedNodes || {},
      recalls: Array.isArray(profile.recalls) ? profile.recalls : [],
      lastActiveDate: nextStreak.lastActiveDate,
      updatedAt: Date.now()
    };

    if (!this.isLive) {
      const merged = { ...profile, ...clean, isNew: false };
      this.saveLocalProfile(merged);
      return merged;
    }

    if (!currentAuthUser) {
      throw new Error("AUTH_REQUIRED");
    }

    const ref = fbStoreMod.doc(db, "users", currentAuthUser.uid);
    await fbStoreMod.setDoc(ref, clean, { merge: true });
    return {
      ...profile,
      ...clean,
      uid: currentAuthUser.uid,
      email: currentAuthUser.email || "",
      isNew: false
    };
  },

  async logAttempt(profile, attempt) {
    if (!this.isLive || !currentAuthUser) return;
    try {
      const colRef = fbStoreMod.collection(db, "attempts");
      await fbStoreMod.addDoc(colRef, {
        uid: currentAuthUser.uid,
        displayName: profile.displayName,
        batchCode: profile.batchCode,
        ...attempt,
        createdAt: Date.now()
      });
    } catch (err) {
      console.warn("Attempt log skipped:", err);
    }
  },

  async fetchLeaderboard(filterBatch, currentUser) {
    if (!this.isLive) {
      const list = [...DEMO_PLACEHOLDERS];
      if (currentUser && !currentUser.isGuest) {
        list.push({
          uid: currentUser.uid,
          displayName: currentUser.displayName,
          batchCode: currentUser.batchCode,
          avatar: currentUser.avatar,
          xp: currentUser.xp || 0,
          streak: currentUser.streak || 1,
          isDemo: false
        });
      }
      const filtered = filterBatch === "ALL" ? list : list.filter((u) => u.batchCode === filterBatch);
      return { rows: filtered.sort((a, b) => (b.xp || 0) - (a.xp || 0)).slice(0, 50), requiresAuth: false };
    }

    if (!currentAuthUser) {
      return { rows: [], requiresAuth: true };
    }

    try {
      const usersRef = fbStoreMod.collection(db, "users");
      const q = fbStoreMod.query(usersRef, fbStoreMod.orderBy("xp", "desc"), fbStoreMod.limit(80));
      const snap = await fbStoreMod.getDocs(q);
      const rows = snap.docs.map((d) => ({ uid: d.id, ...d.data(), isDemo: false }));
      const filtered = filterBatch === "ALL" ? rows : rows.filter((r) => r.batchCode === filterBatch);
      return { rows: filtered, requiresAuth: false };
    } catch (err) {
      console.error("Leaderboard fetch failed:", err);
      return { rows: [], requiresAuth: false, error: err };
    }
  },

  async fetchAnnouncement() {
    if (!this.isLive || !db || !fbStoreMod) return null;
    try {
      const snap = await fbStoreMod.getDoc(fbStoreMod.doc(db, "meta", "announcement"));
      if (snap.exists() && snap.data().active && snap.data().text) {
        return String(snap.data().text);
      }
      return null;
    } catch {
      return null;
    }
  },

  async fetchAllStudentsForAdmin() {
    if (!this.isLive || !currentAuthUser) return [];
    const usersRef = fbStoreMod.collection(db, "users");
    const q = fbStoreMod.query(usersRef, fbStoreMod.orderBy("xp", "desc"), fbStoreMod.limit(120));
    const snap = await fbStoreMod.getDocs(q);
    return snap.docs.map((d) => ({ uid: d.id, ...d.data() }));
  }
};
