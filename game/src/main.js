// Twin Scrolls 双卷寻异 — game state, input, HUD and the frame loop.
// Two near-identical night-market scrolls hang side by side. Click a
// difference on either panel: a gold ring marks it on both, the counter
// of differences remaining falls, and the clock keeps ticking.

import { LEVELS } from "./levels.js";
import { drawScene } from "./scene.js";
import { chimeFound, thudWrong, hintBell, fanfareWin, setMuted, isMuted } from "./audio.js";

const W = 1280, H = 800;
const PANEL = { y: 118, w: 596, h: 556 };
const LEFT_X = 28, RIGHT_X = W - 28 - PANEL.w;

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const state = {
  screen: "cover", // cover | play | win | lose
  levelIndex: 0,
  found: new Set(),
  timeLeft: 0,
  hintsLeft: 0,
  score: 0,
  combo: 0,
  mistakes: 0,
  hintId: null,
  hintUntil: 0,
  wrongMarks: [], // {x, y, panel, until}
  rings: [],      // {id, born} for the pop animation
  message: "",
  mouse: { x: -99, y: -99 },
  startedAt: 0,
};

function level() { return LEVELS[state.levelIndex]; }
function remaining() { return level().diffs.length - state.found.size; }

function startLevel(index, keepScore = true) {
  state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  state.found = new Set();
  state.timeLeft = level().time;
  state.hintsLeft = level().hints;
  state.combo = 0;
  state.mistakes = 0;
  state.hintId = null;
  state.wrongMarks = [];
  state.rings = [];
  state.message = "";
  if (!keepScore) state.score = 0;
  state.screen = "play";
  state.startedAt = performance.now();
}

function panelAt(x, y) {
  if (y < PANEL.y || y > PANEL.y + PANEL.h) return null;
  if (x >= LEFT_X && x <= LEFT_X + PANEL.w) return { side: "left", ox: LEFT_X };
  if (x >= RIGHT_X && x <= RIGHT_X + PANEL.w) return { side: "right", ox: RIGHT_X };
  return null;
}

function clickAt(x, y) {
  if (state.screen === "cover") { startLevel(0, false); return; }
  if (state.screen === "win") {
    if (state.levelIndex + 1 < LEVELS.length) startLevel(state.levelIndex + 1);
    else startLevel(0, false);
    return;
  }
  if (state.screen === "lose") { startLevel(state.levelIndex); return; }
  const panel = panelAt(x, y);
  if (!panel) return;
  const fx = (x - panel.ox) / PANEL.w;
  const fy = (y - PANEL.y) / PANEL.h;
  const hit = level().diffs.find((d) =>
    !state.found.has(d.id) &&
    Math.hypot((fx - d.x) * PANEL.w, (fy - d.y) * PANEL.h) <= Math.max(d.r * PANEL.w, 30));
  if (hit) {
    state.found.add(hit.id);
    state.rings.push({ id: hit.id, born: performance.now() });
    state.combo += 1;
    const gained = 100 + (state.combo - 1) * 25;
    state.score += gained;
    state.message = `Found: ${hit.label}  +${gained}`;
    if (state.hintId === hit.id) state.hintId = null;
    chimeFound(state.found.size - 1);
    if (remaining() === 0) {
      state.score += Math.round(state.timeLeft) * 5;
      state.screen = "win";
      fanfareWin();
    }
  } else {
    state.combo = 0;
    state.mistakes += 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.wrongMarks.push({ x, y, until: performance.now() + 700 });
    state.message = "Not there — the scrolls agree.  −5s";
    thudWrong();
  }
}

function useHint() {
  if (state.screen !== "play" || state.hintsLeft <= 0) return;
  const unfound = level().diffs.filter((d) => !state.found.has(d.id));
  if (!unfound.length) return;
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.hintId = pick.id;
  state.hintUntil = performance.now() + 2600;
  state.score = Math.max(0, state.score - 50);
  state.message = "A firefly circles one difference…";
  hintBell();
}

