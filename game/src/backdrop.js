// GOBBLE DASH — backdrop.js: one distinct, layered backdrop per stage.
// One job: everything BEHIND the ground line (sky/wall, far + mid layers).
// Deterministic: driven only by g.distance and g.time (no RNG), so ?shot= frames stay stable.
import { W, GROUND_Y } from './config.js';
import { ink } from './art.js';

// wrap a scrolling x: item i of `period` spacing, parallax speed `sp`
function sx(i, period, d, sp, total, margin = 200) {
  return ((i * period - d * sp) % total + total) % total - margin;
}

function skyGlow(ctx, st, sunX, sunY, r) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, st.sky[0]); sky.addColorStop(1, st.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, GROUND_Y + 2);
  const g = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, r * 4.2);
  g.addColorStop(0, 'rgba(255,240,190,0.95)'); g.addColorStop(0.35, 'rgba(255,214,130,0.45)'); g.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, GROUND_Y);
  ctx.beginPath(); ctx.arc(sunX, sunY, r, 0, Math.PI * 2); ctx.fillStyle = '#FFE9A8'; ctx.fill(); ink(ctx, 3); ctx.stroke();
  ctx.beginPath(); ctx.arc(sunX, sunY, r * 0.65, 0, Math.PI * 2); ctx.fillStyle = '#FFD166'; ctx.fill();
}

function clouds(ctx, d, alpha = 0.85) {
  ctx.fillStyle = `rgba(251,247,236,${alpha})`;
  for (let i = 0; i < 4; i++) {
    const cx = sx(i, 340, d, 6, 1500, 110), cy = 70 + i * 38;
    ctx.beginPath(); ctx.ellipse(cx, cy, 62, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 34, cy + 6, 44, 14, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function hills(ctx, d, sp, base, amp, color, phase = 0) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= W + 40; x += 40) ctx.lineTo(x, GROUND_Y - base - Math.sin((x + d * sp) * 0.005 + phase) * amp - Math.sin((x + d * sp) * 0.013 + phase) * amp * 0.35);
  ctx.lineTo(W + 40, GROUND_Y); ctx.closePath(); ctx.fill();
}

function stalk(ctx, x, h, col, lean) {
  ctx.strokeStyle = col; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, GROUND_Y); ctx.quadraticCurveTo(x + lean, GROUND_Y - h * 0.5, x + lean * 1.6, GROUND_Y - h); ctx.stroke();
  ctx.lineWidth = 3;
  for (let k = 0; k < 3; k++) {
    const y = GROUND_Y - h * (0.3 + k * 0.22);
    ctx.beginPath(); ctx.moveTo(x + lean * (0.5 + k * 0.3), y); ctx.quadraticCurveTo(x + 22, y - 18, x + 40, y + 6 + k * 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + lean * (0.5 + k * 0.3), y); ctx.quadraticCurveTo(x - 22, y - 18, x - 40, y + 6 + k * 3); ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(x + lean * 1.2, GROUND_Y - h * 0.62, 7, 17, 0.25, 0, Math.PI * 2);
  ctx.fillStyle = '#F7C948'; ctx.fill(); ink(ctx, 2); ctx.stroke();
}

function bigTree(ctx, x, s, trunk, leaf1, leaf2, apples) {
  ctx.save(); ctx.translate(x, GROUND_Y);
  ctx.beginPath(); ctx.moveTo(-14 * s, 0); ctx.lineTo(-9 * s, -100 * s); ctx.lineTo(9 * s, -100 * s); ctx.lineTo(14 * s, 0); ctx.closePath();
  ctx.fillStyle = trunk; ctx.fill(); ink(ctx, 3); ctx.stroke();
  const blobs = [[0, -150, 62], [-48, -122, 44], [48, -122, 46], [-20, -176, 40], [26, -172, 38]];
  blobs.forEach(([bx, by, r], i) => { ctx.beginPath(); ctx.arc(bx * s, by * s, r * s, 0, Math.PI * 2); ctx.fillStyle = i % 2 ? leaf1 : leaf2; ctx.fill(); ink(ctx, 3); ctx.stroke(); });
  if (apples) [[-30, -140], [20, -170], [44, -126], [-52, -112], [4, -112]].forEach(([ax, ay]) => {
    ctx.beginPath(); ctx.arc(ax * s, ay * s, 8 * s, 0, Math.PI * 2); ctx.fillStyle = '#D64545'; ctx.fill(); ink(ctx, 2); ctx.stroke();
  });
  ctx.restore();
}

function barnFar(ctx, x, s) {
  ctx.save(); ctx.translate(x, GROUND_Y);
  ctx.beginPath(); ctx.moveTo(-90 * s, 0); ctx.lineTo(-90 * s, -110 * s); ctx.lineTo(0, -168 * s); ctx.lineTo(90 * s, -110 * s); ctx.lineTo(90 * s, 0); ctx.closePath();
  ctx.fillStyle = '#A63A22'; ctx.fill(); ink(ctx, 3.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-90 * s, -110 * s); ctx.lineTo(0, -168 * s); ctx.lineTo(90 * s, -110 * s); ctx.lineTo(72 * s, -100 * s); ctx.lineTo(0, -146 * s); ctx.lineTo(-72 * s, -100 * s); ctx.closePath();
  ctx.fillStyle = '#6E2616'; ctx.fill();
  ctx.beginPath(); ctx.rect(-30 * s, -76 * s, 60 * s, 76 * s); ctx.fillStyle = '#5B2A18'; ctx.fill(); ink(ctx, 3); ctx.stroke();
  ctx.strokeStyle = '#F6F2E9'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-30 * s, -76 * s); ctx.lineTo(30 * s, 0); ctx.moveTo(30 * s, -76 * s); ctx.lineTo(-30 * s, 0); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -126 * s, 12 * s, 0, Math.PI * 2); ctx.fillStyle = '#FFD166'; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
  // silo
  ctx.beginPath(); ctx.roundRect(100 * s, -150 * s, 42 * s, 150 * s, 8 * s); ctx.fillStyle = '#C9C2B0'; ctx.fill(); ink(ctx, 3); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(121 * s, -150 * s, 21 * s, 14 * s, 0, Math.PI, 0); ctx.fillStyle = '#8A8574'; ctx.fill(); ink(ctx, 3); ctx.stroke();
  ctx.restore();
}

