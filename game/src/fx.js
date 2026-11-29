// GOBBLE DASH — fx.js: juice that sells speed and danger.
// One job: cosmetic effects (shadows, trails, dust, speed lines, glow, vignette, embers).
// Deterministic — driven by g.time / g.distance only.
import { W, H, GROUND_Y } from './config.js';

export function shadow(ctx, x, rx, alpha = 0.3) {
  ctx.fillStyle = `rgba(28,25,23,${alpha})`;
  ctx.beginPath(); ctx.ellipse(x, GROUND_Y + 8, rx, rx * 0.22, 0, 0, Math.PI * 2); ctx.fill();
}

export function knifeTrail(ctx, h) {
  const len = 120;
  const gr = ctx.createLinearGradient(h.x, h.y, h.x, h.y - len);
  gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.strokeStyle = gr; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(h.x, h.y - 20); ctx.lineTo(h.x - Math.sin(h.rot || 0) * len, h.y - len); ctx.stroke();
  ctx.lineCap = 'butt';
}

export function dust(ctx, g, tk) {
  if (!tk.onGround || tk.hidden) return;
  const t = g.time;
  for (let k = 0; k < 6; k++) {
    const ph = (t * 3 + k * 0.17) % 1;
    const x = 290 - ph * 110, y = GROUND_Y - 6 - ph * 22, r = 5 + ph * 12;
    ctx.fillStyle = `rgba(246,242,233,${(0.45 * (1 - ph)).toFixed(3)})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}

export function speedLines(ctx, g) {
  const t = g.time;
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const y = 120 + ((i * 53) % 400), x = ((i * 211 - t * 1800) % (W + 300) + (W + 300)) % (W + 300) - 150, l = 90 + (i % 4) * 40;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y); ctx.stroke();
  }
}

// additive glow (oven mouth, blast lane)
export function glow(ctx, x, y, r, rgb, a) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gr = ctx.createRadialGradient(x, y, 4, x, y, r);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

export function embers(ctx, g) {
  const t = g.time;
  for (let i = 0; i < 22; i++) {
    const x = 760 + ((i * 53 + t * 22) % 520), y = GROUND_Y - 30 - ((t * 70 + i * 41) % 380);
    const a = 0.8 - ((t * 70 + i * 41) % 380) / 480;
    ctx.fillStyle = `rgba(255,${180 + (i % 3) * 20},80,${a.toFixed(3)})`;
    ctx.beginPath(); ctx.arc(x + Math.sin(t * 3 + i) * 8, y, 2 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
}

export function vignette(ctx, strength = 0.38, tint = '20,10,6') {
  const gr = ctx.createRadialGradient(W / 2, H * 0.52, H * 0.42, W / 2, H * 0.52, H * 1.02);
  gr.addColorStop(0, `rgba(${tint},0)`); gr.addColorStop(1, `rgba(${tint},${strength})`);
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
}
