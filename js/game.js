// Gamification: XP, levels, daily goal, streak, quests, collectibles.
import * as store from './store.js';
import { SKILLS, UNITS } from './skills.js';
import { pick, shuffle } from './util.js';

export const LEVEL_XP = (lvl) => 60 + lvl * 40; // XP needed to go from lvl to lvl+1

export function levelInfo(xp) {
  let lvl = 1, need = LEVEL_XP(1), rest = xp;
  while (rest >= need) { rest -= need; lvl++; need = LEVEL_XP(lvl); }
  return { level: lvl, into: rest, need };
}

// ---------- Collectibles ----------
// Original stickers on a music/stage theme. Rarity sets drop odds and shop price.
export const STICKERS = [
  { id: 'note', e: '🎵', name: 'Music Note', rarity: 'common' },
  { id: 'notes', e: '🎶', name: 'Melody', rarity: 'common' },
  { id: 'mic', e: '🎤', name: 'Microphone', rarity: 'common' },
  { id: 'headphones', e: '🎧', name: 'Headphones', rarity: 'common' },
  { id: 'leek', e: '🥬', name: 'Spring Onion', rarity: 'common' },
  { id: 'heart', e: '🩵', name: 'Teal Heart', rarity: 'common' },
  { id: 'star', e: '⭐', name: 'Star', rarity: 'common' },
  { id: 'sparkle', e: '✨', name: 'Sparkles', rarity: 'common' },
  { id: 'ribbon', e: '🎀', name: 'Hair Ribbon', rarity: 'common' },
  { id: 'cherry', e: '🌸', name: 'Cherry Blossom', rarity: 'common' },
  { id: 'piano', e: '🎹', name: 'Keyboard', rarity: 'rare' },
  { id: 'guitar', e: '🎸', name: 'Guitar', rarity: 'rare' },
  { id: 'drum', e: '🥁', name: 'Drum', rarity: 'rare' },
  { id: 'violin', e: '🎻', name: 'Violin', rarity: 'rare' },
  { id: 'disc', e: '💿', name: 'Debut Disc', rarity: 'rare' },
  { id: 'ticket', e: '🎟️', name: 'Concert Ticket', rarity: 'rare' },
  { id: 'glowstick', e: '🪄', name: 'Glow Stick', rarity: 'rare' },
  { id: 'moon', e: '🌙', name: 'Night Show', rarity: 'rare' },
  { id: 'robot', e: '🤖', name: 'Synth Bot', rarity: 'rare' },
  { id: 'crystal', e: '🔮', name: 'Crystal Voice', rarity: 'epic' },
  { id: 'rainbow', e: '🌈', name: 'Rainbow Stage', rarity: 'epic' },
  { id: 'comet', e: '☄️', name: 'Comet', rarity: 'epic' },
  { id: 'galaxy', e: '🌌', name: 'Galaxy Tour', rarity: 'epic' },
  { id: 'trophy', e: '🏆', name: 'Top of the Charts', rarity: 'epic' },
  { id: 'crown', e: '👑', name: 'Diva Crown', rarity: 'legendary' },
  { id: 'gem', e: '💎', name: 'Diamond Record', rarity: 'legendary' },
  { id: 'fireworks', e: '🎆', name: 'Grand Finale', rarity: 'legendary' },
  { id: 'kiwi', e: '🥝', name: 'Kiwifruit', rarity: 'common' },
  { id: 'fern', e: '🌿', name: 'Silver Fern', rarity: 'common' },
  { id: 'rainbowheart', e: '💖', name: 'Sparkle Heart', rarity: 'common' },
  { id: 'bubble', e: '🫧', name: 'Bubbles', rarity: 'common' },
  { id: 'butterfly', e: '🦋', name: 'Butterfly', rarity: 'common' },
  { id: 'clover', e: '🍀', name: 'Lucky Clover', rarity: 'common' },
  { id: 'cat', e: '🐱', name: 'Studio Cat', rarity: 'common' },
  { id: 'dice', e: '🎲', name: 'Probability Dice', rarity: 'common' },
  { id: 'ruler', e: '📐', name: 'Set Square', rarity: 'common' },
  { id: 'abacus', e: '🧮', name: 'Abacus', rarity: 'rare' },
  { id: 'trumpet', e: '🎺', name: 'Trumpet', rarity: 'rare' },
  { id: 'sax', e: '🎷', name: 'Saxophone', rarity: 'rare' },
  { id: 'radio', e: '📻', name: 'Retro Radio', rarity: 'rare' },
  { id: 'gamepad', e: '🎮', name: 'Chiptune Controller', rarity: 'rare' },
  { id: 'telescope', e: '🔭', name: 'Telescope', rarity: 'rare' },
  { id: 'penguin', e: '🐧', name: 'Little Blue Penguin', rarity: 'rare' },
  { id: 'unicorn', e: '🦄', name: 'Unicorn', rarity: 'epic' },
  { id: 'planet', e: '🪐', name: 'Ringed Planet', rarity: 'epic' },
  { id: 'dolphin', e: '🐬', name: 'Dolphin Leap', rarity: 'epic' },
  { id: 'aurora', e: '🌠', name: 'Shooting Star', rarity: 'epic' },
  { id: 'phoenix', e: '🐦‍🔥', name: 'Phoenix', rarity: 'legendary' },
];
export const PRICE = { common: 40, rare: 90, epic: 180, legendary: 400 };
export const RARITY_COLOUR = { common: '#86cecb', rare: '#6aa6ff', epic: '#c77dff', legendary: '#ffbf3c' };

