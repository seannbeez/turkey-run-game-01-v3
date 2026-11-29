// GOBBLE DASH — hud.js: the framed 4-zone HUD (top bar / left stages / right
// radar+threat / bottom ability dock) plus title, draft and end screens.
// Panels are opaque (alpha >= 0.92), never overlapping the arena centre.
import { W, H, GROUND_Y, PALETTE as P, STAGES, HAZARDS, UPGRADES, FEATS, SET_BONUS, FARMER_PHASES, mulberry32 } from './config.js';
import { ink, drawTurkey, drawFarmer } from './art.js';

const PANEL = 'rgba(251,247,236,0.96)';
const PANEL_DARK = 'rgba(26,34,52,0.96)';

export function panel(ctx, x, y, w, h, dark = false) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10);
  ctx.fillStyle = dark ? PANEL_DARK : PANEL; ctx.fill();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(x + 3, y + 3, w - 6, h - 6, 8);
  ctx.strokeStyle = 'rgba(196,83,46,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
}

function hearts(ctx, x, y, lives, max) {
  for (let i = 0; i < max; i++) {
    const hx = x + i * 26;
    ctx.font = '20px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillStyle = i < lives ? '#D64545' : 'rgba(28,25,23,0.25)';
    ctx.fillText('♥', hx, y);
  }
}

function chip(ctx, x, y, w, h, alpha = 0.9) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12);
  ctx.fillStyle = `rgba(251,247,236,${alpha})`; ctx.fill();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 2.5; ctx.stroke();
}

