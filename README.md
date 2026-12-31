# IT Sarthi CBSE — Direct GitHub + Firebase Launch Guide (Sprint 1 v2)

No VS Code required. Everything runs directly from **GitHub Pages** and **Firebase**, using **Notepad++** (or GitHub's built-in web editor) for quick edits.

## What Changed in Sprint 1 v2
- **Anti-Cheat Quick Peek:** Strictly 1 peek per writing test for **5 seconds** with a live countdown bar, while the answer box blurs & locks so students cannot copy while watching.
- **3 Layout-Safe Font Sizes:** Normal, Large, and Extra Large — accessible from the top-bar `Aa` icon and the Profile tab, synced to each student's account without breaking mobile layouts.
- **Flexible Custom Avatar:** Students can enter ANY **1–2 emojis** from their keyboard (e.g., `🚀⚡`, `🦉`) OR **1–3 English letters/digits** (e.g., `ARV`, `10A`).
- **Clean Leaderboard:** Zero demo students in Live Firebase mode; in offline Demo Mode, 3 non-Indian placeholders appear with a clear `DEMO` badge.

---

## Step 1: Connect Your Firebase Config (2 Mins in Notepad++)
1. Unzip `it-sarthi-cbse-sprint1-v2.zip` on your PC.
2. Right-click `js/firebase-config.js` -> **Edit with Notepad++**.
3. Replace `YOUR_ADMIN_EMAIL@gmail.com` with your real Teacher Gmail.
4. Paste your 6 Firebase Web App keys (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`) from **Firebase Console -> Project Settings -> Your apps**.
5. Save the file (`Ctrl + S`).

## Step 2: Upload Directly to GitHub & Turn On GitHub Pages
1. Open GitHub in your browser -> create a new **Public** repository (e.g., `it-sarthi-cbse`).
2. Click **uploading an existing file** (or **Add file -> Upload files**).
3. Drag and drop ALL extracted files AND folders (`index.html`, `css/`, `js/`, `firestore.rules`, `README.md`) into the upload box.
4. Click **Commit changes**.
5. Go to **Settings -> Pages**:
   - Source: **Deploy from a branch**
   - Branch: **main** / **/(root)** -> click **Save**.
6. Wait ~60 seconds and open your live URL: `https://YOUR_USERNAME.github.io/it-sarthi-cbse/`.

## Step 3: Authorize Your GitHub Domain & Rules in Firebase
1. In **Firebase Console -> Authentication -> Sign-in method**, enable **Google**.
2. Go to **Authentication -> Settings -> Authorized domains** -> click **Add domain** -> add `YOUR_USERNAME.github.io`.
3. In **Firestore Database -> Rules**, copy-paste the contents of `firestore.rules`, replace `YOUR_ADMIN_EMAIL@gmail.com` with your Admin Gmail, and click **Publish**.

## How Future Sprint Updates Will Work
For Sprint 2, 3, and 4, I will give you small ZIP packs containing only the new/updated files. You will simply drag-and-drop those files into your GitHub repo (`Add file -> Upload files`) and commit — your live site updates automatically in ~30 seconds, without touching `js/firebase-config.js` again!
