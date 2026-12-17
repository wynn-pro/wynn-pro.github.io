// Cloud Racers: steer a kart along the sky road to the castle
const LEFT = 200;
const RIGHT = 600;
const FINISH = 18000;
const CAR_Y = 400;
let x, dist, speed, things, wait, stars, time, spin, touch;

function kart(px) {
  ctx.save();
  ctx.translate(px, CAR_Y);
  ctx.rotate(spin > 0 ? spin * 12 : 0);
  [[-40, -20], [26, -20], [-40, 22], [26, 22]].forEach(([wx, wy]) => box(wx, wy, 14, 28, 6, '#2b2b33'));
  box(-26, -38, 52, 90, 20, '#e5413d');
  box(-5, -34, 10, 30, 4, '#fff');
  dot(0, 12, 19, '#ffcf9e');
  box(-19, -10, 38, 18, 9, '#7a4526');
  box(-16, 4, 32, 7, 3, '#7ecbff');
  ctx.restore();
}

run({
  reset() {
    x = 400; dist = 0; speed = 300; things = []; wait = 0.8; stars = 0; time = 0; spin = 0; touch = 0;
    setScore('⭐ 0');
  },
  press(px) { touch = px < W / 2 ? -1 : 1; },
  release() { touch = 0; },
  update(dt) {
    time += dt;
    spin = Math.max(0, spin - dt);
    speed = Math.min(560, speed + (speed < 300 ? 220 : 12) * dt);
    dist += speed * dt;
    let dir = touch;
    if (keys.ArrowLeft || keys.KeyA) dir = -1;
    if (keys.ArrowRight || keys.KeyD) dir = 1;
    x = Math.max(LEFT + 40, Math.min(RIGHT - 40, x + dir * 360 * dt));

    wait -= dt;
    if (wait <= 0 && dist < FINISH - 800) {
      const storm = Math.random() < 0.6;
      things.push({ x: rand(LEFT + 45, RIGHT - 45), y: -50, storm });
      wait = rand(0.35, 0.75);
    }
    for (const t of things) {
      t.y += speed * dt;
      if (t.gone || Math.hypot(t.x - x, t.y - CAR_Y) > 55) continue;
      t.gone = true;
      if (t.storm) { speed = 120; spin = 0.5; } else stars++;
    }
    things = things.filter((t) => !t.gone && t.y < H + 60);
    setScore('⭐ ' + stars);
    if (dist >= FINISH) {
      const score = Math.max(0, Math.round(1000 - time * 10)) + stars * 20;
      end('You made it! 🏰', `${time.toFixed(1)} seconds · ⭐ ${stars} · Score ${score} · Best ${best('cloudRacersBest', score)}`);
      WynnBoard.submit('cloud-racers', score);
    }
  },
  draw() {
    ctx.fillStyle = '#b9a1f5';
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 14; i++) {
      const cy = ((i * 90 + dist * 0.5) % 700) - 100;
      const cx = i % 2 ? 90 + (i % 3) * 30 : 710 - (i % 3) * 30;
      dot(cx, cy, 36, '#f3ecff'); dot(cx + 38, cy + 12, 28, '#f3ecff'); dot(cx - 36, cy + 14, 26, '#f3ecff');
    }
    box(LEFT - 14, -20, RIGHT - LEFT + 28, H + 40, 20, '#fff');
    ctx.fillStyle = '#7f6fc0';
    ctx.fillRect(LEFT, 0, RIGHT - LEFT, H);
    for (let i = 0; i < 8; i++) box(395, ((i * 80 + dist) % 640) - 80, 10, 40, 5, '#fff');
    const finishY = CAR_Y - (FINISH - dist);
    if (finishY > -80) {
      for (let i = 0; i < 20; i++) {
        ctx.fillStyle = i % 2 ? '#2e0a3d' : '#fff';
        ctx.fillRect(LEFT + i * 20, finishY, 20, 20);
        ctx.fillStyle = i % 2 ? '#fff' : '#2e0a3d';
        ctx.fillRect(LEFT + i * 20, finishY + 20, 20, 20);
      }
      emoji('🏰', 400, finishY - 50, 80);
    }
    for (const t of things) emoji(t.storm ? '🌩️' : '⭐', t.x, t.y, t.storm ? 58 : 42);
    kart(x);
    box(20, 20, 22, 200, 11, '#fff');
    const done = Math.min(1, dist / FINISH);
    box(20, 220 - Math.max(22, done * 200), 22, Math.max(22, done * 200), 11, '#4c0f9e');
    emoji('🏁', 31, 245, 26);
  },
});