export const THEMES = [
  { id: 'teal', name: 'Classic Teal', price: 0, accent: '#39c5bb', accent2: '#e12885' },
  { id: 'sakura', name: 'Sakura', price: 150, accent: '#ff7eb6', accent2: '#39c5bb' },
  { id: 'midnight', name: 'Midnight Live', price: 250, accent: '#7b8cff', accent2: '#39c5bb' },
  { id: 'citrus', name: 'Citrus Pop', price: 250, accent: '#ffb627', accent2: '#e12885' },
  { id: 'snow', name: 'Snow Miku', price: 400, accent: '#8fd3ff', accent2: '#b38bff' },
  { id: 'ocean', name: 'Ocean Breeze', price: 200, accent: '#2fa4d9', accent2: '#ff8f6b' },
  { id: 'lavender', name: 'Lavender Dream', price: 200, accent: '#a78bfa', accent2: '#f472b6' },
  { id: 'mint', name: 'Mint Choc Chip', price: 300, accent: '#3ccf9f', accent2: '#8d5b3c' },
  { id: 'sunset', name: 'Sunset Stage', price: 350, accent: '#ff7a59', accent2: '#8b5cf6' },
  { id: 'cherry', name: 'Cherry Pop', price: 450, accent: '#f43f5e', accent2: '#14b8a6' },
];

export function rollSticker(bonus = 0) {
  const p = store.get();
  const roll = Math.random() - bonus;
  const rarity = roll < 0.03 ? 'legendary' : roll < 0.12 ? 'epic' : roll < 0.4 ? 'rare' : 'common';
  const pool = STICKERS.filter((s) => s.rarity === rarity && !p.collection.includes(s.id));
  const any = STICKERS.filter((s) => !p.collection.includes(s.id));
  const s = pool.length ? pick(pool) : any.length ? pick(any) : null;
  if (s) p.collection.push(s.id);
  return s; // null when she has everything
}

// ---------- Streak + daily goal ----------
function daysBetween(a, b) {
  return Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 86400000);
}

// Call on app open: applies a streak freeze or breaks the streak if days were missed.
export function checkStreak() {
  const p = store.get();
  const s = p.streak;
  if (!s.last) return;
  const gap = daysBetween(s.last, store.today());
  if (gap <= 1) return;
  if (gap === 2 && s.freezes > 0) { s.freezes--; s.last = store.today(new Date(Date.now() - 86400000)); }
  else s.count = 0;
  store.save();
}

export function addXP(amount) {
  const p = store.get();
  const before = levelInfo(p.xp).level;
  p.xp += amount;
  const d = store.dayRecord();
  const wasMet = d.xp >= p.dailyGoal;
  d.xp += amount;
  let goalJustMet = false;
  if (!wasMet && d.xp >= p.dailyGoal) {
    goalJustMet = true;
    const t = store.today();
    if (p.streak.last !== t) {
      const gap = p.streak.last ? daysBetween(p.streak.last, t) : 99;
      p.streak.count = gap === 1 ? p.streak.count + 1 : 1;
      p.streak.last = t;
      p.streak.best = Math.max(p.streak.best, p.streak.count);
      if (p.streak.count % 7 === 0) p.streak.freezes = Math.min(p.streak.freezes + 1, 3);
    }
    p.notes += 20;
  }
  store.save();
  return { levelUp: levelInfo(p.xp).level > before, goalJustMet };
}

