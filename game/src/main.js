// GOBBLE DASH — main.js: game loop, turkey physics, input actions, autopilot,
// draft flow and the window.__game probe. One job: run the game.
import { W, H, GROUND_Y, STAGES, UPGRADES, clamp, mulberry32 } from './config.js';
import { newRun, startStage, updateWorld, checkHits, applyHit, finishRun, awardFeat, nearHaystack, addFloat, burst } from './world.js';
import { updateFarmer, setPhase, startSearch } from './farmer.js';
import { drawScene, drawPhaseBadge } from './render.js';
import { drawHUD, drawTitle, drawDraft, drawEnd } from './hud.js';
import { bindInput } from './input.js';
import { ensureAudio, setMuted, isMuted, sfx, startMusic, stopMusic } from './audio.js';
import { freshShotGame } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || '1', 10) || 1;
const shot = params.get('shot');
const autoParam = params.get('auto') === '1';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
  canvas.style.width = innerWidth + 'px';
  canvas.style.height = innerHeight + 'px';
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

let g = shot ? freshShotGame(shot, seed) : newRun(seed);
g.auto = autoParam;
if (autoParam) { g.screen = 'play'; startStage(g); g.attract = false; }
window.__game = { g, version: 'gobble-dash-a1' };

// ---------- actions ----------
function startGame() {
  ensureAudio(); startMusic();
  g = newRun(seed);
  g.auto = autoParam;
  window.__game.g = g;
  g.screen = 'play'; g.attract = false;
  startStage(g);
  sfx.gobble();
}

function doJump() {
  if (g.screen !== 'play' || g.paused) return;
  const t = g.turkey;
  if (t.onGround && !t.sliding) {
    t.vy = -640; t.onGround = false; t.sliding = false;
    sfx.jump();
  }
}

function doSlide() {
  if (g.screen !== 'play' || g.paused) return;
  const t = g.turkey;
  if (t.onGround) { t.sliding = true; t.slideT = 0.55; sfx.slide(); }
}

function doDash() {
  if (g.screen !== 'play' || g.paused) return;
  const t = g.turkey;
  if (t.dashCd <= 0) {
    t.dashT = 0.35; t.dashCd = 1.3 * g.dashCdMul;
    sfx.dash();
    burst(g, 330, g.turkey.y - 30, '#FFD166', 8);
  }
}

function doHide() {
  if (g.screen !== 'play' || g.paused) return;
  const t = g.turkey;
  const hay = nearHaystack(g);
  if (hay && g.hides > 0 && !t.hidden) {
    t.hidden = true; t.hideT = g.hideTime; g.hides -= 1; g.hidesUsed += 1;
    hay.got = true;
    startSearch(g);
    sfx.hide();
    addFloat(g, 330, g.turkey.y - 130, 'HIDDEN IN THE HAY!', '#5B7A3A');
    awardFeat(g, 'hide');
  }
}

function pickDraft(i) {
  if (g.screen !== 'draft') return;
  const u = g.draftChoices[i];
  if (!u) return;
  u.apply(g);
  g.upgrades.push(u);
  sfx.draft();
  // set bonus: 2+ of a set heals gap
  const n = g.upgrades.filter((x) => x.set === u.set).length;
  if (n === 2) {
    g.gap = clamp(g.gap + 12, 0, g.maxGap);
    addFloat(g, 640, 200, 'SET BONUS! +12 GAP', '#5B7A3A');
  }
  g.stage += 1;
  g.screen = 'play';
  startStage(g);
}

function toggleMute() {
  ensureAudio();
  setMuted(!isMuted());
  g.muted = isMuted();
}

function togglePause() {
  if (g.screen === 'play') { g.paused = !g.paused; }
}

