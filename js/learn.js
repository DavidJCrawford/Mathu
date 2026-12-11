// Mastery + spaced review. Each skill has a level 0..3 (stars). A lesson is at difficulty level+1.
import * as store from './store.js';
import { SKILLS, UNITS, skillById } from './skills.js';
import { shuffle, pick } from './util.js';

const REVIEW_DAYS = [1, 3, 7, 14, 30];

export function skillState(id) {
  const p = store.get();
  if (!p.skills[id]) p.skills[id] = { level: 0, attempts: 0, correct: 0, recent: [], last: null, due: null, reviews: 0 };
  return p.skills[id];
}

export function accuracy(id) {
  const s = store.get().skills[id];
  if (!s || s.recent.length === 0) return null;
  return s.recent.reduce((a, b) => a + b, 0) / s.recent.length;
}

export function isWeak(id) {
  const s = store.get().skills[id];
  if (!s || s.recent.length < 5) return false;
  return accuracy(id) < 0.7;
}

export function isDue(id) {
  const s = store.get().skills[id];
  return !!(s && s.level > 0 && s.due && s.due <= store.today());
}

export function record(id, ok) {
  const s = skillState(id);
  s.attempts++;
  if (ok) s.correct++;
  s.recent.push(ok ? 1 : 0);
  if (s.recent.length > 20) s.recent.shift();
  s.last = store.today();
}

function addDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return store.today(d);
}

// After a lesson: returns { levelUp, newLevel }
export function finishSkillLesson(id, correct, total, { review = false } = {}) {
  const s = skillState(id);
  const pct = correct / total;
  let levelUp = false;
  if (!review && pct >= 0.8 && s.level < 3) { s.level++; levelUp = true; }
  if (review) s.reviews = pct >= 0.8 ? s.reviews + 1 : Math.max(0, s.reviews - 1);
  if (s.level > 0) s.due = addDays(REVIEW_DAYS[Math.min(s.reviews + (s.level - 1), REVIEW_DAYS.length - 1)]);
  store.save();
  return { levelUp, newLevel: s.level, pct };
}

// Build the questions for a lesson on one skill.
export function buildLesson(id, n = 8) {
  const skill = skillById(id);
  const s = skillState(id);
  const diff = Math.min(3, s.level + 1);
  const qs = [];
  const seen = new Set();
  let guard = 0;
  while (qs.length < n && guard++ < n * 10) {
    // Mostly current difficulty, a sprinkle one below to warm up.
    const d = qs.length < 2 ? Math.max(1, diff - 1) : diff;
    const q = skill.gen(d);
    const key = q.prompt + (q.big || '') + (q.visual || '') + q.answer;
    // Small question pools may run out of new questions: then allow a repeat rather than a short lesson.
    if (seen.has(key) && guard < n * 8) continue;
    seen.add(key);
    qs.push({ ...q, skill: id, diff: d });
  }
  return qs;
}

// Review: pull from due + weak skills, mixed.
export function buildReview(n = 10) {
  const p = store.get();
  let pool = SKILLS.filter((sk) => isWeak(sk.id) || isDue(sk.id));
  if (pool.length < 3) pool = SKILLS.filter((sk) => p.skills[sk.id]?.level > 0);
  if (pool.length === 0) return null;
  pool.sort((a, b) => (accuracy(a.id) ?? 1) - (accuracy(b.id) ?? 1));
  pool = pool.slice(0, 6);
  const qs = [];
  for (let i = 0; i < n; i++) {
    const sk = pool[i % pool.length];
    const lvl = Math.max(1, Math.min(3, p.skills[sk.id]?.level || 1));
    qs.push({ ...sk.gen(lvl), skill: sk.id, diff: lvl });
  }
  return shuffle(qs);
}

// Mixed challenge across a unit's practised skills.
export function buildMixed(unit, n = 12) {
  const p = store.get();
  let pool = SKILLS.filter((sk) => sk.unit === unit && p.skills[sk.id]?.level > 0);
  if (pool.length < 2) pool = SKILLS.filter((sk) => sk.unit === unit);
  const qs = [];
  for (let i = 0; i < n; i++) {
    const sk = pick(pool);
    const lvl = Math.max(1, Math.min(3, p.skills[sk.id]?.level || 1));
    qs.push({ ...sk.gen(lvl), skill: sk.id, diff: lvl });
  }
  return qs;
}

// Placement climbs one year at a time, starting at Year 5. Each year is a block of one question for
// each of its 6 placement skills. Pass a block (PASS_MARK right) to move up; otherwise the check stops
// there and that year is where she starts.
export const PASS_MARK = 4;

export function placementBlock(unit) {
  const title = UNITS.find((u) => u.id === unit).title;
  return SKILLS.filter((sk) => sk.unit === unit && sk.placement)
    .map((sk) => ({ ...sk.gen(2), skill: sk.id, diff: 2, tag: `Placement check · ${title}` }));
}

// results: skillId -> true/false for each placement question answered.
export function blockPassed(unit, results) {
  return SKILLS.filter((sk) => sk.unit === unit && results[sk.id]).length >= PASS_MARK;
}

// Set starting stars from the check.
// Years passed: tested skills she got right ★★, untested skills ★ (review will confirm them), misses stay at 0.
// The year she stopped in: tested skills she got right ★. Everything above is untouched.
export function applyPlacement(results) {
  const p = store.get();
  let start = UNITS[UNITS.length - 1].id;
  for (const u of UNITS) {
    const passed = blockPassed(u.id, results);
    for (const sk of SKILLS.filter((s) => s.unit === u.id)) {
      const s = skillState(sk.id);
      const tested = sk.id in results;
      if (passed && tested && results[sk.id]) { s.level = Math.max(s.level, 2); s.due = addDays(7); }
      else if (passed && !tested) { s.level = Math.max(s.level, 1); s.due = addDays(3); }
      else if (!passed && results[sk.id]) { s.level = Math.max(s.level, 1); s.due = addDays(3); }
    }
    if (!passed) { start = u.id; break; }
  }
  p.placementDone = true;
  p.startUnit = start;
  store.save();
  return start;
}

export function unitProgress(unit) {
  const list = SKILLS.filter((s) => s.unit === unit);
  const p = store.get();
  const stars = list.reduce((a, s) => a + (p.skills[s.id]?.level || 0), 0);
  return { stars, max: list.length * 3, done: list.filter((s) => (p.skills[s.id]?.level || 0) >= 1).length, total: list.length };
}

// Suggest the next skill: first weak, then the first unstarted skill (in year order), then the lowest-starred.
export function nextSkill() {
  const p = store.get();
  const level = (s) => p.skills[s.id]?.level || 0;
  const pick1 = SKILLS.find((s) => isWeak(s.id)) || SKILLS.find((s) => level(s) === 0) || SKILLS.find((s) => level(s) < 3) || SKILLS[0];
  return pick1.id;
}