function fenceLine(ctx, d, sp, y, col) {
  ctx.strokeStyle = col; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, y - 26); ctx.lineTo(W, y - 26); ctx.moveTo(0, y - 12); ctx.lineTo(W, y - 12); ctx.stroke();
  for (let i = 0; i < 24; i++) { const x = sx(i, 70, d, sp, 1680, 40); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 34); ctx.stroke(); }
}

// ---------- STAGE 1 · FARMYARD ----------
function farmyard(ctx, g, st) {
  const d = g.distance;
  skyGlow(ctx, st, 1010, 150, 52); clouds(ctx, d);
  hills(ctx, d, 3, 60, 28, 'rgba(122,154,74,0.55)', 0.6);
  barnFar(ctx, sx(0, 900, d, 14, 1800, 200), 1.15);
  hills(ctx, d, 7, 22, 16, 'rgba(91,122,58,0.8)', 2);
  fenceLine(ctx, d, 26, GROUND_Y - 4, '#6B4423');
  for (let i = 0; i < 3; i++) bigTree(ctx, sx(i, 520, d, 20, 1560, 160) + 120, 0.95, '#6B4423', '#D96A35', '#C4532E', false);
}

// ---------- STAGE 2 · BARN (interior planks) ----------
function barn(ctx, g, st) {
  const d = g.distance;
  const wall = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  wall.addColorStop(0, '#6E3F20'); wall.addColorStop(1, '#A66B35');
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, GROUND_Y + 2);
  ctx.strokeStyle = 'rgba(40,20,10,0.45)'; ctx.lineWidth = 3;
  for (let i = 0; i < 24; i++) { const x = sx(i, 64, d, 10, 1536, 40); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, GROUND_Y); ctx.stroke(); }
  // cross beams
  ctx.fillStyle = '#4A2A14'; ctx.fillRect(0, 118, W, 18); ctx.fillRect(0, 330, W, 16);
  // loft windows with light shafts
  for (let i = 0; i < 3; i++) {
    const x = sx(i, 520, d, 16, 1560, 200) + 120;
    const sh = ctx.createLinearGradient(x, 150, x - 160, GROUND_Y);
    sh.addColorStop(0, 'rgba(255,226,150,0.55)'); sh.addColorStop(1, 'rgba(255,226,150,0)');
    ctx.fillStyle = sh; ctx.beginPath(); ctx.moveTo(x - 50, 160); ctx.lineTo(x + 50, 160); ctx.lineTo(x - 90, GROUND_Y); ctx.lineTo(x - 330, GROUND_Y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#F2C268'; ctx.fillRect(x - 54, 150, 108, 120); ink(ctx, 4); ctx.strokeRect(x - 54, 150, 108, 120);
    ctx.beginPath(); ctx.moveTo(x, 150); ctx.lineTo(x, 270); ctx.moveTo(x - 54, 210); ctx.lineTo(x + 54, 210); ctx.stroke();
  }
  // hanging lanterns
  for (let i = 0; i < 4; i++) {
    const x = sx(i, 400, d, 12, 1600, 100) + 60, sw = Math.sin(g.time * 1.6 + i) * 6;
    ctx.strokeStyle = '#2B1A0E'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 136); ctx.lineTo(x + sw, 190); ctx.stroke();
    const lg = ctx.createRadialGradient(x + sw, 206, 4, x + sw, 206, 70);
    lg.addColorStop(0, 'rgba(255,214,120,0.8)'); lg.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = lg; ctx.fillRect(x - 80, 130, 170, 150);
    ctx.beginPath(); ctx.roundRect(x + sw - 12, 190, 24, 30, 5); ctx.fillStyle = '#FFD166'; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
  }
  // hay bales
  for (let i = 0; i < 5; i++) {
    const x = sx(i, 330, d, 22, 1650, 120);
    ctx.fillStyle = '#E3B54E'; ctx.beginPath(); ctx.roundRect(x - 44, GROUND_Y - 62, 88, 62, 6); ctx.fill(); ink(ctx, 3); ctx.stroke();
    ctx.strokeStyle = '#8A6A22'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 14, GROUND_Y - 62); ctx.lineTo(x - 14, GROUND_Y); ctx.moveTo(x + 14, GROUND_Y - 62); ctx.lineTo(x + 14, GROUND_Y); ctx.stroke();
  }
}

