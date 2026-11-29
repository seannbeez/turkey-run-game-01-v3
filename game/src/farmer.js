// GOBBLE DASH — farmer.js: the farmer AI in 4 phases (Stroll / Chase / Search / Corner).
// One job: how the farmer closes the gap, throws lassos and searches haystacks.
import { FARMER_PHASES, clamp } from './config.js';
import { canThrowLasso } from './fairnessScheduler.js';
import { addFloat, burst } from './world.js';

export function phaseDef(g) {
  return FARMER_PHASES.find((p) => p.id === g.farmer.phase) ?? FARMER_PHASES[1];
}

export function updateFarmer(g, dt) {
  const f = g.farmer;
  f.phaseT += dt;
  const def = phaseDef(g);
  const slow = g.farmerSlow;

  // gap drift per phase (per second)
  let drift = def.rate * slow;
  if (g.stage === 1) drift = Math.min(drift, 0.4);
  if (g.turkey.hidden) drift = -2.2; // hiding shakes him off fast
  if (g.turkey.dashT > 0) drift -= 2.0;
  g.gap = clamp(g.gap - drift * dt * 2.2, 0, g.maxGap);

  // phase transitions
  if (f.phase === 'stroll' && (g.stage >= 2 || g.distance > 150)) setPhase(g, 'chase');
  if (f.phase === 'chase' && g.stage >= 6) setPhase(g, 'corner');
  if (f.phase === 'search' && f.phaseT > 3.5) setPhase(g, g.stage >= 6 ? 'corner' : 'chase');
  if (f.phase === 'corner' && g.stage < 6) setPhase(g, 'chase');

  // lasso throws in chase/corner phases — never in stage 1 (fairness: lasso
  // and knife must never share a time window on the opening stage).
  f.lassoCd -= dt;
  if ((f.phase === 'chase' || f.phase === 'corner') && f.lassoCd <= 0 && !g.turkey.hidden && canThrowLasso(g)) {
    f.lassoCd = f.phase === 'corner' ? 5 : 8;
    f.throwT = 0.45; // wind-up, drawn as throwing pose
    g.hazards.push({
      kind: 'lasso', x: farmerX(g) + 60, y: 556 - 30, vy: 0, vx: 0,
      w: 44, h: 44, rot: 0, rotV: 0, scored: false, hit: false, rope: true, fly: true, windup: 0.5,
    });
    addFloat(g, farmerX(g), 556 - 170, 'LASSO!', '#D64545');
  }
  if (f.throwT > 0) f.throwT -= dt;
  // gap-collapse catch is decided by the main loop (updateRun), which calls finishRun.
}

export function setPhase(g, id) {
  const prev = g.farmer.phase;
  if (prev === id) return;
  g.farmer.phase = id;
  g.farmer.phaseT = 0;
  const def = FARMER_PHASES.find((p) => p.id === id);
  // SPOTTED!: the farmer clocks the turkey coming out of hiding — the one
  // moment the chase visibly restarts. Any other change keeps its plain label.
  if (id === 'chase' && prev === 'search') addFloat(g, 330, 556 - 190, 'SPOTTED!', '#D64545');
  else addFloat(g, 330, 556 - 190, `FARMER: ${def.name}!`, id === 'corner' ? '#D64545' : '#F2A93B');
}

// Farmer screen x from the gap meter: gap 100 -> far behind (x ~ 60), gap 0 -> on top of turkey.
export function farmerX(g) {
  const t = clamp(g.gap / g.maxGap, 0, 1);
  return 330 - (40 + (1 - t) * 250);
}

export function startSearch(g) {
  setPhase(g, 'search');
  burst(g, farmerX(g), 556 - 80, '#F2A93B', 10);
}
