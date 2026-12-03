const WIDTH = 248;
const HEIGHT = 132;
const GROUND = 119;
const SECONDS = 36;
const BEST_KEY = 'desklog:lunar-record';
const PLAYER_SPEED = 145;
const LANES = [20, 50, 82, 124, 165, 198, 228];
const CONTROLS = new Map([['arrowleft', -1], ['a', -1], ['arrowright', 1], ['d', 1]]);

function readBest() {
  try {
    const score = Number(localStorage.getItem(BEST_KEY));
    return Number.isFinite(score) && score > 0 ? score : 0;
  } catch {
    return 0;
  }
}

function storeBest(score) {
  try {
    localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // The current session still retains the best score.
  }
}

function paintScene(canvas, game, reducedMotion) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const rect = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };

  const sky = ['#101128', '#141732', '#191d3d', '#1d2548', '#253255', '#2c4060', '#344d67'];
  sky.forEach((color, i) => rect(0, i * 17, WIDTH, 17, color));
  for (let i = 0; i < 57; i++) {
    const x = (i * 71 + 17) % (WIDTH - 3);
    const y = 6 + (i * i * 7 + i * 11) % 99;
    const glint = i % 8 === 0 && (reducedMotion || Math.floor(game.elapsed + i) % 3);
    rect(x, y, 1, 1, glint ? '#acbec7' : '#536489');
  }

  const planet = [10, 16, 20, 24, 28, 28, 30, 30, 30, 28, 28, 24, 20, 16, 10];
  for (const [row, width] of planet.entries()) {
    const tone = row < 3 ? '#e7e4b7' : row < 8 ? '#babd98' : '#929881';
    rect(196 - width / 2, 13 + row * 2, width, 2, tone);
  }
  rect(185, 24, 6, 2, '#929881');
  rect(190, 26, 6, 2, '#a5a98f');
  rect(198, 35, 9, 2, '#757f76');
  rect(202, 37, 3, 2, '#757f76');

  for (let x = 0; x < WIDTH; x += 4) {
    const ridge = 107 + Math.round(Math.sin(x * .037) * 6 + Math.sin(x * .088) * 5);
    rect(x, ridge, 4, HEIGHT - ridge, '#40536b');
    rect(x, ridge + 1, 4, 1, '#4f6681');
    const floor = GROUND + 1 + Math.round(Math.sin(x * .064) * 2);
    rect(x, floor, 4, HEIGHT - floor, '#657987');
    if (x % 12 === 0) rect(x + 1, floor + 5 + (x % 5), 2, 1, '#455671');
  }
  rect(12, 101, 5, 19, '#28364d');
  rect(13, 96, 2, 6, '#a1b5a2');
  rect(12, 94, 4, 2, '#eadaa4');
  rect(17, 111, 12, 9, '#2f3b54');
  rect(19, 113, 3, 2, '#d3be7c');
  rect(25, 113, 2, 2, '#d3be7c');
  rect(219, 113, 12, 6, '#344461');
  rect(223, 105, 2, 10, '#53698a');
  rect(224, 105, 4, 2, '#a1b5a2');

  function spark(x, y, gold = false) {
    const core = gold ? '#fffbd0' : '#e6fcdd';
    const edge = gold ? '#faca65' : '#81dfc2';
    rect(x, y - 5, 1, 11, edge);
    rect(x - 4, y, 9, 1, edge);
    rect(x - 2, y - 2, 5, 5, core);
    rect(x - 1, y - 3, 3, 7, core);
    if (gold) {
      rect(x - 5, y - 4, 1, 1, edge);
      rect(x + 5, y + 4, 1, 1, edge);
    }
  }

  for (const { x, y, kind } of game.objects) {
    if (kind === 'meteor') {
      rect(x + 3, y - 8, 2, 6, '#94455d');
      rect(x - 1, y - 4, 7, 6, '#d66b69');
      rect(x - 4, y - 2, 9, 6, '#e68670');
      rect(x - 3, y + 4, 5, 2, '#813e58');
      rect(x - 2, y, 3, 3, '#fac285');
    } else {
      spark(x, y, kind === 'gold');
    }
  }

  const x = game.x;
  const damaged = game.hit > 0 && !reducedMotion;
  const accent = damaged ? '#f48e7d' : '#f4c879';
  const hull = damaged ? '#be5e6c' : '#77b8a6';
  rect(x - 12, GROUND - 1, 24, 3, '#263749');
  rect(x - 10, GROUND - 6, 20, 5, '#455d6e');
  rect(x - 7, GROUND - 9, 14, 7, hull);
  rect(x - 7, GROUND - 10, 14, 2, '#cad9b4');
  rect(x - 9, GROUND - 13, 3, 6, hull);
  rect(x + 6, GROUND - 13, 3, 6, hull);
  rect(x - 3, GROUND - 8, 6, 2, accent);
  rect(x - 7, GROUND - 1, 4, 2, accent);
  rect(x + 3, GROUND - 1, 4, 2, accent);

  if (!reducedMotion && game.signal > 0) {
    const height = Math.round((.6 - game.signal) * 18);
    spark(x - 17, GROUND - 15 - height, true);
    spark(x + 15, GROUND - 11 - height);
  }
}