// ---------- STAGE 3 · CORNFIELD ----------
function cornfield(ctx, g, st) {
  const d = g.distance;
  skyGlow(ctx, st, 240, 180, 44); clouds(ctx, d, 0.6);
  hills(ctx, d, 3, 70, 22, 'rgba(201,162,39,0.5)', 1.2);
  for (let i = 0; i < 26; i++) stalk(ctx, sx(i, 64, d, 14, 1664, 40), 170 + (i % 4) * 14, '#9C8A22', (i % 3 - 1) * 8);
  for (let i = 0; i < 18; i++) stalk(ctx, sx(i, 96, d, 30, 1728, 60) + 20, 230 + (i % 3) * 22, '#C9A227', (i % 3 - 1) * 12);
  // golden haze
  const hz = ctx.createLinearGradient(0, GROUND_Y - 140, 0, GROUND_Y);
  hz.addColorStop(0, 'rgba(247,201,72,0)'); hz.addColorStop(1, 'rgba(247,201,72,0.32)');
  ctx.fillStyle = hz; ctx.fillRect(0, GROUND_Y - 140, W, 140);
}

// ---------- STAGE 4 · ORCHARD ----------
function orchard(ctx, g, st) {
  const d = g.distance;
  skyGlow(ctx, st, 960, 170, 46); clouds(ctx, d, 0.7);
  hills(ctx, d, 3, 66, 26, 'rgba(110,143,62,0.55)', 0.2);
  for (let i = 0; i < 6; i++) bigTree(ctx, sx(i, 300, d, 12, 1800, 120), 0.7, '#5B3A1E', '#7BA04A', '#6E8F3E', true);
  hills(ctx, d, 6, 16, 12, 'rgba(91,122,58,0.85)', 1);
  for (let i = 0; i < 4; i++) bigTree(ctx, sx(i, 470, d, 24, 1880, 150) + 90, 1.05, '#6B4423', '#8FB653', '#7BA04A', true);
  // drifting leaves
  for (let i = 0; i < 16; i++) {
    const t = g.time, x = ((i * 83 - t * 70 - d * 10) % W + W) % W, y = ((i * 47 + t * 40) % (GROUND_Y - 60));
    ctx.fillStyle = i % 2 ? 'rgba(232,118,43,0.8)' : 'rgba(196,83,46,0.8)';
    ctx.beginPath(); ctx.ellipse(x, y + 30, 6, 3, t + i, 0, Math.PI * 2); ctx.fill();
  }
}

