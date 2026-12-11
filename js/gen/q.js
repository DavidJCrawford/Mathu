// Question builders shared by the generator files.
import { parseAnswer, near, gcd, simplify, fmt, choices as mkChoices, r } from '../util.js';

// Pretty stacked fraction for display.
export const F = (n, d) => `<span class="fr"><span>${n < 0 ? '−' + -n : n}</span><span>${d}</span></span>`;
export function Fs(n, d) { [n, d] = simplify(n, d); return d === 1 ? fmt(n) : F(n, d); }
export function mixed(n, d) {
  [n, d] = simplify(n, d);
  if (d === 1) return fmt(n);
  const neg = n < 0; n = Math.abs(n);
  const w = Math.floor(n / d), rem = n % d;
  return (neg ? '−' : '') + (w ? `${w} ` : '') + F(rem, d);
}
export const money = (x) => '$' + (Math.round(x * 100) / 100).toFixed(2);
export const deg = '°';

const kfor = (answer, extra = []) => {
  const k = new Set(extra);
  if (typeof answer === 'number') { if (!Number.isInteger(answer)) k.add('.'); if (answer < 0) k.add('−'); }
  return [...k];
};

// Numeric answer typed on the keypad.
export function num(prompt, answer, o = {}) {
  answer = r(answer);
  return { type: 'num', prompt, ...o, answer, keys: kfor(answer, o.keys || []) };
}

// Multiple choice. answer + distractors are display strings (HTML allowed).
export function mc(prompt, answer, distractors, o = {}) {
  return { type: 'choice', prompt, answer: String(answer), choices: mkChoices(answer, distractors, o.n || 4), ...o };
}

// Fraction answer. simplest: must be in lowest terms. allowDecimal: an exact decimal is also accepted.
export function frac(prompt, n, d, o = {}) {
  const [sn, sd] = simplify(n, d);
  const value = sn / sd;
  const check = (s) => {
    s = s.trim();
    const v = parseAnswer(s);
    if (Number.isNaN(v) || !near(v, value, 1e-9)) return false;
    const m = s.match(/^-?(\d+)\/(\d+)$/);
    if (m) return !o.simplest || gcd(+m[1], +m[2]) === 1;
    if (/^-?\d+$/.test(s)) return true;
    return !!o.allowDecimal;
  };
  const keys = ['/'];
  if (value < 0) keys.push('−');
  if (o.allowDecimal) keys.push('.');
  return { type: 'num', prompt, answer: value, check, canon: sd === 1 ? String(sn) : `${sn}/${sd}`, answerText: o.showMixed ? mixed(sn, sd) : Fs(sn, sd), keys, ...o };
}

// Join explanation steps.
export const steps = (...s) => s.filter(Boolean).join('<br>');
