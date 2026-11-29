// GOBBLE DASH — art.js: ink-outlined drawing primitives (2-3px #1C1917 outline,
// base + shadow + highlight). Every game object is drawn from these, never flat fills.
import { PALETTE as P } from './config.js';

export function ink(ctx, w = 2.5) {
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = w;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}

// Warning pill — v2 readability standard: dark navy #141B2D text on a bright
// cream #FFF6E5 pill with a thick dark border, sharp at 300px. Every warning
// banner / callout in the game goes through this helper, never bare text.
export function warningPill(ctx, text, cx, cy, px = 20) {
  ctx.save();
  ctx.font = `bold ${px}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 28;
  const h = px * 1.5;
  ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2);
  ctx.fillStyle = '#FFF6E5'; ctx.fill();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#141B2D';
  ctx.fillText(text, cx, cy + 1);
  ctx.restore();
}

export function blob(ctx, x, y, rx, ry, fill, shade, hi) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + rx * 0.15, y + ry * 0.35, rx * 0.72, ry * 0.55, 0, 0, Math.PI * 2);
  ctx.fillStyle = shade; ctx.fill();
  ctx.beginPath(); ctx.ellipse(x - rx * 0.3, y - ry * 0.35, rx * 0.34, ry * 0.26, 0, 0, Math.PI * 2);
  ctx.fillStyle = hi; ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ink(ctx); ctx.stroke();
}

// --- TURKEY (1.5-1.8x scale, reads at 300px: brown body, red wattle, fanned tail) ---
// mood: 'panic' (wide eye, raised brow, open beak — cornered), 'smug'
// (half-lidded eye, smile — escaping), 'normal'.
export function drawTurkey(ctx, x, y, s, opts = {}) {
  const { run = 0, sliding = false, hidden = false, dashing = false, blink = false, mood = 'normal' } = opts;
  ctx.save();
  ctx.translate(x, y);
  if (hidden) ctx.globalAlpha = 0.25;
  // ground ring — glowing amber ring under the bird
  ctx.beginPath(); ctx.ellipse(0, 6, 46 * s, 10 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(242,169,59,0.35)'; ctx.fill();
  ctx.strokeStyle = P.amber; ctx.lineWidth = 2; ctx.stroke();
  const bob = sliding ? 0 : Math.sin(run * 10) * 3 * s;
  ctx.translate(0, bob);
  if (dashing) { // speed lines
    ctx.strokeStyle = 'rgba(255,209,102,0.9)'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(-58 * s, (-14 + i * 14) * s); ctx.lineTo(-84 * s, (-14 + i * 14) * s); ctx.stroke();
    }
  }
  if (sliding) {
    // low crouch: body stretched forward
    blob(ctx, 0, -14 * s, 40 * s, 16 * s, '#8A5A2E', '#6B4423', '#B98A4E');
    blob(ctx, 34 * s, -26 * s, 13 * s, 12 * s, '#8A5A2E', '#6B4423', '#B98A4E'); // head low
    ctx.fillStyle = P.red; ctx.beginPath(); ctx.arc(44 * s, -18 * s, 5 * s, 0, Math.PI * 2); ctx.fill(); ink(ctx, 2); ctx.stroke();
    ctx.restore(); return;
  }
  // fanned tail — 5 feathers
  const tailCols = ['#C4532E', '#F2A93B', '#8A5A2E', '#D64545', '#B98A4E'];
  for (let i = -2; i <= 2; i++) {
    const ang = -Math.PI / 2 + i * 0.42;
    ctx.save(); ctx.translate(-26 * s, -26 * s); ctx.rotate(ang + Math.PI / 2);
    ctx.beginPath(); ctx.ellipse(0, -26 * s, 9 * s, 26 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = tailCols[i + 2]; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -40 * s, 4 * s, 9 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = P.gold; ctx.fill();
    ctx.restore();
  }
  // body
  blob(ctx, 0, -22 * s, 30 * s, 26 * s, '#8A5A2E', '#6B4423', '#B98A4E');
  // wing
  ctx.beginPath(); ctx.ellipse(-4 * s, -20 * s, 18 * s, 12 * s, -0.5 + Math.sin(run * 10) * 0.25, 0, Math.PI * 2);
  ctx.fillStyle = '#A9703A'; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
  // neck + head
  ctx.beginPath(); ctx.ellipse(24 * s, -46 * s, 8 * s, 16 * s, 0.25, 0, Math.PI * 2);
  ctx.fillStyle = '#C98A5A'; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(28 * s, -62 * s, 13 * s, 0, Math.PI * 2);
  ctx.fillStyle = '#D9A06B'; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
  // beak
  ctx.beginPath(); ctx.moveTo(38 * s, -64 * s); ctx.lineTo(52 * s, -59 * s); ctx.lineTo(38 * s, -55 * s); ctx.closePath();
  ctx.fillStyle = P.amber; ctx.fill(); ink(ctx, 2); ctx.stroke();
  // wattle (red, unmistakable)
  ctx.beginPath(); ctx.ellipse(36 * s, -50 * s, 5 * s, 9 * s, 0.3, 0, Math.PI * 2);
  ctx.fillStyle = P.red; ctx.fill(); ink(ctx, 2); ctx.stroke();
  // eye — mood changes the face: panic when cornered, smug when escaping
  if (!blink) {
    if (mood === 'panic') {
      ctx.beginPath(); ctx.arc(30 * s, -65 * s, 4.6 * s, 0, Math.PI * 2);
      ctx.fillStyle = '#fff'; ctx.fill(); ink(ctx, 1.5); ctx.stroke();
      ctx.beginPath(); ctx.arc(31 * s, -65 * s, 1.4 * s, 0, Math.PI * 2); ctx.fillStyle = P.ink; ctx.fill();
      // raised brow
      ctx.strokeStyle = P.ink; ctx.lineWidth = 2.5 * s;
      ctx.beginPath(); ctx.moveTo(22 * s, -76 * s); ctx.lineTo(32 * s, -80 * s); ctx.stroke();
      // open beak: lower jaw dropped
      ctx.beginPath(); ctx.moveTo(38 * s, -56 * s); ctx.lineTo(52 * s, -50 * s); ctx.lineTo(38 * s, -48 * s); ctx.closePath();
      ctx.fillStyle = '#8A5A2E'; ctx.fill(); ink(ctx, 2); ctx.stroke();
    } else if (mood === 'smug') {
      // half-lidded eye + smile
      ctx.strokeStyle = P.ink; ctx.lineWidth = 2.5 * s;
      ctx.beginPath(); ctx.arc(30 * s, -65 * s, 4 * s, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(38 * s, -52 * s); ctx.quadraticCurveTo(44 * s, -48 * s, 50 * s, -54 * s); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(30 * s, -65 * s, 3.2 * s, 0, Math.PI * 2);
      ctx.fillStyle = '#fff'; ctx.fill(); ink(ctx, 1.5); ctx.stroke();
      ctx.beginPath(); ctx.arc(31 * s, -65 * s, 1.6 * s, 0, Math.PI * 2); ctx.fillStyle = P.ink; ctx.fill();
    }
  }
  // legs — running
  const legSwing = Math.sin(run * 10) * 10 * s;
  ctx.strokeStyle = P.ink; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.moveTo(-6 * s, 0); ctx.lineTo(-6 * s + legSwing, 8 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8 * s, 0); ctx.lineTo(8 * s - legSwing, 8 * s); ctx.stroke();
  ctx.restore();
}

// --- FARMER (overalls, straw hat, red shirt, apron, carving knife) ---
// Small hand knife: grip at the origin, blade up; rotate to aim it.
function handKnife(ctx, x, y, ang) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(6, -6); ctx.lineTo(0, 0); ctx.lineTo(-6, -6); ctx.closePath();
  ctx.fillStyle = '#D9DEE8'; ctx.fill(); ink(ctx, 2); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-4, 0, 8, 14, 3);
  ctx.fillStyle = '#5B3A1E'; ctx.fill(); ink(ctx, 2); ctx.stroke();
  ctx.restore();
}

export function drawFarmer(ctx, x, y, s, opts = {}) {
  const { run = 0, phase = 'chase', throwing = false } = opts;
  ctx.save(); ctx.translate(x, y);
  const bob = Math.abs(Math.sin(run * 9)) * -4 * s;
  ctx.translate(0, bob);
  // legs
  const swing = Math.sin(run * 9) * 12 * s;
  ctx.strokeStyle = '#2E4A6B'; ctx.lineWidth = 9 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4 * s, -34 * s); ctx.lineTo(-4 * s + swing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6 * s, -34 * s); ctx.lineTo(6 * s - swing, 0); ctx.stroke();
  // overalls body
  ctx.beginPath(); ctx.roundRect(-16 * s, -78 * s, 34 * s, 48 * s, 8 * s);
  ctx.fillStyle = '#3A5A8A'; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
  ctx.fillStyle = '#2E4A6B'; ctx.fillRect(-16 * s, -52 * s, 34 * s, 10 * s);
  // apron (cream, with a pocket) — the carving farmer, not just a chaser
  ctx.beginPath(); ctx.roundRect(-13 * s, -72 * s, 28 * s, 42 * s, 6 * s);
  ctx.fillStyle = '#F6F2E9'; ctx.fill(); ink(ctx, 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(28,25,23,0.5)'; ctx.lineWidth = 1.5 * s;
  ctx.beginPath(); ctx.moveTo(-6 * s, -48 * s); ctx.lineTo(8 * s, -48 * s); ctx.lineTo(8 * s, -36 * s); ctx.lineTo(-6 * s, -36 * s); ctx.closePath(); ctx.stroke();
  // red shirt arms — the carving knife stays in his hand either way
  ctx.strokeStyle = P.red; ctx.lineWidth = 10 * s;
  const armSwing = Math.sin(run * 9) * 10 * s;
  ctx.beginPath(); ctx.moveTo(-14 * s, -70 * s); ctx.lineTo(-26 * s, -44 * s + armSwing); ctx.stroke();
  if (throwing) {
    ctx.beginPath(); ctx.moveTo(16 * s, -70 * s); ctx.lineTo(38 * s, -92 * s); ctx.stroke();
    handKnife(ctx, 38 * s, -92 * s, -0.5); // knife raised, ready to carve
  } else {
    ctx.beginPath(); ctx.moveTo(16 * s, -70 * s); ctx.lineTo(28 * s, -44 * s - armSwing); ctx.stroke();
    handKnife(ctx, 28 * s, -44 * s - armSwing, 2.6); // knife held low at his side
  }
  // head + beard
  ctx.beginPath(); ctx.arc(2 * s, -92 * s, 14 * s, 0, Math.PI * 2);
  ctx.fillStyle = '#E8B98A'; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(2 * s, -82 * s, 11 * s, 0, Math.PI);
  ctx.fillStyle = '#E8E0D0'; ctx.fill();
  // straw hat
  ctx.beginPath(); ctx.ellipse(2 * s, -100 * s, 24 * s, 7 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = P.corn; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(2 * s, -104 * s, 13 * s, 8 * s, 0, Math.PI, 0);
  ctx.fillStyle = P.corn; ctx.fill(); ink(ctx, 2); ctx.stroke();
  // angry eyes
  ctx.fillStyle = P.ink;
  ctx.fillRect(-4 * s, -96 * s, 4 * s, 3 * s); ctx.fillRect(8 * s, -96 * s, 4 * s, 3 * s);
  // NOTE: the phase badge is NOT drawn here — render.js draws it on the
  // TOPMOST layer above the farmer's head, so banners/particles never cover it.
  ctx.restore();
}

// --- OVEN (kitchen finale: black iron oven, fire mouth, chimney) ---
export function drawOven(ctx, x, y, s, blasting = false, t = 0) {
  ctx.save(); ctx.translate(x, y);
  // glow
  const glow = ctx.createRadialGradient(0, -40 * s, 10, 0, -40 * s, 120 * s);
  glow.addColorStop(0, blasting ? 'rgba(255,120,30,0.55)' : 'rgba(255,140,40,0.25)');
  glow.addColorStop(1, 'rgba(255,120,30,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, -40 * s, 120 * s, 0, Math.PI * 2); ctx.fill();
  // chimney
  ctx.beginPath(); ctx.roundRect(-12 * s, -150 * s, 24 * s, 40 * s, 4 * s);
  ctx.fillStyle = '#4A4A52'; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
  // body
  ctx.beginPath(); ctx.roundRect(-58 * s, -112 * s, 116 * s, 112 * s, 10 * s);
  ctx.fillStyle = '#2B2B33'; ctx.fill(); ink(ctx, 3); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-58 * s, -112 * s, 116 * s, 22 * s, 10 * s);
  ctx.fillStyle = '#3D3D47'; ctx.fill();
  // fire mouth
  const fl = blasting ? 1 : 0.55 + Math.sin(t * 6) * 0.15;
  ctx.beginPath(); ctx.roundRect(-40 * s, -78 * s, 80 * s, 52 * s, 8 * s);
  ctx.fillStyle = '#FF7A1A'; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -52 * s, 30 * s * fl, 18 * s * fl, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFD166'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -52 * s, 16 * s * fl, 10 * s * fl, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFF3C4'; ctx.fill();
  // blast jet to the left when firing
  if (blasting) {
    ctx.beginPath();
    ctx.moveTo(-40 * s, -70 * s);
    ctx.lineTo(-150 * s, -88 * s); ctx.lineTo(-150 * s, -30 * s); ctx.lineTo(-40 * s, -40 * s);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,122,26,0.85)'; ctx.fill(); ink(ctx, 2); ctx.stroke();
  }
  // knobs + label
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc((-24 + i * 24) * s, -100 * s, 5 * s, 0, Math.PI * 2); ctx.fillStyle = P.amber; ctx.fill(); ink(ctx, 2); ctx.stroke(); }
  ctx.font = `bold ${Math.round(13 * s)}px Georgia, serif`; ctx.textAlign = 'center';
  ctx.fillStyle = '#F6F2E9'; ctx.fillText('OVEN 450°F', 0, -14 * s);
  ctx.restore();
}

// --- CARVING KNIFE (falling, spinning, glinting) ---
export function drawKnife(ctx, x, y, s, rot = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  // blade
  ctx.beginPath(); ctx.moveTo(0, -34 * s); ctx.lineTo(10 * s, -6 * s); ctx.lineTo(0, 2 * s); ctx.lineTo(-10 * s, -6 * s); ctx.closePath();
  const g = ctx.createLinearGradient(-10 * s, 0, 10 * s, 0);
  g.addColorStop(0, '#D9DEE8'); g.addColorStop(0.5, '#FFFFFF'); g.addColorStop(1, '#9AA3B5');
  ctx.fillStyle = g; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
  // glint
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-4 * s, -26 * s); ctx.lineTo(2 * s, -10 * s); ctx.stroke();
  // handle
  ctx.beginPath(); ctx.roundRect(-6 * s, 2 * s, 12 * s, 22 * s, 4 * s);
  ctx.fillStyle = '#5B3A1E'; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
  ctx.restore();
  // whoosh sparkle
  if (t % 1 < 0.5) { ctx.fillStyle = 'rgba(255,209,102,0.9)'; ctx.beginPath(); ctx.arc(x + 14 * s, y - 20 * s, 3, 0, Math.PI * 2); ctx.fill(); }
}

// --- PUMPKIN (rolling, spiky stem) ---
export function drawPumpkin(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  blob(ctx, 0, 0, 26 * s, 22 * s, '#E8762B', '#C4532E', '#F2A93B');
  ctx.strokeStyle = '#C4532E'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, 12 * s, 22 * s, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -20 * s); ctx.quadraticCurveTo(6 * s, -32 * s, 12 * s, -30 * s);
  ctx.strokeStyle = '#5B7A3A'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = P.ink;
  ctx.beginPath(); ctx.arc(-8 * s, -4 * s, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(8 * s, -4 * s, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// --- FENCE ---
export function drawFence(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#8A6B3F';
  for (const dx of [-16, 16]) {
    ctx.beginPath(); ctx.roundRect(dx * s - 4 * s, -52 * s, 8 * s, 52 * s, 3 * s); ctx.fill(); ink(ctx, 2); ctx.stroke();
  }
  for (const ry of [-46, -26]) {
    ctx.beginPath(); ctx.roundRect(-30 * s, ry * s, 60 * s, 8 * s, 3 * s); ctx.fill(); ink(ctx, 2); ctx.stroke();
  }
  ctx.restore();
}

// --- CORN pickup + GOLDEN FEATHER ---
export function drawCorn(ctx, x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 4 + x) * 3);
  ctx.beginPath(); ctx.ellipse(0, 0, 11 * s, 18 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = P.corn; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
  ctx.strokeStyle = '#D9A520'; ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 6 * s, -14 * s); ctx.lineTo(i * 6 * s, 14 * s); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, 20 * s, 12 * s, 5 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#7A9A4A'; ctx.fill(); ink(ctx, 2); ctx.stroke();
  ctx.restore();
}

export function drawFeather(ctx, x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 3) * 5);
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 34 * s);
  g.addColorStop(0, 'rgba(255,209,102,0.7)'); g.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 34 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, 10 * s, 22 * s, 0.4, 0, Math.PI * 2);
  ctx.fillStyle = P.gold; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
  ctx.strokeStyle = '#B8860B'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-6 * s, 20 * s); ctx.lineTo(8 * s, -20 * s); ctx.stroke();
  ctx.restore();
}

// --- HAYSTACK (hide spot) ---
// pillDx/pillDy shift the 'HAY — press H' callout (hide shot: moved right +
// down so the farmer never covers its left tip).
export function drawHaystack(ctx, x, y, s, glow = false, pillDx = 0, pillDy = 0) {
  ctx.save(); ctx.translate(x, y);
  if (glow) {
    ctx.strokeStyle = P.gold; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.ellipse(0, -30 * s, 52 * s, 40 * s, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.beginPath(); ctx.moveTo(-46 * s, 0); ctx.quadraticCurveTo(-30 * s, -64 * s, 0, -66 * s);
  ctx.quadraticCurveTo(30 * s, -64 * s, 46 * s, 0); ctx.closePath();
  ctx.fillStyle = '#D9A94E'; ctx.fill(); ink(ctx, 3); ctx.stroke();
  ctx.strokeStyle = '#B8860B'; ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(i * 14 * s, -8 * s); ctx.quadraticCurveTo(i * 16 * s, -34 * s, i * 10 * s, -56 * s); ctx.stroke();
  }
  warningPill(ctx, 'HAY — press H', pillDx, -78 * s + pillDy, Math.round(12 * s));
  ctx.restore();
}

// --- MUD puddle ---
export function drawMud(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.ellipse(0, 0, 34 * s, 9 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#6B4A2E'; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-8 * s, -2 * s, 12 * s, 4 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#8A6242'; ctx.fill();
  ctx.restore();
}

// --- LASSO loop (farmer throw) ---
export function drawLasso(ctx, x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.ellipse(0, 0, 22 * s, 22 * s, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#C9A227'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, 14 * s, 14 * s, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#8A6B1E'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
