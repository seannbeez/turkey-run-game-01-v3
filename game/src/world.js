// GOBBLE DASH — world.js: stages, hazard/pickup spawning, hide spots, collisions.
// One job: the running world. Pure functions over the game state object.
import { STAGES, HAZARDS, HIDE_SPOTS, GROUND_Y, clamp, mulberry32 } from './config.js';
import { spawnInterval, knifeAimSpread, knifeFallSpeed } from './fairnessScheduler.js';
import { startOvenTelegraph, updateOvenTelegraph } from './ovenTelegraph.js';
import { sfx } from './audio.js';

export function newRun(seed) {
  return {
    seed, rng: mulberry32(seed),
    screen: 'title', // title | play | draft | end
    stage: 1, distance: 0, stageDist: 0, score: 0, combo: 0, maxCombo: 0,
    lives: 3, maxLives: 3, gap: 62, maxGap: 100,
    speedMul: 1, dashCdMul: 1, farmerSlow: 1, cornMul: 1, dashSmash: false,
    freeHit: false, hideTime: 2.2, hides: 2,
    upgrades: [], draftChoices: [], draftFromStage: 0,
    hazards: [], pickups: [], particles: [], floats: [],
    turkey: { y: GROUND_Y, vy: 0, sliding: false, slideT: 0, dashT: 0, dashCd: 0, hidden: false, hideT: 0, invulnT: 0, run: 0, onGround: true },
    farmer: { phase: 'stroll', phaseT: 0, throwT: 3, lassoCd: 6 },
    time: 0, elapsed: 0, stageHits: 0, dodged: 0, dodgedStreak: 0, cornGot: 0,
    feathersGot: 0, hidesUsed: 0, smashes: 0,
    feats: {}, featLog: [], stageScores: [], grade: 'B',
    spawnT: 0.9, pickupT: 0.4, ovenT: 2.5, ovenBlast: 0, ovenActive: false, ovenTelegraphT: 0,
    paused: false, muted: false, won: false, caught: false, endReason: '',
    attract: true, shake: 0, banner: '', bannerT: 0, newBest: false,
    best: 0, auto: false, frozen: false, frame: 0,
  };
}

export function stageDef(g) { return STAGES[g.stage - 1]; }

export function startStage(g) {
  const st = stageDef(g);
  g.stageDist = 0; g.stageHits = 0;
  g.hazards = []; g.pickups = [];
  g.spawnT = 1.1; g.pickupT = 0.5; g.ovenT = 2.2; g.ovenBlast = 0; g.ovenActive = false; g.ovenTelegraphT = 0;
  g.farmer.phase = g.stage === 1 ? 'stroll' : g.stage >= 6 ? 'corner' : 'chase';
  g.farmer.phaseT = 0; g.farmer.throwT = 2.5;
  g.gap = clamp(g.gap + 8, 0, g.maxGap);
  g.banner = `STAGE ${g.stage} — ${st.name}`; g.bannerT = 2.2;
  // seed the stage's pickups deterministically from run seed + stage
  const rng = mulberry32(g.seed * 1000 + g.stage * 77);
  for (let i = 0; i < st.pickups; i++) {
    const d = 120 + rng() * (st.length * 10 - 300);
    g.pickups.push({ d, kind: rng() < 0.12 ? 'feather' : 'corn', got: false, y: GROUND_Y - 40 - rng() * 70 });
  }
  // haystack hide spot for this stage
  const spot = HIDE_SPOTS.find((h) => h.stage === g.stage);
  if (spot) g.pickups.push({ d: st.length * 10 * spot.at, kind: 'hay', got: false, y: GROUND_Y });
}

