// GOBBLE DASH — render.js: draws the running world (sky, parallax farm, ground,
// hazards, pickups, turkey, farmer, oven, particles). One job: the play scene.
import { W, H, GROUND_Y, PALETTE as P, STAGES } from './config.js';
import { drawTurkey, drawFarmer, drawOven, drawKnife, drawPumpkin, drawFence, drawCorn, drawFeather, drawHaystack, drawMud, drawLasso, ink, warningPill } from './art.js';
import { drawOvenTelegraph } from './ovenTelegraph.js';
import { drawHiddenIndicator } from './hideSpotSystem.js';
import { drawBackdrop, kitchenFloor } from './backdrop.js';
import { shadow, knifeTrail, dust, speedLines, glow, embers, vignette } from './fx.js';
import { farmerX } from './farmer.js';

export function drawScene(ctx, g) {
  const st = STAGES[g.stage - 1];
  const t = g.time;
  ctx.save();
  if (g.shake > 0) ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);

  drawBackdrop(ctx, g, st);

  // ground band (light, so the turkey reads at 300px); stage 6 = kitchen floor
  if (g.stage === 6) kitchenFloor(ctx, g);
  else {
    ctx.fillStyle = st.ground; ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    ctx.fillStyle = 'rgba(246,242,233,0.16)'; ctx.fillRect(0, GROUND_Y, W, 10);
    ctx.strokeStyle = P.ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, GROUND_Y); ctx.lineTo(W, GROUND_Y); ctx.stroke();
  }
  // grass tufts + pebbles scrolling (skipped on stage 6 kitchen floor)
  if (g.stage !== 6) {
  ctx.strokeStyle = st.grass; ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const px = ((i * 97 - g.distance * 10) % 1400 + 1400) % 1400 - 60;
    const py = GROUND_Y + 26 + (i % 5) * 26;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 5, py - 10); ctx.moveTo(px + 4, py); ctx.lineTo(px + 8, py - 9); ctx.stroke();
  }
  }
  // distance ticks
  ctx.fillStyle = 'rgba(28,25,23,0.35)';
  for (let i = 0; i < 13; i++) {
    const px = ((i * 100 - g.distance * 10) % 1300 + 1300) % 1300 - 10;
    ctx.fillRect(px, GROUND_Y + 4, 3, 12);
  }

  // oven — stage 6 kitchen only: glow BEFORE the oven (else it looks pale), then oven, then embers
  if (g.stage === 6) {
    glow(ctx, 1170, GROUND_Y - 80, 340, '255,120,30', g.ovenActive || g.ovenTelegraphT > 0 ? 0.4 : 0.2);
    drawOven(ctx, 1170, GROUND_Y + 6, 1.55, g.ovenActive, t);
    embers(ctx, g);
  }

  // v3 hide shot: turkey wedged INSIDE the haystack — drawn BEFORE the
  // haystack so the hay covers the body and only head + tail peek out
  // (head above/right, tail above/left). Full alpha: the bird must read.
  if (g.turkey.hidden && g.hidePeek) {
    drawTurkey(ctx, g.hideHayX ?? 330, GROUND_Y, 2.05, { run: t, hidden: false, mood: 'panic' });
  }

  // pickups
  for (const p of g.pickups) {
    if (p.got || p.sx === undefined || p.sx < -60 || p.sx > W + 60) continue;
    if (p.kind === 'corn') drawCorn(ctx, p.sx, p.y, 1.35, t);
    else if (p.kind === 'feather') drawFeather(ctx, p.sx, p.y, 1, t);
    else if (p.kind === 'hay') drawHaystack(ctx, p.sx, GROUND_Y, 1, g.turkey.hidden || nearHay(g, p), g.hidePillDx || 0, g.hidePillDy || 0);
  }

  // hazards — v3: knives + pumpkins drawn bigger so threats read at 300px
  for (const h of g.hazards) {
    if (h.kind === 'knife') { knifeTrail(ctx, h); drawKnife(ctx, h.x, h.y, 1.5, h.rot, t); }
    else if (h.kind === 'pumpkin') drawPumpkin(ctx, h.x, h.y - 6, 1.35, h.rot);
    else if (h.kind === 'fence') drawFence(ctx, h.x, h.y, 1);
    else if (h.kind === 'mud') drawMud(ctx, h.x, h.y, 1);
    else if (h.kind === 'lasso') drawLasso(ctx, h.x, h.y, 1, t);
    else if (h.kind === 'oven') {
      // travelling fire-wave at head height — SLIDE under it
      ctx.save(); ctx.translate(h.x, GROUND_Y);
      const fg = ctx.createLinearGradient(0, -132, 0, -40);
      fg.addColorStop(0, '#FFD166'); fg.addColorStop(0.5, '#FF7A1A'); fg.addColorStop(1, '#D64545');
      ctx.beginPath();
      ctx.moveTo(-75, -40);
      for (let i = 0; i <= 6; i++) {
        const fx = -75 + i * 25;
        ctx.quadraticCurveTo(fx + 12, -132 - Math.sin(t * 9 + i) * 10, fx + 25, -40);
      }
      ctx.closePath(); ctx.fillStyle = fg; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
      ctx.restore();
    }
  }

  // farmer — v3 shot override (farmerShot) stages him big and in front for
  // the cover / hide shots; live play always uses farmerX(g) at 1.25.
  const fScale = g.farmerShot ? g.farmerShot.scale : 1.55;
  const fx = g.farmerShot ? g.farmerShot.x : farmerX(g);
  shadow(ctx, fx - 70, 80);
  drawFarmer(ctx, fx - 70, GROUND_Y, fScale, { run: t, phase: g.farmer.phase, throwing: g.farmer.throwT > 0 });

  // turkey — 2.05x scale (skipped in peek mode: already drawn
  // inside the haystack above). Panic face when the farmer corners him.
  const tk = g.turkey;
  const blink = tk.invulnT > 0 && Math.floor(t * 12) % 2 === 0;
  dust(ctx, g, tk);
  if (tk.dashT > 0) speedLines(ctx, g);
  if (!blink && !(tk.hidden && g.hidePeek)) {
    shadow(ctx, 330, 65);
    drawTurkey(ctx, 330, tk.y, 2.05, {
      run: t, sliding: tk.sliding, hidden: tk.hidden, dashing: tk.dashT > 0,
      mood: g.farmer.phase === 'corner' ? 'panic' : 'normal',
    });
  }

  // particles
  for (const pt of g.particles) {
    ctx.globalAlpha = Math.max(0, pt.life * 2);
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // vignette just before the floating score texts (stronger in the kitchen)
  vignette(ctx, g.stage === 6 ? 0.5 : 0.34);

  // floating score texts
  ctx.textAlign = 'center';
  for (const f of g.floats) {
    ctx.globalAlpha = Math.min(1, f.life);
    ctx.font = 'bold 20px Georgia, serif';
    ctx.strokeStyle = P.ink; ctx.lineWidth = 4;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;

  // stage banner (play screen only — never behind a modal): navy text on a
  // bright cream pill with a thick border, readable at 300px.
  if (g.bannerT > 0 && g.screen === 'play') {
    ctx.globalAlpha = Math.min(1, g.bannerT);
    warningPill(ctx, g.banner, W / 2, 210, 40);
    ctx.globalAlpha = 1;
  }

  // hide prompt
  if (nearHay(g, null) && !g.turkey.hidden && g.hides > 0) {
    warningPill(ctx, 'Press H to HIDE in the hay!', 330, 120, 18);
  }

  // ---- TOPMOST LAYER (scene-level): hidden indicator + oven telegraph.
  // The farmer phase badge is NOT drawn here — it lives in drawPhaseBadge,
  // called after the HUD in main.js, so no panel can ever cover it.
  drawHiddenIndicator(ctx, g);
  drawOvenTelegraph(ctx, g);
  ctx.restore();
}

// Farmer phase badge — drawn AFTER the HUD (see main.js), on the absolute
// topmost layer, directly above the farmer's head. SEARCH shows '?'. v3: 30px
// bold so it reads as TEXT at 300px; y tracks the farmer's hat top
// (hat top ≈ GROUND_Y - 112*scale) so the pill never touches the farmer.
export function drawPhaseBadge(ctx, g) {
  if (g.screen !== 'play') return;
  const fx = g.farmerShot ? g.farmerShot.x : farmerX(g);
  const fs = g.farmerShot ? g.farmerShot.scale : 1.55;
  const label = g.farmer.phase === 'search' ? '? SEARCH' : g.farmer.phase.toUpperCase();
  warningPill(ctx, label, fx - 70, GROUND_Y - 112 * fs - 32, 30);
}

function nearHay(g, p) {
  if (p) return Math.abs(p.sx - 330) < 90;
  return g.pickups.some((q) => q.kind === 'hay' && !q.got && q.sx !== undefined && Math.abs(q.sx - 330) < 90);
}

function drawParallax(ctx, g, st) {
  const d = g.distance;
  // distant hills
  ctx.fillStyle = 'rgba(91,122,58,0.45)';
  ctx.beginPath(); ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= W; x += 80) {
    const y = GROUND_Y - 60 - Math.sin((x + d * 4) * 0.004) * 26;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, GROUND_Y); ctx.closePath(); ctx.fill();
  // barns / trees / corn rows by stage
  const items = stageProps(g.stage);
  for (let i = 0; i < 6; i++) {
    const px = ((i * 260 - d * 22) % 1600 + 1600) % 1600 - 160;
    const kind = items[i % items.length];
    if (kind === 'barn') drawBarn(ctx, px, GROUND_Y, 1);
    else if (kind === 'tree') drawTree(ctx, px, GROUND_Y, 1);
    else if (kind === 'cornrow') drawCornRow(ctx, px, GROUND_Y, 1);
    else if (kind === 'house') drawHouse(ctx, px, GROUND_Y, 1);
  }
}