// ---------- input ----------
bindInput(canvas, {
  onKey(code) {
    ensureAudio();
    if (code === 'KeyM') { toggleMute(); return; }
    if (code === 'KeyP') { togglePause(); return; }
    if (g.screen === 'title' && (code === 'Enter' || code === 'Space')) { startGame(); return; }
    if (g.screen === 'end' && (code === 'KeyR' || code === 'Enter' || code === 'Space')) { startGame(); return; }
    if (g.screen === 'draft' && ['Digit1', 'Digit2', 'Digit3'].includes(code)) {
      pickDraft(parseInt(code.slice(-1), 10) - 1); return;
    }
    if (g.screen !== 'play') return;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') doJump();
    else if (code === 'ArrowDown' || code === 'KeyS') doSlide();
    else if (code === 'ShiftLeft' || code === 'ShiftRight') doDash();
    else if (code === 'KeyH') doHide();
  },
  onClick(x, y) {
    ensureAudio();
    if (g.screen === 'title') {
      if (x > W / 2 - 150 && x < W / 2 + 150 && y > 318 && y < 382) startGame();
      return;
    }
    if (g.screen === 'end') {
      if (x > W / 2 - 160 && x < W / 2 + 160 && y > 638 && y < 690) startGame();
      return;
    }
    if (g.screen === 'draft') {
      for (let i = 0; i < 3; i++) {
        const cx = 150 + i * 340;
        if (x > cx && x < cx + 300 && y > 246 && y < 546) { pickDraft(i); return; }
      }
      return;
    }
    // play screen: click zones — left third jump, middle slide, right dash
    if (g.screen === 'play') {
      if (x < W / 3) doJump();
      else if (x < (2 * W) / 3) doSlide();
      else doDash();
    }
  },
});

// ---------- autopilot (plays for real: must clear stage 1) ----------
function autopilot(g, dt) {
  const t = g.turkey;
  if (t.hidden) return;
  // split threats: ground hazards first (they kill by landing on them),
  // knives second (dash only when no ground threat is near).
  let ground = null, knife = null, lasso = null, oven = null;
  for (const h of g.hazards) {
    if (h.hit || h.scored) continue;
    const dx = h.x - 330;
    const lo = h.kind === 'lasso' ? -140 : -60; // lasso winds up at the farmer's hand
    if (dx < lo || dx > 520) continue;
    if (h.kind === 'knife') { if (!knife || h.x < knife.x) knife = h; }
    else if (h.kind === 'lasso') { if (!lasso || h.x < lasso.x) lasso = h; }
    else if (h.kind === 'oven') { if (!oven || h.x < oven.x) oven = h; }
    else if (!ground || h.x < ground.x) ground = h;
  }
  if (oven && oven.x - 330 < 420 && t.onGround) { doSlide(); return; }
  if (lasso) {
    if (lasso.windup !== undefined && lasso.windup > 0.15) return; // wait out the wind-up
    const dx = lasso.x - 330;
    if (dx < 320 && t.dashCd <= 0 && !ground) { doDash(); return; }
    if (dx < 200 && t.onGround && !ground) { doJump(); return; }
  }
  if (ground) {
    const dx = ground.x - 330;
    if (ground.kind === 'pumpkin') {
      if (dx < 180 && t.onGround && !t.sliding) doJump();
    } else if (ground.kind === 'fence' || ground.kind === 'mud') {
      if (dx < 120 && t.onGround && !t.sliding) doJump();
    }
    return; // ground threat owns the decision; never dash into it for a knife
  }
  if (knife) {
    // Knife aimed at the turkey's column: a dead-centre blade (|landX-330| < 45)
    // can ONLY be dashed through — jumping rises into the falling blade.
    // Dash late (fallTime <= 0.38) so the 0.35s invulnerability covers the
    // whole danger band until the blade sticks in the dirt. A blade 45-80px
    // off-centre misses the turkey on its own: no action. Jump only as a
    // last resort when the dash is cooling down.
    const fallTime = Math.max(0, (GROUND_Y - knife.y) / Math.max(1, knife.vy));
    const landX = knife.x - 250 * fallTime;
    if (Math.abs(landX - 330) < 45) {
      if (fallTime <= 0.38 && t.dashCd <= 0) doDash();
      else if (fallTime <= 0.38) doJump();
    }
  }
  if (!ground && !knife) {
    // grab low corn: jump if a corn is high and near
    for (const p of g.pickups) {
      if (p.got || p.kind === 'hay' || p.sx === undefined) continue;
      if (p.sx > 330 && p.sx < 430 && p.y < GROUND_Y - 80 && t.onGround) { doJump(); return; }
    }
  }
  // hide opportunistically when the farmer is close and a haystack is near
  if (g.gap < 30 && nearHaystack(g) && g.hides > 0) doHide();
}

