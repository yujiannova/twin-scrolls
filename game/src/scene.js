// Twin Scrolls 双卷寻异 — painting one night-market scroll panel.
// drawScene(ctx, x, y, w, h, level, altered): the same seeded scene every
// time; when `altered` is true the right panel applies each of the level's
// difference tricks, so the two panels differ in exactly those places.

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function anchor(level, kind, dx, dy) {
  const d = level.diffs.find((v) => v.kind === kind);
  return d ? [d.x, d.y] : [dx, dy];
}

export function drawScene(ctx, X, Y, W, H, level, altered) {
  const kinds = new Set(level.diffs.map((d) => d.kind));
  const on = (kind) => altered && kinds.has(kind);
  const px = (fx) => X + fx * W;
  const py = (fy) => Y + fy * H;
  const u = W / 560; // unit: panel is designed 560 wide
  const rand = rng(20261215);

  ctx.save();
  ctx.beginPath(); ctx.rect(X, Y, W, H); ctx.clip();

  // --- sky, stars, moon -------------------------------------------------
  const sky = ctx.createLinearGradient(0, Y, 0, Y + H);
  sky.addColorStop(0, level.sky[0]); sky.addColorStop(0.55, level.sky[1]);
  sky.addColorStop(1, level.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(X, Y, W, H);
  for (let i = 0; i < 90; i++) {
    const sx = rand(), sy = rand() * 0.5, tw = 0.35 + rand() * 0.65;
    ctx.fillStyle = `rgba(255,244,214,${0.25 + tw * 0.6})`;
    ctx.beginPath(); ctx.arc(px(sx), py(sy), (0.8 + rand() * 1.4) * u, 0, 7); ctx.fill();
  }
  // the one bright star (a difference can wink it out)
  const [stx, sty] = anchor(level, "star-gone", 0.14, 0.13);
  if (!on("star-gone")) {
    ctx.strokeStyle = "rgba(255,230,160,.95)"; ctx.lineWidth = 2 * u;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      ctx.beginPath(); ctx.moveTo(px(stx), py(sty));
      ctx.lineTo(px(stx) + dx * 13 * u, py(sty) + dy * 13 * u); ctx.stroke();
    }
    ctx.fillStyle = "#fff3c4";
    ctx.beginPath(); ctx.arc(px(stx), py(sty), 3.4 * u, 0, 7); ctx.fill();
  }
  const [mx, my] = anchor(level, "moon-bite", 0.82, 0.16);
  const glow = ctx.createRadialGradient(px(mx), py(my), 4, px(mx), py(my), 90 * u);
  glow.addColorStop(0, "rgba(255,236,180,.55)"); glow.addColorStop(1, "rgba(255,236,180,0)");
  ctx.fillStyle = glow; ctx.fillRect(px(mx) - 95 * u, py(my) - 95 * u, 190 * u, 190 * u);
  ctx.fillStyle = "#f7e8bd";
  ctx.beginPath(); ctx.arc(px(mx), py(my), 34 * u, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(214,190,140,.5)";
  for (const [cx, cy, cr] of [[-12, -8, 7], [10, 12, 5], [16, -14, 4]]) {
    ctx.beginPath(); ctx.arc(px(mx) + cx * u, py(my) + cy * u, cr * u, 0, 7); ctx.fill();
  }
  if (on("moon-bite")) { // a bite of sky-coloured shadow
    ctx.fillStyle = level.sky[0];
    ctx.beginPath(); ctx.arc(px(mx) + 26 * u, py(my) - 14 * u, 27 * u, 0, 7); ctx.fill();
  }

  // --- far mountains and pagoda silhouettes ------------------------------
  ctx.fillStyle = "rgba(24,28,64,.85)";
  ctx.beginPath(); ctx.moveTo(X, py(0.52));
  for (const [fx, fy] of [[0.08, 0.36], [0.2, 0.48], [0.34, 0.34], [0.5, 0.47], [0.66, 0.37], [0.82, 0.49], [1, 0.4]])
    ctx.lineTo(px(fx), py(fy));
  ctx.lineTo(X + W, py(0.52)); ctx.closePath(); ctx.fill();
  pagoda(ctx, px(0.06), py(0.52), 54 * u, "rgba(16,20,52,.95)", u);
  pagoda(ctx, px(0.94), py(0.52), 42 * u, "rgba(16,20,52,.9)", u);

  // --- cranes -------------------------------------------------------------
  const [crx, cry] = anchor(level, "crane-gone", 0.30, 0.20);
  crane(ctx, px(crx) - 46 * u, py(cry) + 18 * u, 0.8 * u);
  crane(ctx, px(crx) + 52 * u, py(cry) + 26 * u, 0.65 * u);
  if (!on("crane-gone")) crane(ctx, px(crx), py(cry), 1 * u);

  // --- carp kite ----------------------------------------------------------
  const [ktx, kty] = anchor(level, "kite-gone", 0.62, 0.18);
  if (!on("kite-gone")) {
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1.2 * u;
    ctx.beginPath(); ctx.moveTo(px(ktx), py(kty) + 16 * u);
    ctx.quadraticCurveTo(px(ktx) - 30 * u, py(kty) + 90 * u, px(ktx) - 8 * u, py(0.62)); ctx.stroke();
    ctx.fillStyle = "#e4572e";
    ctx.beginPath(); ctx.ellipse(px(ktx), py(kty), 26 * u, 13 * u, -0.5, 0, 7); ctx.fill();
    ctx.fillStyle = "#f2a03d";
    ctx.beginPath(); ctx.moveTo(px(ktx) - 20 * u, py(kty) + 8 * u);
    ctx.lineTo(px(ktx) - 40 * u, py(kty) + 22 * u); ctx.lineTo(px(ktx) - 34 * u, py(kty) - 2 * u);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath();
    ctx.arc(px(ktx) + 14 * u, py(kty) - 6 * u, 4 * u, 0, 7); ctx.fill();
    ctx.fillStyle = "#222"; ctx.beginPath();
    ctx.arc(px(ktx) + 15 * u, py(kty) - 6 * u, 2 * u, 0, 7); ctx.fill();
  }

  // --- rooftops band -------------------------------------------------------
  roofBand(ctx, X, Y, W, H, u, rand);

  // lit tower window (a difference can darken it)
  const [wnx, wny] = anchor(level, "window-dark", 0.88, 0.52);
  ctx.fillStyle = "#2a2148"; ctx.fillRect(px(wnx) - 26 * u, py(wny) - 34 * u, 52 * u, 92 * u);
  roof(ctx, px(wnx), py(wny) - 34 * u, 68 * u, u);
  ctx.fillStyle = on("window-dark") ? "#191430" : "#ffd98a";
  ctx.fillRect(px(wnx) - 11 * u, py(wny) - 14 * u, 22 * u, 28 * u);
  ctx.strokeStyle = "#2a2148"; ctx.lineWidth = 2 * u;
  ctx.strokeRect(px(wnx) - 11 * u, py(wny) - 14 * u, 22 * u, 28 * u);
  ctx.beginPath(); ctx.moveTo(px(wnx), py(wny) - 14 * u); ctx.lineTo(px(wnx), py(wny) + 14 * u); ctx.stroke();

  // --- plum tree ------------------------------------------------------------
  const [plx, ply] = anchor(level, "plum-extra", 0.08, 0.58);
  ctx.strokeStyle = "#241a38"; ctx.lineWidth = 7 * u; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(px(plx), py(ply) + 90 * u);
  ctx.quadraticCurveTo(px(plx) + 8 * u, py(ply) + 30 * u, px(plx) - 6 * u, py(ply)); ctx.stroke();
  ctx.lineWidth = 4 * u;
  ctx.beginPath(); ctx.moveTo(px(plx), py(ply) + 40 * u);
  ctx.quadraticCurveTo(px(plx) + 34 * u, py(ply) + 16 * u, px(plx) + 48 * u, py(ply) - 8 * u); ctx.stroke();
  const blooms = on("plum-extra") ? 46 : 22;
  const br = rng(777);
  for (let i = 0; i < blooms; i++) {
    const bx = px(plx) + (br() - 0.35) * 95 * u, by = py(ply) + (br() - 0.55) * 80 * u;
    ctx.fillStyle = i % 3 ? "#f6a8c1" : "#ffd3e2";
    ctx.beginPath(); ctx.arc(bx, by, (3 + br() * 3.4) * u, 0, 7); ctx.fill();
  }

  // --- lantern strings --------------------------------------------------------
  lanternString(ctx, px(0.02), py(0.30), px(0.98), py(0.26), 9, u, null);
  lanternString(ctx, px(0.05), py(0.44), px(0.95), py(0.40), 7, u, null);
  // the special lanterns sit exactly on their difference spots
  const [ltx, lty] = anchor(level, "lantern-teal", 0.52, 0.34);
  lantern(ctx, px(ltx), py(lty), 17 * u, on("lantern-teal") ? "#2ec4b6" : "#ff7847");
  const [lox, loy] = anchor(level, "lantern-out", 0.56, 0.30);
  if (kinds.has("lantern-out"))
    lantern(ctx, px(lox), py(loy), 15 * u, on("lantern-out") ? "#4a4468" : "#ffb84d", on("lantern-out"));

  // --- hanging banner ---------------------------------------------------------
  const [bnx, bny] = anchor(level, "banner-word", 0.16, 0.42);
  ctx.strokeStyle = "#1c1636"; ctx.lineWidth = 4 * u;
  ctx.beginPath(); ctx.moveTo(px(bnx) - 24 * u, py(bny) - 52 * u);
  ctx.lineTo(px(bnx) + 24 * u, py(bny) - 52 * u); ctx.stroke();
  ctx.fillStyle = "#a4133c";
  ctx.fillRect(px(bnx) - 19 * u, py(bny) - 52 * u, 38 * u, 104 * u);
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2 * u;
  ctx.strokeRect(px(bnx) - 19 * u, py(bny) - 52 * u, 38 * u, 104 * u);
  ctx.fillStyle = "#ffe9b8"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = `bold ${30 * u}px "Noto Serif SC", serif`;
  ctx.fillText(on("banner-word") ? "酒" : "茶", px(bnx), py(bny) - 24 * u);
  ctx.font = `bold ${24 * u}px "Noto Serif SC", serif`;
  ctx.fillText(on("banner-word") ? "肆" : "楼", px(bnx), py(bny) + 16 * u);

  // --- inn sign -----------------------------------------------------------------
  const [sgx, sgy] = anchor(level, "sign-round", 0.78, 0.40);
  ctx.strokeStyle = "#1c1636"; ctx.lineWidth = 5 * u;
  ctx.beginPath(); ctx.moveTo(px(sgx), py(sgy) - 58 * u); ctx.lineTo(px(sgx), py(sgy) - 26 * u); ctx.stroke();
  ctx.fillStyle = "#f4e3c1"; ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 3 * u;
  if (on("sign-round")) {
    ctx.beginPath(); ctx.arc(px(sgx), py(sgy), 27 * u, 0, 7); ctx.fill(); ctx.stroke();
  } else {
    ctx.fillRect(px(sgx) - 24 * u, py(sgy) - 27 * u, 48 * u, 54 * u);
    ctx.strokeRect(px(sgx) - 24 * u, py(sgy) - 27 * u, 48 * u, 54 * u);
  }
  ctx.fillStyle = "#7c2d12"; ctx.font = `bold ${30 * u}px "Noto Serif SC", serif`;
  ctx.fillText("客", px(sgx), py(sgy) + 1 * u);

  // --- market stalls -------------------------------------------------------------
  stall(ctx, px(0.30), py(0.94), 150 * u, u, "#c73e54", rand);
  const [awx, awy] = anchor(level, "awning-blue", 0.34, 0.50);
  stall(ctx, px(awx), py(awy) + 190 * u, 170 * u, u, on("awning-blue") ? "#2e6fb7" : "#d1495b", rand, true);
  stall(ctx, px(0.74), py(0.94), 140 * u, u, "#e07a3f", rand);

  // steamer baskets with buns
  const [bux, buy] = anchor(level, "bun-missing", 0.20, 0.72);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = "#c99a5c";
    ctx.beginPath(); ctx.ellipse(px(bux), py(buy) + (26 - i * 15) * u, 34 * u, 10 * u, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 1.6 * u; ctx.stroke();
  }
  const bunCount = on("bun-missing") ? 2 : 3;
  for (let i = 0; i < bunCount; i++) {
    ctx.fillStyle = "#fff6e8";
    ctx.beginPath(); ctx.arc(px(bux) + (i - 1) * 20 * u, py(buy) - 8 * u, 10 * u, Math.PI, 0); ctx.fill();
  }
  ctx.fillStyle = "rgba(255,255,255,.35)";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(px(bux) + (i - 1) * 16 * u, py(buy) - 30 * u - i * 6 * u, 5 * u, 11 * u, 0.3, 0, 7);
    ctx.fill();
  }

  // wine jars
  const [jrx, jry] = anchor(level, "jar-extra", 0.24, 0.78);
  jar(ctx, px(jrx) - 30 * u, py(jry) + 34 * u, 1 * u);
  jar(ctx, px(jrx) + 4 * u, py(jry) + 38 * u, 1.15 * u);
  if (on("jar-extra")) jar(ctx, px(jrx) + 38 * u, py(jry) + 34 * u, 0.95 * u);
  else jar(ctx, px(jrx) + 40 * u, py(jry) + 44 * u, 0.55 * u);

  // --- roof cat ------------------------------------------------------------------
  const [ctx2, cty] = anchor(level, "cat-gone", 0.68, 0.66);
  ctx.fillStyle = "#241a44";
  ctx.beginPath(); // the roof the cat sits on
  ctx.moveTo(px(ctx2) - 95 * u, py(cty) + 42 * u); ctx.lineTo(px(ctx2), py(cty) + 8 * u);
  ctx.lineTo(px(ctx2) + 95 * u, py(cty) + 42 * u); ctx.lineTo(px(ctx2) + 80 * u, py(cty) + 56 * u);
  ctx.lineTo(px(ctx2) - 80 * u, py(cty) + 56 * u); ctx.closePath(); ctx.fill();
  if (!on("cat-gone")) cat(ctx, px(ctx2), py(cty) + 6 * u, u);

  // --- cultivator with a sword ------------------------------------------------------
  const [swx, swy] = anchor(level, "sword-glow", 0.48, 0.62);
  person(ctx, px(swx), py(swy) + 78 * u, 1.25 * u, "#e8e4f5", "#5b4a8a");
  ctx.save();
  ctx.translate(px(swx) + 20 * u, py(swy) + 26 * u); ctx.rotate(-0.7);
  if (on("sword-glow")) {
    ctx.shadowColor = "#7df9ff"; ctx.shadowBlur = 18 * u;
    ctx.fillStyle = "#bffcff";
  } else ctx.fillStyle = "#cfd6e4";
  ctx.fillRect(0, -3 * u, 52 * u, 6 * u);
  ctx.shadowBlur = 0; ctx.fillStyle = "#8a5a2b"; ctx.fillRect(-14 * u, -2.4 * u, 14 * u, 4.8 * u);
  ctx.restore();

  // --- crowd silhouettes ---------------------------------------------------------------
  const cr = rng(4242);
  for (let i = 0; i < 9; i++) {
    const fx = 0.06 + i * 0.115 + cr() * 0.03;
    if (Math.abs(fx - swx) < 0.07) continue;
    person(ctx, px(fx), py(0.965), (0.8 + cr() * 0.35) * u,
      ["#3a2f5e", "#463a6e", "#2f3a66", "#54406e"][i % 4], "#241a44", cr() > 0.5);
  }

  // --- river and ferry ------------------------------------------------------------------
  const river = ctx.createLinearGradient(0, py(0.90), 0, Y + H);
  river.addColorStop(0, "#1d2c5e"); river.addColorStop(1, "#101a42");
  ctx.fillStyle = river; ctx.fillRect(X, py(0.905), W, H * 0.095);
  const rr = rng(99);
  ctx.strokeStyle = "rgba(255,205,130,.5)"; ctx.lineWidth = 2 * u;
  for (let i = 0; i < 26; i++) {
    const rx = rr(), ry = 0.92 + rr() * 0.07, len = (8 + rr() * 26) * u;
    ctx.beginPath(); ctx.moveTo(px(rx), py(ry)); ctx.lineTo(px(rx) + len, py(ry)); ctx.stroke();
  }
  const [btx, bty] = anchor(level, "sail-down", 0.86, 0.84);
  boat(ctx, px(btx), py(bty) + 52 * u, u, on("sail-down"));

  // fireflies
  const fr = rng(31337);
  for (let i = 0; i < 22; i++) {
    ctx.fillStyle = `rgba(255,240,170,${0.35 + fr() * 0.55})`;
    ctx.beginPath(); ctx.arc(px(fr()), py(0.45 + fr() * 0.5), 1.7 * u, 0, 7); ctx.fill();
  }

  // scroll edge: inner gold line
  ctx.strokeStyle = "rgba(255,209,102,.55)"; ctx.lineWidth = 2.5 * u;
  ctx.strokeRect(X + 5 * u, Y + 5 * u, W - 10 * u, H - 10 * u);
  ctx.restore();
}

