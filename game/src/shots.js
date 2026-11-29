// GOBBLE DASH — shots.js: deterministic ?shot= states for screenshots.
// ?shot=start|play|hide|end&seed=1 builds a fixed, frozen frame — no wall-clock
// time, no live RNG drift — so the same URL always renders the same pixels.
import { newRun, startStage, awardFeat, gradeFor } from './world.js';
import { UPGRADES, STAGES } from './config.js';
import { placeHayAtTurkey } from './hideSpotSystem.js';

export function applyShot(g, shot, seed) {
  g.frozen = true;
  if (shot === 'start') {
    g.screen = 'title';
    g.stage = 1; g.score = 0; g.distance = 0; g.time = 6.4;
    startStage(g);
    // attract demo: turkey mid-run, farmer behind, a knife falling
    g.hazards.push({ kind: 'knife', x: 980, y: 120, vy: 420, vx: 0, w: 26, h: 70, rot: 0.3, rotV: 0, scored: false, hit: false });
    g.hazards.push({ kind: 'pumpkin', x: 820, y: 534, vy: 0, vx: 0, w: 52, h: 44, rot: 0.6, rotV: 0, scored: false, hit: false });
    g.pickups.forEach((p) => { p.sx = 330 + (p.d - 0) * 0.35; if (p.kind === 'hay') p.got = true; });
    g.best = 8420;
  } else if (shot === 'play') {
    // COVER: stage 6 kitchen climax — turkey mid-jump, farmer big in front
    // blocking the path with a raised knife and a readable CORNER badge,
    // knives falling, oven blasting with a 0.5s telegraph (aim line + glow),
    // full HUD, Lives 2/3. ONE big callout (the banner). The ground ahead
    // past the farmer is a CLEAR escape gap.
    g.screen = 'play';
    g.stage = 6; g.score = 7840; g.combo = 9; g.maxCombo = 12;
    g.distance = 2314; g.stageDist = 402; g.lives = 2; g.maxLives = 3;
    g.gap = 88; g.maxGap = 100; g.time = 12.7; g.elapsed = 87;
    g.dodged = 21; g.dodgedStreak = 6; g.cornGot = 24; g.feathersGot = 2;
    g.upgrades = [UPGRADES[0], UPGRADES[3], UPGRADES[6]];
    g.feats = { firstcorn: true, corn10: true, dodge5: true, feather: true, hide: true };
    g.grade = 'A';
    g.stageScores = [1240, 1180, 1420, 1290, 1330];
    startStage(g);
    g.gap = 92; // farmer close behind the turkey (x ~280), CORNER badge clear of the left panel
    g.stageDist = 402; g.distance = 2314;
    g.turkey.y = 556 - 120; g.turkey.vy = -260; g.turkey.onGround = false; g.turkey.run = 12.7;
    g.farmer.phase = 'corner'; g.farmer.throwT = 0.3;
    // v3: farmer BIG and IN FRONT (x 560, scale 1.55) blocking the path, with
    // the turkey's escape gap kept clear to his right (600–1180).
    g.farmerShot = { x: 560, scale: 1.55 };
    g.ovenActive = true; g.ovenBlast = 0.7; g.ovenTelegraphT = 0.5;
    g.hideTelegraphPill = true;
    // v3 cover: ONE big callout only — the banner. Telegraph pill hidden;
    // the aim line + glow still show the 0.5s telegraph.
    // hazards in frame
    g.hazards.push({ kind: 'knife', x: 480, y: 290, vy: 460, vx: 0, w: 26, h: 70, rot: 0.25, rotV: 0, scored: false, hit: false });
    g.hazards.push({ kind: 'knife', x: 900, y: 250, vy: 480, vx: 0, w: 26, h: 70, rot: -0.2, rotV: 0, scored: false, hit: false });
    g.hazards.push({ kind: 'pumpkin', x: 560, y: 534, vy: 0, vx: 0, w: 52, h: 44, rot: 0.9, rotV: 0, scored: false, hit: false });
    g.hazards.push({ kind: 'oven', x: 1180, y: 556, vy: 0, vx: 0, w: 150, h: 90, rot: 0, rotV: 0, scored: false, hit: false, ttl: 0.7 });
    g.pickups.forEach((p) => { if (p.kind === 'hay') { p.got = true; return; } p.sx = 330 + (p.d - 4020) * 0.35; });
    g.pickups.push({ d: 0, kind: 'corn', got: false, y: 470, sx: 700 });
    g.pickups.push({ d: 0, kind: 'feather', got: false, y: 380, sx: 960 });
    g.banner = 'OVEN FIRE-BLAST! DODGE!'; g.bannerT = 1.5;
    // v3: DODGED float moved to y 258 — clear of the banner (bottom 240)
    // and of the turkey's head (top ~286).
    g.floats.push({ x: 330, y: 236, text: 'DODGED +60', color: '#FFD166', life: 1 });
  } else if (shot === 'hide') {
    // v3: CORNFIELD HIDE & SEEK (stage 3) — a mid-game stage that looks
    // clearly different from the farmyard title and the kitchen cover:
    // golden corn rows + haystack. Turkey HIDDEN in the haystack with a
    // HIDDEN pill; farmer in SEARCH phase with a '?' badge.
    g.screen = 'play';
    g.stage = 3; g.score = 3120; g.combo = 4; g.maxCombo = 6;
    g.distance = 1111; g.stageDist = 231; g.lives = 3; g.maxLives = 3;
    g.gap = 55; g.maxGap = 100; g.time = 9.2; g.elapsed = 24;
    g.dodged = 8; g.dodgedStreak = 4; g.cornGot = 9; g.feathersGot = 0;
    g.hides = 1; g.hidesUsed = 1;
    g.upgrades = [UPGRADES[0]];
    g.feats = { firstcorn: true, dodge5: true, hide: true };
    g.grade = 'B';
    g.stageScores = [2140, 1980];
    startStage(g);
    g.gap = 92; // farmer right beside the haystack, searching; '?' badge clear of the left panel
    g.stageDist = 231; g.distance = 1111;
    g.turkey.hidden = true; g.turkey.hideT = 2.0; g.turkey.run = 9.2;
    g.farmer.phase = 'search'; g.farmer.phaseT = 1.2; g.farmer.throwT = 0;
    g.banner = ''; g.bannerT = 0;
    // v3: haystack staged at x 460 (clear of the left panel), turkey PEEKS
    // from inside it (head + tail out, body behind the hay); farmer staged
    // at x 320 so his '? SEARCH' badge clears the left panel and he never
    // covers the haystack or the HAY pill; pill shifted right+down so its
    // whole text is visible.
    g.hideHayX = 460; g.hidePeek = true;
    g.farmerShot = { x: 320, scale: 1.55 };
    g.hidePillDx = 60; g.hidePillDy = 22;
    placeHayAtTurkey(g);
    g.pickups.forEach((p) => { if (p.kind !== 'hay') p.sx = 330 + (p.d - 2310) * 0.35; });
    g.pickups.push({ d: 0, kind: 'corn', got: false, y: 470, sx: 640 });
    g.pickups.push({ d: 0, kind: 'corn', got: false, y: 440, sx: 760 });
    g.hazards.push({ kind: 'pumpkin', x: 980, y: 534, vy: 0, vx: 0, w: 52, h: 44, rot: 0.4, rotV: 0, scored: false, hit: false });
  } else if (shot === 'draft') {
    g.screen = 'draft';
    g.stage = 2; g.draftFromStage = 1; g.score = 2140; g.lives = 3;
    g.gap = 71; g.distance = 486; g.stageDist = 0; g.dodged = 8; g.cornGot = 9;
    g.upgrades = [UPGRADES[0]];
    g.stageScores = [2140];
    // deterministic 3 choices: one per set
    g.draftChoices = [UPGRADES[4], UPGRADES[1], UPGRADES[7]];
    g.draftHover = 1;
    g.feats = { firstcorn: true, dodge5: true };
    startStage(g);
    g.screen = 'draft';
  } else if (shot === 'end') {
    g.screen = 'end';
    g.won = true; g.caught = false; g.endReason = 'ESCAPED — FREEDOM ROAD!';
    g.stage = 7; g.score = 12840; g.distance = 3640; g.stageDist = 620;
    g.lives = 3; g.maxLives = 3; g.gap = 84; g.combo = 14; g.maxCombo = 18;
    g.dodged = 47; g.cornGot = 38; g.feathersGot = 4; g.hidesUsed = 3;
    g.upgrades = [UPGRADES[0], UPGRADES[1], UPGRADES[3], UPGRADES[6], UPGRADES[8]];
    g.stageScores = [2140, 1980, 2310, 1890, 1760, 1540, 1220];
    g.feats = { firstcorn: true, corn10: true, corn30: true, dodge5: true, dodge15: true, feather: true, hide: true, dash: true, stage3: true, kitchen: true, nolife: true, escaped: true };
    g.grade = gradeFor(g);
    g.newBest = true; g.best = 12840;
    g.time = 2.4;
  }
  return g;
}

export function freshShotGame(shot, seed) {
  const g = newRun(seed);
  return applyShot(g, shot, seed);
}
