// GOBBLE DASH — fairnessScheduler.js: Stage 1 fairness rules (v2).
// One job: keep the opening stage fair so a first-time run (and the
// autopilot) can clear it with lives to spare. No drawing, no physics.
// Rules:
//   1. Lasso and knife NEVER share a time window in Stage 1 — the farmer
//      simply does not throw a lasso on stage 1, so knives are the only
//      air threat and ground hazards are the only ground threat.
//   2. Stage 1 spawns run slower (longer gaps between threats).
//   3. Stage 1 knives fall slower and aim with a wider spread, so fewer
//      of them land dead-centre on the turkey's column.

export function canThrowLasso(g) {
  return g.stage !== 1;
}

export function spawnInterval(g) {
  if (g.stage === 1) return 1.45 + g.rng() * 0.7;
  const base = Math.max(0.55, 1.15 - g.stage * 0.07);
  return base + g.rng() * 0.7;
}

export function knifeAimSpread(g) {
  return g.stage === 1 ? 140 : 90;
}

export function knifeFallSpeed(g) {
  return g.stage === 1 ? 400 : 420 + g.stage * 30;
}
