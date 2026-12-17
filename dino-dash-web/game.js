// Dino Dash: an endless desert run
const GROUND = 410;
const X = 130;
let y, vy, jumps, things, speed, dist, stars, wait, time;

function jump() {
  if (jumps >= 2) return;
  vy = jumps === 0 ? -720 : -600;
  jumps++;
}

function dino(px, py) {
  const swing = y < GROUND ? 0 : Math.sin(time * 18) * 9;
  ctx.fillStyle = '#4caf50';
  ctx.beginPath();
  ctx.moveTo(px - 20, py - 30); ctx.lineTo(px - 62, py - 48); ctx.lineTo(px - 18, py - 56);
  ctx.fill();
  for (let i = 0; i < 3; i++) dot(px - 18 + i * 7, py - 60 - i * 12, 8, '#f4623a');
  box(px - 28, py - 58, 54, 46, 22, '#5fcf5a');
  box(px - 6, py - 98, 52, 48, 20, '#5fcf5a');
  box(px - 18 + swing, py - 18, 16, 18, 6, '#3f9e45');
  box(px + 6 - swing, py - 18, 16, 18, 6, '#3f9e45');
  dot(px + 24, py - 80, 8, '#fff');
  dot(px + 26, py - 80, 5, '#2e0a3d');
  box(px + 20, py - 66, 26, 6, 3, '#2e0a3d');
}

run({
  reset() {
    y = GROUND; vy = 0; jumps = 0; things = []; speed = 340; dist = 0; stars = 0; wait = 1; time = 0;
    setScore('0');
  },
  press: jump,
  key(code) { if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') jump(); },
  update(dt) {
    time += dt;
    speed = Math.min(640, speed + 7 * dt);
    dist += speed * dt;
    vy += 2000 * dt;
    y += vy * dt;
    if (y >= GROUND) { y = GROUND; vy = 0; jumps = 0; }

    wait -= dt;
    if (wait <= 0) {
      things.push({ x: W + 40, h: rand(45, 85), star: false });
      if (Math.random() < 0.6) things.push({ x: W + 40 + speed * 0.45, y: rand(200, 330), star: true });
      wait = rand(1.05, 1.7);
    }
    const score = Math.floor(dist / 40) + stars * 25;
    for (const t of things) {
      t.x -= speed * dt;
      if (t.star) {
        if (!t.got && Math.hypot(t.x - X, t.y - (y - 50)) < 52) { t.got = true; stars++; }
      } else if (Math.abs(t.x - X) < 38 && y > GROUND - t.h + 8) {
        end('Ouch! A cactus!', `Score ${score} · Best ${best('dinoDashBest', score)}`);
        WynnBoard.submit('dino-dash', score);
      }
    }
    things = things.filter((t) => t.x > -60 && !t.got);
    setScore(String(score));
  },
  draw() {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#8fd3ff'); sky.addColorStop(1, '#ffe3b0');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) {
      const mx = ((i * 220 - dist * 0.2) % 1320 + 1320) % 1320 - 200;
      box(mx, 230 + (i % 3) * 40, 130, 220, 30, '#e89a5c');
      box(mx + 20, 200 + (i % 3) * 40, 60, 80, 20, '#f0aa6a');
    }
    ctx.fillStyle = '#e8b66b';
    ctx.fillRect(0, GROUND, W, H - GROUND);
    for (let i = 0; i < 12; i++) box(((i * 80 - dist) % 960 + 960) % 960 - 80, GROUND + 25 + (i % 3) * 20, 24, 8, 4, '#c98f4c');
    for (const t of things) {
      if (t.star) { emoji('⭐', t.x, t.y, 40); continue; }
      box(t.x - 11, GROUND - t.h, 22, t.h, 11, '#2f8f4e');
      box(t.x - 28, GROUND - t.h * 0.7, 20, 12, 6, '#2f8f4e');
      box(t.x + 8, GROUND - t.h * 0.5, 20, 12, 6, '#2f8f4e');
    }
    dino(X, y);
  },
});