function roof(ctx, cx, topY, w, u) {
  ctx.fillStyle = "#1c1636";
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, topY + 16 * u);
  ctx.quadraticCurveTo(cx, topY - 14 * u, cx + w / 2, topY + 16 * u);
  ctx.lineTo(cx + w / 2 - 10 * u, topY + 24 * u);
  ctx.lineTo(cx - w / 2 + 10 * u, topY + 24 * u);
  ctx.closePath(); ctx.fill();
}

function pagoda(ctx, cx, baseY, w, color, u) {
  ctx.fillStyle = color;
  let y = baseY, ww = w;
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(cx - ww * 0.32, y - 34 * u, ww * 0.64, 34 * u);
    ctx.beginPath();
    ctx.moveTo(cx - ww / 2, y - 34 * u);
    ctx.quadraticCurveTo(cx, y - 52 * u, cx + ww / 2, y - 34 * u);
    ctx.lineTo(cx + ww / 2 - 8 * u, y - 27 * u);
    ctx.lineTo(cx - ww / 2 + 8 * u, y - 27 * u);
    ctx.closePath(); ctx.fill();
    y -= 44 * u; ww *= 0.78;
  }
  ctx.fillRect(cx - 2 * u, y - 26 * u, 4 * u, 26 * u);
}

function roofBand(ctx, X, Y, W, H, u, rand) {
  const houses = [[0.02, 0.60, 0.20], [0.20, 0.56, 0.24], [0.42, 0.61, 0.22], [0.62, 0.57, 0.24], [0.84, 0.62, 0.20]];
  for (const [fx, fy, fw] of houses) {
    const hx = X + fx * W, hy = Y + fy * H, hw = fw * W;
    ctx.fillStyle = "#2c2350"; ctx.fillRect(hx, hy, hw, H * 0.34);
    roof(ctx, hx + hw / 2, hy - 6 * u, hw * 1.12, u);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = rand() > 0.35 ? "rgba(255,205,120,.9)" : "rgba(30,24,60,.9)";
      ctx.fillRect(hx + hw * (0.14 + i * 0.22), hy + H * 0.07, 13 * u, 17 * u);
    }
  }
}

