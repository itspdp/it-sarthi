# 🚀 IT Sarthi CBSE — Class 10 IT (Code 402) Board Quest

An interactive, gamified web platform built for **CBSE Class 10 Information Technology (Code 402)** students preparing for the **2027 Board Exam (February 24, 2027)**. Designed with **Google Material 3 Expressive** aesthetics, zero-bloat browser audio/animations, and an instant **English ↔ Classroom Hindi-EN** bilingual engine.

Built for **Batch 10th A** and open to all CBSE Class 10 learners—hosted directly on **GitHub Pages** and powered by **Firebase (Spark Free Tier)**.

---

## ✨ Key Features

* **🎨 Material 3 Expressive & Mobile-First UI:** Dynamic unit-based tonal themes, responsive desktop side-rail / mobile bottom-bar, and **3 layout-safe font sizes** (`Normal`, `Large`, `Extra Large`).
* **🌐 Instant Bilingual Toggle (`EN` ↔ `हिं-EN`):** Switch between pure English and daily-life Classroom Hinglish mid-lesson or mid-quiz without losing progress.
* **⚡ 2-Layer Learning Cards:** Fun, relatable real-life hooks paired with an official **CBSE Board Exam Box** containing bolded marking-scheme phrasing.
* **✍️ "Write in Your Own Words" Active Recall:** Paste-blocked writing checks with a **1-time, 5-second anti-cheat Quick Peek**, live CBSE keyword scanning, and automatic sync to the **Teacher Grading Queue**.
* **🔊 Zero-Bloat Browser Tunes & FX:** Built-in Web Audio API synthesizer (tactile taps, rising combo chimes, victory fanfare) + confetti bursts, with a 1-tap classroom mute toggle.
* **🏆 Gamified Journey:** Daily IST streaks, XP, expressive badges, custom emoji/initials avatars (1–2 emojis or 1–3 English characters), and a batch-filtered Leaderboard (`10th A` / `All Learners`).
* **🔒 Privacy-First Firebase Setup:** Google Sign-In, Spark-tier read optimization, isolated `js/firebase-keys.js`, and a private Firestore `admins/{uid}` role check so **no teacher email is ever exposed** in public GitHub code.

---

## 🗺️ 2026–27 Syllabus Journey & Roadmap

Aligned with the CBSE Class 10 IT (402) scheme (**50 Marks Theory + 50 Marks Practical**):

| World | CBSE Unit | Weightage | Status | Highlights |
| :--- | :--- | :---: | :---: | :--- |
| **World 3: Data Vault** | Unit 3: DBMS (LibreOffice Base & SQL) | 12 Marks | ✅ **Live** | Key Spotter, Live Interactive SQL Sandbox, Relationships Match Game, 8-Q PYQ Boss Battle |
| **Teacher Admin Portal** | Monitoring & In-App Grading (`admin.html`) | — | 🚧 **Next** | Chart.js class analytics, Batch 10th A roster, "Own Words" grading queue, CSV export |
| **World 2: Formula Forge** | Unit 2: Electronic Spreadsheet (Calc) | 10 Marks | ⏳ Planned | Live Formula Grid, Goal Seek Puzzle, Macro Simulator, Chart.js Graphs |
| **World 4: Safety Command** | Unit 4: Workplace Health, Safety & Security | 10 Marks | ⏳ Planned | Office Hazard Hunter Game, Fire Class Matcher, Emergency Sequence Race |
| **World 1: Document Studio** | Unit 1: Digital Documentation (Writer) | 8 Marks | ⏳ Planned | Live Text Wrap, Anchoring & Styles Lab, ToC Hierarchy Puzzle |
| **World 0: Soft Skills** | Part A: Employability Skills | 10 Marks | ⏳ Planned | 7 Cs Fixer, SMART Goal Builder, Green Skills / SDG Swipe Deck |
| **Final Arena** | 50-Mark Board Exam Simulator & PYQs | Full 50 | ⏳ Planned | Timed 2-Hour CBSE Blueprint Mock + Rapid Revision Mode |

---

## 🛠️ Tech Stack

* **Frontend:** Vanilla HTML5, CSS3 (Custom Properties), Modular ES6 JavaScript (zero build step)
* **Audio & FX:** Native Web Audio API + HTML5 Canvas Confetti
* **Analytics (Admin):** Chart.js (via CDN)
* **Backend & Auth:** Firebase Modular SDK v10+ (Google Authentication + Cloud Firestore)
* **Hosting:** GitHub Pages

---

## 📂 Repository Structure

```text
it-sarthi-cbse/
├── index.html               # Student App Shell (Journey, Weekly, Ranks, Badges, Profile)
├── admin.html               # Role-gated Teacher Admin & Grading Dashboard (Upcoming)
├── firestore.rules          # Production Firestore Security Rules (UID-based Admin)
├── css/
│   ├── tokens.css           # Material 3 Expressive colors, typography & font-scale tokens
│   ├── app.css              # Core layout, navigation, modals & responsive rules
│   └── labs.css             # Interactive SQL sandbox, tables, match games & Boss HUD
└── js/
    ├── firebase-keys.js     # Isolated Firebase Web App config keys
    ├── firebase-config.js   # Auth, Firestore sync, Spark-safe queries & Demo fallback
    ├── fx.js                # Web Audio synth tunes, confetti, floating XP & toasts
    ├── i18n.js              # Instant EN <-> Classroom Hindi-EN dictionary & engine
    ├── app.js               # Core state, Journey Map, Leaderboard, Badges & Profile
    └── labs/
        └── world3-dbms.js   # World 3: Keys, Live SQL Engine, Match Game & Boss Battle
```

---

## 🚀 Setup & Deployment (GitHub Pages + Firebase)

1. **Create a Firebase Project** on the free **Spark** plan.
2. **Enable Google Auth:** Go to **Authentication → Sign-in method → Google** and enable it. Under **Authentication → Settings → Authorized domains**, add `<your-username>.github.io`.
3. **Create Firestore Database:** Choose `asia-south1 (Mumbai)` in **Production mode**, then paste the contents of `firestore.rules` into **Firestore → Rules** and click **Publish**.
4. **Add Web App Keys:** Register a Web App in **Project Settings**, then paste your 6 keys into `js/firebase-keys.js`.
5. **Deploy on GitHub Pages:** Go to **Repo Settings → Pages**, select `main` branch and `/(root)`, and click **Save**.
6. **Activate Private Admin Role:**
   * Sign in with Google on your live site, open the **Profile** tab, and click **Copy UID**.
   * In Firebase Console → **Firestore → Data**, create a collection named `admins`, add a document with your copied **UID** as the Document ID, and add one boolean field: `active: true`.

---

## 📜 License

Built for educational use for CBSE Class 10 IT (402) students.
