// ================================================================
// IT SARTHI CBSE — FIREBASE CONFIG & SPARK-SAFE DATA LAYER (v2)
// Edit ONLY the ADMIN_EMAIL and firebaseConfig block below
// (in Notepad++ or directly in GitHub's web editor).
// ================================================================
export const ADMIN_EMAIL = "andronoobystudy@gmail.com";
export const DEFAULT_BATCH = "10th A";

const firebaseConfig = {
  apiKey: "AIzaSyBgMWf2YisrwJeiRfyK60Pu4JKdsw77ZSo",
  authDomain: "it-sarthi.firebaseapp.com",
  projectId: "it-sarthi",
  storageBucket: "it-sarthi.firebasestorage.app",
  messagingSenderId: "991727178457",
  appId: "1:991727178457:web:30ab3fbfaf261afc6a24c8"
};

const isConfigured = !firebaseConfig.apiKey.startsWith("PASTE_");

let app = null;
let auth = null;
let db = null;
let fbAuthMod = null;
let fbStoreMod = null;

const LOCAL_USER_KEY = "itsarthi_demo_user_v2";

// Shown ONLY in Demo Mode (0 fake students once Firebase is connected).
// Clearly marked with a DEMO badge and non-Indian placeholder names.
const DEMO_PLACEHOLDERS = [
  { uid: "demo_1", displayName: "Alex Carter", batchCode: "10th A", avatar: "🦊", xp: 340, streak: 4, isDemo: true },
  { uid: "demo_2", displayName: "Mia Brooks", batchCode: "10th A", avatar: "🚀", xp: 260, streak: 3, isDemo: true },
  { uid: "demo_3", displayName: "Liam Vance", batchCode: "Open Learner", avatar: "LV", xp: 210, streak: 2, isDemo: true }
];

export const backend = {
  isLive: false,

  async init(onAuthReady) {
    if (!isConfigured) {
      this.isLive = false;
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
        if (!fbUser) {
          onAuthReady(null, true);
          return;
        }
        const profile = await this.fetchUserProfile(fbUser);
        onAuthReady(profile, true);
      });
    } catch (err) {
      console.warn("Firebase load failed, falling back to Demo Mode:", err);
      this.isLive = false;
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

  async signInWithGoogle() {
    if (!this.isLive) {
      throw new Error("DEMO_MODE");
    }
    const provider = new fbAuthMod.GoogleAuthProvider();
    const res = await fbAuthMod.signInWithPopup(auth, provider);
    return this.fetchUserProfile(res.user);
  },

  async signOut() {
    if (this.isLive && auth) {
      await fbAuthMod.signOut(auth);
    } else {
      localStorage.removeItem(LOCAL_USER_KEY);
    }
  },

  async fetchUserProfile(fbUser) {
    const ref = fbStoreMod.doc(db, "users", fbUser.uid);
    const snap = await fbStoreMod.getDoc(ref);
    const isAdmin = Boolean(fbUser.email && fbUser.email.toLowerCase() === ADMIN_EMAIL.toLowerCase());

    if (snap.exists()) {
      return { uid: fbUser.uid, email: fbUser.email, isAdmin, ...snap.data() };
    }

    return {
      uid: fbUser.uid,
      email: fbUser.email,
      isAdmin,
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
      lastActiveDate: new Date().toISOString().slice(0, 10)
    };
  },

  async saveUserProfile(profile) {
    const clean = {
      displayName: profile.displayName,
      batchCode: profile.batchCode || DEFAULT_BATCH,
      avatar: profile.avatar || "🧑‍🎓",
      lang: profile.lang || "hi_en",
      fontSize: profile.fontSize || "normal",
      xp: profile.xp || 0,
      weeklyXp: profile.weeklyXp || 0,
      streak: profile.streak || 1,
      badges: profile.badges || [],
      completedNodes: profile.completedNodes || {},
      recalls: profile.recalls || [],
      lastActiveDate: new Date().toISOString().slice(0, 10),
      updatedAt: Date.now()
    };

    if (!this.isLive) {
      const merged = { ...profile, ...clean, isNew: false };
      this.saveLocalProfile(merged);
      return merged;
    }

    const ref = fbStoreMod.doc(db, "users", profile.uid);
    await fbStoreMod.setDoc(ref, clean, { merge: true });
    return { ...profile, ...clean, isNew: false };
  },

  async logAttempt(profile, attempt) {
    if (!this.isLive) return;
    try {
      const colRef = fbStoreMod.collection(db, "attempts");
      await fbStoreMod.addDoc(colRef, {
        uid: profile.uid,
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
      if (currentUser && currentUser.displayName !== "Champion") {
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
      return filtered.sort((a, b) => (b.xp || 0) - (a.xp || 0)).slice(0, 50);
    }

    // Live Firebase mode: ONLY real authenticated students, zero demo accounts
    try {
      const usersRef = fbStoreMod.collection(db, "users");
      const q = fbStoreMod.query(usersRef, fbStoreMod.orderBy("xp", "desc"), fbStoreMod.limit(60));
      const snap = await fbStoreMod.getDocs(q);
      const rows = snap.docs.map((d) => ({ uid: d.id, ...d.data(), isDemo: false }));
      return filterBatch === "ALL" ? rows : rows.filter((r) => r.batchCode === filterBatch);
    } catch (err) {
      console.warn("Leaderboard fetch failed:", err);
      return [];
    }
  }
};
