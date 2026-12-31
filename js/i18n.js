// Instant Bilingual Engine: Pure English <-> Classroom Daily-Life Hindi-EN
export const DICT = {
  en: {
    nav_journey: "Journey",
    nav_weekly: "Weekly",
    nav_ranks: "Ranks",
    nav_badges: "Badges",
    nav_profile: "Profile",
    stat_streak_short: "Day Streak",
    hero_hi: "Hey",
    hero_sub: "Master CBSE Class 10 IT (402) with interactive labs, fun relatable hooks, and real Board PYQs.",
    btn_start_quest: "Play Starter Quest",
    btn_switch_profile: "Profile / Login",
    exam_countdown_title: "CBSE IT (402) Board Exam • Feb 24",
    cd_days: "Days",
    cd_hrs: "Hrs",
    cd_mins: "Min",
    readiness_label: "Board Readiness",
    journey_map_title: "Your 2026–27 Syllabus Journey",
    marks_split: "50 Theory + 50 Practical",
    weekly_badge: "WEEK 1 • LIVE",
    weekly_title: "Weekly Speed Challenge",
    weekly_desc: "Beat mixed CBSE PYQs (SQL + Calc Formulas + Safety) for +150 Bonus XP and the Weekly Crown!",
    btn_try_warmup: "Play Warm-Up Round",
    how_weekly_works: "How Weekly Challenges Work",
    wk_rule_1: "New challenge drops every Sunday evening directly from your teacher's Admin panel.",
    wk_rule_2: "Top 3 students in Batch 10th A get a Crown badge next to their name all week.",
    wk_rule_3: "Wrong answers unlock instant explanations so you never repeat a mistake in boards.",
    lb_title: "Class Leaderboard",
    lb_all: "All Learners",
    badges_title: "Expressive Achievements",
    stat_total_xp: "Total XP",
    stat_streak: "Day Streak",
    stat_quests: "Quests Done",
    btn_edit_profile: "Edit Profile / Google Login",
    btn_sign_out: "Sign Out",
    settings_title: "Display & Reading Settings",
    settings_sub: "Adjust text size for comfortable reading on phone or laptop.",
    lbl_text_size: "Text Size",
    font_normal: "Normal",
    font_large: "Large",
    font_xlarge: "Extra Large",
    preview_label: "Live Text Preview",
    preview_sample: "Primary Key uniquely identifies each record in a table and cannot contain NULL values.",
    my_recall_title: "My \"Own Words\" Answers (Teacher Grading Queue)",
    my_recall_sub: "Your written explanations are saved here for teacher grading & Board remarks.",
    auth_title: "Welcome to IT Sarthi CBSE",
    auth_sub: "Sign in with Google or set your student profile to track XP & class ranks.",
    btn_google_signin: "Continue with Google",
    lbl_display_name: "Your Display Name (Shown on Leaderboard)",
    lbl_batch: "Select Your Batch",
    lbl_avatar: "Custom Avatar (Any 1–2 Emojis OR 1–3 English Letters)",
    avatar_hint_ok: "Type any 1–2 emojis or up to 3 English letters/digits (e.g. 🚀⚡ or ARV).",
    lbl_lang_pref: "Preferred Explanation Style",
    btn_save_start: "Save & Start Journey"
  },
  hi_en: {
    nav_journey: "Journey",
    nav_weekly: "Weekly",
    nav_ranks: "Ranks",
    nav_badges: "Badges",
    nav_profile: "Profile",
    stat_streak_short: "Din Streak",
    hero_hi: "Namaste",
    hero_sub: "CBSE Class 10 IT (402) ko ratta nahi, fun interactive labs, relatable examples aur Board PYQs ke saath crack karo!",
    btn_start_quest: "Starter Quest Khelo",
    btn_switch_profile: "Profile / Login",
    exam_countdown_title: "CBSE IT (402) Board Exam • 24 Feb",
    cd_days: "Din",
    cd_hrs: "Ghante",
    cd_mins: "Min",
    readiness_label: "Board Tayyari",
    journey_map_title: "Aapka 2026–27 Syllabus Roadmap",
    marks_split: "50 Theory + 50 Practical",
    weekly_badge: "WEEK 1 • LIVE",
    weekly_title: "Weekly Speed Challenge",
    weekly_desc: "Mixed CBSE PYQs (SQL + Calc Formulas + Safety) solve karo aur jeeto +150 Bonus XP + Weekly Crown!",
    btn_try_warmup: "Warm-Up Round Khelo",
    how_weekly_works: "Weekly Challenge Kaise Kaam Karta Hai?",
    wk_rule_1: "Har Sunday shaam ko teacher ke Admin panel se naya Weekly Challenge live hota hai.",
    wk_rule_2: "Batch 10th A ke Top 3 students ko poore hafte naam ke saath Crown milta hai.",
    wk_rule_3: "Galat answer par turant easy Classroom Hindi-EN explanation milega taaki Board me galti na ho.",
    lb_title: "Class Leaderboard",
    lb_all: "Sabhi Students",
    badges_title: "Aapke Achievements & Badges",
    stat_total_xp: "Total XP",
    stat_streak: "Day Streak",
    stat_quests: "Quests Done",
    btn_edit_profile: "Profile Edit / Google Login",
    btn_sign_out: "Sign Out",
    settings_title: "Display & Reading Settings",
    settings_sub: "Apne phone ya laptop ke hisaab se comfortable text size select karo.",
    lbl_text_size: "Font Size Chuno",
    font_normal: "Normal",
    font_large: "Bada (Large)",
    font_xlarge: "Extra Large",
    preview_label: "Live Text Preview",
    preview_sample: "Primary Key table ke har record ko uniquely identify karti hai aur NULL nahi ho sakti.",
    my_recall_title: "Mere \"Own Words\" Answers (Teacher Grading)",
    my_recall_sub: "Aapke likhe hue answers yahan save hote hain taaki teacher unhe grade aur remarks de sakein.",
    auth_title: "IT Sarthi CBSE me Swagat Hai!",
    auth_sub: "Google se login karo ya apna naam set karo taaki aapka XP aur 10th A rank save ho sake.",
    btn_google_signin: "Google se Login Karo",
    lbl_display_name: "Apna Naam Likho (Leaderboard par dikhega)",
    lbl_batch: "Apna Batch Select Karo",
    lbl_avatar: "Apna Custom Avatar (Koi bhi 1–2 Emoji YA 1–3 English Letters)",
    avatar_hint_ok: "Apne keyboard se koi bhi 1–2 emoji ya 1–3 English letters likho (jaise 🚀⚡ ya ARV).",
    lbl_lang_pref: "Samajhne ka Style Chuno",
    btn_save_start: "Save Karo & Shuru Karo"
  }
};

let currentLang = localStorage.getItem("itsarthi_lang") || "hi_en";

export const i18n = {
  get() {
    return currentLang;
  },

  set(lang) {
    currentLang = lang === "en" ? "en" : "hi_en";
    localStorage.setItem("itsarthi_lang", currentLang);
    this.applyDOM();
    return currentLang;
  },

  toggle() {
    return this.set(currentLang === "en" ? "hi_en" : "en");
  },

  t(key) {
    return (DICT[currentLang] && DICT[currentLang][key]) || DICT.en[key] || key;
  },

  pick(bilingualObj) {
    if (!bilingualObj) return "";
    if (typeof bilingualObj === "string") return bilingualObj;
    return bilingualObj[currentLang] || bilingualObj.en || "";
  },

  applyDOM() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      el.textContent = this.t(key);
    });
    const lbl = document.getElementById("lang-label");
    if (lbl) lbl.textContent = currentLang === "en" ? "EN" : "हिं-EN";
  }
};
