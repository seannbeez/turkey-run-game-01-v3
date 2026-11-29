// GOBBLE DASH — ovenTelegraph.js: the 0.5s oven fire-blast telegraph (v2).
// One job: warn the player BEFORE the oven fires, so sliding under the
// blast is a fair reaction, not a guess. The telegraph is an aim line +
// warning glow across the blast lane plus a warning pill.
import { GROUND_Y } from './config.js';
import { warningPill } from './art.js';

export const OVEN_TELEGRAPH_S = 0.5;

export function startOvenTelegraph(g) {
  g.ovenTelegraphT = OVEN_TELEGRAPH_S;
  g.ovenActive = false;
}

// Counts the telegraph down. Returns true on the exact frame the blast fires.
export function updateOvenTelegraph(g, dt) {
  if (g.ovenTelegraphT <= 0) return false;
  g.ovenTelegraphT -= dt;
  return g.ovenTelegraphT <= 0;
}

export function drawOvenTelegraph(ctx, g) {
  if (g.ovenTelegraphT <= 0) return;
  const pulse = 0.55 + 0.45 * Math.sin(g.time * 14);
  // warning glow across the blast lane (oven mouth at x ~1150, lane to x ~720)
  ctx.save();
  ctx.fillStyle = `rgba(255,122,26,${(0.22 * pulse).toFixed(3)})`;
  ctx.fillRect(720, GROUND_Y - 46, 430, 46);
  // aim line: dashed amber line along the ground from the oven mouth
  ctx.strokeStyle = `rgba(255,209,102,${(0.65 + 0.35 * pulse).toFixed(3)})`;
  ctx.lineWidth = 4;
  ctx.setLineDash([16, 10]);
  ctx.beginPath(); ctx.moveTo(1150, GROUND_Y - 6); ctx.lineTo(720, GROUND_Y - 6); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  // v3 cover shot sets hideTelegraphPill: the banner already carries the oven
  // warning, so the cover keeps ONE big callout; the aim line + glow above
  // still show the 0.5s telegraph. Live play always shows the pill.
  if (!g.hideTelegraphPill) warningPill(ctx, '⬇ SLIDE!', 930, GROUND_Y - 150, 20);
}
