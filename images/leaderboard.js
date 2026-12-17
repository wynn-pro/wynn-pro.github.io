// Wynn Studio leaderboards: one shared online top 10 for every game.
//
// Scores live in the Supabase table "game_scores" (setup: tools/game-leaderboard.sql).
// A game adds this file and calls, when the player's game ends:
//
//   WynnBoard.submit('dino-dash', score);
//
// That opens a small window: the player types a name, the score is saved, and the top 10
// shows. Every score is also kept in this browser, so it still works offline.
// The home page uses WynnBoard.GAMES and WynnBoard.topAll() to show every game's board.
(function () {
  const SUPABASE_URL = 'https://havjhzdkkpbftmimnsbm.supabase.co';
  // the publishable key is meant to be public: the database only lets it read scores and add new ones
  const SUPABASE_KEY = 'sb_publishable_IhIlOX6AEPUwMZVO7i_iTA_W5bpHvHJ';
  const HEADERS = { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' };
  const SIZE = 10;
  const NAME_KEY = 'wynnBoardName';
  const LOCAL_KEY = 'wynnBoardScores';

  // id: [title, emoji, unit, lower is better, folder]
  // unit 'time' scores are milliseconds and the smallest time wins.
  // A game with no folder still has a board, but the home page doesn't list it.
  const GAMES = {
    'dino-dash': ['Dino Dash', '🦖', 'points', false, 'dino-dash-web'],
    'jelly-jump': ['Jelly Jump', '🍮', 'blocks', false, 'jelly-jump-web'],
    'cloud-racers': ['Cloud Racers', '🏎️', 'points', false, 'cloud-racers-web'],
    'pet-pals': ['Pet Pals', '🐶', 'treats', false, 'pet-pals-web'],
    'mega-mania': ['Mega Mania Games', '🎮', 'XP', false, 'mega-mania-games-web'],
    'dragon-blocks': ['Dragon Blocks', '🐲', 'time', true, 'dragon-blocks-web'],
    'pip-quest': ["Pip's Quest", '🦊', 'points', false, 'pip-quest-web'],
    'speedway-beach': ['Speedway 5 Billion: Coconut Beach', '🏁', 'time', true, 'speedway-5-billion-web'],
    'speedway-jungle': ['Speedway 5 Billion: Jungle Jumble', '🏁', 'time', true, 'speedway-5-billion-web'],
    'speedway-pirate': ['Speedway 5 Billion: Pirate Cove', '🏁', 'time', true, 'speedway-5-billion-web'],
    'neon-flip': ['Neon Flip', '🌌', 'points', false, 'neon-flip'],
    'cosmo-crates': ['Cosmo Crates', '🚀', 'points', false, 'cosmo-crates-web'],
    'sugar-pipes': ['Sugar Pipes', '🍭', 'stars', false, 'sugar-pipes-web'],
    'colour-match': ['Colour Match: Colour Rush', '🎨', 'colours', false, 'colour-match-web'],
    'quiz-40': ['40 Questions', '🧠', 'points', false, 'quiz-40-web'],
    'writing-test': ['Writing Test', '✒️', 'points', false, 'writing-test-web'],
    'spelling-test': ['Spelling Test', '✏️', 'correct', false, 'spelling-test-web'],
    '99-nights': ['99 Nights', '🔥', 'gems', false, '99-nights-web'],
    'ridge-raid': ['Ridge Raid', '🎯', 'time', true, 'ridge-raid-web'],
    'math-test': ['Quick Math Test', '⚡', 'correct', false, 'math-test-web'],
    'brickhop-obby': ['Brickhop Obby', '🧱', 'time', true, 'brickhop-obby-web'],
    'ninja-sky-obby': ['Ninja Sky Obby', '🥷', 'time', true, 'ninja-sky-obby-web'],
    'zipper-dash': ['Zipper Dash', '🏃', 'points', false, 'zipper-dash-web'],
    'hedgehog-hustle': ['Hedgehog Hustle', '🦔', 'points', false, 'hedgehog-hustle-web'],
    'frostspire': ['Frostspire: Endless', '🧙', 'waves', false, 'frostspire-web'],
    'castle-defense': ['Castle Defense', '🏰', 'points', false, 'castle-defense-web'],
    'frostfall': ['Frostfall', '❄️', 'days', false, 'frostfall-web'],
    'island-builder': ['Island Builder', '🏝️', 'days', true, 'island-builder-web'],
    'battleship': ['Battleship Bay', '🚢', 'coins', false, 'battleship'],
    'dying-sun': ['Empire of the Dying Sun', '🌅', 'kills', false, 'dying-sun-web'],
    'goal-rush': ['Goal Rush', '⚽', 'goals ahead', false, 'goal-rush-web'],
    'star-snackers': ['Star Snackers', '🚀', 'points', false, 'star-snackers-web'],
    'block-blaster': ['Block Blaster', '💥', 'points', false, 'block-blaster-web'],
    'slice-master': ['Slice Master: Blitz', '🔪', 'points', false, 'slice-master-web'],
    'wobblebow': ['Wobblebow', '🏹', 'duels won', false, 'wobblebow-web'],
    'redline-rush-downtown-dash': ['Redline Rush: Downtown Dash', '🚗', 'time', true, 'redline-rush-web'],
    'redline-rush-dune-run': ['Redline Rush: Dune Run', '🚗', 'time', true, 'redline-rush-web'],
    'redline-rush-frostpeak': ['Redline Rush: Frostpeak', '🚗', 'time', true, 'redline-rush-web'],
    'follow-the-line': ['Follow the Line', '🚗', 'points', false, 'follow-the-line-web'],
    'orbit-defender': ['Orbit Defender', '☄️', 'points', false, 'orbit-defender-web'],
    'last-keep': ['Last Keep', '🏰', 'stars', false, 'last-keep-web'],
    'throne-forsaken': ['Throne of the Forsaken', '🎯', 'waves', false, 'throne-forsaken-web'],
    'bastion-ops': ['Bastion Ops', '🪖', 'points', false, 'bastion-ops-web'],
    'buccaneer-bay': ['Buccaneer Bay', '🏴‍☠️', 'ships sunk', false, 'buccaneer-bay-web'],
    'deadzone': ['Dead Zone Defence', '🧟', 'stars', false, 'deadzone-web'],
    'worlds-last-dawn': ["The World's Last Dawn", '🌅', 'points', false, 'worlds-last-dawn-web'],
    'paperland': ['Paperland', '✂️', 'days', true, 'paperland-web'],
    'pickaxe-miner': ['Pickaxe Miner', '⛏️', '$', false, 'pickaxe-miner-web'],
    'pottery-master': ['Pottery Master', '🏺', 'stars', false, 'pottery-master-web'],
    'realm-mage': ['Realm Mage', '🏰', 'points', false, 'realm-mage-web'],
    'beastcaller': ['Beastcaller Arena', '🐉', 'points', false, 'beastcaller-web'],
    'rune-realms': ['Rune Realms', '🏰', 'tiles', false, 'rune-realms-web'],
    'iron-front': ['Iron Front', '🪖', 'kills', false, 'iron-front-web'],
    'food-fight-heroes': ['Food Fight Heroes', '🍕', 'stages', false, 'food-fight-heroes-web'],
    'wizard-brawl': ['Wizard Brawl', '🧙', 'points', false, 'wizard-brawl-web'],
    'jungle-jam': ['Jungle Jam', '🐒', 'points', false, ''],
    'castle-defense-medieval': ['Castle Defense: Medieval', '🏰', 'waves', false, ''],
  };

  function info(game) {
    const g = GAMES[game] || [game, '🎮', 'points', false, ''];
    return { id: game, title: g[0], emoji: g[1], unit: g[2], lower: g[3], folder: g[4] };
  }

  function format(score, unit) {
    if (unit === 'time') {
      const cs = Math.round(score / 10);
      const m = Math.floor(cs / 6000);
      const s = ((cs % 6000) / 100).toFixed(2);
      return m ? `${m}:${s.padStart(5, '0')}` : `${s}s`;
    }
    const n = Number(score).toLocaleString();
    if (unit === '$') return '$' + n;
    return unit === 'points' ? n : `${n} ${unit}`;
  }

  const better = (lower) => (a, b) => (lower ? a.score - b.score : b.score - a.score);

  // one row per name (capitals and spaces don't count), best score first
  function bestPerName(list, lower) {
    const seen = new Set();
    return [...list].sort(better(lower)).filter((e) => {
      const key = String(e.name).trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  // ---------- this browser ----------
  function localAll() {
    try {
      const list = JSON.parse(localStorage.getItem(LOCAL_KEY));
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }
  function localSave(entry) {
    const list = [...localAll(), entry].slice(-1000);
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(list)); } catch (e) {}
  }
  function localTop(game) {
    const g = info(game);
    return bestPerName(localAll().filter((e) => e.game === game), g.lower).slice(0, SIZE);
  }

  // ---------- online ----------
  async function rpcTop(game, perGame) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/top_scores`, {
      method: 'POST',
      headers: HEADERS,
      body: JSON.stringify({ p_game: game, per_game: perGame }),
    });
    if (!res.ok) throw new Error(`Supabase said ${res.status}`);
    return res.json();
  }

  // { list, online }: the top 10 of one game
  async function top(game) {
    try {
      return { list: await rpcTop(game, SIZE), online: true };
    } catch (e) {
      return { list: localTop(game), online: false };
    }
  }

  // { lists: {game: [...]}, online }: the top scores of every game, for the home page
  async function topAll(perGame = SIZE) {
    try {
      const lists = {};
      for (const row of await rpcTop(null, perGame)) (lists[row.game] = lists[row.game] || []).push(row);
      return { lists, online: true };
    } catch (e) {
      const lists = {};
      for (const game of new Set(localAll().map((x) => x.game))) lists[game] = localTop(game).slice(0, perGame);
      return { lists, online: false };
    }
  }

  // save a score without showing anything (for games with their own name box)
  async function record(game, name, score) {
    const g = info(game);
    const entry = {
      game,
      name: String(name).trim().slice(0, 16),
      score: Math.max(0, Math.round(Number(score) || 0)),
      lower_is_better: g.lower,
    };
    if (!entry.name || !entry.score) return false;
    localSave(entry);
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/game_scores`, {
        method: 'POST',
        headers: { ...HEADERS, Prefer: 'return=minimal' },
        body: JSON.stringify(entry),
      });
      return res.ok;
    } catch (e) { return false; }
  }

  // ---------- the window ----------
  const CSS = `
  .wb-back{position:fixed;inset:0;z-index:2147483000;background:rgba(20,8,30,.62);display:flex;
    align-items:center;justify-content:center;padding:16px;font:16px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif}
  .wb-box{background:#fdf6ec;color:#2e0a3d;border:4px solid #2e0a3d;border-radius:22px;box-shadow:0 8px 0 #2e0a3d;
    width:min(380px,100%);max-height:calc(100vh - 32px);overflow:auto;padding:18px 18px 14px;text-align:left}
  .wb-box h2{margin:0 0 4px;font-size:22px;line-height:1.2;color:#2e0a3d}
  .wb-you{margin:0 0 10px;font-weight:700;color:#7a3fa0}
  .wb-form{display:flex;gap:8px;margin:0 0 12px}
  .wb-form input{flex:1;min-width:0;font:inherit;padding:9px 12px;border:3px solid #2e0a3d;border-radius:12px;background:#fff;color:#2e0a3d}
  .wb-btn{font:inherit;font-weight:800;padding:9px 14px;border:3px solid #2e0a3d;border-radius:12px;background:#ffd23f;color:#2e0a3d;cursor:pointer}
  .wb-btn:hover{filter:brightness(1.05)} .wb-btn.ghost{background:#fff}
  .wb-list{list-style:none;margin:0;padding:0;counter-reset:wb}
  .wb-list li{counter-increment:wb;display:flex;gap:10px;align-items:center;padding:6px 8px;border-radius:10px;color:#2e0a3d}
  .wb-list li:nth-child(odd){background:rgba(46,10,61,.06)}
  .wb-list li::before{content:counter(wb);width:26px;text-align:center;font-weight:800}
  .wb-list li:nth-child(1)::before{content:"🥇"} .wb-list li:nth-child(2)::before{content:"🥈"} .wb-list li:nth-child(3)::before{content:"🥉"}
  .wb-list .n{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .wb-list b{font-variant-numeric:tabular-nums}
  .wb-list li.me{background:#6ee7c0}
  .wb-note{margin:8px 0 0;font-size:13px;opacity:.75}
  .wb-foot{display:flex;justify-content:flex-end;margin-top:12px}`;

  let root = null;
  // Escape closes the window wherever the focus is (capture: before the game sees the key)
  addEventListener('keydown', (e) => {
    if (root && e.key === 'Escape') { e.stopPropagation(); close(); }
  }, true);
  let lastSubmit = { game: '', score: NaN, at: 0 };

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;   // textContent, so a name can't break the page
    return e;
  }

  function close() {
    if (root) root.remove();
    root = null;
  }

  function open(game, score) {
    close();
    if (!document.getElementById('wb-style')) {
      const style = el('style');
      style.id = 'wb-style';
      style.textContent = CSS;
      document.head.appendChild(style);
    }
    const g = info(game);
    root = el('div', 'wb-back');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    // keep keys, taps and clicks inside the window away from the game underneath
    for (const type of ['keydown', 'keyup', 'keypress', 'pointerdown', 'pointerup', 'mousedown', 'mouseup',
      'click', 'touchstart', 'touchend', 'wheel']) {
      root.addEventListener(type, (e) => {
        e.stopPropagation();
      });
    }
    root.addEventListener('click', (e) => { if (e.target === root) close(); });

    const box = el('div', 'wb-box');
    box.append(el('h2', '', `🏆 ${g.emoji} ${g.title}`));
    const list = el('ol', 'wb-list');
    const note = el('p', 'wb-note', 'Loading scores…');
    let mine = null;

    const show = async () => {
      const { list: rows, online } = await top(game);
      if (!root) return;
      list.replaceChildren();
      for (const row of rows) {
        const li = el('li');
        if (mine && row.name.trim().toLowerCase() === mine.name.toLowerCase() && row.score === mine.score) li.className = 'me';
        li.append(el('span', 'n', row.name), el('b', '', format(row.score, g.unit)));
        list.appendChild(li);
      }
      note.textContent = !rows.length ? 'No scores yet. Be the first!'
        : online ? '' : 'Offline: showing scores from this computer.';
      note.hidden = !note.textContent;
    };

    if (score != null) {
      box.append(el('p', 'wb-you', `Your ${g.unit === 'time' ? 'time' : 'score'}: ${format(score, g.unit)}`));
      const form = el('form', 'wb-form');
      const input = el('input');
      input.maxLength = 16;
      input.placeholder = 'Your name';
      input.setAttribute('aria-label', 'Your name');
      input.autocomplete = 'off';
      try { input.value = localStorage.getItem(NAME_KEY) || ''; } catch (e) {}
      const save = el('button', 'wb-btn', 'Save');
      save.type = 'submit';
      form.append(input, save);
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = input.value.trim().slice(0, 16);
        if (!name) { input.focus(); return; }
        try { localStorage.setItem(NAME_KEY, name); } catch (err) {}
        form.remove();
        mine = { name, score: Math.round(score) };
        note.textContent = 'Saving…';
        note.hidden = false;
        const ok = await record(game, name, score);
        await show();
        if (!ok && root) { note.textContent = "Couldn't reach the online leaderboard. Saved on this computer."; note.hidden = false; }
      });
      box.append(form);
      setTimeout(() => { input.focus(); input.select(); }, 50);
    }

    const foot = el('div', 'wb-foot');
    const done = el('button', 'wb-btn ghost', 'Close');
    done.type = 'button';
    done.addEventListener('click', close);
    foot.append(done);
    box.append(list, note, foot);
    root.append(box);
    document.body.appendChild(root);
    if (score == null) done.focus();
    show();
  }

  // The game ended: ask for a name and show the top 10.
  // Calling it again for the same score straight away does nothing, so games that
  // reach "game over" in a loop only open the window once.
  function submit(game, score) {
    score = Math.round(Number(score) || 0);
    if (score <= 0 || !isFinite(score)) return;
    const now = Date.now();
    if (lastSubmit.game === game && lastSubmit.score === score && now - lastSubmit.at < 4000) return;
    if (root) return;
    lastSubmit = { game, score, at: now };
    open(game, score);
  }

  window.WynnBoard = { GAMES, info, format, submit, show: (game) => open(game, null), close, top, topAll, record };
})();