// Slim HUD: top strip (stage / score / distance), two small chips (lives+hide,
// farmer gap) and a low ability dock. The arena stays open for the action.
export function drawHUD(ctx, g) {
  const st = STAGES[g.stage - 1];
  ctx.textBaseline = 'alphabetic';
  // ---- TOP STRIP ----
  chip(ctx, 12, 8, W - 24, 48, 0.88);
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px Georgia, serif'; ctx.fillStyle = P.navy;
  ctx.fillText(`STAGE ${g.stage}/7 · ${st.name}`, 28, 31);
  ctx.font = 'italic 14px Georgia, serif'; ctx.fillStyle = '#6B4A2E';
  ctx.fillText(st.sub, 28, 49);
  ctx.textAlign = 'center';
  ctx.font = 'bold 32px Georgia, serif'; ctx.fillStyle = P.terracotta;
  ctx.fillText(`SCORE ${g.score.toLocaleString()}`, W / 2, 42);
  if (g.combo >= 2) {
    ctx.beginPath(); ctx.roundRect(W / 2 + 168, 18, 84, 28, 14); ctx.fillStyle = g.combo >= 5 ? '#F2A93B' : 'rgba(28,25,23,0.12)'; ctx.fill();
    ctx.strokeStyle = P.ink; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = 'bold 16px Georgia, serif'; ctx.fillStyle = P.navy; ctx.fillText(`🔥 x${g.combo}`, W / 2 + 210, 38);
  }
  ctx.textAlign = 'right';
  ctx.font = 'bold 22px Georgia, serif'; ctx.fillStyle = P.navy;
  ctx.fillText(`${Math.floor(g.distance)} m`, W - 28, 32);
  ctx.font = '13px Georgia, serif'; ctx.fillStyle = '#6B4A2E';
  ctx.fillText(`${Math.max(0, Math.round(st.length - g.stageDist))} m to go`, W - 28, 49);
  // stage progress bar + 7 route pips
  ctx.fillStyle = 'rgba(28,25,23,0.35)'; ctx.beginPath(); ctx.roundRect(12, 60, W - 24, 7, 4); ctx.fill();
  ctx.fillStyle = P.amber; ctx.beginPath(); ctx.roundRect(12, 60, Math.max(8, (W - 24) * Math.min(1, g.stageDist / st.length)), 7, 4); ctx.fill();
  STAGES.forEach((s, i) => {
    const px = W / 2 - 66 + i * 22, done = i + 1 < g.stage, cur = i + 1 === g.stage;
    ctx.beginPath(); ctx.arc(px, 82, cur ? 8 : 6, 0, Math.PI * 2);
    ctx.fillStyle = done ? '#5B7A3A' : cur ? P.terracotta : 'rgba(251,247,236,0.85)'; ctx.fill();
    ctx.strokeStyle = P.ink; ctx.lineWidth = 2; ctx.stroke();
  });

  // ---- LEFT CHIP: lives + hides ----
  chip(ctx, 12, 74, 190, 54);
  ctx.textAlign = 'left'; ctx.font = 'bold 12px Georgia, serif'; ctx.fillStyle = '#6B4A2E';
  ctx.fillText('LIVES', 26, 92);
  for (let i = 0; i < g.maxLives; i++) {
    ctx.font = '26px Georgia, serif'; ctx.fillStyle = i < g.lives ? '#D64545' : 'rgba(28,25,23,0.25)';
    ctx.fillText('♥', 24 + i * 28, 118);
  }
  ctx.font = 'bold 14px Georgia, serif'; ctx.fillStyle = P.navy; ctx.textAlign = 'right';
  ctx.fillText(`🌾 HIDE ×${g.hides}`, 192, 118);

  // ---- RIGHT CHIP: farmer gap + phase ----
  chip(ctx, W - 262, 74, 250, 54);
  const gapFrac = Math.max(0, g.gap / g.maxGap);
  const ph = FARMER_PHASES.find((p) => p.id === g.farmer.phase);
  ctx.textAlign = 'left'; ctx.font = 'bold 12px Georgia, serif'; ctx.fillStyle = '#6B4A2E';
  ctx.fillText('👨‍🌾 FARMER GAP', W - 250, 92);
  ctx.textAlign = 'right'; ctx.font = 'bold 13px Georgia, serif';
  ctx.fillStyle = g.farmer.phase === 'corner' ? '#D64545' : P.terracotta;
  ctx.fillText(ph.name, W - 24, 92);
  const gx = W - 250, gy = 100, gw = 226, gh = 18;
  ctx.fillStyle = 'rgba(28,25,23,0.2)'; ctx.beginPath(); ctx.roundRect(gx, gy, gw, gh, 6); ctx.fill();
  ctx.fillStyle = gapFrac > 0.5 ? '#5B7A3A' : gapFrac > 0.25 ? P.amber : '#D64545';
  ctx.beginPath(); ctx.roundRect(gx, gy, Math.max(6, gw * gapFrac), gh, 6); ctx.fill();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(gx, gy, gw, gh, 6); ctx.stroke();
  ctx.textAlign = 'center'; ctx.font = 'bold 12px Georgia, serif'; ctx.fillStyle = '#fff';
  ctx.strokeStyle = 'rgba(28,25,23,0.8)'; ctx.lineWidth = 3;
  ctx.strokeText(`${Math.round(g.gap)} m`, gx + gw / 2, gy + 13); ctx.fillText(`${Math.round(g.gap)} m`, gx + gw / 2, gy + 13);

  // ---- LOW ABILITY DOCK ----
  const dw = 4 * 118 + 120, dx = W / 2 - dw / 2, dy = H - 50;
  chip(ctx, dx, dy, dw, 40, 0.82);
  const abilities = [
    { k: 'SPACE', name: 'JUMP', cd: 0 },
    { k: '↓/S', name: 'SLIDE', cd: 0 },
    { k: 'SHIFT', name: 'DASH', cd: g.turkey.dashCd },
    { k: 'H', name: 'HIDE', cd: 0, n: g.hides },
  ];
  abilities.forEach((a, i) => {
    const ax = dx + 10 + i * 118;
    ctx.fillStyle = a.cd > 0 ? 'rgba(28,25,23,0.18)' : 'rgba(242,169,59,0.32)';
    ctx.beginPath(); ctx.roundRect(ax, dy + 5, 110, 30, 8); ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 2; ctx.stroke();
    ctx.textAlign = 'center'; ctx.font = 'bold 13px Georgia, serif'; ctx.fillStyle = P.navy;
    ctx.fillText(`${a.name}${a.n !== undefined ? ` ×${a.n}` : ''} ${a.cd > 0 ? `…${a.cd.toFixed(1)}s` : `[${a.k}]`}`, ax + 55, dy + 25);
  });
  ctx.beginPath(); ctx.arc(dx + dw - 36, dy + 20, 16, 0, Math.PI * 2);
  ctx.fillStyle = g.grade === 'S' ? P.gold : g.grade === 'A' ? '#5B7A3A' : P.amber; ctx.fill(); ink(ctx, 3); ctx.stroke();
  ctx.font = 'bold 18px Georgia, serif'; ctx.fillStyle = P.navy; ctx.textAlign = 'center'; ctx.fillText(g.grade, dx + dw - 36, dy + 27);
  // mute + pause hints
  ctx.textAlign = 'right'; ctx.font = 'bold 12px Georgia, serif';
  ctx.strokeStyle = P.ink; ctx.lineWidth = 3;
  ctx.strokeText('M mute · P pause · R restart', W - 16, H - 14);
  ctx.fillStyle = '#F6F2E9';
  ctx.fillText('M mute · P pause · R restart', W - 16, H - 14);
}

