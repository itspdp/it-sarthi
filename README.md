# 🚀 IT Sarthi CBSE — Class 10 IT (Code 402) Learning Journey

> **Current Live Version:** `v1.3` — **Teacher Admin Dashboard + World 3 (DBMS) Launch**  
> **Target Exam:** CBSE Class 10 Information Technology (Code 402) Board Exam — **February 24, 2027**  
> **Primary Class:** Batch **10th A** *(open to external learners via `Open Learner` mode)*

An interactive, mobile-first **Google Material 3 Expressive** web app built for **GitHub Pages** and **Firebase (Spark free plan)**. Students learn through relatable real-life hooks paired with official **CBSE Board Exam Boxes**, live hands-on sandboxes, timed anti-cheat **"Write in Your Own Words"** recall tests, browser synth audio/confetti, instant **English ↔ Classroom Hindi-EN** switching, and tagged CBSE PYQs.

---

## ✨ Live Features (`v1.3`)

### Student Portal (`index.html`)
* **Google Material 3 Expressive UI:** Tonal color palettes per CBSE unit, spring micro-animations, desktop side rail, mobile bottom navigation bar, and **3 layout-safe font sizes** (`Normal` / `Large` / `Extra Large`).
* **Instant Bilingual Toggle (`EN` ↔ `हिं-EN`):** Switch between Pure English and everyday classroom Hindi-English anytime—even mid-quest or mid-sandbox—without losing state.
* **Custom Profiles & Avatars:** Google Sign-In via Firebase Auth, custom Display Name, Batch selector (`10th A` / `Open Learner`), and custom avatars supporting **any 1–2 emojis** or **1–3 English characters**.
* **Zero-Bloat Browser Tunes & FX (`js/fx.js`):** Web Audio API synth tones (tap, rising combo chimes, gentle wrong nudge, victory fanfare) + lightweight confetti + 1-tap mute toggle.
* **Anti-Cheat "Write in Your Own Words":** Copy-paste disabled, real-time CBSE Board keyword scanner, and strictly **one 5-second Quick Peek** (answer box blurs & locks while peeking). Submitted answers sync to the teacher's Grading Queue and display teacher grades & remarks in the student's Profile tab.
* **World 3: Data Vault — DBMS & LibreOffice Base (12 Marks — 100% Live):**
  1. **Quest 1:** Primary Key & Foreign Key (Insta Hook + 1-Tap Key Spotter + Own Words + 3 PYQs)
  2. **Quest 2:** Live Interactive SQL Sandbox (`SELECT`, `WHERE`, `ORDER BY`, `UPDATE`, `DELETE` + 4 guided missions + mobile tap chips + `F5` run shortcut + 3 PYQs)
  3. **Quest 3:** Relationships (`1:1`, `1:M`, `M:M`), LibreOffice Base Data Types, Forms & Reports (6-Card Match Game + Own Words + 3 PYQs)
  4. **Quest 4:** World 3 PYQ Boss Battle (8 Board PYQs + live Boss HP bar + **SQL Ninja** badge)
* **Gamification & Live Notices:** Feb 24 Exam Countdown, Board Readiness bar, IST daily streaks, XP, Expressive Badges, Batch **10th A** Leaderboard, and live Teacher Announcement banners.

### Teacher Admin Dashboard (`admin.html`) — *NEW in v1.3*
* **Private Zero-Email Admin Security:** Verified strictly against Firestore `admins/{uid}`—no teacher email is ever exposed in public GitHub code.
* **Batch Filtering:** Switch cleanly between **Batch 10th A**, **All Learners**, and **Open Learners**.
* **Chart.js Class Analytics:** Quest Completion vs. Avg PYQ Score bar chart, Class Readiness doughnut chart, and 7-day class activity trend line.
* **In-App "Own Words" Grading Queue:** Review student written answers (with keyword hit counts & Peek usage tags), assign grades with 1-tap CBSE rubric chips (`2/2`, `1.5/2`, `1/2`, `0.5/2`) + remark presets, and publish live to students' Profile tabs (+15 Bonus XP automatically awarded on first grade).
* **Student Roster & Inspector:** Search/sort students, drill down into quest scores and written answers, and save **private teacher notes** in `adminNotes/{uid}`.
* **Live Class Notice Broadcaster & CSV Export:** Push/clear a live banner on `index.html` and download formula-safe CSV class progress reports for school records.

---

## 🗺️ Syllabus Roadmap & Version Status

