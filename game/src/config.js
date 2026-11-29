// GOBBLE DASH — config.js: every tunable number, stage, hazard, upgrade and feat.
// One job: the game's data. No drawing, no logic.
export const W = 1280;
export const H = 720;
export const GROUND_Y = 556;
export const TURKEY_X = 330;
export const SEED_DEFAULT = 1;

export const PALETTE = {
  navy: '#1A2234',
  ink: '#1C1917',
  terracotta: '#C4532E',
  amber: '#F2A93B',
  gold: '#FFD166',
  cream: '#F6F2E9',
  paper: '#FBF7EC',
  leaf: '#5B7A3A',
  corn: '#F7C948',
  red: '#D64545',
  skyTop: '#F7D9A0',
  skyMid: '#F2B880',
  night: '#232B45',
};

// 7 stages — farmyard to freedom road. length in metres, speed in px/s.
export const STAGES = [
  { n: 1, name: 'FARMYARD', sub: 'Dawn break-out', length: 420, speed: 250, sky: ['#F7D9A0', '#E8A56B'], ground: '#B98A4E', grass: '#7A9A4A', hazards: ['fence', 'pumpkin', 'knife'], pickups: 14, hides: 1 },
  { n: 2, name: 'BARN', sub: 'Hayloft dash', length: 460, speed: 275, sky: ['#EFC07E', '#C98A52'], ground: '#A67C3D', grass: '#8A7A3A', hazards: ['fence', 'knife', 'mud'], pickups: 15, hides: 1 },
  { n: 3, name: 'CORNFIELD', sub: 'Golden maze rows', length: 500, speed: 300, sky: ['#F2C268', '#DD9A4E'], ground: '#9C7A3A', grass: '#C9A227', hazards: ['pumpkin', 'knife', 'mud', 'fence'], pickups: 18, hides: 1 },
  { n: 4, name: 'ORCHARD', sub: 'Falling apples', length: 520, speed: 320, sky: ['#F0B26B', '#C97E4A'], ground: '#8F6B38', grass: '#6E8F3E', hazards: ['pumpkin', 'knife', 'lasso', 'fence'], pickups: 16, hides: 1 },
  { n: 5, name: 'CREEK CROSSING', sub: 'Leap the logs', length: 540, speed: 340, sky: ['#E9A86B', '#B97A4E'], ground: '#7E6242', grass: '#5E8A5A', hazards: ['fence', 'knife', 'mud', 'lasso'], pickups: 16, hides: 0 },
  { n: 6, name: 'FARMHOUSE KITCHEN', sub: 'The oven waits', length: 580, speed: 360, sky: ['#D98A52', '#8A4A30'], ground: '#6B4A2E', grass: '#7A5A38', hazards: ['knife', 'oven', 'lasso', 'pumpkin'], pickups: 15, hides: 1 },
  { n: 7, name: 'FREEDOM ROAD', sub: 'Run for the hills', length: 620, speed: 390, sky: ['#F7D9A0', '#7A9AC9'], ground: '#8A7A4E', grass: '#5B7A3A', hazards: ['knife', 'lasso', 'fence', 'pumpkin', 'mud'], pickups: 18, hides: 0 },
];

// 6 hazards. kind, how to beat it, damage (gap loss) and score for dodging.
export const HAZARDS = {
  knife:   { label: 'CARVING KNIFE', beat: 'DASH or JUMP clear', gap: 16, dodge: 40 },
  pumpkin: { label: 'ROLLING PUMPKIN', beat: 'JUMP it', gap: 14, dodge: 30 },
  fence:   { label: 'FENCE', beat: 'JUMP it', gap: 12, dodge: 25 },
  mud:     { label: 'MUD PUDDLE', beat: 'JUMP it / DASH over', gap: 10, dodge: 20 },
  lasso:   { label: 'FARMER LASSO', beat: 'DASH through', gap: 18, dodge: 50 },
  oven:    { label: 'OVEN FIRE-BLAST', beat: 'SLIDE under', gap: 20, dodge: 60 },
};