// ---------- Daily quests ----------
const QUEST_TYPES = [
  { kind: 'lessons', make: () => ({ text: 'Finish 2 lessons', target: 2 }) },
  { kind: 'lessons', make: () => ({ text: 'Finish 3 lessons', target: 3 }) },
  { kind: 'correct', make: () => ({ text: 'Get 20 answers right', target: 20 }) },
  { kind: 'correct', make: () => ({ text: 'Get 30 answers right', target: 30 }) },
  { kind: 'perfect', make: () => ({ text: 'Get a perfect lesson', target: 1 }) },
  { kind: 'combo', make: () => ({ text: 'Hit a 5-answer combo', target: 1 }) },
  { kind: 'warmup', make: () => ({ text: 'Do a Fact Warm-up', target: 1 }) },
  { kind: 'review', make: () => ({ text: 'Finish a Review lesson', target: 1 }) },
  { kind: 'xp', make: () => ({ text: 'Earn 80 XP', target: 80 }) },
];

export function quests() {
  const p = store.get();
  const t = store.today();
  if (p.quests.date !== t) {
    const kinds = new Set();
    const list = [];
    for (const q of shuffle(QUEST_TYPES)) {
      if (kinds.has(q.kind)) continue;
      kinds.add(q.kind);
      list.push({ kind: q.kind, ...q.make(), progress: 0, done: false, reward: 15 });
      if (list.length === 3) break;
    }
    p.quests = { date: t, list, chestClaimed: false };
    store.save();
  }
  return p.quests;
}

// Returns quests completed by this event.
export function questEvent(kind, amount = 1) {
  const q = quests();
  const p = store.get();
  const done = [];
  for (const item of q.list) {
    if (item.kind !== kind || item.done) continue;
    item.progress = Math.min(item.target, item.progress + amount);
    if (item.progress >= item.target) { item.done = true; p.notes += item.reward; done.push(item); }
  }
  store.save();
  return done;
}

// ---------- Unlock rules shared by characters and songs ----------
// { free } | { price } | { stars } | { streak } | { level } | { lessons } | { year }
export function stats() {
  const p = store.get();
  const stars = Object.values(p.skills).reduce((a, sk) => a + (sk.level || 0), 0);
  const year = UNITS.some((u) => SKILLS.filter((s) => s.unit === u.id).every((s) => (p.skills[s.id]?.level || 0) >= 2)); // ★★ on every skill in a year (placement alone can't do it)
  return { stars, streak: p.streak.best, level: levelInfo(p.xp).level, lessons: p.history.length, year };
}

export function owned(kind, id) {
  return store.get().collection.includes(`${kind}:${id}`);
}

// Returns { ok, label, progress 0..1, buy } describing whether an item can be taken.
export function unlockState(item, st = stats()) {
  const u = item.unlock || {};
  if (u.free) return { ok: true, label: 'Free', progress: 1 };
  if (u.price) return { ok: false, buy: u.price, label: `🎵 ${u.price}`, progress: Math.min(1, store.get().notes / u.price) };
  const [key, need, text] = u.stars ? ['stars', u.stars, `Earn ${u.stars} ⭐`] : u.streak ? ['streak', u.streak, `${u.streak}-day streak`] : u.level ? ['level', u.level, `Reach level ${u.level}`] : u.lessons ? ['lessons', u.lessons, `Finish ${u.lessons} lessons`] : ['year', 1, '★★ on every skill in a year'];
  const have = key === 'year' ? (st.year ? 1 : 0) : st[key];
  return { ok: have >= need, label: text, progress: Math.min(1, have / need), have, need };
}

// Grant any milestone rewards that have just been earned. Returns the new items.
export function claimMilestones(lists) {
  const p = store.get();
  const st = stats();
  const fresh = [];
  for (const [kind, items] of lists) {
    for (const it of items) {
      if (it.unlock.free || it.unlock.price || owned(kind, it.id)) continue;
      if (unlockState(it, st).ok) { p.collection.push(`${kind}:${it.id}`); fresh.push({ kind, item: it }); }
    }
  }
  if (fresh.length) store.save();
  return fresh;
}