// ---------------------------------------------------------------- drawing
function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#171233"); g.addColorStop(1, "#241544");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // hanging scroll rods
  for (const ox of [LEFT_X, RIGHT_X]) {
    ctx.fillStyle = "#5a3d2b";
    roundRect(ox - 12, PANEL.y - 14, PANEL.w + 24, 12, 6); ctx.fill();
    roundRect(ox - 12, PANEL.y + PANEL.h + 2, PANEL.w + 24, 12, 6); ctx.fill();
    ctx.fillStyle = "#c99a5c";
    for (const ex of [ox - 16, ox + PANEL.w + 8]) {
      ctx.beginPath(); ctx.arc(ex, PANEL.y - 8, 7, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(ex, PANEL.y + PANEL.h + 8, 7, 0, 7); ctx.fill();
    }
  }
}

function drawRings(now) {
  for (const d of level().diffs) {
    const isFound = state.found.has(d.id);
    const isHint = state.hintId === d.id && now < state.hintUntil;
    if (!isFound && !isHint) continue;
    for (const ox of [LEFT_X, RIGHT_X]) {
      const cx = ox + d.x * PANEL.w, cy = PANEL.y + d.y * PANEL.h;
      const baseR = Math.max(d.r * PANEL.w, 30);
      if (isFound) {
        const ring = state.rings.find((r) => r.id === d.id);
        const age = ring ? Math.min(1, (now - ring.born) / 380) : 1;
        const pop = 1 + (1 - age) * 0.9;
        ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4;
        ctx.shadowColor = "rgba(255,190,60,.9)"; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(cx, cy, baseR * pop, 0, 7); ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "rgba(255,244,200,.85)"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(cx, cy, baseR * pop - 5, 0, 7); ctx.stroke();
      } else {
        const pulse = baseR + 10 + Math.sin(now / 160) * 8;
        ctx.strokeStyle = "rgba(150,240,255,.95)"; ctx.lineWidth = 3;
        ctx.setLineDash([8, 7]);
        ctx.beginPath(); ctx.arc(cx, cy, pulse, 0, 7); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }
  // wrong-click crosses
  ctx.strokeStyle = "#ff5d73"; ctx.lineWidth = 4; ctx.lineCap = "round";
  for (const m of state.wrongMarks) {
    if (now > m.until) continue;
    ctx.beginPath();
    ctx.moveTo(m.x - 11, m.y - 11); ctx.lineTo(m.x + 11, m.y + 11);
    ctx.moveTo(m.x + 11, m.y - 11); ctx.lineTo(m.x - 11, m.y + 11);
    ctx.stroke();
  }
}

function drawHud(now) {
  ctx.textBaseline = "middle";
  // title plaque
  ctx.fillStyle = "rgba(20,14,46,.88)";
  roundRect(28, 16, 470, 84, 14); ctx.fill();
  ctx.strokeStyle = "rgba(255,209,102,.6)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffe9b8";
  ctx.font = 'bold 40px "Noto Serif SC", serif';
  ctx.fillText("双卷寻异", 50, 50);
  ctx.font = '600 19px Georgia, serif'; ctx.fillStyle = "#ffd166";
  ctx.fillText("TWIN  SCROLLS", 238, 42);
  ctx.font = '15px Georgia, serif'; ctx.fillStyle = "#cfc6f2";
  ctx.fillText(`${level().name} · ${level().hanzi} · scroll ${state.levelIndex + 1} of ${LEVELS.length}`, 238, 70);

  // the counter the whole game turns on
  const rem = remaining();
  ctx.fillStyle = rem > 0 ? "#a4133c" : "#1f7a4d";
  roundRect(528, 16, 224, 84, 14); ctx.fill();
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff6e8";
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText(String(rem), 640, 48);
  ctx.font = '600 15px Georgia, serif'; ctx.fillStyle = "#ffe9b8";
  ctx.fillText(rem === 1 ? "difference remains" : "differences remain", 640, 82);

  // found pips ride inside the counter plaque
  level().diffs.forEach((d, i) => {
    const cx = 640 + (i - (level().diffs.length - 1) / 2) * 20;
    ctx.fillStyle = state.found.has(d.id) ? "#ffd166" : "rgba(255,255,255,.28)";
    ctx.beginPath(); ctx.arc(cx, 24, 4, 0, 7); ctx.fill();
  });

  // clock, score, hints
  ctx.fillStyle = "rgba(20,14,46,.88)";
  roundRect(782, 16, 470, 84, 14); ctx.fill();
  ctx.strokeStyle = "rgba(255,209,102,.6)"; ctx.lineWidth = 2; ctx.stroke();
  const t = Math.max(0, Math.ceil(state.timeLeft));
  const clock = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
  ctx.textAlign = "left";
  ctx.fillStyle = state.timeLeft <= 30 && state.screen === "play" ? "#ff8fa3" : "#fff6e8";
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(clock, 806, 50);
  ctx.font = '14px Georgia, serif'; ctx.fillStyle = "#cfc6f2";
  ctx.fillText("time left", 808, 80);
  ctx.fillStyle = "#fff6e8"; ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(String(state.score), 946, 48);
  ctx.font = '14px Georgia, serif'; ctx.fillStyle = "#cfc6f2";
  ctx.fillText(state.combo > 1 ? `score · combo ×${state.combo}` : "score", 948, 80);
  ctx.fillStyle = "#9be7ff"; ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText("✦".repeat(Math.max(0, state.hintsLeft)) || "—", 1108, 48);
  ctx.font = '14px Georgia, serif'; ctx.fillStyle = "#cfc6f2";
  ctx.fillText("hints (H)", 1110, 80);

  // footer: message + controls
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe9b8"; ctx.font = 'italic 600 21px Georgia, serif';
  ctx.fillText(state.message || "Click a difference on either scroll.", W / 2, 716);
  ctx.fillStyle = "#a79fd1"; ctx.font = '16px Georgia, serif';
  ctx.fillText("click either panel · H hint (−50) · R restart scroll · 1–3 choose scroll · M mute · wrong click −5s", W / 2, 750);
  ctx.fillStyle = "#6f68a3"; ctx.font = '14px Georgia, serif';
  ctx.fillText(isMuted() ? "sound off" : "sound on", W / 2, 776);
}

function drawOverlay(title, lines, cta) {
  ctx.fillStyle = "rgba(12,8,34,.62)";
  ctx.fillRect(0, PANEL.y, W, PANEL.h);
  ctx.fillStyle = "rgba(24,16,56,.94)";
  roundRect(W / 2 - 320, 282, 640, 252, 20); ctx.fill();
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffe9b8";
  ctx.font = 'bold 54px "Noto Serif SC", Georgia, serif';
  ctx.fillText(title, W / 2, 344);
  ctx.fillStyle = "#e6defc"; ctx.font = '20px Georgia, serif';
  lines.forEach((line, i) => ctx.fillText(line, W / 2, 400 + i * 30));
  ctx.fillStyle = "#ffd166"; ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText(cta, W / 2, 400 + lines.length * 30 + 20);
}

function draw(now) {
  drawBackdrop();
  drawScene(ctx, LEFT_X, PANEL.y, PANEL.w, PANEL.h, level(), false);
  drawScene(ctx, RIGHT_X, PANEL.y, PANEL.w, PANEL.h, level(), true);
  drawRings(now);
  // panel labels
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = '600 16px Georgia, serif'; ctx.fillStyle = "#cfc6f2";
  ctx.fillText("原卷 · the original", LEFT_X + PANEL.w / 2, PANEL.y + PANEL.h + 26);
  ctx.fillText("异卷 · the altered copy", RIGHT_X + PANEL.w / 2, PANEL.y + PANEL.h + 26);
  drawHud(now);
  if (state.screen === "cover") {
    drawOverlay("双卷寻异 · Twin Scrolls", [
      "Two night-market scrolls, painted twice — almost.",
      `${level().diffs.length} differences hide in the first scroll; three scrolls in all.`,
      "Gold rings mark every find on both panels.",
    ], "Click to unroll the first scroll ▸");
  } else if (state.screen === "win") {
    const last = state.levelIndex + 1 >= LEVELS.length;
    drawOverlay(last ? "三卷皆明 · All scrolls clear!" : "此卷已明 · Scroll cleared!", [
      `Every difference found with ${Math.ceil(state.timeLeft)}s to spare.`,
      `Score ${state.score} · mistakes ${state.mistakes} · hints left ${state.hintsLeft}`,
    ], last ? "Click to play again ▸" : "Click for the next scroll ▸");
  } else if (state.screen === "lose") {
    drawOverlay("灯灭了 · The lanterns fade", [
      `${remaining()} difference${remaining() === 1 ? "" : "s"} stayed hidden in ${level().name}.`,
      `Score ${state.score} · found ${state.found.size} of ${level().diffs.length}`,
    ], "Click to try this scroll again ▸");
  }
  // cursor lens ring
  if (state.screen === "play" && panelAt(state.mouse.x, state.mouse.y)) {
    ctx.strokeStyle = "rgba(255,233,184,.9)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(state.mouse.x, state.mouse.y, 17, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(state.mouse.x, state.mouse.y, 2, 0, 7);
    ctx.fillStyle = "#ffe9b8"; ctx.fill();
  }
}

// ------------------------------------------------------------------- loop
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (state.screen === "play" && !shotMode) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.screen = "lose";
      thudWrong();
    }
  }
  draw(now);
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------------ input
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
}
canvas.addEventListener("pointerdown", (e) => {
  const p = toGame(e);
  clickAt(p.x, p.y);
});
canvas.addEventListener("pointermove", (e) => { state.mouse = toGame(e); });
window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === "h") useHint();
  else if (k === "r") startLevel(state.levelIndex);
  else if (k === "m") setMuted(!isMuted());
  else if (["1", "2", "3"].includes(k)) startLevel(Number(k) - 1);
  else if (k === " " || k === "enter") clickAt(W / 2, H / 2);
});

