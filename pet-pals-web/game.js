// Pet Pals: a corgi and a kitten catch falling treats (1 or 2 players)
const FLOOR = 430;
const GOOD = ['🦴', '🐟', '🍪', '🧀'];
let pets, things, wait, left, drags;

const game = {
  mode: 1,
  reset() {
    pets = [{ face: '🐶', name: 'Corgi', x: game.mode === 2 ? 250 : 400, score: 0, stun: 0 }];
    if (game.mode === 2) pets.push({ face: '🐱', name: 'Kitty', x: 550, score: 0, stun: 0 });
    things = []; wait = 0.5; left = 45; drags = {};
    setScore('45s');
  },
  press(x, y, id) {
    const pet = pets.reduce((a, b) => (Math.abs(a.x - x) <= Math.abs(b.x - x) ? a : b));
    drags[id] = { pet, x };
  },
  move(x, y, id) { if (drags[id]) drags[id].x = x; },
  release(x, y, id) { delete drags[id]; },
  update(dt) {
    left -= dt;
    pets.forEach((p, i) => {
      p.stun = Math.max(0, p.stun - dt);
      const solo = pets.length === 1;
      let dir = 0;
      if (i === 0 && (keys.KeyA || (solo && keys.ArrowLeft))) dir = -1;
      if (i === 0 && (keys.KeyD || (solo && keys.ArrowRight))) dir = 1;
      if (i === 1 && keys.ArrowLeft) dir = -1;
      if (i === 1 && keys.ArrowRight) dir = 1;
      const drag = Object.values(drags).find((d) => d.pet === p);
      if (drag && Math.abs(drag.x - p.x) > 6) dir = Math.sign(drag.x - p.x);
      if (!p.stun) p.x = Math.max(40, Math.min(W - 40, p.x + dir * 430 * dt));
    });

    wait -= dt;
    if (wait <= 0) {
      const bad = Math.random() < 0.25;
      things.push({ x: rand(40, W - 40), y: -30, bad, icon: bad ? '🥦' : GOOD[Math.floor(rand(0, GOOD.length))], v: rand(170, 280) });
      wait = rand(0.3, 0.65);
    }
    for (const t of things) {
      t.y += t.v * dt;
      const p = pets.find((q) => Math.abs(q.x - t.x) < 48 && Math.abs(t.y - (FLOOR - 10)) < 30);
      if (!p) continue;
      t.gone = true;
      if (t.bad) { p.score = Math.max(0, p.score - 2); p.stun = 0.6; } else p.score++;
    }
    things = things.filter((t) => !t.gone && t.y < H + 40);
    setScore(Math.max(0, Math.ceil(left)) + 's');

    if (left > 0) return;
    const [a, b] = pets;
    if (!b) {
      end('Yummy! 🐶', `Treats ${a.score} · Best ${best('petPalsBest', a.score)}`);
      WynnBoard.submit('pet-pals', a.score);
    }
    else {
      const title = a.score === b.score ? "It's a tie! 🤝" : `${a.score > b.score ? a.name : b.name} wins! 🏆`;
      end(title, `🐶 ${a.score}  ·  🐱 ${b.score}`);
    }
  },
  draw() {
    ctx.fillStyle = '#9fdcff';
    ctx.fillRect(0, 0, W, H);
    emoji('🌳', 80, 330, 200); emoji('🌳', 730, 350, 150);
    for (let i = 0; i < 20; i++) box(i * 42 + 6, 340, 24, 100, [12, 12, 0, 0], '#e9bd85');
    ctx.fillStyle = '#8ed15a';
    ctx.fillRect(0, FLOOR, W, H - FLOOR);
    for (let i = 0; i < 9; i++) emoji('🌸', i * 95 + 30, FLOOR + 45 + (i % 2) * 14, 24);
    for (const t of things) emoji(t.icon, t.x, t.y, 44);
    pets.forEach((p) => {
      emoji(p.face, p.x, FLOOR - 10, 80);
      if (p.stun) emoji('💫', p.x, FLOOR - 70, 34);
      box(p.x - 28, FLOOR + 34, 56, 30, 15, '#fff');
      ctx.font = '800 20px "Baloo 2", sans-serif';
      ctx.fillStyle = '#2e0a3d';
      ctx.fillText(p.score, p.x, FLOOR + 50);
    });
  },
};
run(game);