function crane(ctx, cx, cy, s) {
  ctx.strokeStyle = "rgba(240,244,255,.92)"; ctx.lineWidth = 3 * s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(cx - 26 * s, cy - 8 * s);
  ctx.quadraticCurveTo(cx - 8 * s, cy + 4 * s, cx, cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 26 * s, cy - 10 * s);
  ctx.quadraticCurveTo(cx + 8 * s, cy + 3 * s, cx, cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 14 * s, cy - 4 * s); ctx.stroke();
  ctx.fillStyle = "#e4572e";
  ctx.beginPath(); ctx.arc(cx + 15 * s, cy - 5 * s, 2.6 * s, 0, 7); ctx.fill();
}

function lantern(ctx, cx, cy, r, color, dark = false) {
  if (!dark) {
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r * 2.6);
    g.addColorStop(0, "rgba(255,190,90,.5)"); g.addColorStop(1, "rgba(255,190,90,0)");
    ctx.fillStyle = g; ctx.fillRect(cx - r * 2.6, cy - r * 2.6, r * 5.2, r * 5.2);
  }
  ctx.strokeStyle = "rgba(20,16,40,.8)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx, cy - r - 14); ctx.lineTo(cx, cy - r); ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.82, r, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(90,30,20,.45)"; ctx.lineWidth = 1.4;
  for (const f of [-0.5, 0, 0.5]) {
    ctx.beginPath(); ctx.ellipse(cx, cy, Math.abs(r * 0.82 * (1 - Math.abs(f))), r, 0, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = "#8a5a2b";
  ctx.fillRect(cx - r * 0.4, cy - r - 4, r * 0.8, 5);
  ctx.fillRect(cx - r * 0.4, cy + r - 1, r * 0.8, 5);
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx, cy + r + 4); ctx.lineTo(cx, cy + r + 16); ctx.stroke();
}