// ---------------- TITLE ----------------
// Poster-style title: the attract run stays visible behind a big logo; controls
// sit in a slim dark strip so the scene (turkey, farmer, hazards) reads at a glance.
function outlined(ctx, text, x, y, fill, lw = 8) {
  ctx.lineJoin = 'round'; ctx.strokeStyle = P.ink; ctx.lineWidth = lw;
  ctx.strokeText(text, x, y); ctx.fillStyle = fill; ctx.fillText(text, x, y);
}

export function drawTitle(ctx, g) {
  const t = g.time;
  // top shading, middle stays clear for the action
  const tg = ctx.createLinearGradient(0, 0, 0, 330);
  tg.addColorStop(0, 'rgba(26,34,52,0.72)'); tg.addColorStop(1, 'rgba(26,34,52,0)');
  ctx.fillStyle = tg; ctx.fillRect(0, 0, W, 330);
  ctx.textAlign = 'center';
  ctx.font = 'bold 22px Georgia, serif';
  outlined(ctx, '★ A THANKSGIVING CHASE ★', W / 2, 62, '#FFD166', 6);
  // logo (slight tilt + drop shadow)
  ctx.save(); ctx.translate(W / 2, 170); ctx.rotate(-0.025);
  ctx.font = 'bold 118px Georgia, serif';
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillText('GOBBLE DASH', 6, 10);
  outlined(ctx, 'GOBBLE DASH', 0, 0, P.amber, 16);
  ctx.restore();
  // ribbon
  ctx.beginPath(); ctx.roundRect(W / 2 - 290, 196, 580, 44, 10);
  ctx.fillStyle = P.terracotta; ctx.fill(); ink(ctx, 3.5); ctx.stroke();
  ctx.font = 'bold 26px Georgia, serif'; ctx.fillStyle = '#FFF3C4';
  ctx.fillText('THE GREAT THANKSGIVING ESCAPE', W / 2, 228);
  ctx.font = 'bold 19px Georgia, serif';
  outlined(ctx, 'The farmer wants you for dinner. The oven is already hot.', W / 2, 276, '#FBF7EC', 5);
  // PLAY button, gently pulsing. Hit box in main.js: y 318..382
  const pu = 1 + Math.sin(t * 4) * 0.015;
  ctx.save(); ctx.translate(W / 2, 350); ctx.scale(pu, pu);
  ctx.beginPath(); ctx.roundRect(-150, -32, 300, 64, 14);
  ctx.fillStyle = P.terracotta; ctx.fill(); ink(ctx, 4); ctx.stroke();
  ctx.font = 'bold 32px Georgia, serif'; ctx.fillStyle = '#FFF3C4';
  ctx.fillText('▶  PLAY — RUN!', 0, 11);
  ctx.restore();
  // bottom strip: controls, counts, stage route
  ctx.fillStyle = 'rgba(26,34,52,0.86)'; ctx.fillRect(0, 566, W, H - 566);
  ctx.fillStyle = P.amber; ctx.fillRect(0, 566, W, 4);
  const keys = [['SPACE', 'JUMP'], ['↓ / S', 'SLIDE'], ['SHIFT', 'DASH'], ['H', 'HIDE']];
  keys.forEach(([k, n], i) => {
    const kx = W / 2 - 330 + i * 176;
    ctx.beginPath(); ctx.roundRect(kx, 580, 76, 30, 7); ctx.fillStyle = '#FBF7EC'; ctx.fill(); ink(ctx, 2.5); ctx.stroke();
    ctx.font = 'bold 14px Georgia, serif'; ctx.fillStyle = P.navy; ctx.textAlign = 'center'; ctx.fillText(k, kx + 38, 600);
    ctx.textAlign = 'left'; ctx.font = 'bold 17px Georgia, serif'; ctx.fillStyle = '#FFF3C4'; ctx.fillText(n, kx + 86, 602);
  });
  ctx.textAlign = 'center'; ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#E8DCC0';
  ctx.fillText('Outrun the farmer · dodge knives, pumpkins & the oven · hide in the hay · pick 1 of 3 upgrades', W / 2, 636);
  ctx.font = 'bold 14px Georgia, serif'; ctx.fillStyle = P.gold;
  ctx.fillText(`7 STAGES · 6 HAZARDS · 9 UPGRADES · 12 FEATS · BEST ${(g.best || 0).toLocaleString()} · Enter / click PLAY · M mute`, W / 2, 660);
  const chipNames = ['FARMYARD', 'BARN', 'CORNFIELD', 'ORCHARD', 'CREEK', 'KITCHEN', 'FREEDOM'];
  chipNames.forEach((n, i) => {
    const cx = 230 + i * 118, cy = 676, cw = 110, ch = 30;
    ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 8);
    ctx.fillStyle = i === 5 ? P.terracotta : 'rgba(242,169,59,0.22)'; ctx.fill();
    ctx.strokeStyle = i === 5 ? P.ink : 'rgba(246,242,233,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = 'bold 12px Georgia, serif'; ctx.fillStyle = i === 5 ? '#FFF3C4' : '#F6F2E9'; ctx.textAlign = 'center';
    ctx.fillText((i + 1) + ' ' + n, cx + cw / 2, cy + 20);
  });
}