function stageProps(stage) {
  if (stage === 1) return ['barn', 'tree', 'tree', 'barn'];
  if (stage === 2) return ['barn', 'barn', 'tree'];
  if (stage === 3) return ['cornrow', 'cornrow', 'tree'];
  if (stage === 4) return ['tree', 'tree', 'cornrow'];
  if (stage === 5) return ['tree', 'barn', 'tree'];
  if (stage === 6) return ['house', 'house', 'tree'];
  return ['tree', 'house', 'barn'];
}

function drawBarn(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(-52 * s, 0); ctx.lineTo(-52 * s, -64 * s); ctx.lineTo(0, -96 * s); ctx.lineTo(52 * s, -64 * s); ctx.lineTo(52 * s, 0); ctx.closePath();
  ctx.fillStyle = '#A63A22'; ctx.fill(); ink(ctx, 3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-52 * s, -64 * s); ctx.lineTo(0, -96 * s); ctx.lineTo(52 * s, -64 * s); ctx.lineTo(40 * s, -58 * s); ctx.lineTo(0, -84 * s); ctx.lineTo(-40 * s, -58 * s); ctx.closePath();
  ctx.fillStyle = '#7A2A18'; ctx.fill();
  ctx.beginPath(); ctx.rect(-16 * s, -40 * s, 32 * s, 40 * s);
  ctx.fillStyle = '#5B2A18'; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
  ctx.strokeStyle = '#F6F2E9'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-16 * s, -40 * s); ctx.lineTo(16 * s, 0); ctx.moveTo(16 * s, -40 * s); ctx.lineTo(-16 * s, 0); ctx.stroke();
  ctx.restore();
}

