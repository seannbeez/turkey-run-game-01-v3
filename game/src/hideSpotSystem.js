// GOBBLE DASH — hideSpotSystem.js: the haystack hide system (v2).
// One job: everything about hiding — placing the haystack for the hide
// screenshot and drawing the HIDDEN indicator so the tactic reads at a
// glance. The hide mechanic itself (H key, farmer SEARCH phase) lives in
// main.js / farmer.js; this file only stages and labels it.
import { GROUND_Y } from './config.js';
import { warningPill } from './art.js';

// Put the stage's haystack at the shot's staging x (v3 hide shot: 460, clear
// of the farmer and the left panel) and hide the turkey inside it, for the
// deterministic hide screenshot. Live play never sets hideHayX (default 330).
export function placeHayAtTurkey(g) {
  for (const p of g.pickups) {
    if (p.kind === 'hay') { p.sx = g.hideHayX ?? 330; p.got = false; }
  }
}

// Big HIDDEN pill above the haystack while the turkey is hidden. Kept high
// (y GROUND_Y-260) so it never collides with the farmer's '?' SEARCH badge,
// which sits lower, directly above the farmer's head.
export function drawHiddenIndicator(ctx, g) {
  if (!g.turkey.hidden) return;
  warningPill(ctx, 'HIDDEN!', g.hideHayX ?? 330, GROUND_Y - 260, 26);
}