export function drawDraft(ctx, g) {
  // dim only below the top bar (y 82+) so Score / Combo / Gap / Lives stay
  // 100% visible and unobstructed behind the modal.
  ctx.fillStyle = 'rgba(26,34,52,0.55)';
  ctx.fillRect(0, 82, W, H - 82);
  panel(ctx, 90, 96, 1100, 600);
  ctx.textAlign = 'center';
  ctx.font = 'bold 40px Georgia, serif'; ctx.fillStyle = P.navy;
  ctx.fillText(`STAGE ${g.draftFromStage} CLEAR!`, W / 2, 156);
  ctx.font = 'bold 20px Georgia, serif'; ctx.fillStyle = P.terracotta;
  ctx.fillText('PICK 1 OF 3 — click a card or press 1 / 2 / 3', W / 2, 188);
  ctx.font = '16px Georgia, serif'; ctx.fillStyle = '#5A4A35';
  ctx.fillText(`Score ${g.score.toLocaleString()} · Lives ${g.lives} · Gap ${Math.round(g.gap)} · Feats ${Object.keys(g.feats).length}/12`, W / 2, 214);
  g.draftChoices.forEach((u, i) => {
    const x = 150 + i * 340, y = 246, w = 300, h = 300;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 14);
    ctx.fillStyle = i === g.draftHover ? '#FFF3C4' : PANEL; ctx.fill();
    ctx.strokeStyle = P.ink; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x + 5, y + 5, w - 10, h - 10, 10);
    ctx.strokeStyle = 'rgba(196,83,46,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.font = '54px Georgia, serif';
    ctx.fillText(u.icon, x + w / 2, y + 84);
    ctx.font = 'bold 21px Georgia, serif'; ctx.fillStyle = P.navy;
    ctx.fillText(u.name, x + w / 2, y + 130);
    ctx.font = 'bold 14px Georgia, serif'; ctx.fillStyle = P.terracotta;
    ctx.fillText(`SET: ${u.set}`, x + w / 2, y + 158);
    ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#3A3226';
    wrapText(ctx, u.desc, x + w / 2, y + 190, 260, 22);
    ctx.font = 'bold 18px Georgia, serif'; ctx.fillStyle = P.terracotta;
    ctx.fillText(`[ ${i + 1} ]`, x + w / 2, y + 268);
  });
  // set bonus line
  const sets = {};
  g.upgrades.forEach((u) => { sets[u.set] = (sets[u.set] || 0) + 1; });
  const bonusLines = Object.entries(sets).filter(([, n]) => n >= 2).map(([s]) => SET_BONUS[s]);
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillStyle = bonusLines.length ? '#5B7A3A' : '#8A7A5A';
  ctx.fillText(bonusLines.length ? 'SET BONUS ACTIVE: ' + bonusLines.join(' · ') : 'SET BONUS: own 2 of a set (SWIFT / SNEAK / FEAST) to unlock a bonus', W / 2, 596);
  ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#5A4A35';
  ctx.fillText('Upgrades owned: ' + (g.upgrades.map((u) => u.name).join(', ') || 'none yet'), W / 2, 628);
  ctx.font = '13px Georgia, serif'; ctx.fillStyle = '#8A7A5A';
  ctx.fillText('Next: STAGE ' + g.stage + ' — ' + (STAGES[g.stage - 1] ? STAGES[g.stage - 1].name : 'FREEDOM'), W / 2, 662);
}