export function mountLunarGame(container) {
  const root = document.createElement('div');
  root.className = 'lunar-game';
  root.innerHTML = `
    <dl class="lunar-hud" aria-label="接收状态">
      <div><dt>本局</dt><dd data-score>00</dd></div>
      <div><dt>纪录</dt><dd data-best>00</dd></div>
      <div><dt>护盾</dt><dd data-lives>♥♥♥</dd></div>
      <div><dt>剩余</dt><dd data-time>36s</dd></div>
    </dl>
    <div class="lunar-screen">
      <canvas width="248" height="132" aria-hidden="true"></canvas>
      <div class="lunar-overlay">
        <div class="lunar-panel">
          <h3 data-heading>月面接收站</h3>
          <p data-copy>接住星光讯号，躲开橙色碎石。金星值 3 分。</p>
          <button class="raised lunar-primary" type="button">开始接收</button>
        </div>
      </div>
    </div>
    <div class="lunar-controls">
      <button class="raised lunar-direction" type="button" data-direction="-1" aria-label="向左移动"><span aria-hidden="true">◀</span></button>
      <button class="raised lunar-pause" type="button" disabled>暂停</button>
      <button class="raised lunar-direction" type="button" data-direction="1" aria-label="向右移动"><span aria-hidden="true">▶</span></button>
    </div>
    <p class="lunar-instructions">方向键或 A / D 移动 · P 暂停</p>
    <p aria-live="polite" class="sr-only" data-announcement></p>`;
  container.append(root);

  const canvas = root.querySelector('canvas');
  const overlay = root.querySelector('.lunar-overlay');
  const heading = root.querySelector('[data-heading]');
  const copy = root.querySelector('[data-copy]');
  const primary = root.querySelector('.lunar-primary');
  const pauseButton = root.querySelector('.lunar-pause');
  const score = root.querySelector('[data-score]');
  const best = root.querySelector('[data-best]');
  const lives = root.querySelector('[data-lives]');
  const time = root.querySelector('[data-time]');
  const announcement = root.querySelector('[data-announcement]');
  const directions = [...root.querySelectorAll('[data-direction]')];
  const appWindow = container.closest('.desk-window');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  const events = { signal: listeners.signal };
  const held = new Map();
  let frame = 0;
  let previous = 0;
  let game = freshGame(readBest());
  let lastHud = '';

  function freshGame(record) {
    return {
      state: 'idle', elapsed: 0, x: WIDTH / 2, objects: [], signal: 0, hit: 0,
      score: 0, best: record, lives: 3, next: .35, spawned: 0, lastLane: 3,
    };
  }

  function hud() {
    const remaining = Math.max(0, Math.ceil(SECONDS - game.elapsed));
    const values = `${game.score},${game.best},${game.lives},${remaining}`;
    if (lastHud === values) return;
    lastHud = values;
    score.textContent = String(game.score).padStart(2, '0');
    best.textContent = String(game.best).padStart(2, '0');
    lives.textContent = '♥'.repeat(game.lives) + '♡'.repeat(3 - game.lives);
    lives.setAttribute('aria-label', game.lives + ' 层护盾');
    time.textContent = remaining + 's';
  }

  function clearHeld() {
    held.clear();
    directions.forEach(button => button.classList.remove('held'));
  }

  function setState(state) {
    game.state = state;
    root.dataset.state = state;
    overlay.hidden = state === 'playing';
    pauseButton.disabled = state === 'idle' || state === 'ended';
    pauseButton.textContent = state === 'paused' ? '继续' : '暂停';
    directions.forEach(button => { button.disabled = state !== 'playing'; });

    if (state === 'playing') {
      previous = 0;
      frame = requestAnimationFrame(play);
      pauseButton.focus({ preventScroll: true });
      return;
    }
    cancelAnimationFrame(frame);
    clearHeld();

    if (state === 'paused') {
      heading.textContent = '讯号待命';
      copy.textContent = '接收进度已暂停。';
      primary.textContent = '继续接收';
    }
    if (state === 'ended') {
      heading.textContent = game.lives ? '接收完成' : '护盾耗尽';
      copy.textContent = game.best === game.score && game.score > 0
        ? `收到 ${game.score} 分 · 本机最高分`
        : `收到 ${game.score} 分 · 纪录 ${game.best} 分`;
      primary.textContent = '再玩一次';
      announcement.textContent = `${heading.textContent}，${copy.textContent}`;
      primary.focus({ preventScroll: true });
    }
  }

  function pause() {
    if (game.state === 'playing') setState('paused');
  }

  function togglePause() {
    if (game.state === 'playing') pause();
    else if (game.state === 'paused' && !appWindow?.hidden && !document.hidden) setState('playing');
  }

  function spawn() {
    const index = game.spawned++;
    let lane = 3;
    if (index > 0) {
      const delta = Math.floor(Math.random() * 5) - 2 || (Math.random() < .5 ? -1 : 1);
      lane = Math.max(0, Math.min(LANES.length - 1, game.lastLane + delta));
    }
    game.lastLane = lane;
    const meteor = index >= 4 && Math.random() < Math.min(.26, .12 + game.elapsed * .004);
    const kind = meteor ? 'meteor' : index % 7 === 5 ? 'gold' : 'signal';
    game.objects.push({ x: LANES[lane], y: -8, speed: 46 + game.elapsed * 1.1 + (meteor ? 6 : 0), kind });
    game.next += Math.max(.5, 1.03 - game.elapsed * .012);
  }

  function moveBy(distance) {
    game.x = Math.max(12, Math.min(WIDTH - 12, game.x + distance));
  }

  function gameStep(seconds) {
    game.elapsed += seconds;
    game.signal = Math.max(0, game.signal - seconds);
    game.hit = Math.max(0, game.hit - seconds);
    const direction = [...held.values()].at(-1) ?? 0;
    moveBy(direction * seconds * PLAYER_SPEED);
    if (game.elapsed >= game.next && SECONDS - game.elapsed > 1.15) spawn();

    for (const item of game.objects) {
      const wasAbove = item.y < GROUND - 13;
      item.y += item.speed * seconds;
      if (!wasAbove || item.y < GROUND - 13 || Math.abs(item.x - game.x) > 14) continue;
      item.caught = true;
      if (item.kind === 'meteor') {
        game.lives -= 1;
        game.hit = .34;
        announcement.textContent = '撞到碎石，护盾剩余 ' + game.lives;
        if (!game.lives) break;
      } else {
        game.score += item.kind === 'gold' ? 3 : 1;
        game.signal = .38;
        if (game.score > game.best) {
          game.best = game.score;
          storeBest(game.best);
        }
      }
    }
    game.objects = game.objects.filter(item => !item.caught && item.y < HEIGHT + 8);
  }

  function play(timestamp) {
    if (game.state !== 'playing') return;
    if (appWindow?.hidden || document.hidden) {
      setState('paused');
      return;
    }
    const step = previous ? Math.min(.05, (timestamp - previous) / 1000) : 0;
    previous = timestamp;
    gameStep(step);
    hud();
    paintScene(canvas, game, motion.matches);
    if (!game.lives || game.elapsed >= SECONDS) setState('ended');
    else frame = requestAnimationFrame(play);
  }

  primary.addEventListener('click', () => {
    if (game.state === 'paused') {
      togglePause();
      return;
    }
    game = freshGame(game.best);
    hud();
    announcement.textContent = '接收开始，剩余 36 秒';
    setState('playing');
  }, events);

  pauseButton.addEventListener('click', togglePause, events);
  container.addEventListener('desklog:hide', pause, events);

  container.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing) return;
    const key = event.key.toLowerCase();
    if (key === 'escape' && game.state === 'playing') {
      event.preventDefault();
      pause();
      primary.focus({ preventScroll: true });
      return;
    }
    if (key === 'p' && !event.repeat && ['playing', 'paused'].includes(game.state)) {
      event.preventDefault();
      togglePause();
    }
    if (game.state !== 'playing' || !CONTROLS.has(key)) return;
    event.preventDefault();
    if (!held.has(key)) moveBy(CONTROLS.get(key) * 5);
    held.set(key, CONTROLS.get(key));
  }, events);

  window.addEventListener('keyup', event => held.delete(event.key.toLowerCase()), events);
  for (const button of directions) {
    const direction = Number(button.dataset.direction);
    button.addEventListener('pointerdown', event => {
      if (event.button !== 0 || game.state !== 'playing') return;
      button.setPointerCapture(event.pointerId);
      held.set(event.pointerId, direction);
      button.classList.add('held');
      moveBy(direction * 5);
    }, events);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(type, event => {
        held.delete(event.pointerId);
        button.classList.remove('held');
      }, events);
    }
    button.addEventListener('click', event => {
      if (event.detail === 0 && game.state === 'playing') moveBy(direction * 18);
    }, events);
  }

  const observer = new MutationObserver(() => {
    if (appWindow.hidden) pause();
  });
  if (appWindow) observer.observe(appWindow, { attributes: true, attributeFilter: ['hidden'] });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  }, events);
  window.addEventListener('blur', clearHeld, events);
  container.addEventListener('focusout', event => {
    if (!container.contains(event.relatedTarget)) clearHeld();
  }, events);

  hud();
  setState('idle');
  paintScene(canvas, game, motion.matches);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    listeners.abort();
    root.remove();
  };
}
