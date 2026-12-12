// Star Cruiser: fly a little ship through a moon cave. Played once a day, after the daily goal is met.
// Tap, click or press Space to thrust up. Stalactites hang from the roof, stalagmites rise from the floor.
// Three lives, no extras. Each crash costs a life and the run carries on after a short pause.
// It speeds up, the gaps narrow and the rocks start to sway as she gets further.
// All art is original pixel art drawn from the bitmaps below, in the same style as Star Blaster.
import { arcadeSfx as sfx } from './sound.js';

const W = 480, H = 400;            // logical play area
const P = 3;                       // screen pixels per sprite pixel
const SHIP_X = 90;
const LIVES = 3;
const STEP = 6;                    // rock pixel size

const bm = (rows) => rows.map((r) => [...r].map((ch) => ch === 'X'));
const SHIP = bm([
  '..XXX.........',
  '.XXXXXX.......',
  '..XXXXXXXXX...',
  'XXXXXXXXXXXXX.',
  'XXXXXXXXXXXXXX',
  '..XXXXXXXXX...',
  '.XXXXXX.......',
  '..XXX.........',
]);
const GEM = bm(['..X..', '.XXX.', 'XXXXX', '.XXX.', '..X..']);
const SW = 14 * P, SH = 8 * P;

// One palette per zone, cycling. Same neon colours as Star Blaster.
const ZONES = [
  { rock: '#b56bff', hi: '#e2c2ff', dark: '#5f2fa0', name: 'CRYSTAL CAVE' },
  { rock: '#ff4fd8', hi: '#ffc2f1', dark: '#8f1d77', name: 'PINK GROTTO' },
  { rock: '#5cc8ff', hi: '#c8eeff', dark: '#1f5f8f', name: 'ICE TUNNEL' },
  { rock: '#5fd38d', hi: '#c6f5d8', dark: '#22784a', name: 'GLOW MINE' },
  { rock: '#ffd34d', hi: '#fff0b8', dark: '#8f6a00', name: 'GOLD CAVERN' },
  { rock: '#ff8a5c', hi: '#ffd3c2', dark: '#8f3a1d', name: 'LAVA DEEP' },
];
const PER_ZONE = 10;               // rocks passed per zone

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const overlap = (a1, a2, b1, b2) => a1 < b2 && a2 > b1;

function draw(ctx, bits, x, y, colour, p = P) {
  ctx.fillStyle = colour;
  for (let r = 0; r < bits.length; r++) for (let c = 0; c < bits[r].length; c++) if (bits[r][c]) ctx.fillRect(x + c * p, y + r * p, p, p);
}