// ---------- STAGE 5 · CREEK CROSSING ----------
function creek(ctx, g, st) {
  const d = g.distance, t = g.time;
  skyGlow(ctx, st, 300, 160, 42); clouds(ctx, d, 0.7);
  hills(ctx, d, 3, 110, 34, 'rgba(94,138,90,0.55)', 0.9);
  hills(ctx, d, 6, 70, 18, 'rgba(70,110,70,0.8)', 2.1);
  // water band
  const wy = GROUND_Y - 78;
  const wg = ctx.createLinearGradient(0, wy, 0, GROUND_Y);
  wg.addColorStop(0, '#6FB3C9'); wg.addColorStop(1, '#3E7FA3');
  ctx.fillStyle = wg; ctx.fillRect(0, wy, W, 78);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3;
  for (let i = 0; i < 18; i++) {
    const x = ((i * 90 - d * 18) % 1620 + 1620) % 1620 - 60, y = wy + 14 + (i % 4) * 16 + Math.sin(t * 3 + i) * 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 14, y - 6, x + 28, y); ctx.stroke();
  }
  ctx.strokeStyle = '#1C1917'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, wy); ctx.lineTo(W, wy); ctx.stroke();
  // willows on the far bank
  for (let i = 0; i < 3; i++) {
    const x = sx(i, 520, d, 14, 1560, 120) + 80;
    ctx.strokeStyle = '#4C7A3A'; ctx.lineWidth = 4;
    for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(x, wy - 120); ctx.quadraticCurveTo(x + k * 18, wy - 90, x + k * 22 + Math.sin(t * 1.4 + k) * 4, wy - 10); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(x, wy); ctx.lineTo(x, wy - 124); ctx.strokeStyle = '#5B3A1E'; ctx.lineWidth = 9; ctx.stroke();
  }
}

