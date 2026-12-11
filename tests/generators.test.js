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

const per = Object.fromEntries(UNITS.map((u) => [u.title, SKILLS.filter((s) => s.unit === u.id).length]));
console.log(`${SKILLS.length} skills`, per);
console.log(`${total} questions generated, ${failures} failures`);
process.exit(failures ? 1 : 0);
