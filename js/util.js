// Shared helpers for question generators.
export const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
export const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);

// Round away floating-point noise: r(0.1+0.2) === 0.3
export const r = (x, dp = 6) => Math.round(x * 10 ** dp) / 10 ** dp;

export function fmt(n) {
  if (typeof n !== 'number') return String(n);
  const s = String(r(n));
  // Thousands separator with a thin space style used in NZ maths texts (we use a plain space for ≥ 5 digits)
  const [i, d] = s.replace('-', '').split('.');
  const grouped = i.length >= 5 ? i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : i;
  return (n < 0 ? '−' : '') + grouped + (d ? '.' + d : '');
}

export function simplify(n, d) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d);
  return [n / g, d / g];
}

export function fracStr(n, d) {
  [n, d] = simplify(n, d);
  return d === 1 ? String(n) : `${n}/${d}`;
}

// Parse what she typed into a number (accepts "3/4", "1 1/2", "-2", "0.5", "50%").
export function parseAnswer(s) {
  if (s == null) return NaN;
  s = String(s).trim().replace(/−/g, '-').replace(/\s+/g, ' ').replace(/,/g, '');
  if (s === '') return NaN;
  if (s.endsWith('%')) return Number(s.slice(0, -1)) / 100;
  const mixed = s.match(/^(-?)(\d+) (\d+)\/(\d+)$/);
  if (mixed) { const v = Number(mixed[2]) + Number(mixed[3]) / Number(mixed[4]); return mixed[1] ? -v : v; }
  const frac = s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  return Number(s);
}

export function near(a, b, tol = 1e-6) { return Math.abs(a - b) <= tol; }

// Build multiple-choice options from a correct answer and distractors (strings), unique and shuffled.
export function choices(correct, distractors, n = 4) {
  const out = [String(correct)];
  for (const d of distractors) {
    const s = String(d);
    if (!out.includes(s)) out.push(s);
    if (out.length >= n) break;
  }
  return shuffle(out);
}

export const ordinal = (n) => n + (['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : n % 10] || 'th');

export const NAMES = ['Aroha', 'Mere', 'Tama', 'Sione', 'Priya', 'Lucy', 'Mia', 'Nikau', 'Ana', 'Hemi', 'Jack', 'Ruby', 'Kiri', 'Leo', 'Zara', 'Wiremu'];
export const name = () => pick(NAMES);
