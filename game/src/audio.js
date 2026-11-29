// GOBBLE DASH — audio.js: procedural Web Audio (no files, no network).
// Gobble, footsteps, knife whoosh, oven roar, pickup chime, victory jingle.
let actx = null;
let muted = false;
let musicTimer = null;

export function ensureAudio() {
  if (actx || muted) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    actx = new AC();
  } catch { actx = null; }
}

export function setMuted(m) {
  muted = m;
  if (actx) { if (m) actx.suspend(); else actx.resume(); }
}
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', vol = 0.15, slideTo = null, delay = 0) {
  if (!actx || muted) return;
  const t0 = actx.currentTime + delay;
  const o = actx.createOscillator();
  const gn = actx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gn.gain.setValueAtTime(vol, t0);
  gn.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(gn); gn.connect(actx.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

function noise(dur, vol = 0.2, low = 400, delay = 0) {
  if (!actx || muted) return;
  const t0 = actx.currentTime + delay;
  const len = Math.floor(actx.sampleRate * dur);
  const buf = actx.createBuffer(1, len, actx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = actx.createBufferSource(); src.buffer = buf;
  const f = actx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = low;
  const gn = actx.createGain(); gn.gain.value = vol;
  src.connect(f); f.connect(gn); gn.connect(actx.destination);
  src.start(t0);
}

export const sfx = {
  gobble() { tone(420, 0.09, 'square', 0.12, 300); tone(520, 0.08, 'square', 0.1, 340, 0.09); tone(380, 0.12, 'square', 0.1, 260, 0.18); },
  jump() { tone(300, 0.16, 'sine', 0.14, 620); },
  slide() { noise(0.18, 0.12, 900); },
  dash() { noise(0.25, 0.18, 1600); tone(180, 0.2, 'sawtooth', 0.08, 480); },
  whoosh() { noise(0.3, 0.16, 2400); },
  hit() { tone(140, 0.3, 'sawtooth', 0.2, 60); noise(0.2, 0.2, 500); },
  corn() { tone(880, 0.09, 'sine', 0.14); tone(1320, 0.12, 'sine', 0.12, null, 0.07); },
  feather() { tone(660, 0.1, 'sine', 0.14); tone(880, 0.1, 'sine', 0.14, null, 0.09); tone(1320, 0.18, 'sine', 0.14, null, 0.18); },
  hide() { tone(500, 0.2, 'triangle', 0.1, 900); },
  dodge() { tone(700, 0.08, 'sine', 0.12, 990); tone(990, 0.1, 'sine', 0.1, null, 0.07); },
  telegraph() { tone(880, 0.07, 'square', 0.09); tone(880, 0.07, 'square', 0.09, null, 0.12); },
  lasso() { tone(700, 0.12, 'square', 0.1, 200); },
  oven() { noise(0.7, 0.22, 700); tone(90, 0.6, 'sawtooth', 0.1, 50); },
  draft() { tone(523, 0.12, 'sine', 0.13); tone(659, 0.12, 'sine', 0.13, null, 0.1); tone(784, 0.2, 'sine', 0.13, null, 0.2); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'sine', 0.15, null, i * 0.14)); },
  lose() { [400, 350, 300, 200].forEach((f, i) => tone(f, 0.25, 'sawtooth', 0.1, null, i * 0.16)); },
  step() { noise(0.05, 0.05, 600); },
};

// Cheerful banjo-ish loop: pentatonic plucks over a soft bass. Timer-driven, no assets.
const MELODY = [523, 587, 659, 784, 880, 784, 659, 587, 523, 659, 784, 1047, 880, 784, 659, 523];
export function startMusic() {
  if (musicTimer || !actx) return;
  let i = 0;
  musicTimer = setInterval(() => {
    if (muted || !actx) return;
    const n = MELODY[i % MELODY.length];
    tone(n, 0.22, 'triangle', 0.05);
    if (i % 4 === 0) tone(131, 0.4, 'sine', 0.06);
    i++;
  }, 260);
}
export function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}