function drawTree(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#6B4423';
  ctx.beginPath(); ctx.roundRect(-6 * s, -46 * s, 12 * s, 46 * s, 4 * s); ctx.fill(); ink(ctx, 2.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -66 * s, 30 * s, 0, Math.PI * 2);
  ctx.fillStyle = '#C4532E'; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(-18 * s, -52 * s, 18 * s, 0, Math.PI * 2);
  ctx.fillStyle = '#D96A35'; ctx.fill();
  ctx.beginPath(); ctx.arc(18 * s, -52 * s, 16 * s, 0, Math.PI * 2);
  ctx.fillStyle = '#E8762B'; ctx.fill();
  ctx.restore();
}

function drawCornRow(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = '#C9A227'; ctx.lineWidth = 4;
  for (let i = 0; i < 5; i++) {
    const cx = (i - 2) * 22 * s;
    ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, -72 * s); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, -56 * s, 8 * s, 16 * s, 0.3, 0, Math.PI * 2);
    ctx.fillStyle = '#F7C948'; ctx.fill(); ink(ctx, 2); ctx.stroke();
  }
  ctx.restore();
}

function drawHouse(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.rect(-46 * s, -70 * s, 92 * s, 70 * s);
  ctx.fillStyle = '#F6F2E9'; ctx.fill(); ink(ctx, 3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-56 * s, -70 * s); ctx.lineTo(0, -104 * s); ctx.lineTo(56 * s, -70 * s); ctx.closePath();
  ctx.fillStyle = '#8A4A30'; ctx.fill(); ink(ctx, 3); ctx.stroke();
  ctx.fillStyle = '#FFD166';
  ctx.beginPath(); ctx.rect(-30 * s, -52 * s, 18 * s, 18 * s); ctx.fill(); ink(ctx, 2); ctx.stroke();
  ctx.beginPath(); ctx.rect(12 * s, -52 * s, 18 * s, 18 * s); ctx.fill(); ink(ctx, 2); ctx.stroke();
  ctx.restore();
}
