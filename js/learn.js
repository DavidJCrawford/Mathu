// Mastery + spaced review. Each skill has a level 0..3 (stars). A lesson is at difficulty level+1.
import * as store from './store.js';
import { SKILLS, skillById } from './skills.js';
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

// Placement: 2 questions per placement skill at level 2. Results set starting levels.
export function buildPlacement() {
  const list = SKILLS.filter((sk) => sk.placement);
  const qs = [];
  for (const sk of list) for (let i = 0; i < 2; i++) qs.push({ ...sk.gen(2), skill: sk.id, diff: 2 });
  return qs;
}

export function applyPlacement(results) {
  // results: skillId -> { correct, total }
  const p = store.get();
  for (const [id, r] of Object.entries(results)) {
    const s = skillState(id);
    if (r.correct === r.total) { s.level = Math.max(s.level, 2); s.due = addDays(3); }
    else if (r.correct > 0) { s.level = Math.max(s.level, 1); s.due = addDays(1); }
  }
  p.placementDone = true;
  store.save();
}

export function unitProgress(unit) {
  const list = SKILLS.filter((s) => s.unit === unit);
  const p = store.get();
  const stars = list.reduce((a, s) => a + (p.skills[s.id]?.level || 0), 0);
  return { stars, max: list.length * 3, done: list.filter((s) => (p.skills[s.id]?.level || 0) >= 1).length, total: list.length };
}

// Suggest the next skill: first weak, then first unstarted in the earliest unit.
export function nextSkill() {
  const p = store.get();
  const weak = SKILLS.find((s) => isWeak(s.id));
  if (weak) return weak.id;
  // Year 5 (Stage 0) is a refresher: only suggested when the Year 6 skill it leads into shows a gap.
  const gap = (s) => {
    if (!s.feeds) return true;
    const f = p.skills[s.feeds];
    return p.placementDone && f && f.attempts > 0 && !(f.level > 0);
  };
  const fresh = SKILLS.find((s) => !(p.skills[s.id]?.level > 0) && gap(s));
  if (fresh) return fresh.id;
  const low = SKILLS.find((s) => !s.feeds && (p.skills[s.id]?.level || 0) < 3);
  return low ? low.id : SKILLS[0].id;
}
