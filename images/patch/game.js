// Shared helpers for the four Play Patch games: canvas, keys, start/end panel, game loop.
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const W = (canvas.width = 800);
const H = (canvas.height = 500);
const keys = {};

function rand(a, b) { return a + Math.random() * (b - a); }

function box(x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}
function dot(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
function emoji(char, x, y, size) {
  ctx.font = size + 'px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#000';
  ctx.fillText(char, x, y);
}

function best(key, value) {
  let top = 0;
  try { top = Number(localStorage.getItem(key)) || 0; } catch (e) {}
  if (value > top) {
    top = value;
    try { localStorage.setItem(key, top); } catch (e) {}
  }
  return top;
}

function setScore(text) {
  const el = document.getElementById('score');
  if (el.textContent !== text) el.textContent = text;
}

// game = { reset(), update(dt), draw(), press(x, y, id), move(), release(), key(code, down) }
let running = false;
let endedAt = 0;
function run(game) {
  const panel = document.querySelector('.panel');
  const start = () => {
    if (running || performance.now() - endedAt < 500) return;
    game.reset();
    panel.hidden = true;
    running = true;
  };
  panel.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.mode) game.mode = Number(b.dataset.mode);
    b.blur();
    start();
  }));

  const at = (e) => {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) * (W / r.width), (e.clientY - r.top) * (H / r.height), e.pointerId];
  };
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    if (running && game.press) game.press(...at(e));
  });
  canvas.addEventListener('pointermove', (e) => { if (running && game.move) game.move(...at(e)); });
  ['pointerup', 'pointercancel'].forEach((type) => canvas.addEventListener(type, (e) => {
    if (running && game.release) game.release(...at(e));
  }));
  addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    keys[e.code] = true;
    if (e.repeat) return;
    if (!running && (e.code === 'Space' || e.code === 'Enter')) start();
    else if (running && game.key) game.key(e.code, true);
  });
  addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (running && game.key) game.key(e.code, false);
  });
  addEventListener('blur', () => Object.keys(keys).forEach((k) => (keys[k] = false)));

  game.reset();
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.max(0, Math.min(0.033, (now - last) / 1000));
    last = now;
    if (running) game.update(dt);
    game.draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function end(title, detail) {
  running = false;
  endedAt = performance.now();
  const panel = document.querySelector('.panel');
  panel.querySelector('h2').textContent = title;
  panel.querySelector('p').textContent = detail;
  panel.hidden = false;
}