function spawnHazard(g) {
  const st = stageDef(g);
  const kind = st.hazards[Math.floor(g.rng() * st.hazards.length)];
  const baseX = 1280 + 60;
  if (kind === 'knife') {
    // aimed near the turkey's column: land within 330 +/- spread, telegraphed by
    // the fall itself; the counter is a late dash (a dead-centre blade can only
    // be dashed through — jumping rises into it). Stage 1 uses the fairness
    // scheduler: slower fall, wider spread, fewer dead-centre landings.
    const vy = knifeFallSpeed(g);
    const fallTime = (GROUND_Y + 30 - (-30)) / vy;
    const landX = 330 + (g.rng() - 0.5) * 2 * knifeAimSpread(g);
    const spawnX = landX + stageDef(g).speed * fallTime;
    g.hazards.push({ kind, x: spawnX, y: -30, vy, vx: 0, w: 26, h: 70, rot: g.rng() * 0.6 - 0.3, rotV: (g.rng() - 0.5) * 2, scored: false, hit: false });
  } else if (kind === 'oven') {
    // oven blast is handled by oven timer; spawn a knife instead if oven not due
    g.hazards.push({ kind: 'knife', x: baseX, y: -30, vy: 460 + g.stage * 30, vx: 0, w: 26, h: 70, rot: 0, rotV: 0, scored: false, hit: false });
  } else if (kind === 'pumpkin') {
    g.hazards.push({ kind, x: baseX, y: GROUND_Y - 22, vy: 0, vx: 0, w: 52, h: 44, rot: 0, rotV: -4, scored: false, hit: false });
  } else if (kind === 'fence') {
    g.hazards.push({ kind, x: baseX, y: GROUND_Y, vy: 0, vx: 0, w: 60, h: 52, rot: 0, rotV: 0, scored: false, hit: false });
  } else if (kind === 'mud') {
    g.hazards.push({ kind, x: baseX, y: GROUND_Y + 2, vy: 0, vx: 0, w: 68, h: 16, rot: 0, rotV: 0, scored: false, hit: false });
  } else if (kind === 'lasso') {
    g.hazards.push({ kind, x: baseX, y: GROUND_Y - 30, vy: 0, vx: 0, w: 44, h: 44, rot: 0, rotV: 0, scored: false, hit: false, rope: true });
  }
}

