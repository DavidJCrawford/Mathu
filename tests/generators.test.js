// Runs every question generator many times at every difficulty and checks each question is answerable.
import { SKILLS, UNITS } from '../js/skills.js';
import { parseAnswer, near } from '../js/util.js';

const RUNS = Number(process.env.RUNS || 400);
const bad = /undefined|NaN|Infinity|\[object/;
let failures = 0, total = 0;
const fail = (id, d, msg, q) => { failures++; if (failures <= 40) console.log(`✗ ${id} d${d}: ${msg}\n   ${JSON.stringify({ prompt: q?.prompt, big: q?.big, answer: q?.answer, choices: q?.choices }).slice(0, 400)}`); };

const ids = new Set();
for (const s of SKILLS) {
  if (ids.has(s.id)) fail(s.id, 0, 'duplicate id');
  ids.add(s.id);
  if (!UNITS.find((u) => u.id === s.unit)) fail(s.id, 0, 'unknown unit');
  for (let d = 1; d <= 3; d++) {
    for (let i = 0; i < RUNS; i++) {
      total++;
      let q;
      try { q = s.gen(d); } catch (e) { fail(s.id, d, 'threw ' + e.message); continue; }
      const text = [q.prompt, q.big, q.hint, q.explain, q.answerText, q.unit, q.pre, ...(q.choices || [])].filter((x) => x != null).join(' | ');
      if (bad.test(text)) { fail(s.id, d, 'bad text', q); continue; }
      if (!q.hint && q.type === 'num') { fail(s.id, d, 'missing hint', q); continue; }
      if (q.type === 'choice') {
        if (!q.choices.includes(q.answer)) fail(s.id, d, 'answer not in choices', q);
        else if (new Set(q.choices).size !== q.choices.length) fail(s.id, d, 'duplicate choices', q);
        else if (q.choices.length < 2) fail(s.id, d, 'too few choices', q);
      } else if (q.type === 'num') {
        if (typeof q.answer !== 'number' || !Number.isFinite(q.answer)) { fail(s.id, d, 'answer not finite', q); continue; }
        if (q.check) {
          if (!q.check(q.canon)) fail(s.id, d, `check rejects canonical ${q.canon}`, q);
        } else {
          const typed = String(q.answer);
          if (!near(parseAnswer(typed), q.answer, q.tol ?? 1e-6)) fail(s.id, d, `typed answer ${typed} not accepted`, q);
          if (/e/.test(typed)) fail(s.id, d, `answer needs exponent notation ${typed}`, q);
        }
      } else fail(s.id, d, 'unknown type', q);
    }
  }
}
// Every skill must build a full 8-question lesson.
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const store = await import('../js/store.js');
const { buildLesson } = await import('../js/learn.js');
store.create('test');
for (const s of SKILLS) for (let i = 0; i < 20; i++) { const n = buildLesson(s.id).length; if (n !== 8) { fail(s.id, 0, `lesson has ${n} questions`); break; } }

// Placement: 6 skills per year, and stars follow the climb.
const learn = await import('../js/learn.js');
for (const u of UNITS) { const n = SKILLS.filter((s) => s.unit === u.id && s.placement).length; if (n !== 6) fail(u.id, 0, `${n} placement skills, expected 6`); }
{
  store.create('placement');
  const res = {};
  const tested = (unit) => SKILLS.filter((s) => s.unit === unit && s.placement);
  tested('y5').forEach((s, i) => { res[s.id] = i !== 0; });     // 5/6: pass Year 5, one gap
  tested('y6').forEach((s, i) => { res[s.id] = i < 2; });       // 2/6: stop in Year 6
  const start = learn.applyPlacement(res);
  const lvl = (id) => store.get().skills[id]?.level || 0;
  const y5 = tested('y5'), y6 = tested('y6');
  const untestedY5 = SKILLS.find((s) => s.unit === 'y5' && !s.placement);
  const checks = [
    [start === 'y6', `start ${start}`],
    [lvl(y5[0].id) === 0, 'missed Year 5 skill stays at 0'],
    [lvl(y5[1].id) === 2, 'passed Year 5 skill gets 2 stars'],
    [lvl(untestedY5.id) === 1, 'untested Year 5 skill gets 1 star'],
    [lvl(y6[0].id) === 1, 'right in stopping year gets 1 star'],
    [lvl(y6[5].id) === 0, 'wrong in stopping year stays 0'],
    [!SKILLS.some((s) => s.unit === 'y7' && lvl(s.id) > 0), 'Year 7 untouched'],
    [learn.nextSkill() === y5[0].id, 'next skill is the Year 5 gap'],
  ];
  for (const [ok, msg] of checks) if (!ok) fail('placement', 0, msg);
}

// Characters: Miku first, then boy/girl alternating, unlocking in order by lessons, with art on disk.
{
  const { CHARACTERS } = await import('../js/characters.js');
  const { existsSync } = await import('node:fs');
  const BOYS = new Set(['haru', 'kenji', 'ryo', 'jun', 'dex']);
  if (CHARACTERS.length !== 10 || CHARACTERS[0].id !== 'miku' || !CHARACTERS[0].unlock.free) fail('characters', 0, 'expected Miku first and 10 in all');
  CHARACTERS.slice(1).forEach((c, i) => {
    if (BOYS.has(c.id) !== (i % 2 === 0)) fail('characters', 0, `${c.id} breaks the boy/girl order`);
    const prev = CHARACTERS[i].unlock.lessons || 0;
    if (!(c.unlock.lessons > prev)) fail('characters', 0, `${c.id} does not unlock after ${CHARACTERS[i].id}`);
  });
  for (const c of CHARACTERS) for (const f of [c.face, c.art]) if (!existsSync(new URL(`../${f}`, import.meta.url))) fail('characters', 0, `missing ${f}`);
}

// Offline: every module must be in the service worker's cache list.
{
  const { readFileSync, readdirSync } = await import('node:fs');
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const f of readdirSync(new URL('../js/', import.meta.url))) if (f.endsWith('.js') && !sw.includes(`'js/${f}'`)) fail('offline', 0, `js/${f} is not cached by sw.js`);
}

const per = Object.fromEntries(UNITS.map((u) => [u.title, SKILLS.filter((s) => s.unit === u.id).length]));
console.log(`${SKILLS.length} skills`, per);
console.log(`${total} questions generated, ${failures} failures`);
process.exit(failures ? 1 : 0);