function wrapText(ctx, text, cx, y, maxW, lh) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, cx, yy); line = w; yy += lh; }
    else line = test;
  }
  if (line) ctx.fillText(line, cx, yy);
}

// ---------------- END ----------------
export function drawEnd(ctx, g) {
  // dim only below the top bar (y 82+) so Score / Combo / Gap / Lives stay
  // 100% visible and unobstructed behind the modal.
  ctx.fillStyle = g.won ? 'rgba(91,122,58,0.45)' : 'rgba(26,34,52,0.6)';
  ctx.fillRect(0, 82, W, H - 82);
  if (g.won) {
    const cols = ['#F2A93B', '#D64545', '#5B7A3A', '#FFD166', '#7A9AC9', '#C4532E'];
    for (let i = 0; i < 70; i++) {
      const cx = (i * 97 + Math.sin(g.time * 1.5 + i) * 30) % W, cy = ((g.time * 110 + i * 61) % (H + 40)) - 20;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(g.time * 2 + i);
      ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-5, -3, 10, 6); ctx.restore();
    }
  }
  panel(ctx, 170, 92, 940, 620);
  if (g.won) drawTurkey(ctx, 300, 214, 0.95, { run: g.time });
  // v3: confetti rain on a win — deterministic from the run seed, so the
  // end screenshot is stable across captures.
  if (g.won) {
    const rng = mulberry32(g.seed * 7 + 3);
    const cols = ['#F2A93B', '#D64545', '#5B7A3A', '#FFD166', '#3A5A8A', '#C4532E'];
    for (let i = 0; i < 48; i++) {
      const cx = 200 + rng() * 880, cy = 100 + rng() * 520;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rng() * Math.PI);
      ctx.fillStyle = cols[i % cols.length];
      ctx.fillRect(-4, -2, 8, 4);
      ctx.restore();
    }
  }
  ctx.textAlign = 'center';
  if (g.won) {
    ctx.font = 'bold 56px Georgia, serif';
    ctx.strokeStyle = P.ink; ctx.lineWidth = 9;
    ctx.strokeText('ESCAPED!', W / 2, 172);
    ctx.fillStyle = '#5B7A3A'; ctx.fillText('ESCAPED!', W / 2, 172);
    ctx.font = 'bold 20px Georgia, serif'; ctx.fillStyle = P.navy;
    ctx.fillText('The turkey made it to Freedom Road. Thanksgiving is saved!', W / 2, 204);
  } else {
    ctx.font = 'bold 56px Georgia, serif';
    ctx.strokeStyle = P.ink; ctx.lineWidth = 9;
    ctx.strokeText('CAUGHT!', W / 2, 172);
    ctx.fillStyle = '#D64545'; ctx.fillText('CAUGHT!', W / 2, 172);
    ctx.font = 'bold 20px Georgia, serif'; ctx.fillStyle = P.navy;
    ctx.fillText(g.endReason + ' The farmer serves dinner at six.', W / 2, 204);
  }
  // Rank S badge
  ctx.beginPath(); ctx.arc(W / 2, 272, 52, 0, Math.PI * 2);
  ctx.fillStyle = g.grade === 'S' ? P.gold : g.grade === 'A' ? '#5B7A3A' : P.amber;
  ctx.fill(); ink(ctx, 4); ctx.stroke();
  ctx.font = 'bold 64px Georgia, serif'; ctx.fillStyle = P.navy;
  ctx.fillText(g.grade, W / 2, 294);
  ctx.font = 'bold 16px Georgia, serif'; ctx.fillStyle = P.terracotta;
  ctx.fillText('RANK ' + g.grade, W / 2, 342);
  if (g.newBest) {
    ctx.save(); ctx.translate(W / 2 + 190, 252); ctx.rotate(-0.12);
    ctx.fillStyle = '#D64545'; ctx.beginPath(); ctx.roundRect(-70, -18, 140, 36, 8); ctx.fill();
    ctx.font = 'bold 20px Georgia, serif'; ctx.fillStyle = '#FFF3C4';
    ctx.fillText('NEW BEST!', 0, 7); ctx.restore();
  }
  // stats table (daily seed + best score = the reason to run again)
  ctx.textAlign = 'left'; ctx.font = 'bold 17px Georgia, serif'; ctx.fillStyle = P.navy;
  const stats = [
    ['FINAL SCORE', g.score.toLocaleString()],
    ['DISTANCE', Math.floor(g.distance) + ' m'],
    ['STAGES CLEARED', (g.won ? 7 : g.stage - 1) + ' / 7'],
    ['CORN', String(g.cornGot)],
    ['GOLDEN FEATHERS', String(g.feathersGot)],
    ['HAZARDS DODGED', String(g.dodged)],
    ['MAX COMBO', 'x' + g.maxCombo],
    ['FEATS EARNED', Object.keys(g.feats).length + ' / 12'],
    ['DAILY SEED', '#' + g.seed],
    ['BEST SCORE', g.best.toLocaleString()],
  ];
  stats.forEach(([k, v], i) => {
    const y = 382 + i * 24;
    ctx.fillText(k, 280, y);
    ctx.textAlign = 'right'; ctx.fillText(v, 560, y); ctx.textAlign = 'left';
  });
  // per-stage bar chart
  ctx.font = 'bold 15px Georgia, serif'; ctx.fillStyle = P.navy;
  ctx.fillText('SCORE BY STAGE', 640, 382);
  const maxS = Math.max(1, ...g.stageScores);
  g.stageScores.forEach((s, i) => {
    const y = 398 + i * 24;
    ctx.fillStyle = '#5B7A3A';
    ctx.beginPath(); ctx.roundRect(640, y - 12, 260 * (s / maxS), 14, 4); ctx.fill();
    ctx.strokeStyle = P.ink; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.font = 'bold 12px Georgia, serif';
    ctx.strokeStyle = P.ink; ctx.lineWidth = 3;
    ctx.strokeText(`S${i + 1}  ${s.toLocaleString()}`, 646, y + 1);
    ctx.fillStyle = '#FFF3C4';
    ctx.fillText(`S${i + 1}  ${s.toLocaleString()}`, 646, y + 1);
  });
  // feats earned — v3: ALL 12 named in a 3-column grid (was: only 2 named),
  // so the full 12-feat scope reads at a glance. Grid ends y ~632, clear
  // of the RUN AGAIN button (top 638).
  ctx.font = 'bold 15px Georgia, serif'; ctx.fillStyle = P.navy;
  const earned = FEATS.filter((f) => g.feats[f.id]);
  ctx.fillText('FEATS — ' + earned.length + '/' + FEATS.length + (earned.length === FEATS.length ? ' — ALL EARNED' : ''), 640, 562);
  ctx.font = '13px Georgia, serif'; ctx.fillStyle = '#3A3226';
  const featCols = [640, 795, 945];
  earned.forEach((f, i) => ctx.fillText('★ ' + f.name, featCols[i % 3], 584 + Math.floor(i / 3) * 16));
  // restart button
  ctx.beginPath(); ctx.roundRect(W / 2 - 160, 638, 320, 52, 12);
  ctx.fillStyle = P.terracotta; ctx.fill(); ink(ctx, 3); ctx.stroke();
  ctx.font = 'bold 24px Georgia, serif'; ctx.fillStyle = '#FFF3C4'; ctx.textAlign = 'center';
  ctx.fillText('↻  RUN AGAIN  (R)', W / 2, 672);
}
