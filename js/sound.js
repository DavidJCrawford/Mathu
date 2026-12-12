// Tiny Web Audio synth: original chimes, no audio files.
let ctx = null;
let enabled = true;

export function setEnabled(on) { enabled = on; }

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// iOS only allows audio after a user gesture: call this from the first tap.
export function unlock() { if (enabled) try { ac(); } catch {} }

function tone(freq, start, dur, type = 'triangle', gain = 0.18) {
  const c = ac();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t = c.currentTime + start;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

const N = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, B5: 987.77, C6: 1046.5, E6: 1318.5, G4: 392, A4: 440, F4: 349.23, E4: 329.63 };

function play(fn) { if (!enabled) return; try { fn(); } catch {} }

export const sfx = {
  tap: () => play(() => tone(N.A5, 0, 0.06, 'sine', 0.05)),
  correct: () => play(() => { tone(N.E5, 0, 0.12); tone(N.B5, 0.08, 0.22); }),
  wrong: () => play(() => { tone(N.A4, 0, 0.14, 'sine', 0.12); tone(N.F4, 0.1, 0.25, 'sine', 0.12); }),
  combo: () => play(() => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => tone(f, i * 0.06, 0.15, 'square', 0.06)); }),
  complete: () => play(() => {
    [N.C5, N.E5, N.G5, N.C6, N.G5, N.C6, N.E6].forEach((f, i) => tone(f, i * 0.11, 0.25));
  }),
  unlock: () => play(() => { [N.G5, N.B5, N.D5 * 2, N.G5 * 2].forEach((f, i) => tone(f, i * 0.09, 0.3, 'sine', 0.15)); }),
};

// ---------- Star Blaster sound effects ----------
let noiseBuf = null;
function noise(start, dur, gain, from, to) {
  const c = ac();
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const src = c.createBufferSource();
  src.buffer = noiseBuf;
  const f = c.createBiquadFilter();
  f.type = 'lowpass';
  const g = c.createGain();
  const t = c.currentTime + start;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
  src.stop(t + dur + 0.05);
}

function sweep(from, to, start, dur, type, gain) {
  const c = ac();
  const o = c.createOscillator();
  const g = c.createGain();
  const t = c.currentTime + start;
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const arcadeSfx = {
  shoot: () => play(() => sweep(1500, 350, 0, 0.09, 'square', 0.035)),
  boom: () => play(() => noise(0, 0.25, 0.14, 3000, 200)),
  hit: () => play(() => { noise(0, 0.7, 0.25, 1800, 60); sweep(420, 50, 0, 0.6, 'sawtooth', 0.07); }),
  megabomb: () => play(() => { noise(0, 1.4, 0.35, 5000, 50); sweep(110, 30, 0, 1.2, 'sawtooth', 0.14); [N.C6, N.G5, N.E5, N.C5].forEach((f, i) => tone(f, i * 0.07, 0.2, 'square', 0.05)); }),
  bonus: () => play(() => [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => tone(f, i * 0.05, 0.12, 'square', 0.06))),
  wave: () => play(() => [N.G4, N.C5, N.E5, N.G5, N.C6].forEach((f, i) => tone(f, i * 0.08, 0.16, 'square', 0.06))),
  over: () => play(() => [N.G5, N.E5, N.C5, N.G4].forEach((f, i) => tone(f, i * 0.2, 0.35, 'triangle', 0.14))),
  flap: () => play(() => sweep(260, 620, 0, 0.1, 'square', 0.03)),
  pass: () => play(() => tone(N.E6, 0, 0.06, 'square', 0.03)),
  gem: () => play(() => [N.E5, N.B5, N.E6].forEach((f, i) => tone(f, i * 0.04, 0.1, 'square', 0.05))),
};