function lanternString(ctx, x1, y1, x2, y2, n, u, skip) {
  ctx.strokeStyle = "rgba(15,12,36,.85)"; ctx.lineWidth = 2 * u;
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 46 * u, x2, y2); ctx.stroke();
  const cols = ["#ff7847", "#ffb84d", "#e4572e", "#ffd166", "#ff9e6d"];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + 46 * u) + t * t * y2;
    lantern(ctx, bx, by + 20 * u, 13 * u, cols[i % cols.length]);
  }
}

function stall(ctx, cx, baseY, w, u, awning, rand, tall = false) {
  const topY = baseY - (tall ? 235 : 150) * u;
  ctx.fillStyle = "#3a2a52";
  ctx.fillRect(cx - w / 2, topY + 46 * u, w, baseY - topY - 46 * u);
  ctx.fillStyle = "rgba(255,183,92,.20)"; // lamplit interior
  ctx.fillRect(cx - w / 2 + 10 * u, topY + 56 * u, w - 20 * u, baseY - topY - 122 * u);
  ctx.strokeStyle = "rgba(255,209,102,.35)"; ctx.lineWidth = 2 * u;
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = topY + (92 + shelf * 34) * u;
    if (sy > baseY - 76 * u) break;
    ctx.beginPath(); ctx.moveTo(cx - w / 2 + 14 * u, sy); ctx.lineTo(cx + w / 2 - 14 * u, sy); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = ["#ffb84d", "#e4572e", "#7fb069", "#f6a8c1"][(i + shelf) % 4];
      ctx.beginPath();
      ctx.arc(cx - w / 2 + 26 * u + i * (w - 52 * u) / 5, sy - 8 * u, 6.5 * u, 0, 7);
      ctx.fill();
    }
  }
  ctx.fillStyle = "#5a3d2b";
  ctx.fillRect(cx - w / 2 - 6 * u, baseY - 58 * u, w + 12 * u, 14 * u); // counter
  ctx.strokeStyle = "#241a38"; ctx.lineWidth = 5 * u;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(cx + s * (w / 2 - 4 * u), baseY);
    ctx.lineTo(cx + s * (w / 2 - 4 * u), topY + 30 * u); ctx.stroke();
  }
  // striped awning
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? "#f4e3c1" : awning;
    const ax = cx - w / 2 - 14 * u + (i * (w + 28 * u)) / 8;
    ctx.beginPath();
    ctx.moveTo(ax, topY + 44 * u); ctx.lineTo(ax + (w + 28 * u) / 8, topY + 44 * u);
    ctx.lineTo(ax + (w + 28 * u) / 8 - 3 * u, topY); ctx.lineTo(ax + 3 * u, topY);
    ctx.closePath(); ctx.fill();
  }
  // goods on the counter
  const goods = ["#ffb84d", "#e4572e", "#7fb069", "#f6a8c1", "#ffd166"];
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = goods[i % goods.length];
    ctx.beginPath();
    ctx.arc(cx - w / 2 + 16 * u + i * (w - 32 * u) / 6, baseY - 66 * u, 8 * u, 0, 7);
    ctx.fill();
  }
  lantern(ctx, cx - w / 2 + 6 * u, topY + 78 * u, 11 * u, "#ffb84d");
  lantern(ctx, cx + w / 2 - 6 * u, topY + 78 * u, 11 * u, "#ff7847");
}

