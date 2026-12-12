// Star Blaster: a retro space shooter, played after each Fact warm-up.
// One megabomb per fact answered right first time. A megabomb clears every enemy on screen.
// All sprites are original pixel art, drawn from the bitmaps below.
import { arcadeSfx as sfx } from './sound.js';

const W = 480, H = 400;          // logical play area
const P = 3;                     // screen pixels per sprite pixel
const PY = H - 46;               // player's top edge
const COLS = 8, ROWS = 5, GAPX = 46, GAPY = 34;

const bm = (rows) => rows.map((r) => [...r].map((ch) => ch === 'X'));

// Three enemy designs, two animation frames each (11 × 8).
const ENEMIES = [
  [bm(['...XXXXX...', '.XXXXXXXXX.', 'XX.XXXXX.XX', 'XXXXXXXXXXX', '.XXX...XXX.', '..X.X.X.X..', '.X.X...X.X.', 'X.........X']),
   bm(['...XXXXX...', '.XXXXXXXXX.', 'XX.XXXXX.XX', 'XXXXXXXXXXX', '.XXX...XXX.', '..X.X.X.X..', '..X.X.X.X..', '.X.......X.'])],
  [bm(['X.........X', '.X..XXX..X.', '..XXXXXXX..', '.XX.XXX.XX.', 'XXXXXXXXXXX', 'X.XXXXXXX.X', 'X.X.....X.X', '...XX.XX...']),
   bm(['.X.......X.', '..X.XXX.X..', '..XXXXXXX..', '.XX.XXX.XX.', 'XXXXXXXXXXX', '.XXXXXXXXX.', '..X.....X..', '.X.......X.'])],
  [bm(['....XXX....', '...XXXXX...', '..XX.X.XX..', '.XXXXXXXXX.', '..XXXXXXX..', '...X...X...', '..X.X.X.X..', '.X.......X.']),
   bm(['....XXX....', '...XXXXX...', '..X.XXX.X..', '.XXXXXXXXX.', '..XXXXXXX..', '...X...X...', '...X...X...', '....X.X....'])],
];
const SHIP = bm(['......X......', '.....XXX.....', '.....XXX.....', '..X.XXXXX.X..', '.XXXXXXXXXXX.', 'XXXXXXXXXXXXX', 'XXX.XXXXX.XXX', 'X....XXX....X']);
const SAUCER = bm(['....XXXXXXXX....', '..XXXXXXXXXXXX..', '.XX.XX.XX.XX.XX.', 'XXXXXXXXXXXXXXXX', '..XXX..XX..XXX..', '...X........X...']);

const ROW_COLOUR = ['#ff4fd8', '#b56bff', '#5cc8ff', '#5fd38d', '#ffd34d'];
const ROW_TYPE = [2, 1, 1, 0, 0];
const ROW_POINTS = [50, 30, 30, 20, 10];
const EW = 11 * P, EH = 8 * P, SW = 13 * P, SH = 8 * P, UW = 16 * 2.5, UH = 6 * 2.5;
const EXTRA_LIFE_EVERY = 2000, MAX_LIVES = 5;

const rand = (a, b) => a + Math.random() * (b - a);
const hit = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;

function draw(ctx, bits, x, y, colour, p = P) {
  ctx.fillStyle = colour;
  for (let r = 0; r < bits.length; r++) for (let c = 0; c < bits[r].length; c++) if (bits[r][c]) ctx.fillRect(x + c * p, y + r * p, p, p);
}