export function playCruiser({ best = 0, onEnd }) {
  const root = document.createElement('div');
  root.className = 'arcade cruiser';
  root.innerHTML = `
    <div class="arc-hud">
      <span>SCORE <b data-h="score">0</b></span><span>HI <b data-h="hi">${best}</b></span><span>ZONE <b data-h="zone">1</b></span>
      <span class="arc-lives" data-h="lives"></span>
      <button class="arc-x" data-h="pause" aria-label="Pause">⏸</button>
    </div>
    <div class="arc-stage"><canvas></canvas><div class="arc-panel"></div></div>
    <div class="arc-pad one"><button class="arc-btn fly" data-k="fly">▲ FLY</button></div>`;
  document.body.appendChild(root);
  document.activeElement?.blur();

  const $ = (k) => root.querySelector(`[data-h=${k}]`);
  const stage = root.querySelector('.arc-stage');
  const cv = root.querySelector('canvas');
  const panel = root.querySelector('.arc-panel');
  const ctx = cv.getContext('2d');

  // ---- state ----
  let state = 'start';             // start | ready | play | hit | paused | dying | over
  let score = 0, passed = 0, lives = LIVES, zone = 0;
  const ship = { y: H / 2 - SH / 2, vy: 0, inv: 0 };
  let rocks = [], parts = [], dust = [];
  let roof = [], floor = [], scroll = 0;
  let flash = 0, flashC = '255,255,255', shake = 0, banner = '', bannerT = 0, hitT = 0, dieT = 0, t = 0;
  let before = 'play';             // state to return to after a pause
  const stars = Array.from({ length: 70 }, () => ({ x: rand(0, W), y: rand(0, H), z: rand(0.2, 1), c: ['#ffffff', '#ff8fc8', '#7fd0ff', '#ffd34d', '#b56bff'][Math.floor(rand(0, 5))] }));
  const far = Array.from({ length: 22 }, (_, i) => ({ x: i * 26, top: rand(20, 70), bot: rand(20, 70) }));

  // ---- difficulty: everything tightens as more rocks are passed ----
  const speed = () => Math.min(255, 118 + passed * 3.2);
  const gapSize = () => Math.max(104, 172 - passed * 1.5);
  const spacing = () => Math.max(165, 265 - passed * 2.4);
  const shift = () => Math.min(150, 55 + passed * 2.6);
  const sway = () => (zone >= 2 ? Math.min(34, 10 + (zone - 2) * 6) : 0);

  // ---- cave walls: stepped bands along the roof and floor ----
  const SEG = 16;
  function band(n) { const out = []; let h = 24; for (let i = 0; i < n; i++) { h = clamp(h + rand(-8, 8), 12, 38); out.push(h); } return out; }
  function wallAt(list, x) { const i = Math.floor((x + scroll) / SEG); return list[clamp(i, 0, list.length - 1)]; }
  function extendWalls() {
    while (roof.length * SEG < scroll + W + SEG * 2) {
      roof.push(clamp(roof[roof.length - 1] + rand(-8, 8), 12, 38));
      floor.push(clamp(floor[floor.length - 1] + rand(-8, 8), 12, 38));
    }
  }

  function addRock(x) {
    const gap = gapSize();
    const prev = rocks.length ? rocks[rocks.length - 1].base : H / 2;
    const lo = 44 + gap / 2, hi = H - 44 - gap / 2;
    const base = clamp(prev + rand(-shift(), shift()), lo, hi);
    const s = Math.random() < 0.6 ? sway() : 0;
    rocks.push({ x, w: rand(56, 80), base, gapY: base, gap, sway: s, phase: rand(0, Math.PI * 2), passed: false,
      gem: Math.random() < 0.35 ? { got: false } : null });
  }

  function reset() {
    score = 0; passed = 0; lives = LIVES; zone = 0;
    ship.y = H / 2 - SH / 2; ship.vy = 0; ship.inv = 0;
    rocks = []; parts = [];
    scroll = 0; roof = band(40); floor = band(40);
    addRock(W + 60);
  }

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

  function burst(x, y, colour, n = 14, sp = 120) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), v = rand(sp * 0.3, sp);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.4, 0.9), c: colour, s: rand(2, 4) });
    }
  }

  function flap() {
    if (state === 'ready') { state = 'play'; banner = ZONES[0].name; bannerT = 1.4; }
    if (state !== 'play') return;
    ship.vy = -255;
    sfx.flap();
    for (let i = 0; i < 4; i++) parts.push({ x: SHIP_X + 2, y: ship.y + SH / 2 + rand(-4, 4), vx: rand(-120, -60), vy: rand(-20, 40), life: 0.35, c: ['#ffd34d', '#ff8fc8', '#ffffff'][i % 3], s: 3 });
  }

  function crash() {
    lives--;
    shake = 0.5; flash = 0.6; flashC = '255,79,120';
    burst(SHIP_X + SW / 2, ship.y + SH / 2, '#39c5bb', 28, 160);
    burst(SHIP_X + SW / 2, ship.y + SH / 2, '#ff4fd8', 18, 120);
    sfx.hit();
    if (lives <= 0) { state = 'dying'; dieT = 1.3; return; }
    state = 'hit'; hitT = 0.7;
  }

  function respawn() {
    // Back in the middle of the next gap, blinking so she can fly clear.
    const ahead = rocks.find((r) => r.x + r.w > SHIP_X - 10);
    ship.y = clamp((ahead ? ahead.gapY : H / 2) - SH / 2, 50, H - 50 - SH);
    ship.vy = -120;
    ship.inv = 1.6;
    state = 'play';
  }

  function gameOver() {
    state = 'over';
    const isBest = score > best;
    if (isBest) best = score;
    sfx.over();
    showPanel(`<h2 class="arc-title">GAME OVER</h2>
      <div class="arc-score">${score}</div>
      ${isBest && score > 0 ? '<div class="arc-new">★ NEW HIGH SCORE! ★</div>' : `<div>High score: <b>${best}</b></div>`}
      <div class="small">You flew past ${passed} rock${passed === 1 ? '' : 's'} and reached zone ${zone + 1}.</div>
      <button class="btn" data-p="done">Done</button>`);
  }

  // Rock shape: a stepped spike, widest at the wall and narrowing to a tip at the gap.
  const halfW = (r, depth, len) => (r.w / 2) * (1 - 0.78 * clamp(depth / len, 0, 1));
  function hitsRock(r, x1, y1, x2, y2) {
    const cx = r.x + r.w / 2;
    const topTip = r.gapY - r.gap / 2, botTip = r.gapY + r.gap / 2;
    if (y1 < topTip) { const y = Math.max(y1, 0), hw = halfW(r, y, topTip); if (overlap(x1, x2, cx - hw, cx + hw)) return true; }
    if (y2 > botTip) { const y = Math.min(y2, H), hw = halfW(r, H - y, H - botTip); if (overlap(x1, x2, cx - hw, cx + hw)) return true; }
    return false;
  }

  // ---- update ----
  function update(dt) {
    parts = parts.filter((p) => (p.life -= dt) > 0);
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 80 * dt; }
    flash = Math.max(0, flash - dt * 1.8);
    shake = Math.max(0, shake - dt);
    bannerT = Math.max(0, bannerT - dt);
    const moving = state === 'play' || state === 'ready' || state === 'start';
    const v = state === 'play' ? speed() : 60;
    if (moving) {
      for (const s of stars) { s.x -= v * 0.15 * s.z * dt; if (s.x < 0) { s.x = W; s.y = rand(0, H); } }
      for (const f of far) { f.x -= v * 0.35 * dt; if (f.x < -26) { f.x += far.length * 26; f.top = rand(20, 70); f.bot = rand(20, 70); } }
    }
    if (state === 'dying') { if ((dieT -= dt) <= 0) gameOver(); return; }
    if (state === 'hit') { if ((hitT -= dt) <= 0) respawn(); return; }
    if (state === 'ready' || state === 'start') { ship.y = H / 2 - SH / 2 + Math.sin(t * 3) * 10; scroll += 40 * dt; extendWalls(); return; }
    if (state !== 'play') return;

    // ship
    ship.vy = Math.min(380, ship.vy + 760 * dt);
    ship.y += ship.vy * dt;
    ship.inv = Math.max(0, ship.inv - dt);

    // world
    scroll += v * dt;
    extendWalls();
    for (const r of rocks) {
      r.x -= v * dt;
      if (r.sway) r.gapY = clamp(r.base + Math.sin(t * 1.8 + r.phase) * r.sway, 44 + r.gap / 2, H - 44 - r.gap / 2);
    }
    rocks = rocks.filter((r) => r.x + r.w > -10);
    const last = rocks[rocks.length - 1];
    if (!last || last.x < W - spacing()) addRock(W + 10);

    // scoring
    for (const r of rocks) {
      if (!r.passed && r.x + r.w < SHIP_X) {
        r.passed = true; passed++; score += 10; sfx.pass();
        if (passed % PER_ZONE === 0) { zone++; banner = `ZONE ${zone + 1}: ${ZONES[zone % ZONES.length].name}`; bannerT = 1.8; sfx.wave(); }
      }
      if (r.gem && !r.gem.got) {
        const gx = r.x + r.w / 2 - 7, gy = r.gapY - 7;
        if (overlap(SHIP_X, SHIP_X + SW, gx, gx + 15) && overlap(ship.y, ship.y + SH, gy, gy + 15)) {
          r.gem.got = true; score += 25; sfx.gem(); burst(gx + 7, gy + 7, '#ffd34d', 12, 90);
          banner = '+25'; bannerT = 0.6;
        }
      }
    }

    // collisions: a slightly forgiving box inside the sprite
    if (ship.inv > 0) { ship.y = clamp(ship.y, 4, H - SH - 4); return; }
    const x1 = SHIP_X + 5, x2 = SHIP_X + SW - 4, y1 = ship.y + 4, y2 = ship.y + SH - 4;
    const wallHit = y1 < Math.max(wallAt(roof, x1), wallAt(roof, x2)) || y2 > H - Math.max(wallAt(floor, x1), wallAt(floor, x2));
    if (wallHit || rocks.some((r) => hitsRock(r, x1, y1, x2, y2))) crash();
  }

  // ---- render ----
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#120634'); bg.addColorStop(0.5, '#1d0b4a'); bg.addColorStop(1, '#3a0d5c');

  function spike(r, pal, fromTop) {
    const cx = r.x + r.w / 2;
    const tip = fromTop ? r.gapY - r.gap / 2 : r.gapY + r.gap / 2;
    const len = fromTop ? tip : H - tip;
    for (let d = 0; d < len; d += STEP) {
      const hw = Math.max(STEP / 2, Math.round(halfW(r, d, len) / STEP) * STEP);
      const y = fromTop ? d : H - d - STEP;
      ctx.fillStyle = pal.rock; ctx.fillRect(cx - hw, y, hw * 2, STEP);
      ctx.fillStyle = pal.hi; ctx.fillRect(cx - hw, y, STEP, STEP);
      ctx.fillStyle = pal.dark; ctx.fillRect(cx + hw - STEP, y, STEP, STEP);
    }
    // glowing tip
    ctx.fillStyle = `hsl(${(t * 200 + r.phase * 60) % 360} 100% 75%)`;
    ctx.fillRect(cx - STEP / 2, fromTop ? tip - STEP : tip, STEP, STEP);
  }

  function render() {
    const pal = ZONES[zone % ZONES.length];
    ctx.save();
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    if (shake > 0) ctx.translate(rand(-1, 1) * shake * 10, rand(-1, 1) * shake * 10);
    for (const s of stars) { ctx.globalAlpha = 0.3 + s.z * 0.5; ctx.fillStyle = s.c; ctx.fillRect(s.x, s.y, s.z * 2, s.z * 2); }
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = pal.dark;
    for (const f of far) { ctx.fillRect(f.x, 0, 26, f.top); ctx.fillRect(f.x, H - f.bot, 26, f.bot); }
    ctx.globalAlpha = 1;

    for (const r of rocks) { spike(r, pal, true); spike(r, pal, false); }

    // roof and floor
    const off = scroll % SEG, start = Math.floor(scroll / SEG);
    for (let i = 0; i * SEG - off < W + SEG; i++) {
      const x = i * SEG - off, rh = roof[start + i] ?? 24, fh = floor[start + i] ?? 24;
      ctx.fillStyle = pal.dark; ctx.fillRect(x, 0, SEG, rh); ctx.fillRect(x, H - fh, SEG, fh);
      ctx.fillStyle = pal.rock; ctx.fillRect(x, rh - 4, SEG, 4); ctx.fillRect(x, H - fh, SEG, 4);
    }

    // gems
    for (const r of rocks) if (r.gem && !r.gem.got) draw(ctx, GEM, r.x + r.w / 2 - 7, r.gapY - 7 + Math.sin(t * 5 + r.phase) * 3, `hsl(${(t * 300) % 360} 100% 70%)`);

    // ship
    if (state !== 'dying' && state !== 'over' && state !== 'hit' && !(ship.inv > 0 && Math.floor(ship.inv * 12) % 2)) {
      const tilt = clamp(ship.vy / 700, -0.35, 0.45);
      ctx.save();
      ctx.translate(SHIP_X + SW / 2, ship.y + SH / 2);
      ctx.rotate(tilt);
      ctx.translate(-SW / 2, -SH / 2);
      ctx.fillStyle = `hsl(${(t * 600) % 360} 100% 70%)`;
      ctx.fillRect(-rand(4, 12), 3 * P, rand(4, 12), 2 * P);                // engine flame
      draw(ctx, SHIP, 0, 0, '#39c5bb');
      ctx.fillStyle = '#ff4fd8'; ctx.fillRect(9 * P, 3 * P, 2 * P, P);      // cockpit
      ctx.fillStyle = '#ffd34d'; ctx.fillRect(13 * P, 4 * P, P, P);         // nose light
      ctx.restore();
    }

    for (const p of parts) { ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s); }
    ctx.globalAlpha = 1;
    ctx.restore();

    if (flash > 0) { ctx.fillStyle = `rgba(${flashC},${flash * 0.6})`; ctx.fillRect(0, 0, W, H); }
    const text = state === 'ready' ? 'TAP TO FLY' : state === 'hit' ? `${lives} ${lives === 1 ? 'LIFE' : 'LIVES'} LEFT` : bannerT > 0 && state === 'play' ? banner : '';
    if (text) {
      ctx.font = `bold ${text.length > 16 ? 22 : 30}px "Courier New", monospace`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000';
      ctx.fillText(text, W / 2 + 2, H / 2 - 58);
      ctx.fillStyle = `hsl(${(t * 300) % 360} 100% 70%)`;
      ctx.fillText(text, W / 2, H / 2 - 60);
    }
  }

  // ---- HUD ----
  const shown = {};
  function hud() {
    const v = { score, hi: Math.max(best, score), zone: zone + 1, lives };
    for (const k in v) {
      if (shown[k] === v[k]) continue;
      shown[k] = v[k];
      if (k === 'lives') $('lives').innerHTML = Array.from({ length: LIVES }, (_, i) => `<i class="${i < lives ? '' : 'lost'}">🚀</i>`).join('');
      else $(k).textContent = v[k];
    }
  }

  // ---- loop ----
  let lastT = performance.now(), raf = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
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
    if (act === 'start') { panel.hidden = true; reset(); state = 'ready'; sfx.wave(); }
    else if (act === 'resume') { panel.hidden = true; state = before; }
    else if (act === 'quit') gameOver();
    else if (act === 'done') close();
  });
  function pause() {
    if (!['play', 'ready', 'hit'].includes(state)) return;
    before = state;
    state = 'paused';
    showPanel(`<h2 class="arc-title">PAUSED</h2><button class="btn" data-p="resume">Resume</button><button class="btn ghost" data-p="quit">End game</button>`);
  }

  // ---- input ----
  function onKey(e) {
    if (e.type !== 'keydown') return;
    if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { e.preventDefault(); if (!e.repeat) flap(); }
    else if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') { if (state === 'paused') { panel.hidden = true; state = before; } else pause(); }
    else return;
    e.stopImmediatePropagation();
  }
  window.addEventListener('keydown', onKey, true);
  const press = (e) => { e.preventDefault(); flap(); };
  cv.addEventListener('pointerdown', press);
  root.querySelector('[data-k=fly]').addEventListener('pointerdown', press);
  $('pause').addEventListener('click', pause);
  const onVis = () => { if (document.hidden) pause(); };
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('resize', resize);

  function close() {
    cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', onVis);
    root.remove();
    onEnd?.(score);
  }

  // Read-only snapshot, used by the browser play-tests.
  root.snapshot = () => ({ state, lives, score, passed, zone, y: ship.y, vy: ship.vy, inv: ship.inv, rocks: rocks.map((r) => ({ x: r.x, w: r.w, gapY: r.gapY, gap: r.gap })) });

  resize();
  reset();
  showPanel(`<h2 class="arc-title">STAR CRUISER</h2>
    <p>You hit your daily goal! Fly your ship through the moon caves. Dodge the stalactites hanging from the roof and the stalagmites growing from the floor, and grab the crystals for extra points.</p>
    <p>You have <b>3 lives</b>. The cave gets faster and narrower the further you go!</p>
    <p class="arc-help">Fly up: tap, click, Space or ↑ · Pause: Esc</p>
    <div>High score: <b>${best}</b></div>
    <button class="btn" data-p="start">Start</button>`);
  raf = requestAnimationFrame(loop);
  return { close };
}
