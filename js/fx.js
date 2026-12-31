// Zero-dependency Web Audio Synthesizer & Micro-Animations
const SOUND_KEY = "itsarthi_sound_enabled";

let audioCtx = null;
let soundEnabled = localStorage.getItem(SOUND_KEY) !== "false";

function getCtx() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration = 0.12, type = "sine", volume = 0.12, delay = 0) {
  if (!soundEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const fx = {
  isSoundOn() {
    return soundEnabled;
  },

  toggleSound() {
    soundEnabled = !soundEnabled;
    localStorage.setItem(SOUND_KEY, String(soundEnabled));
    if (soundEnabled) this.tap();
    return soundEnabled;
  },

  tap() {
    playTone(520, 0.06, "triangle", 0.08, 0);
    playTone(680, 0.05, "sine", 0.05, 0.03);
  },

  tick() {
    playTone(740, 0.04, "sine", 0.04, 0);
  },

  correct(combo = 1) {
    const base = 523.25 * Math.pow(1.06, Math.min(combo - 1, 6));
    playTone(base, 0.11, "triangle", 0.12, 0);
    playTone(base * 1.25, 0.14, "triangle", 0.12, 0.08);
    playTone(base * 1.5, 0.18, "sine", 0.11, 0.16);
  },

  wrong() {
    playTone(230, 0.13, "sine", 0.11, 0);
    playTone(180, 0.18, "triangle", 0.10, 0.09);
  },

  fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => playTone(n, 0.22, "triangle", 0.13, i * 0.085));
  },

  floatXP(amount) {
    const el = document.createElement("div");
    el.className = "xp-float";
    el.textContent = `+${amount} XP ⚡`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1300);
  },

  toast(message) {
    const box = document.getElementById("toast-container");
    if (!box) return;
    const t = document.createElement("div");
    t.className = "toast";
    t.textContent = message;
    box.appendChild(t);
    setTimeout(() => t.remove(), 3000);
  },

  confetti() {
    const canvas = document.getElementById("fx-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#3B5BA9", "#6C4AB6", "#059669", "#F59E0B", "#EC4899", "#0EA5E9"];
    const pieces = Array.from({ length: 75 }, () => ({
      x: canvas.width / 2 + (Math.random() - 0.5) * 140,
      y: canvas.height * 0.35,
      vx: (Math.random() - 0.5) * 12,
      vy: Math.random() * -11 - 4,
      size: Math.random() * 7 + 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * 360,
      vr: (Math.random() - 0.5) * 12,
      life: 1
    }));

    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35;
        p.rot += p.vr;
        p.life -= 0.014;
        if (p.life > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rot * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        }
      }
      if (alive) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(frame);
  }
};
