// Chiptune player and a set of short original songs, written for MikuMath.
// Notation: space-separated tokens. "C5" = note, "C5/3" = note lasting 3 steps, "r" or "r/2" = rest.
// One step = one eighth note. Drums: one character per step: k kick, s snare, h hat, - rest.

let ctx = null;
let stopCurrent = null;

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

const SEMI = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
export function freq(name) {
  const m = name.match(/^([A-G][#b]?)(\d)$/);
  if (!m) return null;
  const midi = 12 * (Number(m[2]) + 1) + SEMI[m[1]];
  return 440 * 2 ** ((midi - 69) / 12);
}

export function parse(line) {
  return line.trim().split(/\s+/).map((t) => {
    const [n, len] = t.split('/');
    return { note: n === 'r' ? null : n, steps: Number(len || 1) };
  });
}

function voice(c, out, events, start, step, type, gain, detune = 0) {
  let t = start;
  for (const e of events) {
    const dur = e.steps * step;
    if (e.note) {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.value = freq(e.note);
      o.detune.value = detune;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
      g.gain.setValueAtTime(gain, t + dur * 0.7);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.95);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + dur);
    }
    t += dur;
  }
  return t;
}

let noiseBuf = null;
function drums(c, out, pattern, start, step, totalSteps) {
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 0.3, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  for (let i = 0; i < totalSteps; i++) {
    const ch = pattern[i % pattern.length];
    const t = start + i * step;
    if (ch === 'k') {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
      g.gain.setValueAtTime(0.5, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      o.connect(g).connect(out); o.start(t); o.stop(t + 0.16);
    } else if (ch === 's' || ch === 'h') {
      const src = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
      src.buffer = noiseBuf;
      f.type = 'highpass';
      f.frequency.value = ch === 'h' ? 7000 : 1500;
      const len = ch === 'h' ? 0.04 : 0.12;
      g.gain.setValueAtTime(ch === 'h' ? 0.12 : 0.3, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      src.connect(f).connect(g).connect(out);
      src.start(t); src.stop(t + len + 0.01);
    }
  }
}

export function stop() {
  if (stopCurrent) { stopCurrent(); stopCurrent = null; }
}

// Play a song. Returns its length in seconds. Calls onEnd when it finishes (unless stopped).
export function play(song, onEnd) {
  stop();
  const c = ac();
  const out = c.createGain();
  out.gain.value = 0.5;
  out.connect(c.destination);
  const step = 60 / song.bpm / 2;
  const start = c.currentTime + 0.05;
  const lead = parse(song.lead);
  const steps = lead.reduce((a, e) => a + e.steps, 0);
  const end = voice(c, out, lead, start, step, song.wave || 'square', 0.13, 0);
  if (song.harmony) voice(c, out, parse(song.harmony), start, step, 'square', 0.05, 4);
  if (song.bass) {
    const bass = parse(song.bass);
    const bassSteps = bass.reduce((a, e) => a + e.steps, 0);
    let t = start;
    for (let done = 0; done < steps; done += bassSteps) t = voice(c, out, bass, t, step, 'triangle', 0.22);
  }
  if (song.drums) drums(c, out, song.drums, start, step, steps);
  const timer = setTimeout(() => { stopCurrent = null; onEnd?.(); }, (end - c.currentTime) * 1000 + 100);
  stopCurrent = () => {
    clearTimeout(timer);
    out.gain.cancelScheduledValues(c.currentTime);
    out.gain.setValueAtTime(out.gain.value, c.currentTime);
    out.gain.linearRampToValueAtTime(0, c.currentTime + 0.05);
    setTimeout(() => out.disconnect(), 100);
  };
  return end - start;
}

// Unlock rules: { price } in music notes, or a milestone: { stars }, { streak }, { rank }, { lessons }, { mastered }.
export const SONGS = [
  {
    id: 'hello', name: 'Hello, MikuMath!', blurb: 'A bright little opener.', bpm: 150, unlock: { free: true },
    lead: 'C5 E5 G5 E5 C6/2 G5/2 A5 G5 E5 C5 D5/4 E5 G5 A5 G5 E5/2 C5/2 D5 E5 D5 B4 C5/4',
    bass: 'C3/4 G2/4 A2/4 G2/4',
    drums: 'k-h-s-h-',
  },
  {
    id: 'twist', name: 'Times Table Twist', blurb: 'Bouncy and quick, like a good warm-up.', bpm: 168, unlock: { price: 120 },
    lead: 'G4 C5 E5 G5 E5 C5 G4 C5 A4 D5 F5 A5 F5 D5 A4 D5 B4 D5 G5 B5 G5 D5 B4 D5 C5/2 E5/2 C5/4',
    bass: 'C3/2 C3/2 C3/2 G2/2 D3/2 D3/2 F2/2 A2/2 G2/2 G2/2 G2/2 B2/2 C3/4 r/4',
    drums: 'k-hhs-hh',
  },
  {
    id: 'waltz', name: 'Fraction Waltz', blurb: 'One, two, three. Share it out evenly.', bpm: 150, unlock: { stars: 10 },
    lead: 'E5/2 G5 G5 G5/2 F5/2 A5 A5 A5/2 D5/2 F5 F5 F5/2 E5/2 G5 G5 C5/2 r E5/2 G5 C6/3 B5/2 A5 G5/3 F5/2 E5 D5/2 E5 C5/6',
    bass: 'C3/2 G3 G3 r/2 F2/2 C3 C3 r/2 G2/2 D3 D3 r/2 C3/2 G3 G3 r/2',
    drums: 'k---h-h-',
  },
  {
    id: 'negative', name: 'Negative Space', blurb: 'A cool minor groove below zero.', bpm: 132, unlock: { price: 200 },
    lead: 'A4 C5 E5 A5/2 G5 E5 r D5 E5 G5/2 E5 D5/2 C5 D5 E5/2 A4/2 r/2 A4 C5 E5 A5/2 B5 C6/2 B5 A5 G5/2 E5 D5 C5 B4 A4/4',
    bass: 'A2/2 A2/2 E3/2 A2/2 F2/2 F2/2 C3/2 F2/2 G2/2 G2/2 D3/2 G2/2 E2/2 E2/2 B2/2 E2/2',
    drums: 'k-h-s-hk',
  },
  {
    id: 'prime', name: 'Prime Time', blurb: 'Only divisible by itself and awesome.', bpm: 160, unlock: { lessons: 15 },
    lead: 'D5 D5 F#5 A5/2 F#5 A5/2 B5 A5 F#5 D5/2 E5/2 r/2 E5 E5 G5 B5/2 G5 B5/2 C#6 B5 A5 G5/2 F#5/2 r/2 D5 F#5 A5 D6/2 C#6 B5 A5/2 G5 E5 F#5 E5 D5/4',
    bass: 'D3/2 A2/2 D3/2 A2/2 E3/2 B2/2 A2/2 C#3/2',
    drums: 'k-h-shkh',
  },
  {
    id: 'groove', name: 'Algebra Groove', blurb: 'Find x. Then dance.', bpm: 118, unlock: { stars: 30 },
    lead: 'r F5 G5 Ab5 G5/2 F5 Eb5 F5/2 C5/2 r/2 r F5 G5 Ab5 Bb5/2 C6 Bb5 Ab5/2 G5/2 r/2 r Eb5 F5 G5 Ab5/2 G5 F5 Eb5/2 C5/2 Eb5 F5 C5/4 r/2',
    bass: 'F2 r F3 r F2 F2 Eb3 r Db3 r Db2 r Db3 Db3 C3 r Bb2 r Bb2 Bb3 r Bb2 Ab2 r C3 r C2 r C3 E2 G2 Bb2',
    drums: 'k-hsk-hs',
  },
  {
    id: 'pi', name: 'Pi in the Sky', blurb: 'Goes round and round and never quite ends.', bpm: 140, unlock: { rank: 6 },
    lead: 'E5 G5 B5 E6/2 D6 B5 G5 A5 F#5/2 r/2 D5 F#5 A5 D6/2 C#6 A5 F#5 G5 E5/2 r/2 C5 E5 G5 C6/2 B5 G5 E5 F#5 D5/2 B4/2 D5 E5/2 G5/2 E5/4',
    bass: 'E3/2 B2/2 E3/2 B2/2 D3/2 A2/2 D3/2 A2/2 C3/2 G2/2 C3/2 G2/2 B2/2 F#2/2 E2/4',
    drums: 'k-h-s-h-k-h-s-hh',
  },
  {
    id: 'fever', name: 'Streak Fever', blurb: 'For the days you just keep going.', bpm: 176, unlock: { streak: 5 },
    lead: 'C5 C5 G5 G5 A5 A5 G5/2 F5 F5 E5 E5 D5 D5 C5/2 G5 E5 C6 G5 A5 F5 E5 D5 C5 E5 G5 C6/2 G5 C6/3',
    harmony: 'E4/2 E4/2 F4/2 E4/2 D4/2 C4/2 B3/2 C4/2 E4/2 E4/2 F4/2 D4/2 E4/2 G4/2 E4/4',
    bass: 'C3 C3 C3 C3 F2 F2 C3 C3 G2 G2 C3 C3 G2 G2 C3 C3',
    drums: 'khshkhsh',
  },
  {
    id: 'midnight', name: 'Midnight Equation', blurb: 'Late-night study vibes.', bpm: 96, wave: 'triangle', unlock: { price: 300 },
    lead: 'D5/2 F5 A5/3 G5 F5 E5/2 C5/4 r/2 D5/2 F5 A5/3 C6 Bb5 A5/2 F5/4 r/2 G5/2 Bb5 D6/3 C6 Bb5 A5/2 F5/2 G5 E5/2 C5 D5/6',
    bass: 'D3/4 A2/4 Bb2/4 F2/4 G2/4 C3/4 A2/4 D2/4',
    drums: 'k---s---k-k-s---',
  },
  {
    id: 'stage', name: 'Centre Stage', blurb: 'The lights are up. This one is yours.', bpm: 150, unlock: { stars: 60 },
    lead: 'G4 B4 D5 G5/2 F#5 E5 D5/2 B4 D5 E5/2 D5/2 r/2 G4 B4 D5 G5/2 A5 B5 C6/2 B5 A5 G5/4 r/2 E5 F#5 G5/2 A5 B5 A5 G5 F#5 E5 D5/2 E5 F#5 G5/4',
    harmony: 'B3/4 D4/4 C4/4 D4/4 B3/4 E4/4 E4/4 D4/4 C4/4 D4/4',
    bass: 'G2/2 D3/2 G2/2 D3/2 C3/2 G2/2 D3/2 A2/2',
    drums: 'k-hsk-hskkhsk-hs',
  },
  {
    id: 'skyline', name: 'Hamilton Skyline', blurb: 'A road-trip tune for a sunny Waikato day.', bpm: 136, unlock: { streak: 14 },
    lead: 'E5 F#5 A5/2 A5 B5 A5/2 F#5 E5 D5/2 E5/4 F#5 A5 B5/2 B5 C#6 B5/2 A5 F#5 E5/2 F#5/4 A5 B5 C#6/2 B5 A5 F#5/2 E5 D5 E5 F#5 E5/2 D5/4',
    bass: 'D3/2 A2/2 B2/2 F#2/2 G2/2 D3/2 A2/2 A2/2',
    drums: 'k-h-s-h-',
  },
  {
    id: 'graduation', name: 'Graduation Day', blurb: 'Earn ★★ on every skill in a level. You did it!', bpm: 126, unlock: { mastered: true },
    lead: 'C5/2 E5 G5 C6/4 B5 A5 G5/2 F5 E5 D5/4 E5/2 G5 C6 E6/4 D6 C6 B5/2 A5 B5 C6/6 r/2',
    harmony: 'E4/4 G4/4 F4/4 G4/4 G4/4 F4/4 E4/8',
    bass: 'C3/4 E3/4 F3/4 G3/4 C3/4 F3/4 G2/4 C3/4',
    drums: 'k---s-h-k-k-s-hh',
  },
];
