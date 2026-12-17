// Jelly Jump: hold to charge, let go to hop to the next block
const TOP = 360;
const G = 1500;
let blocks, jelly, charge, charging, camera, score, time;

function addBlock() {
  const prev = blocks[blocks.length - 1];
  const hard = Math.min(1, score / 30);
  const w = rand(130 - hard * 50, 180 - hard * 70);
  blocks.push({ x: prev.x + prev.w + rand(60, 150 + hard * 90), w, n: blocks.length });
}
function startCharge() {
  if (!jelly.air) charging = true;
}
function hop() {
  if (!charging) return;
  charging = false;
  jelly.air = true;
  jelly.vx = 160 + charge * 330;
  jelly.vy = -480 - charge * 260;
  charge = 0;
}

run({
  reset() {
    score = 0; blocks = [{ x: 60, w: 200, n: 0 }];
    for (let i = 0; i < 6; i++) addBlock();
    jelly = { x: 160, y: TOP, vx: 0, vy: 0, air: false, on: 0 };
    charge = 0; charging = false; camera = 0; time = 0;
    setScore('0');
  },
  press: startCharge,
  release: hop,
  key(code, down) { if (code === 'Space' || code === 'ArrowUp') (down ? startCharge : hop)(); },
  update(dt) {
    time += dt;
    if (charging) charge = Math.min(1, charge + dt * 1.1);
    if (jelly.air) {
      const before = jelly.y;
      jelly.vy += G * dt;
      jelly.x += jelly.vx * dt;
      jelly.y += jelly.vy * dt;
      if (jelly.vy > 0 && before <= TOP && jelly.y >= TOP) {
        const b = blocks.find((p) => jelly.x > p.x - 18 && jelly.x < p.x + p.w + 18);
        if (b) {
          jelly.y = TOP; jelly.air = false;
          score = Math.max(score, b.n);
          setScore(String(score));
          while (blocks[blocks.length - 1].n < score + 6) addBlock();
        }
      }
      if (jelly.y > H + 60) {
        end('Splash!', `Blocks ${score} · Best ${best('jellyJumpBest', score)}`);
        WynnBoard.submit('jelly-jump', score);
      }
    }
    camera += (jelly.x - 180 - camera) * Math.min(1, dt * 5);
  },
  draw() {
    ctx.fillStyle = '#63bdf5';
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 230 - camera * 0.3) % 1150 + 1150) % 1150 - 150;
      const cy = 70 + (i % 3) * 45;
      dot(cx, cy, 30, '#fff'); dot(cx + 34, cy - 12, 38, '#fff'); dot(cx + 70, cy, 28, '#fff');
    }
    ctx.fillStyle = '#2d8fe0';
    ctx.fillRect(0, 450, W, 50);
    for (const b of blocks) {
      box(b.x - camera, TOP, b.w, 160, 14, '#2f6fe0');
      box(b.x - camera, TOP, b.w, 26, 13, '#8fe3ff');
    }
    const x = jelly.x - camera;
    const squash = charging ? charge * 0.35 : 0;
    const wobble = jelly.air ? 0 : Math.sin(time * 6) * 0.03;
    ctx.save();
    ctx.translate(x, jelly.y);
    ctx.scale(1 + squash + wobble, 1 - squash - wobble);
    box(-32, -58, 64, 58, [32, 32, 18, 18], '#ff4fa3');
    dot(-12, -34, 5, '#2e0a3d'); dot(12, -34, 5, '#2e0a3d');
    box(-8, -23, 16, 9, [0, 0, 9, 9], '#2e0a3d');
    dot(-16, -46, 6, '#ff9ccb');
    ctx.restore();
    if (charging) {
      box(x - 40, jelly.y - 92, 80, 14, 7, '#fff');
      box(x - 40, jelly.y - 92, 14 + charge * 66, 14, 7, '#4c0f9e');
    }
  },
});
