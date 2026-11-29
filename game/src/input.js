// GOBBLE DASH — input.js: keyboard + mouse. One job: turn presses/clicks into
// game actions. The game logic lives in main.js; this file only dispatches.
export function bindInput(canvas, actions) {
  const keys = new Set();
  const down = (code) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      // prevent page scroll on game keys
    }
    if (keys.has(code)) return;
    keys.add(code);
    actions.onKey(code);
  };
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    down(e.code);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (canvas.width / r.width);
    const y = (e.clientY - r.top) * (canvas.height / r.height);
    actions.onClick(x, y);
  });
  return keys;
}

export function isDown(keys, ...codes) {
  return codes.some((c) => keys.has(c));
}