// ---------- STAGE 6 · FARMHOUSE KITCHEN (interior) ----------
function kitchen(ctx, g) {
  const d = g.distance, t = g.time;
  // wallpaper
  const wp = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  wp.addColorStop(0, '#F1DDB0'); wp.addColorStop(1, '#DFB87C');
  ctx.fillStyle = wp; ctx.fillRect(0, 0, W, GROUND_Y + 2);
  ctx.fillStyle = 'rgba(196,83,46,0.12)';
  for (let i = 0; i < 24; i++) ctx.fillRect(sx(i, 60, d, 8, 1440, 30), 0, 22, 330);
  // window + shelf + hanging pots share one repeating unit so nothing collides
  ctx.fillStyle = '#4A4A52'; ctx.fillRect(0, 96, W, 6);
  for (let i = 0; i < 3; i++) {
    const x = sx(i, 600, d, 12, 1800, 240) + 200, cols = ['#C4532E', '#5B7A3A', '#F2A93B', '#7A9AC9'];
    // window
    const wg = ctx.createLinearGradient(0, 150, 0, 290);
    wg.addColorStop(0, '#3E4A7A'); wg.addColorStop(0.6, '#D98A52'); wg.addColorStop(1, '#F5C26B');
    ctx.fillStyle = wg; ctx.fillRect(x - 64, 150, 128, 140); ink(ctx, 5); ctx.strokeRect(x - 64, 150, 128, 140);
    ctx.beginPath(); ctx.moveTo(x, 150); ctx.lineTo(x, 290); ctx.moveTo(x - 64, 220); ctx.lineTo(x + 64, 220); ctx.stroke();
    ctx.fillStyle = '#C4532E';
    ctx.beginPath(); ctx.moveTo(x - 74, 142); ctx.lineTo(x - 54, 142); ctx.quadraticCurveTo(x - 40, 220, x - 56, 300); ctx.lineTo(x - 76, 300); ctx.quadraticCurveTo(x - 66, 220, x - 74, 142); ctx.fill(); ink(ctx, 2.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 74, 142); ctx.lineTo(x + 54, 142); ctx.quadraticCurveTo(x + 40, 220, x + 56, 300); ctx.lineTo(x + 76, 300); ctx.quadraticCurveTo(x + 66, 220, x + 74, 142); ctx.fill(); ink(ctx, 2.5); ctx.stroke();
    // shelf + jars
    const sxx = x + 290;
    ctx.fillStyle = '#6B4423'; ctx.fillRect(sxx - 100, 318, 200, 12); ink(ctx, 3); ctx.strokeRect(sxx - 100, 318, 200, 12);
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.roundRect(sxx - 88 + k * 46, 276, 34, 42, 6); ctx.fillStyle = cols[k]; ctx.fill(); ink(ctx, 2.5); ctx.stroke(); ctx.fillStyle = '#4A4A52'; ctx.fillRect(sxx - 86 + k * 46, 270, 30, 8); }
    // hanging pots above the shelf
    for (let k = 0; k < 2; k++) {
      const px = sxx - 50 + k * 100, sw = Math.sin(t * 2.2 + i * 1.7 + k) * 3;
      ctx.strokeStyle = '#2B2B33'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, 102); ctx.lineTo(px + sw, 140); ctx.stroke();
      ctx.save(); ctx.translate(px + sw, 140);
      if (k === 0) { ctx.beginPath(); ctx.arc(0, 28, 28, 0, Math.PI * 2); ctx.fillStyle = '#4A4A52'; ctx.fill(); ink(ctx, 3); ctx.stroke(); ctx.fillStyle = '#2B2B33'; ctx.fillRect(-4, 56, 8, 40); }
      else { ctx.beginPath(); ctx.roundRect(-28, 0, 56, 44, 6); ctx.fillStyle = '#B9B4A8'; ctx.fill(); ink(ctx, 3); ctx.stroke(); }
      ctx.restore();
    }
  }
  // teal tile backsplash
  const ty = 350, th = GROUND_Y - 120 - ty;
  ctx.fillStyle = '#E9F2EC'; ctx.fillRect(0, ty, W, th);
  ctx.fillStyle = '#5E9C9A';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 36; c++) {
    const x = ((c * 48 - d * 20) % 1728 + 1728) % 1728 - 48;
    if ((r + c) % 2 === 0) ctx.fillRect(x, ty + r * 48, 48, 48);
  }
  ctx.strokeStyle = 'rgba(28,25,23,0.35)'; ctx.lineWidth = 1.5;
  for (let r = 0; r <= 4; r++) { ctx.beginPath(); ctx.moveTo(0, ty + r * 48); ctx.lineTo(W, ty + r * 48); ctx.stroke(); }
  // counter top + cabinets
  const cy = GROUND_Y - 120;
  ctx.fillStyle = '#7A4A28'; ctx.fillRect(0, cy, W, 14); ink(ctx, 3); ctx.strokeRect(-2, cy, W + 4, 14);
  ctx.fillStyle = '#9C6A3C'; ctx.fillRect(0, cy + 14, W, 106);
  for (let i = 0; i < 14; i++) {
    const x = sx(i, 140, d, 24, 1960, 60);
    ctx.fillStyle = '#B5824A'; ctx.beginPath(); ctx.roundRect(x, cy + 22, 120, 88, 5); ctx.fill(); ink(ctx, 2.5); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 100, cy + 60, 4, 0, Math.PI * 2); ctx.fillStyle = '#FFD166'; ctx.fill();
  }
  // pies with steam on the counter
  for (let i = 0; i < 3; i++) {
    const x = sx(i, 520, d, 24, 1560, 100) + 200;
    ctx.beginPath(); ctx.ellipse(x, cy - 2, 36, 10, 0, 0, Math.PI * 2); ctx.fillStyle = '#E3B54E'; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, cy - 10, 30, 8, 0, 0, Math.PI * 2); ctx.fillStyle = '#E8762B'; ctx.fill(); ink(ctx, 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x - 12 + k * 12 + Math.sin(t * 2 + k) * 3, cy - 30 - ((t * 24 + k * 14) % 36), 5, 0, Math.PI * 2); ctx.fill(); }
  }
}