export function updateWorld(g, dt) {
  const st = stageDef(g);
  const speed = st.speed * g.speedMul * (g.turkey.dashT > 0 ? 1.55 : 1) * (g.turkey.hidden ? 0 : 1);
  const scroll = speed * dt;
  g.distance += scroll / 10;
  g.stageDist += scroll / 10;
  g.time += dt; g.elapsed += dt;

  // --- spawning: one threat at a time in the danger zone (x 280-1050), and
  // ground hazards keep >= ~700px separation so they never overlap ---
  g.spawnT -= dt;
  if (g.spawnT <= 0) {
    const busy = g.hazards.some((h) => h.x > 280 && h.x < 1050);
    const nearGround = g.hazards.some((h) => (h.kind === 'pumpkin' || h.kind === 'fence' || h.kind === 'mud') && h.x > 850);
    if (busy || nearGround) {
      g.spawnT = 0.25; // wait for room
    } else {
      spawnHazard(g);
      g.spawnT = spawnInterval(g);
    }
  }
  // oven fire-blast timer (stage 6 kitchen + stage 7): a 0.5s telegraph
  // (aim line + warning glow + pill) runs BEFORE the blast fires.
  if (g.stage >= 6) {
    if (g.ovenTelegraphT > 0) {
      if (updateOvenTelegraph(g, dt)) {
        g.ovenActive = true; g.ovenBlast = 0.9;
        sfx.oven(); // blast roar, right as the fire-wave fires
        g.ovenT = 2.6 + g.rng() * 1.2;
        g.hazards.push({ kind: 'oven', x: 1180, y: GROUND_Y, vy: 0, vx: 0, w: 150, h: 90, rot: 0, rotV: 0, scored: false, hit: false, ttl: 0.9 });
      }
    } else {
      g.ovenT -= dt;
      if (g.ovenT <= 0) { startOvenTelegraph(g); sfx.telegraph(); }
    }
  }
  if (g.ovenBlast > 0) { g.ovenBlast -= dt; if (g.ovenBlast <= 0) g.ovenActive = false; }

  // --- move hazards (world scrolls left; knives fall; oven wave races left; lasso flies right) ---
  for (const h of g.hazards) {
    if (h.windup !== undefined && h.windup > 0) { h.windup -= dt; continue; } // lasso wind-up at the farmer's hand
    h.x -= scroll * (h.kind === 'pumpkin' ? 1.35 : h.kind === 'oven' ? 2.6 : 1);
    if (h.kind === 'lasso' && h.fly) h.x += 700 * dt;
    if (h.kind === 'knife') {
      h.y += h.vy * dt; h.rot += h.rotV * dt;
      if (h.y > GROUND_Y + 24) { h.y = 9999; } // stuck in the dirt, gone
    }
    if (h.kind === 'pumpkin') h.rot += h.rotV * dt;
    if (h.kind === 'oven' && h.ttl !== undefined) h.ttl -= dt;
    // passed the turkey cleanly -> dodge score + gap
    if (!h.scored && !h.hit && (h.x < 330 - 60 || (h.kind === 'lasso' && h.fly && h.x > 460))) {
      h.scored = true;
      const hz = HAZARDS[h.kind];
      g.dodged += 1; g.dodgedStreak += 1;
      g.combo += 1; g.maxCombo = Math.max(g.maxCombo, g.combo);
      g.score += hz.dodge + Math.floor(g.combo / 5) * 10;
      g.gap = clamp(g.gap + 3, 0, g.maxGap);
      addFloat(g, 330, g.turkey.y - 90, `DODGED +${hz.dodge}`, '#FFD166');
      burst(g, 330, g.turkey.y - 60, '#FFD166', 6); // near-miss flash: gold burst with the float
      sfx.dodge();
      if (g.dodgedStreak === 5) awardFeat(g, 'dodge5');
      if (g.dodgedStreak === 15) awardFeat(g, 'dodge15');
    }
  }
  g.hazards = g.hazards.filter((h) => h.x > -220 && h.x < 1500 && h.y < 760 && (h.ttl === undefined || h.ttl > 0));

  // --- pickups scroll; haystacks stay until passed ---
  for (const p of g.pickups) {
    if (p.got) continue;
    const sx = 330 + (p.d - g.stageDist * 10) * 0.35;
    p.sx = sx;
    if (sx < -80) { p.got = true; continue; }
    const tx = 330, ty = g.turkey.y - 30;
    const dx = Math.abs(sx - tx), dy = Math.abs((p.y ?? GROUND_Y - 40) - ty);
    if (p.kind === 'hay') {
      if (dx < 70 && g.turkey.hidden) { /* hiding in it */ }
      continue;
    }
    const magnet = g.upgrades.some((u) => u.id === 'magnet');
    const reach = magnet ? 110 : 62;
    if (dx < reach && dy < 70) {
      p.got = true;
      if (p.kind === 'corn') {
        g.cornGot += 1;
        const v = Math.round(50 * g.cornMul);
        g.score += v; g.combo += 1; g.maxCombo = Math.max(g.maxCombo, g.combo);
        g.gap = clamp(g.gap + 1, 0, g.maxGap);
        addFloat(g, sx, (p.y ?? 0) - 20, `+${v} CORN`, '#F7C948');
        burst(g, sx, p.y ?? GROUND_Y - 40, '#F7C948', 8);
        sfx.corn();
        if (g.cornGot === 1) awardFeat(g, 'firstcorn');
        if (g.cornGot === 10) awardFeat(g, 'corn10');
        if (g.cornGot === 30) awardFeat(g, 'corn30');
      } else {
        g.feathersGot += 1;
        g.score += 150; g.combo += 2; g.maxCombo = Math.max(g.maxCombo, g.combo);
        g.gap = clamp(g.gap + 5, 0, g.maxGap);
        addFloat(g, sx, (p.y ?? 0) - 20, '+150 GOLDEN FEATHER!', '#FFD166');
        burst(g, sx, p.y ?? GROUND_Y - 40, '#FFD166', 14);
        sfx.feather();
        awardFeat(g, 'feather');
      }
    }
  }

  // --- particles / floats ---
  for (const pt of g.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 300 * dt; pt.life -= dt; }
  g.particles = g.particles.filter((p) => p.life > 0);
  for (const f of g.floats) { f.y -= 34 * dt; f.life -= dt; }
  g.floats = g.floats.filter((f) => f.life > 0);
  if (g.bannerT > 0) g.bannerT -= dt;
  if (g.shake > 0) g.shake = Math.max(0, g.shake - dt * 30);

  // --- stage complete? ---
  if (g.stageDist >= st.length) {
    const stageScore = Math.round(g.score - (g.stageScores[g.stage - 2] ?? 0));
    g.stageScores.push(Math.round(g.score));
    const bonus = Math.round(g.gap * 2) + (g.stageHits === 0 ? 200 : 0);
    g.score += bonus;
    if (g.stageHits === 0) awardFeat(g, 'nolife');
    if (g.stage === 3) awardFeat(g, 'stage3');
    if (g.stage === 6) awardFeat(g, 'kitchen');
    if (g.stage === 7) {
      finishRun(g, true, 'ESCAPED — FREEDOM ROAD!');
      return 'escaped';
    }
    return 'draft';
  }
  return 'play';
}

