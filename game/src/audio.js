// Twin Scrolls 双卷寻异 — plucked-string chimes, all synthesized.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function pluck(freq, when, gain = 0.16, decay = 0.9) {
  const ac = audio();
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = "triangle";
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, when);
  g.gain.exponentialRampToValueAtTime(0.0001, when + decay);
  osc.connect(g).connect(ac.destination);
  osc.start(when); osc.stop(when + decay + 0.05);
}

// A pentatonic ladder: each find climbs one rung.
const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0];

export function chimeFound(step) {
  if (muted) return;
  const t = audio().currentTime;
  pluck(LADDER[Math.min(step, LADDER.length - 1)], t);
  pluck(LADDER[Math.min(step, LADDER.length - 1)] * 2, t + 0.02, 0.05, 0.5);
}

export function thudWrong() {
  if (muted) return;
  const t = audio().currentTime;
  pluck(146.83, t, 0.14, 0.35);
  pluck(138.59, t + 0.03, 0.1, 0.35);
}

export function hintBell() {
  if (muted) return;
  const t = audio().currentTime;
  pluck(1567.98, t, 0.08, 1.4);
  pluck(2093.0, t + 0.18, 0.06, 1.4);
}

export function fanfareWin() {
  if (muted) return;
  const t = audio().currentTime;
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => pluck(f, t + i * 0.13, 0.15, 1.2));
}