export function kitchenFloor(ctx, g) {
  const d = g.distance;
  ctx.fillStyle = '#E8D9B5'; ctx.fillRect(0, GROUND_Y, W, 720 - GROUND_Y);
  ctx.fillStyle = '#B5533C';
  const rows = 4, rh = (720 - GROUND_Y) / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < 30; c++) {
    const x = ((c * 72 - d * 10) % 2160 + 2160) % 2160 - 72;
    if ((r + c) % 2 === 0) ctx.fillRect(x, GROUND_Y + r * rh, 72, rh);
  }
  ctx.strokeStyle = '#1C1917'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, GROUND_Y); ctx.lineTo(W, GROUND_Y); ctx.stroke();
}

// ---------- STAGE 7 · FREEDOM ROAD ----------
function freedom(ctx, g, st) {
  const d = g.distance, t = g.time;
  skyGlow(ctx, st, 900, 210, 58); clouds(ctx, d, 0.8);
  // far mountains
  ctx.fillStyle = 'rgba(122,154,201,0.7)';
  ctx.beginPath(); ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= W + 60; x += 60) ctx.lineTo(x, GROUND_Y - 150 - Math.abs(Math.sin((x + d * 2) * 0.006)) * 140);
  ctx.lineTo(W + 60, GROUND_Y); ctx.closePath(); ctx.fill();
  hills(ctx, d, 5, 54, 24, 'rgba(91,122,58,0.7)', 1.4);
  // signposts
  for (let i = 0; i < 3; i++) {
    const x = sx(i, 600, d, 24, 1800, 120) + 100;
    ctx.fillStyle = '#6B4423'; ctx.fillRect(x - 5, GROUND_Y - 120, 10, 120); ink(ctx, 2.5); ctx.strokeRect(x - 5, GROUND_Y - 120, 10, 120);
    ctx.beginPath(); ctx.moveTo(x - 80, GROUND_Y - 108); ctx.lineTo(x + 40, GROUND_Y - 108); ctx.lineTo(x + 62, GROUND_Y - 90); ctx.lineTo(x + 40, GROUND_Y - 72); ctx.lineTo(x - 80, GROUND_Y - 72); ctx.closePath();
    ctx.fillStyle = '#F6F2E9'; ctx.fill(); ink(ctx, 3); ctx.stroke();
    ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#1A2234'; ctx.fillText('FREEDOM →', x - 16, GROUND_Y - 84);
  }
  // birds
  ctx.strokeStyle = '#1C1917'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const x = ((i * 190 + t * 60) % (W + 100)) - 50, y = 120 + (i % 3) * 36 + Math.sin(t * 3 + i) * 6, f = Math.sin(t * 9 + i) * 6;
    ctx.beginPath(); ctx.moveTo(x - 12, y + f); ctx.quadraticCurveTo(x - 4, y - 8, x, y); ctx.quadraticCurveTo(x + 4, y - 8, x + 12, y + f); ctx.stroke();
  }
}

export function drawBackdrop(ctx, g, st) {
  switch (g.stage) {
    case 1: return farmyard(ctx, g, st);
    case 2: return barn(ctx, g, st);
    case 3: return cornfield(ctx, g, st);
    case 4: return orchard(ctx, g, st);
    case 5: return creek(ctx, g, st);
    case 6: return kitchen(ctx, g);
    default: return freedom(ctx, g, st);
  }
}