function jar(ctx, cx, baseY, s) {
  ctx.fillStyle = "#7c4a2d";
  ctx.beginPath();
  ctx.moveTo(cx - 9 * s, baseY - 44 * s);
  ctx.quadraticCurveTo(cx - 24 * s, baseY - 26 * s, cx - 18 * s, baseY);
  ctx.lineTo(cx + 18 * s, baseY);
  ctx.quadraticCurveTo(cx + 24 * s, baseY - 26 * s, cx + 9 * s, baseY - 44 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#96603a"; ctx.fillRect(cx - 11 * s, baseY - 50 * s, 22 * s, 8 * s);
  ctx.fillStyle = "#f4e3c1"; ctx.font = `bold ${17 * s}px "Noto Serif SC", serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("酒", cx, baseY - 22 * s);
}

function cat(ctx, cx, baseY, u) {
  ctx.fillStyle = "#17112e";
  ctx.beginPath(); ctx.ellipse(cx, baseY - 12 * u, 17 * u, 13 * u, 0, 0, 7); ctx.fill(); // body
  ctx.beginPath(); ctx.arc(cx + 13 * u, baseY - 28 * u, 10 * u, 0, 7); ctx.fill();      // head
  for (const s of [-1, 1]) { // ears
    ctx.beginPath();
    ctx.moveTo(cx + 13 * u + s * 8 * u, baseY - 34 * u);
    ctx.lineTo(cx + 13 * u + s * 10 * u, baseY - 46 * u);
    ctx.lineTo(cx + 13 * u + s * 2 * u, baseY - 38 * u);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = "#17112e"; ctx.lineWidth = 5 * u; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(cx - 15 * u, baseY - 8 * u);
  ctx.quadraticCurveTo(cx - 34 * u, baseY - 16 * u, cx - 30 * u, baseY - 38 * u); ctx.stroke();
  ctx.fillStyle = "#ffd166"; // eyes
  ctx.beginPath(); ctx.arc(cx + 10 * u, baseY - 29 * u, 1.8 * u, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 17 * u, baseY - 29 * u, 1.8 * u, 0, 7); ctx.fill();
}

function person(ctx, cx, baseY, s, robe, sash, hat = false) {
  ctx.fillStyle = robe;
  ctx.beginPath(); // flowing robe
  ctx.moveTo(cx - 15 * s, baseY);
  ctx.quadraticCurveTo(cx - 10 * s, baseY - 52 * s, cx - 6 * s, baseY - 66 * s);
  ctx.lineTo(cx + 6 * s, baseY - 66 * s);
  ctx.quadraticCurveTo(cx + 10 * s, baseY - 52 * s, cx + 15 * s, baseY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = sash; ctx.fillRect(cx - 9 * s, baseY - 44 * s, 18 * s, 6 * s);
  ctx.fillStyle = "#f2c9a0";
  ctx.beginPath(); ctx.arc(cx, baseY - 76 * s, 9 * s, 0, 7); ctx.fill();
  ctx.fillStyle = "#1c1636"; // hair bun
  ctx.beginPath(); ctx.arc(cx, baseY - 86 * s, 5.5 * s, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(cx, baseY - 80 * s, 9.5 * s, Math.PI, 0); ctx.fill();
  if (hat) {
    ctx.fillStyle = "#c99a5c";
    ctx.beginPath(); ctx.ellipse(cx, baseY - 84 * s, 20 * s, 5 * s, 0, 0, 7); ctx.fill();
  }
}

function boat(ctx, cx, baseY, u, sailDown) {
  ctx.fillStyle = "#4a2f22";
  ctx.beginPath();
  ctx.moveTo(cx - 52 * u, baseY - 14 * u); ctx.lineTo(cx + 52 * u, baseY - 14 * u);
  ctx.lineTo(cx + 36 * u, baseY + 6 * u); ctx.lineTo(cx - 36 * u, baseY + 6 * u);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#2c1c14"; ctx.lineWidth = 4 * u;
  ctx.beginPath(); ctx.moveTo(cx, baseY - 14 * u); ctx.lineTo(cx, baseY - 84 * u); ctx.stroke();
  if (sailDown) {
    ctx.fillStyle = "#e8dcc0"; ctx.fillRect(cx - 4 * u, baseY - 30 * u, 34 * u, 10 * u);
  } else {
    ctx.fillStyle = "#f4e9d2";
    ctx.beginPath();
    ctx.moveTo(cx + 3 * u, baseY - 82 * u);
    ctx.quadraticCurveTo(cx + 44 * u, baseY - 52 * u, cx + 3 * u, baseY - 20 * u);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(138,90,43,.6)"; ctx.lineWidth = 1.6 * u;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(cx + 3 * u, baseY - (82 - i * 15) * u);
      ctx.lineTo(cx + (34 - i * 6) * u, baseY - (70 - i * 13) * u); ctx.stroke();
    }
  }
  lantern(ctx, cx - 42 * u, baseY - 34 * u, 9 * u, "#ffb84d");
}