| World | CBSE Unit (2026–27) | Theory Marks | Status |
| :--- | :--- | :---: | :--- |
| **World 3: Data Vault** | Unit 3 — DBMS & LibreOffice Base | 12 | ✅ **Live (4 Quests + Live SQL Sandbox)** |
| **Teacher Admin Portal** | Analytics, In-App Grading Queue & CSV | — | ✅ **Live (`v1.3` — `admin.html`)** |
| **World 2: Formula Forge** | Unit 2 — LibreOffice Calc (Goal Seek, Macros, Charts) | 10 | 🔜 **Next Sprint (Sprint 2B)** |
| **World 4: Safety Command** | Unit 4 — Workplace Health, Safety & Security | 10 | 🗓️ Planned (Sprint 3) |
| **World 1: Document Studio** | Unit 1 — LibreOffice Writer (Styles, Wrap, ToC) | 8 | 🗓️ Planned (Sprint 3) |
| **World 0: Soft Skills** | Part A — Employability Skills | 10 | 🗓️ Planned (Sprint 3) |
| **Final Arena** | 50-Mark Board Exam Simulator + Feb 23 Rapid Sprint | Full 50 | 🗓️ Planned (Sprint 4) |

---

## 📁 Repository Structure

```text
it-sarthi-cbse/
├── index.html                # Student App Shell (Journey, Weekly, Ranks, Badges, Profile)
├── admin.html                # Role-Gated Teacher Admin Dashboard (Charts, Grading, CSV)
├── firestore.rules           # Production Firestore Security Rules (private admins/{uid})
├── README.md                 # Live Project Documentation & Version History
├── css/
│   ├── tokens.css            # Material 3 Expressive colors, radii, typography & font scaling
│   ├── app.css               # Student layout, modals, responsive mobile bottom nav
│   ├── labs.css              # Interactive SQL Sandbox, Match Game & Boss Battle styles
│   └── admin.css             # Teacher Admin Dashboard layout, charts & grading cards
└── js/
    ├── firebase-keys.js      # Your 6 Firebase Web App keys ONLY (never overwritten by updates)
    ├── firebase-config.js    # Spark-safe Firestore & Auth layer
    ├── fx.js                 # Web Audio API synth sounds, confetti & floating XP
    ├── i18n.js               # Instant English <-> Classroom Hindi-EN engine
    ├── app.js                # Student Journey controller, avatar parser & quest router
    ├── admin.js              # Teacher Admin analytics, grading queue, inspector & CSV export
    └── labs/
        └── world3-dbms.js    # Complete Unit 3 (DBMS) labs, safe SQL engine & 17 PYQs
```

---

## ⚙️ Direct GitHub Pages + Firebase Setup

1. **Firebase Auth:** Enable **Google** under *Authentication → Sign-in method*, and add `<your-username>.github.io` under *Authentication → Settings → Authorized domains*.
2. **Firestore Database:** Create in **asia-south1 (Mumbai)** in production mode, then publish `firestore.rules` under *Firestore Database → Rules*.
3. **Firebase Keys:** Paste your 6 Web App keys into `js/firebase-keys.js` (no Admin email is needed in code).
4. **Activate Private Admin Role:** Sign in on your live site, copy your **UID** from the Profile tab, then in Firebase Console → *Firestore Database → Data*, create collection `admins` → document ID `<YOUR_UID>` → boolean field `active: true`.
5. **Host on GitHub Pages:** Enable GitHub Pages on `main` / `/(root)`.

---

## 📜 Version History

* **`v1.3` (Current):** Shipped full **Teacher Admin Dashboard (`admin.html`)** with Chart.js analytics, Batch 10th A filtering, **Own Words In-App Grading Queue**, Student Inspector + private notes, Live Class Announcement banner, CSV export, and updated `firestore.rules` allowing Admin grade publishing.
* **`v1.2.1`:** Full 11-file codebase audit hotfix (fixed mid-quiz/mid-peek language-switch lockups, double-tap XP lock, teacher grade preservation on quest replay, multi-line SQL, Boss HP math, and ~80% Firestore read reduction).
* **`v1.2` (Sprint 2A):** Shipped complete **World 3: Data Vault (DBMS, 12 Marks)** with Live SQL Sandbox, 6-Card Match Game, 1-Tap Key Spotter, and 8-PYQ Boss Battle.
* **`v1.1` (Sprint 1 v3):** Isolated `js/firebase-keys.js`, switched to private `admins/{uid}` security (zero email on GitHub), fixed Firestore write rule, and added IST daily streaks.
* **`v1.0` (Sprint 1 v2):** Initial Material 3 Expressive shell, EN/Hindi-EN switcher, 3 font sizes, custom 1–2 emoji / 3-char avatars, Web Audio synth tunes, and anti-cheat 5-second Quick Peek.