// ------------------------------------------------------- screenshot poses
// ?shot=cover|play|found|win poses a real game state for the maker's
// screenshots: same code paths, clock frozen.
const params = new URLSearchParams(location.search);
const shotMode = params.get("shot");
function pose(name) {
  if (name === "cover") {
    startLevel(0, false);
    state.screen = "cover";
    state.score = 225; state.combo = 2; state.timeLeft = 154;
    for (const d of level().diffs.slice(0, 2)) {
      state.found.add(d.id);
      state.rings.push({ id: d.id, born: performance.now() - 1000 });
    }
    state.message = "Found: a crane leaves the flock  +125";
  } else if (name === "play") {
    startLevel(1, false);
    state.score = 350; state.combo = 3; state.timeLeft = 143;
    for (const d of level().diffs.slice(0, 3)) {
      state.found.add(d.id);
      state.rings.push({ id: d.id, born: performance.now() - 1000 });
    }
    state.message = "Found: the carp kite is gone  +150";
  } else if (name === "found") {
    startLevel(0, false);
    state.score = 525; state.combo = 4; state.timeLeft = 96; state.hintsLeft = 2;
    for (const d of level().diffs.slice(0, 4)) {
      state.found.add(d.id);
      state.rings.push({ id: d.id, born: performance.now() - 1000 });
    }
    state.hintId = level().diffs[5].id;
    state.hintUntil = performance.now() + 60000;
    state.message = "A firefly circles one difference…";
  } else if (name === "win") {
    startLevel(2, false);
    state.score = 2140; state.timeLeft = 88; state.mistakes = 2; state.hintsLeft = 1;
    for (const d of level().diffs) {
      state.found.add(d.id);
      state.rings.push({ id: d.id, born: performance.now() - 1000 });
    }
    state.screen = "win";
  }
}
if (shotMode) pose(shotMode);
else { startLevel(0, false); state.screen = "cover"; }

requestAnimationFrame(frame);