// 9 upgrades in 3 sets of 3. Draft PICK 1 OF 3 between stages.
export const UPGRADES = [
  { id: 'boots',   name: 'FEATHER BOOTS', set: 'SWIFT',  icon: '👢', desc: '+12% run speed, +8 gap on dodge', apply: (s) => { s.speedMul *= 1.12; } },
  { id: 'wind',    name: 'TAILWIND',      set: 'SWIFT',  icon: '💨', desc: 'Dash recharges 40% faster', apply: (s) => { s.dashCdMul *= 0.6; } },
  { id: 'sprinter',name: 'SPRINT HEART',  set: 'SWIFT',  icon: '❤️', desc: '+6 max gap, start each stage +10 gap', apply: (s) => { s.maxGap += 6; } },
  { id: 'cloak',   name: 'HAY CLOAK',     set: 'SNEAK',  icon: '🌾', desc: '+1 hide use, hide lasts longer', apply: (s) => { s.hides += 1; s.hideTime += 0.8; } },
  { id: 'quiet',   name: 'SILENT FEATHERS', set: 'SNEAK', icon: '🪶', desc: 'Farmer phases slow down 15%', apply: (s) => { s.farmerSlow *= 0.85; } },
  { id: 'shadow',  name: 'SHADOW PLUME',  set: 'SNEAK',  icon: '🌑', desc: 'First hit each stage is ignored', apply: (s) => { s.freeHit = true; } },
  { id: 'magnet',  name: 'CORN MAGNET',    set: 'FEAST',  icon: '🌽', desc: 'Corn flies to you, +25% corn score', apply: (s) => { s.cornMul *= 1.25; } },
  { id: 'second',  name: 'SECOND WIND',   set: 'FEAST',  icon: '💛', desc: '+1 LIFE (max 4)', apply: (s) => { s.lives = Math.min(4, s.lives + 1); s.maxLives = Math.max(s.maxLives, s.lives); } },
  { id: 'spicy',   name: 'SPICY DASH',     set: 'FEAST',  icon: '🌶️', desc: 'Dash smashes hazards: +100 per smash', apply: (s) => { s.dashSmash = true; } },
];

export const SET_BONUS = {
  SWIFT: 'SWIFT SET (2+): +10% speed, dash never slows you',
  SNEAK: 'SNEAK SET (2+): farmer loses you twice as fast',
  FEAST: 'FEAST SET (2+): every corn heals +2 gap',
};

// 12 feats — earned in play, shown on the victory scorecard.
export const FEATS = [
  { id: 'firstcorn', name: 'FIRST CORN', desc: 'Grab your first corn' },
  { id: 'corn10', name: 'CORN HOARDER', desc: 'Collect 10 corn in one run' },
  { id: 'corn30', name: 'CORN KING', desc: 'Collect 30 corn in one run' },
  { id: 'dodge5', name: 'SLIPPERY', desc: 'Dodge 5 hazards in a row' },
  { id: 'dodge15', name: 'UNTOUCHABLE', desc: 'Dodge 15 hazards in a row' },
  { id: 'feather', name: 'GOLDEN PLUME', desc: 'Catch a golden feather' },
  { id: 'hide', name: 'HAY GHOST', desc: 'Hide in a haystack and escape' },
  { id: 'dash', name: 'DASH MASTER', desc: 'Smash a hazard with Spicy Dash' },
  { id: 'stage3', name: 'HALFWAY HOME', desc: 'Clear stage 3' },
  { id: 'kitchen', name: 'OVEN SURVIVOR', desc: 'Clear the kitchen (stage 6)' },
  { id: 'nolife', name: 'FLAWLESS WING', desc: 'Clear a stage without a hit' },
  { id: 'escaped', name: 'THANKSGIVING HERO', desc: 'Escape! Reach Freedom Road end' },
];

// 5 hide spots (haystacks) — one per stage 1,2,3,4,6.
export const HIDE_SPOTS = [
  { stage: 1, at: 0.55, label: 'HAYSTACK' },
  { stage: 2, at: 0.45, label: 'HAYSTACK' },
  { stage: 3, at: 0.60, label: 'HAYSTACK' },
  { stage: 4, at: 0.50, label: 'HAYSTACK' },
  { stage: 6, at: 0.40, label: 'HAYSTACK' },
];

export const FARMER_PHASES = [
  { id: 'stroll', name: 'STROLL', desc: 'Farmer strolls, gap grows slowly', rate: 0.4 },
  { id: 'chase', name: 'CHASE', desc: 'Farmer sprints after you!', rate: 1.0 },
  { id: 'search', name: 'SEARCH', desc: 'Farmer searches the hay…', rate: -0.6 },
  { id: 'corner', name: 'CORNER', desc: 'Cornered in the kitchen! Knives fly', rate: 1.6 },
];

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
export function lerp(a, b, t) { return a + (b - a) * t; }