// ---------- update ----------
function updateRun(g, dt) {
  const t = g.turkey;
  // timers
  if (t.dashCd > 0) t.dashCd -= dt;
  if (t.dashT > 0) t.dashT -= dt;
  if (t.invulnT > 0) t.invulnT -= dt;
  if (t.slideT > 0) { t.slideT -= dt; if (t.slideT <= 0) t.sliding = false; }
  if (t.hidden) {
    t.hideT -= dt;
    if (t.hideT <= 0) {
      t.hidden = false;
      g.gap = clamp(g.gap + 15, 0, g.maxGap);
      addFloat(g, 330, t.y - 130, 'LOST HIM! +15 GAP', '#5B7A3A');
    }
  }
  // gravity
  if (!t.onGround) {
    t.vy += 1500 * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y) { t.y = GROUND_Y; t.vy = 0; t.onGround = true; }
  }
  t.run += dt;
  if (t.onGround && Math.floor(t.run * 6) !== Math.floor((t.run - dt) * 6)) sfx.step();

  const result = updateWorld(g, dt);
  updateFarmer(g, dt);
  checkHits(g);

  // gap-collapse catch
  if (g.gap <= 0 && g.screen === 'play') {
    g.lives = 0;
    finishRun(g, false, 'CAUGHT — THE FARMER GOT YOU!');
    sfx.lose();
    return;
  }
  if (g.screen === 'end') { if (g.won) sfx.win(); else sfx.lose(); return; }
  if (result === 'draft') {
    // build a deterministic-ish 3-card draft: one per set when possible
    const pool = [...UPGRADES];
    const rng = mulberry32(g.seed * 31 + g.stage * 13 + g.score);
    const picks = [];
    const sets = ['SWIFT', 'SNEAK', 'FEAST'];
    for (const s of sets) {
      const inSet = pool.filter((u) => u.set === s);
      picks.push(inSet[Math.floor(rng() * inSet.length)]);
    }
    g.draftChoices = picks;
    g.draftFromStage = g.stage;
    g.draftHover = 1;
    g.screen = 'draft';
    sfx.draft();
  }
}

function updateAttract(g, dt) {
  // title-screen demo: the turkey runs on its own behind the poster
  if (g.screen !== 'title') return;
  const t = g.turkey;
  if (!t.onGround) {
    t.vy += 1500 * dt; t.y += t.vy * dt;
    if (t.y >= GROUND_Y) { t.y = GROUND_Y; t.vy = 0; t.onGround = true; }
  }
  t.run += dt;
  updateWorld(g, dt);
  updateFarmer(g, dt);
  if (g.screen !== 'title') { /* stage ended in attract: restart the demo */ }
  if (g.stageDist >= STAGES[g.stage - 1].length || g.gap <= 0) {
    const keepBest = g.best;
    const fresh = newRun(g.seed);
    fresh.best = keepBest; fresh.screen = 'title'; fresh.attract = true;
    Object.assign(g, fresh);
    startStage(g);
  }
  // autopilot plays the demo
  autopilot(g, dt);
}

// ---------- loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
  last = now;
  if (!g.frozen && !g.paused) {
    if (g.screen === 'play') {
      if (g.auto || g.attract) autopilot(g, dt);
      updateRun(g, dt);
    } else if (g.screen === 'title') {
      updateAttract(g, dt);
    }
  }
  // draw
  ctx.clearRect(0, 0, W, H);
  if (g.screen === 'title') {
    drawScene(ctx, g);
    drawTitle(ctx, g);
  } else if (g.screen === 'play') {
    drawScene(ctx, g);
    drawHUD(ctx, g);
  } else if (g.screen === 'draft') {
    drawScene(ctx, g);
    drawHUD(ctx, g);
    drawDraft(ctx, g);
  } else if (g.screen === 'end') {
    drawScene(ctx, g);
    drawEnd(ctx, g);
  }
  // farmer phase badge: absolute topmost layer, above the HUD, so no panel,
  // particle, banner or top bar can ever cover it.
  drawPhaseBadge(ctx, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