export function turkeyHitbox(g) {
  const t = g.turkey;
  const h = t.sliding ? 34 : 66;
  const w = t.sliding ? 78 : 52;
  return { x: 330 - w / 2, y: t.y - h, w, h };
}

export function checkHits(g) {
  if (g.turkey.invulnT > 0 || g.turkey.hidden || g.turkey.dashT > 0) return;
  const tb = turkeyHitbox(g);
  for (const h of g.hazards) {
    if (h.hit || h.scored) continue;
    let hx, hy, hw, hh;
    if (h.kind === 'knife') { hx = h.x - 13; hy = h.y - 34; hw = 26; hh = 70; }
    else if (h.kind === 'pumpkin') { hx = h.x - 26; hy = h.y - 22; hw = 52; hh = 44; }
    else if (h.kind === 'fence') { hx = h.x - 30; hy = h.y - 52; hw = 60; hh = 52; }
    else if (h.kind === 'mud') { continue; } // mud slows, never hits
    else if (h.kind === 'lasso') { hx = h.x - 22; hy = h.y - 22; hw = 44; hh = 44; }
    else if (h.kind === 'oven') { hx = h.x - 75; hy = GROUND_Y - 132; hw = 150; hh = 92; } // high flame band: SLIDE under it
    else continue;
    const overlap = tb.x < hx + hw && tb.x + tb.w > hx && tb.y < hy + hh && tb.y + tb.h > hy;
    if (overlap) {
      h.hit = true;
      applyHit(g, h.kind);
      return;
    }
  }
  // mud slow: standing in mud halves speed visually via gap pressure
  for (const h of g.hazards) {
    if (h.kind === 'mud' && Math.abs(h.x - 330) < 40 && g.turkey.onGround) {
      g.gap = clamp(g.gap - 0.06, 0, g.maxGap);
    }
  }
}

export function applyHit(g, kind) {
  if (g.freeHit) {
    g.freeHit = false;
    addFloat(g, 330, g.turkey.y - 110, 'SHADOW PLUME SAVED YOU!', '#FFD166');
    g.turkey.invulnT = 1.2;
    return;
  }
  const hz = HAZARDS[kind];
  g.lives -= 1; g.stageHits += 1;
  g.gap = clamp(g.gap - hz.gap, 0, g.maxGap);
  g.combo = 0; g.dodgedStreak = 0;
  g.turkey.invulnT = 1.4; g.shake = 14;
  burst(g, 330, g.turkey.y - 40, '#D64545', 16);
  sfx.hit(); // hit thud + screen shake (shake set above)
  addFloat(g, 330, g.turkey.y - 120, `HIT! ${hz.label}  -${hz.gap} GAP`, '#D64545');
  g.banner = `OUCH! ${hz.label}`; g.bannerT = 1.4;
  if (g.lives <= 0 || g.gap <= 0) {
    finishRun(g, false, g.lives <= 0 ? 'CAUGHT — OUT OF LIVES!' : 'CAUGHT — THE FARMER GOT YOU!');
  }
}

export function finishRun(g, won, reason) {
  g.screen = 'end'; g.won = won; g.caught = !won; g.endReason = reason;
  g.grade = gradeFor(g);
  if (won) awardFeat(g, 'escaped');
  g.newBest = g.score > g.best;
  if (g.newBest) g.best = g.score;
}

export function gradeFor(g) {
  const s = g.score;
  if (g.won && g.lives === g.maxLives && g.maxCombo >= 12) return 'S';
  if (s >= 9000 || (g.won && g.lives >= 2)) return 'S';
  if (s >= 6000 || g.won) return 'A';
  if (s >= 3000) return 'B';
  return 'C';
}

export function awardFeat(g, id) {
  if (g.feats[id]) return;
  g.feats[id] = true;
  g.featLog.push(id);
  g.score += 100;
  addFloat(g, 330, g.turkey.y - 150, 'FEAT! +100', '#FFD166');
}

export function burst(g, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = g.rng() * Math.PI * 2, sp = 60 + g.rng() * 160;
    g.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, life: 0.5 + g.rng() * 0.4, color });
  }
}

export function addFloat(g, x, y, text, color) {
  g.floats.push({ x, y, text, color, life: 1.1 });
}

export function nearHaystack(g) {
  for (const p of g.pickups) {
    if (p.kind === 'hay' && !p.got && p.sx !== undefined && Math.abs(p.sx - 330) < 90) return p;
  }
  return null;
}