export function playArcade({ bombs = 0, best = 0, onEnd }) {
  const root = document.createElement('div');
  root.className = 'arcade';
  root.innerHTML = `
    <div class="arc-hud">
      <span>SCORE <b data-h="score">0</b></span><span>HI <b data-h="hi">${best}</b></span><span>WAVE <b data-h="wave">1</b></span>
      <span class="arc-lives" data-h="lives"></span><span class="arc-bombs" data-h="bombs"></span>
      <button class="arc-x" data-h="pause" aria-label="Pause">⏸</button>
    </div>
    <div class="arc-stage"><canvas></canvas><div class="arc-panel"></div></div>
    <div class="arc-pad">
      <button class="arc-btn" data-k="left" aria-label="Move left">◀</button>
      <button class="arc-btn" data-k="right" aria-label="Move right">▶</button>
      <button class="arc-btn bomb" data-k="bomb">💣 MEGABOMB</button>
      <button class="arc-btn fire" data-k="fire">FIRE</button>
    </div>`;
  document.body.appendChild(root);
  document.activeElement?.blur();

  const $ = (k) => root.querySelector(`[data-h=${k}]`);
  const stage = root.querySelector('.arc-stage');
  const cv = root.querySelector('canvas');
  const panel = root.querySelector('.arc-panel');
  const ctx = cv.getContext('2d');

  // ---- state ----
  let state = 'start';            // start | play | paused | dying | over
  let score = 0, wave = 0, lives = 3, nextLife = EXTRA_LIFE_EVERY;
  const pl = { x: W / 2 - SW / 2, inv: 0 };
  let shots = [], eShots = [], parts = [], rings = [], enemies = [];
  let fx = 0, fy = 0, dir = 1, anim = 0, fireT = 1.5, cool = 0;
  let saucer = null, saucerT = rand(12, 20);
  let flash = 0, shake = 0, banner = '', bannerT = 0, clearT = 0, dieT = 0;
  const keys = { left: false, right: false, fire: false };
  let touchX = null;
  const stars = Array.from({ length: 90 }, () => ({ x: rand(0, W), y: rand(0, H), z: rand(0.3, 1), c: ['#ffffff', '#ff8fc8', '#7fd0ff', '#ffd34d', '#b56bff'][Math.floor(rand(0, 5))] }));

  // ---- layout ----
  let scale = 1;
  function resize() {
    const r = stage.getBoundingClientRect();
    scale = Math.max(0.5, Math.min(r.width / W, r.height / H));
    const dpr = window.devicePixelRatio || 1;
    cv.style.width = `${W * scale}px`;
    cv.style.height = `${H * scale}px`;
    cv.width = Math.round(W * scale * dpr);
    cv.height = Math.round(H * scale * dpr);
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
  }

  // ---- game flow ----
  function newWave() {
    wave++;
    enemies = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) enemies.push({ r, c, alive: true });
    fx = (W - ((COLS - 1) * GAPX + EW)) / 2;
    fy = 48 + Math.min(wave - 1, 5) * 8;
    dir = 1;
    fireT = 1.5;
    eShots = [];
    banner = `WAVE ${wave}`; bannerT = 1.4;
    if (wave > 1) sfx.wave();
  }

  function addScore(n) {
    score += n;
    if (score >= nextLife) { nextLife += EXTRA_LIFE_EVERY; if (lives < MAX_LIVES) { lives++; banner = 'EXTRA LIFE!'; bannerT = 1.2; sfx.bonus(); } }
  }

  function burst(x, y, colour, n = 14, speed = 120) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), v = rand(speed * 0.3, speed);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.4, 0.9), c: colour, s: rand(2, 4) });
    }
  }

  const ex = (e) => fx + e.c * GAPX;
  const ey = (e) => fy + e.r * GAPY;

  function kill(e) {
    e.alive = false;
    addScore(ROW_POINTS[e.r] + (wave - 1) * 5);
    burst(ex(e) + EW / 2, ey(e) + EH / 2, ROW_COLOUR[e.r]);
  }

  function megabomb() {
    if (state !== 'play' || bombs <= 0 || clearT > 0 || !enemies.some((e) => e.alive)) return;
    bombs--;
    flash = 1; shake = 0.6;
    rings.push({ x: pl.x + SW / 2, y: PY, r: 0 });
    for (const e of enemies) if (e.alive) kill(e);
    if (saucer) { addScore(saucer.pts); burst(saucer.x + UW / 2, saucer.y, '#ffffff', 24); saucer = null; }
    eShots = [];
    sfx.megabomb();
  }

  function playerHit() {
    lives--;
    pl.inv = 2;
    shake = 0.4;
    eShots = [];
    burst(pl.x + SW / 2, PY + SH / 2, '#39c5bb', 30, 160);
    burst(pl.x + SW / 2, PY + SH / 2, '#ff4fd8', 20, 120);
    sfx.hit();
    if (lives <= 0) { state = 'dying'; dieT = 1.4; }
  }

  function gameOver() {
    state = 'over';
    const isBest = score > best;
    if (isBest) best = score;
    sfx.over();
    showPanel(`<h2 class="arc-title">GAME OVER</h2>
      <div class="arc-score">${score}</div>
      ${isBest && score > 0 ? '<div class="arc-new">★ NEW HIGH SCORE! ★</div>' : `<div>High score: <b>${best}</b></div>`}
      <div class="small">You reached wave ${wave}.</div>
      <button class="btn" data-p="done">Done</button>`);
  }

  // ---- update ----
  function update(dt) {
    for (const s of stars) { s.y += (state === 'play' ? 40 : 15) * s.z * dt; if (s.y > H) { s.y = 0; s.x = rand(0, W); } }
    parts = parts.filter((p) => (p.life -= dt) > 0);
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; }
    rings = rings.filter((r) => (r.r += 700 * dt) < 800);
    flash = Math.max(0, flash - dt * 1.6);
    shake = Math.max(0, shake - dt);
    bannerT = Math.max(0, bannerT - dt);
    if (state === 'dying') { if ((dieT -= dt) <= 0) gameOver(); return; }
    if (state !== 'play') return;

    // player
    let dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (touchX != null) { const d = touchX - (pl.x + SW / 2); dx = Math.abs(d) < 3 ? 0 : Math.sign(d) * Math.min(1, Math.abs(d) / 20); }
    pl.x = Math.max(4, Math.min(W - SW - 4, pl.x + dx * 240 * dt));
    pl.inv = Math.max(0, pl.inv - dt);
    cool -= dt;
    if ((keys.fire || touchX != null) && cool <= 0 && shots.length < 3) {
      shots.push({ x: pl.x + SW / 2 - 1.5, y: PY - 6 });
      cool = 0.24;
      sfx.shoot();
    }
    shots = shots.filter((s) => (s.y -= 430 * dt) > -12);

    // wave clear
    const alive = enemies.filter((e) => e.alive);
    if (!alive.length) {
      if (clearT <= 0) { clearT = 1.3; addScore(100 * wave); banner = 'WAVE CLEAR!'; bannerT = 1.2; }
      if ((clearT -= dt) <= 0) newWave();
      return;
    }

    // formation: speeds up as it thins out
    const speed = (28 + wave * 6) * (1 + 2.4 * (1 - alive.length / enemies.length));
    fx += dir * speed * dt;
    anim += speed * dt / 18;
    let minX = Infinity, maxX = -Infinity, maxY = 0;
    for (const e of alive) { minX = Math.min(minX, ex(e)); maxX = Math.max(maxX, ex(e) + EW); maxY = Math.max(maxY, ey(e) + EH); }
    if ((dir > 0 && maxX > W - 6) || (dir < 0 && minX < 6)) { dir = -dir; fy += 12; }
    if (maxY >= PY) { lives = 0; playerHit(); return; }

    // enemy fire: the lowest enemy in a random column
    if ((fireT -= dt) <= 0) {
      const cols = [...new Set(alive.map((e) => e.c))];
      const c = cols[Math.floor(Math.random() * cols.length)];
      const shooter = alive.filter((e) => e.c === c).sort((a, b) => b.r - a.r)[0];
      eShots.push({ x: ex(shooter) + EW / 2 - 1.5, y: ey(shooter) + EH, t: 0, c: ROW_COLOUR[shooter.r] });
      fireT = rand(0.45, 1.3) * Math.max(0.35, 1 - (wave - 1) * 0.09);
    }
    for (const s of eShots) { s.y += (125 + wave * 12) * dt; s.t += dt; }
    eShots = eShots.filter((s) => {
      if (pl.inv <= 0 && hit(s.x - 2, s.y, 7, 10, pl.x + 3, PY + 3, SW - 6, SH - 3)) { playerHit(); return false; }
      return s.y < H;
    });
    if (state !== 'play') return;

    // saucer
    if (!saucer && (saucerT -= dt) <= 0) {
      const right = Math.random() < 0.5;
      saucer = { x: right ? -UW : W, y: 26, v: right ? 85 : -85, pts: [100, 150, 200, 300][Math.floor(rand(0, 4))] };
      saucerT = rand(14, 24);
    }
    if (saucer) { saucer.x += saucer.v * dt; if (saucer.x < -UW - 10 || saucer.x > W + 10) saucer = null; }

    // player shots
    shots = shots.filter((s) => {
      for (const e of alive) if (e.alive && hit(s.x, s.y, 3, 10, ex(e), ey(e), EW, EH)) { kill(e); sfx.boom(); return false; }
      if (saucer && hit(s.x, s.y, 3, 10, saucer.x, saucer.y, UW, UH)) {
        addScore(saucer.pts); burst(saucer.x + UW / 2, saucer.y + UH / 2, '#ffffff', 24);
        banner = `+${saucer.pts}`; bannerT = 0.8; saucer = null; sfx.bonus(); return false;
      }
      return true;
    });
  }

  // ---- render ----
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#120634'); bg.addColorStop(0.6, '#1d0b4a'); bg.addColorStop(1, '#3a0d5c');
  let t = 0;
  function render() {
    ctx.save();
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    if (shake > 0) ctx.translate(rand(-1, 1) * shake * 10, rand(-1, 1) * shake * 10);
    for (const s of stars) { ctx.globalAlpha = 0.4 + s.z * 0.6; ctx.fillStyle = s.c; ctx.fillRect(s.x, s.y, s.z * 2, s.z * 2); }
    ctx.globalAlpha = 1;

    // neon floor
    const fl = ctx.createLinearGradient(0, 0, W, 0);
    ['#ff4fd8', '#b56bff', '#5cc8ff', '#5fd38d', '#ffd34d'].forEach((c, i) => fl.addColorStop(i / 4, c));
    ctx.fillStyle = fl;
    ctx.fillRect(0, H - 12, W, 3);

    const frame = Math.floor(anim) % 2;
    for (const e of enemies) if (e.alive) draw(ctx, ENEMIES[ROW_TYPE[e.r]][frame], ex(e), ey(e), ROW_COLOUR[e.r]);
    if (saucer) draw(ctx, SAUCER, saucer.x, saucer.y, `hsl(${(t * 400) % 360} 100% 65%)`, 2.5);

    if (state !== 'dying' && state !== 'over' && !(pl.inv > 0 && Math.floor(pl.inv * 12) % 2)) {
      draw(ctx, SHIP, pl.x, PY, '#39c5bb');
      ctx.fillStyle = '#ff4fd8';
      ctx.fillRect(pl.x + 6 * P, PY + 1 * P, P, 2 * P);          // cockpit
      ctx.fillStyle = `hsl(${(t * 600) % 360} 100% 70%)`;
      ctx.fillRect(pl.x + 5 * P, PY + SH, 3 * P, rand(2, 6));      // engine flame
    }

    for (const s of shots) { ctx.fillStyle = '#fff6a8'; ctx.fillRect(s.x - 1, s.y, 5, 12); ctx.fillStyle = '#ffffff'; ctx.fillRect(s.x, s.y, 3, 12); }
    for (const s of eShots) {
      ctx.fillStyle = s.c;
      for (let i = 0; i < 4; i++) ctx.fillRect(s.x + ((Math.floor(s.t * 14) + i) % 2 ? -2 : 2), s.y + i * 3, 3, 3);
    }
    for (const p of parts) { ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s); }
    ctx.globalAlpha = 1;
    for (const r of rings) {
      ctx.lineWidth = 8;
      ctx.strokeStyle = `hsl(${(r.r * 0.8) % 360} 100% 65%)`;
      ctx.globalAlpha = Math.max(0, 1 - r.r / 800);
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash})`; ctx.fillRect(0, 0, W, H); }
    if (bannerT > 0 && state === 'play') {
      ctx.font = 'bold 30px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000';
      ctx.fillText(banner, W / 2 + 2, H / 2 + 2);
      ctx.fillStyle = `hsl(${(t * 300) % 360} 100% 70%)`;
      ctx.fillText(banner, W / 2, H / 2);
    }
  }

  // ---- HUD ----
  const shown = {};
  function hud() {
    const v = { score, hi: Math.max(best, score), wave: Math.max(1, wave), lives, bombs };
    for (const k in v) {
      if (shown[k] === v[k]) continue;
      shown[k] = v[k];
      if (k === 'lives') $('lives').textContent = '🚀'.repeat(Math.max(0, lives));
      else if (k === 'bombs') { $('bombs').textContent = `💣 ×${bombs}`; root.querySelector('[data-k=bomb]').disabled = bombs <= 0; }
      else $(k).textContent = v[k];
    }
  }

  // ---- loop ----
  let last = performance.now(), raf = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    if (state !== 'paused') update(dt);
    render();
    hud();
    raf = requestAnimationFrame(loop);
  }

  // ---- panels ----
  function showPanel(html) {
    panel.innerHTML = `<div class="arc-card">${html}</div>`;
    panel.hidden = false;
    panel.querySelector('[data-p]')?.focus();
  }
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('[data-p]');
    if (!b) return;
    const act = b.dataset.p;
    if (act === 'start') { panel.hidden = true; newWave(); state = 'play'; sfx.wave(); }
    else if (act === 'resume') { panel.hidden = true; state = 'play'; }
    else if (act === 'quit') gameOver();
    else if (act === 'done') close();
  });
  function pause() {
    if (state !== 'play') return;
    state = 'paused';
    keys.left = keys.right = keys.fire = false; touchX = null;
    showPanel(`<h2 class="arc-title">PAUSED</h2><button class="btn" data-p="resume">Resume</button><button class="btn ghost" data-p="quit">End game</button>`);
  }

  // ---- input ----
  const KEYS = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ' ': 'fire', ArrowUp: 'fire', w: 'fire', W: 'fire' };
  function onKey(e) {
    const down = e.type === 'keydown';
    if (KEYS[e.key]) { keys[KEYS[e.key]] = down; e.preventDefault(); }
    else if (down && (e.key === 'b' || e.key === 'B' || e.key === 'm' || e.key === 'M')) megabomb();
    else if (down && (e.key === 'Escape' || e.key === 'p' || e.key === 'P')) { if (state === 'play') pause(); else if (state === 'paused') { panel.hidden = true; state = 'play'; } }
    else return;
    e.stopImmediatePropagation();
  }
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('keyup', onKey, true);

  for (const b of root.querySelectorAll('[data-k]')) {
    const k = b.dataset.k;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); if (k === 'bomb') megabomb(); else keys[k] = true; });
    const up = () => { if (k !== 'bomb') keys[k] = false; };
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
  }
  const toLogical = (e) => (e.clientX - cv.getBoundingClientRect().left) / scale;
  cv.addEventListener('pointerdown', (e) => { if (state !== 'play') return; cv.setPointerCapture(e.pointerId); touchX = toLogical(e); });
  cv.addEventListener('pointermove', (e) => { if (touchX != null) touchX = toLogical(e); });
  const lift = () => { touchX = null; };
  cv.addEventListener('pointerup', lift);
  cv.addEventListener('pointercancel', lift);
  $('pause').addEventListener('click', pause);
  const onVis = () => { if (document.hidden) pause(); };
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('resize', resize);

  function close() {
    cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('keyup', onKey, true);
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', onVis);
    root.remove();
    onEnd?.(score);
  }

  resize();
  showPanel(`<h2 class="arc-title">STAR BLASTER</h2>
    <p>You earned <b>${bombs} megabomb${bombs === 1 ? '' : 's'}</b>, one for each warm-up fact you got right first time. A megabomb clears every enemy on the screen. Save them for when you’re in real trouble!</p>
    <p class="arc-help">Move: ◀ ▶ or A / D · Fire: Space · Megabomb: B<br>Or drag on the screen to steer and fire.</p>
    <div>High score: <b>${best}</b></div>
    <button class="btn" data-p="start">Start</button>`);
  raf = requestAnimationFrame(loop);
}
