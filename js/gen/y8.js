// Year 8 (NZC Phase 3, Year 8 teaching sequence).
import { rand, pick, shuffle, fmt, r, gcd, lcm, simplify, name } from '../util.js';
import { num, mc, frac, F, Fs, mixed, money, steps, deg } from './q.js';
import * as V from '../visuals.js';

const sup = (n) => String(n).replace(/-/g, '⁻').replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
const sgn = (n) => (n < 0 ? `−${fmt(-n)}` : `${fmt(n)}`);
const par = (n) => (n < 0 ? `(−${fmt(-n)})` : `${fmt(n)}`);

function primeFactors(n) { const f = []; let p = 2; while (n > 1) { while (n % p === 0) { f.push(p); n /= p; } p++; } return f; }
function expForm(n) {
  const f = primeFactors(n), c = {};
  f.forEach((p) => (c[p] = (c[p] || 0) + 1));
  return Object.entries(c).map(([p, e]) => (e > 1 ? `${p}${sup(e)}` : p)).join(' × ');
}

export default [
  {
    id: 'y8-powers', unit: 'y8', strand: 'Number', icon: '🔬', title: 'Negative powers of 10',
    curriculum: 'Y8: positive and negative powers of 10; expanded decimals',
    gen(d) {
      const t = pick(['neg', 'which', 'mult', 'expand']);
      if (t === 'neg') { const n = rand(1, 4); return num(`Write 10${sup(-n)} as a decimal.`, 10 ** -n, { hint: `10${sup(-n)} = 1 ÷ 10${sup(n)}.`, explain: `10${sup(-n)} = ${F(1, fmt(10 ** n))} = ${r(10 ** -n)}.` }); }
      if (t === 'which') { const n = rand(1, 4); return num(`${r(10 ** -n)} = 10 to the power of what?`, -n, { keys: ['−'], hint: 'Count how many places after the point the 1 is. It’s a negative power.', explain: `${r(10 ** -n)} = ${F(1, fmt(10 ** n))} = 10${sup(-n)}.` }); }
      if (t === 'mult') {
        const x = r(rand(11, 999) / 100), e = rand(1, 3) * (Math.random() < 0.5 ? -1 : 1);
        return num('Work it out:', r(x * 10 ** e), { big: `${x} × 10${sup(e)} =`, hint: e > 0 ? `Move the digits ${e} place${e > 1 ? 's' : ''} left (bigger).` : `× 10${sup(e)} is ÷ 10${sup(-e)}.`, explain: `${x} × 10${sup(e)} = ${r(x * 10 ** e)}.` });
      }
      const a = rand(1, 9), b = rand(0, 9), c = rand(1, 9);
      const s = `${a}.${b}${c}`;
      const right = `${a} × 10⁰ + ${b} × 10⁻¹ + ${c} × 10⁻²`;
      return mc(`Which is <b>${s}</b> in expanded form?`, right, [`${a} × 10¹ + ${b} × 10⁰ + ${c} × 10⁻¹`, `${a} × 10⁰ + ${b} × 10¹ + ${c} × 10²`, `${a} × 10⁰ + ${c} × 10⁻¹ + ${b} × 10⁻²`], { explain: `Tenths are 10⁻¹, hundredths are 10⁻². So ${right}.` });
    },
  },
  {
    id: 'y8-roots', unit: 'y8', strand: 'Number', icon: '🌱', title: 'Square & cube roots',
    curriculum: 'Y8: cube numbers and roots; √ and ∛; estimate roots',
    gen(d) {
      const t = pick(['cube', 'croot', 'est', 'combo']);
      if (t === 'cube') { const n = rand(2, 6); return num('Work it out:', n ** 3, { big: `${n}³ =`, hint: `${n} × ${n} × ${n}.`, explain: `${n} × ${n} = ${n * n}, × ${n} = ${n ** 3}.` }); }
      if (t === 'croot') { const n = rand(2, d === 1 ? 5 : 10); return num('Work it out:', n, { big: `∛${n ** 3} =`, hint: 'Which number × itself × itself makes it?', explain: `${n}³ = ${n ** 3}, so ∛${n ** 3} = ${n}.` }); }
      if (t === 'est') {
        const k = rand(3, 11), x = k * k + rand(1, 2 * k);
        return num(`√${x} lies between ${k} and which whole number?`, k + 1, { hint: `${k}² = ${k * k}. What’s the next square number?`, explain: `${k}² = ${k * k} and ${k + 1}² = ${(k + 1) ** 2}. ${x} is between them, so √${x} is between ${k} and ${k + 1}.` });
      }
      const a = rand(2, 5), b = rand(2, 12);
      return num('Work it out:', a + b, { big: `∛${a ** 3} + √${b * b} =`, hint: 'Do each root on its own, then add.', explain: `∛${a ** 3} = ${a}, √${b * b} = ${b}. ${a} + ${b} = ${a + b}.` });
    },
  },
  {
    id: 'y8-primefac', unit: 'y8', strand: 'Number', icon: '🌳', title: 'Prime factorisation',
    curriculum: 'Y8: write numbers as products of primes in exponent form',
    gen(d) {
      const pool = d === 1 ? [12, 18, 20, 24, 28, 30, 36, 40, 45, 50] : [60, 72, 84, 90, 96, 108, 120, 126, 150, 180, 200, 360, 252, 300];
      const n = pick(pool);
      if (Math.random() < 0.6) {
        const right = expForm(n);
        const f = primeFactors(n);
        const w1 = expForm(n * 2), w2 = expForm(n / f[0] * (f[0] === 2 ? 3 : 2));
        const w3 = right.replace(/(\d)([⁰¹²³⁴⁵⁶⁷⁸⁹]?)$/, (m, p, e) => `${+p + 2}${e}`);
        return mc(`Which is <b>${n}</b> written as a product of primes?`, right, [w1, w2, w3 === right ? expForm(n * 3) : w3], { explain: `Divide by primes: ${f.join(' × ')} = ${right}.` });
      }
      const f = primeFactors(n), missing = f[f.length - 1];
      const shown = expForm(n / missing);
      return num(`${n} = ${shown} × <b>?</b>`, missing, { hint: `${n} ÷ (${shown}) = ?`, explain: `${shown} = ${n / missing}. ${n} ÷ ${n / missing} = ${missing}.` });
    },
  },
  {
    id: 'y8-int', unit: 'y8', strand: 'Number', icon: '↕️', title: 'Integers: subtracting negatives', placement: true,
    curriculum: 'Y8: add/subtract negatives; negative decimals; order of operations with integers',
    gen(d) {
      const t = pick(['sub', 'sub', 'order', 'dec']);
      if (t === 'sub') {
        const a = rand(-20, 20), b = -rand(1, 15);
        return num('Work it out:', a - b, { big: `${sgn(a)} − ${par(b)} =`, hint: 'Subtracting a negative is the same as adding.', explain: `${sgn(a)} − ${par(b)} = ${sgn(a)} + ${-b} = ${sgn(a - b)}.` });
      }
      if (t === 'order') {
        const a = rand(2, 9), b = rand(2, 6), c = rand(2, 9), e = rand(1, 12);
        const ans = -a + b * c - (e - 15);
        return num('Work it out:', ans, { big: `−${a} + ${b} × ${c} − (${e} − 15) =`, hint: 'Brackets first, then ×, then add and subtract left to right.', explain: `Brackets: ${e} − 15 = ${sgn(e - 15)}. ${b} × ${c} = ${b * c}. −${a} + ${b * c} − ${par(e - 15)} = ${sgn(ans)}.` });
      }
      const x = -r(rand(10, 90) / 10), y = -r(rand(10, 90) / 10);
      if (x === y) return this.gen(d);
      return mc('Which is <b>smaller</b>?', sgn(Math.min(x, y)), [sgn(Math.max(x, y))], { n: 2, explain: `${sgn(Math.min(x, y))} is further left on the number line.` });
    },
  },
  {
    id: 'y8-fracmul', unit: 'y8', strand: 'Number', icon: '✖️', title: 'Multiplying fractions', placement: true,
    curriculum: 'Y8: fraction × fraction; whole × mixed number; fractions of amounts with mixed answers',
    gen(d) {
      const t = pick(['ff', 'ff', 'wm', 'of', 'whole']);
      if (t === 'ff') {
        const b = rand(2, 9), dd = rand(2, 10);
        let a = rand(1, b - 1), c = rand(1, dd - 1);
        while (gcd(a, b) !== 1) a = rand(1, b - 1);
        while (gcd(c, dd) !== 1) c = rand(1, dd - 1);
        return frac('Work it out (simplest form):', a * c, b * dd, { big: `${F(a, b)} × ${F(c, dd)} =`, simplest: true, hint: 'Top × top, bottom × bottom, then simplify.', explain: `${F(a, b)} × ${F(c, dd)} = ${F(a * c, b * dd)}${gcd(a * c, b * dd) > 1 ? ' = ' + Fs(a * c, b * dd) : ''}.` });
      }
      if (t === 'wm') {
        const b = pick([2, 3, 4, 5]), a = rand(1, b - 1), w = rand(1, 3), k = rand(2, 8);
        const n = k * (w * b + a);
        return frac('Work it out:', n, b, { big: `${k} × ${mixed(w * b + a, b)} =`, showMixed: true, allowDecimal: true, hint: `${k} × ${w} = ${k * w}, and ${k} × ${F(a, b)} = ${F(k * a, b)}. Add them.`, explain: `${k} × ${F(w * b + a, b)} = ${F(n, b)} = ${mixed(n, b)}.` });
      }
      if (t === 'of') {
        const b = pick([3, 4, 5, 8]), a = rand(1, b - 1), N = rand(5, 60);
        if ((a * N) % b === 0) return this.gen(d);
        return frac(`Find ${F(a, b)} of ${N}.`, a * N, b, { showMixed: true, allowDecimal: true, hint: `${N} × ${a} ÷ ${b}.`, explain: `${N} × ${a} = ${a * N}. ÷ ${b} = ${mixed(a * N, b)}.` });
      }
      const b = pick([3, 4, 5]), a = rand(2, b - 1), part = rand(3, 20);
      return frac(`<b>${part}</b> is ${F(a, b)} of a number. What is the number?`, part * b, a, { showMixed: true, allowDecimal: true, hint: `${F(1, b)} is ${part} ÷ ${a}.`, explain: `${F(1, b)} = ${part} ÷ ${a} = ${Fs(part, a)}. Whole = × ${b} = ${mixed(part * b, a)}.` });
    },
  },
  {
    id: 'y8-decmul', unit: 'y8', strand: 'Number', icon: '🔸', title: 'Multiplying decimals',
    curriculum: 'Y8: multiply positive decimals',
    gen(d) {
      const pa = 1, pb = d === 1 ? 0 : d === 2 ? pick([0, 1]) : pick([1, 2]);
      const A = d === 1 ? rand(2, 9) : rand(11, 49), B = pb === 2 ? rand(11, 49) : rand(2, 9);
      const a = r(A / 10 ** pa), b = r(B / 10 ** pb);
      const ans = r(a * b), pl = pa + pb;
      return num('Work it out:', ans, { big: `${a} × ${b} =`, hint: `Do ${A} × ${B} first, then put back ${pl} decimal place${pl > 1 ? 's' : ''}.`, explain: `${A} × ${B} = ${A * B}. There ${pl > 1 ? 'are' : 'is'} ${pl} decimal place${pl > 1 ? 's' : ''} in the question, so ${ans}.` });
    },
  },
  {
    id: 'y8-pct', unit: 'y8', strand: 'Number', icon: '📈', title: 'Percentages: any %',
    curriculum: 'Y8: any % of an amount; whole from %; % increase/decrease; a% of b = b% of a',
    gen(d) {
      const t = pick(['any', 'inc', 'swap', 'whole']);
      if (t === 'any') { const p = rand(3, 97), N = rand(2, 50) * 10; return num(`Find <b>${p}%</b> of ${N}.`, r((p * N) / 100), { hint: `1% of ${N} is ${N / 100}. Multiply by ${p}.`, explain: `${N / 100} × ${p} = ${r((p * N) / 100)}.` }); }
      if (t === 'inc') {
        const p = pick([5, 10, 15, 20, 25, 30]), N = rand(2, 40) * 10, up = Math.random() < 0.5;
        return num(`${up ? 'Increase' : 'Decrease'} <b>$${N}</b> by <b>${p}%</b>.`, r(N * (1 + (up ? p : -p) / 100)), { pre: '$', hint: `Find ${p}%, then ${up ? 'add it on' : 'take it off'}.`, explain: `${p}% of ${N} = ${r((N * p) / 100)}. ${N} ${up ? '+' : '−'} ${r((N * p) / 100)} = ${r(N * (1 + (up ? p : -p) / 100))}.` });
      }
      if (t === 'swap') {
        const [a, b] = pick([[8, 25], [4, 50], [12, 50], [16, 25], [36, 25], [18, 50], [44, 25]]);
        return num(`Work out <b>${a}% of ${b}</b>. (Tip: swap it!)`, (a * b) / 100, { hint: `${a}% of ${b} = ${b}% of ${a}.`, explain: `${b}% of ${a} = ${(a * b) / 100}, which is the same as ${a}% of ${b}.` });
      }
      const p = pick([2, 3, 4, 5, 6]), whole = rand(3, 40) * 50;
      return num(`<b>${p}%</b> of a number is ${(p * whole) / 100}. What is the number?`, whole, { hint: `Find 1% first: ÷ ${p}.`, explain: `1% = ${(p * whole) / 100} ÷ ${p} = ${whole / 100}. 100% = ${whole}.` });
    },
  },
  {
    id: 'y8-ratio', unit: 'y8', strand: 'Number', icon: '⚖️', title: 'Ratio', placement: true,
    curriculum: 'Y8: simplify ratios; share in a ratio; part:whole; ratio ↔ fraction',
    gen(d) {
      const t = pick(['simp', 'share', 'pw', 'frac']);
      let a = rand(1, 7), b = rand(1, 9);
      while (gcd(a, b) !== 1 || a === b) { a = rand(1, 7); b = rand(1, 9); }
      if (t === 'simp') {
        const k = rand(2, 9);
        return mc(`Simplify the ratio <b>${a * k} : ${b * k}</b>.`, `${a} : ${b}`, [`${b} : ${a}`, `${a * 2} : ${b * 2}`, `${a + 1} : ${b + 1}`], { explain: `Divide both by ${k}: ${a} : ${b}.` });
      }
      if (t === 'share') {
        const k = rand(2, 20), tot = (a + b) * k, big = Math.max(a, b);
        return num(`Share <b>$${tot}</b> in the ratio <b>${a} : ${b}</b>. How much is the <b>larger</b> share?`, big * k, { pre: '$', hint: `There are ${a + b} parts. Find one part first.`, explain: `${tot} ÷ ${a + b} = ${k} per part. Larger = ${big} × ${k} = ${big * k}.` });
      }
      if (t === 'pw') {
        const m = rand(2, 5), each = rand(5, 25);
        return num(`For every 1 sticker you get, I get ${m}. There are <b>${each * (m + 1)}</b> stickers. How many do <b>I</b> get?`, each * m, { hint: `Each round of sharing uses ${m + 1} stickers.`, explain: `${each * (m + 1)} ÷ ${m + 1} = ${each} rounds. I get ${each} × ${m} = ${each * m}.` });
      }
      return frac(`In the ratio <b>${a} : ${b}</b>, what fraction of the total is the first part?`, a, a + b, { simplest: true, hint: `The total is ${a} + ${b} parts.`, explain: `${a} out of ${a + b} parts = ${F(a, a + b)}.` });
    },
  },
  {
    id: 'y8-money', unit: 'y8', strand: 'Number', icon: '🏦', title: 'Budgets & deals',
    curriculum: 'Y8: weekly/monthly/yearly plans; buy-now-pay-later; best buys',
    gen(d) {
      const t = pick(['year', 'bnpl', 'best']);
      if (t === 'year') {
        const wk = rand(5, 30), mo = rand(4, 12) * 10;
        const ya = wk * 52, yb = mo * 12;
        if (ya === yb) return this.gen(d);
        return mc(`Which saves more in a year: <b>$${wk} a week</b> or <b>$${mo} a month</b>?`, ya > yb ? `$${wk} a week` : `$${mo} a month`, [ya > yb ? `$${mo} a month` : `$${wk} a week`], { n: 2, explain: `$${wk} × 52 weeks = $${fmt(ya)}. $${mo} × 12 months = $${fmt(yb)}.` });
      }
      if (t === 'bnpl') {
        const price = rand(8, 40) * 10, fee = pick([10, 12, 15]), late = rand(1, 2);
        return num(`Headphones cost <b>$${price}</b>. With buy-now-pay-later you pay 4 equal payments, but each late payment costs <b>$${fee}</b>. If ${late} payment${late > 1 ? 's are' : ' is'} late, what do you pay in total?`, price + fee * late, { pre: '$', hint: 'Price plus the late fees.', explain: `$${price} + ${late} × $${fee} = $${price + fee * late}.` });
      }
      const s1 = pick([250, 500]), p1 = rand(20, 60) / 10, s2 = s1 * 2, p2 = r(p1 * 2 + pick([-0.6, -0.3, 0.4, 0.8]));
      const u1 = p1 / s1, u2 = p2 / s2;
      return mc(`Which is the better buy: <b>${s1} g for ${money(p1)}</b> or <b>${s2} g for ${money(p2)}</b>?`, u1 < u2 ? `${s1} g` : `${s2} g`, [u1 < u2 ? `${s2} g` : `${s1} g`], { n: 2, explain: `${s2} g for ${money(p1 * 2)} would be the same price. ${money(p2)} is ${p2 < p1 * 2 ? 'cheaper' : 'dearer'}, so the ${u1 < u2 ? s1 : s2} g pack is better value.` });
    },
  },
  {
    id: 'y8-eq', unit: 'y8', strand: 'Algebra', icon: '🧷', title: 'Equations: any answer', placement: true,
    curriculum: 'Y8: linear equations with decimal, fraction and negative answers; word problems',
    gen(d) {
      const t = pick(['dec', 'neg', 'word']);
      if (t === 'dec') {
        const a = pick([2, 4, 5]), b = rand(1, 15), x = r(rand(1, 40) / a);
        if (Number.isInteger(x)) return this.gen(d);
        return num('Solve for x:', x, { big: `${a}x − ${b} = ${r(a * x - b)}`, pre: 'x =', hint: `Add ${b} to both sides, then ÷ ${a}.`, explain: `${a}x = ${r(a * x)}. x = ${r(a * x)} ÷ ${a} = ${x}.` });
      }
      if (t === 'neg') {
        const a = rand(2, 9), b = rand(1, 20), x = -rand(1, 12);
        return num('Solve for s:', x, { big: `${a}s + ${b} = ${sgn(a * x + b)}`, pre: 's =', hint: `Subtract ${b} from both sides, then ÷ ${a}.`, explain: `${a}s = ${sgn(a * x + b)} − ${b} = ${sgn(a * x)}. s = ${sgn(x)}.` });
      }
      const flag = r(rand(30, 60) / 10), rate = r(rand(18, 35) / 10), km = rand(4, 20);
      return num(`A taxi charges <b>${money(flag)}</b> plus <b>${money(rate)} per km</b>. The fare was <b>${money(flag + rate * km)}</b>. How many km was the trip?`, km, { unit: 'km', hint: `${flag} + ${rate}k = ${r(flag + rate * km)}.`, explain: `${r(flag + rate * km)} − ${flag} = ${r(rate * km)}. ÷ ${rate} = ${km} km.` });
    },
  },
  {
    id: 'y8-ineq', unit: 'y8', strand: 'Algebra', icon: '↗️', title: 'Inequalities',
    curriculum: 'Y8: solve linear inequalities and show them on a number line',
    gen(d) {
      const sym = pick(['>', '<', '≥', '≤']);
      const a = rand(2, 6), b = rand(1, 15), x = rand(-5, 10);
      if (Math.random() < 0.6) {
        return num(`Solve the inequality. Type the boundary number.`, x, { big: `${a}x + ${b} ${sym} ${sgn(a * x + b)}`, pre: `x ${sym}`, hint: 'Solve it like an equation: subtract, then divide.', explain: `${a}x ${sym} ${sgn(a * x)} → x ${sym} ${sgn(x)}.` });
      }
      const sols = { '>': (v) => v > x, '<': (v) => v < x, '≥': (v) => v >= x, '≤': (v) => v <= x };
      const cand = shuffle([x - 2, x - 1, x, x + 1, x + 2]);
      const good = cand.find(sols[sym]);
      const bad = cand.filter((v) => !sols[sym](v));
      return mc(`Which value of x makes <b>x ${sym} ${sgn(x)}</b> true?`, sgn(good), bad.map(sgn), { explain: `x must be ${{ '>': 'greater than', '<': 'less than', '≥': 'greater than or equal to', '≤': 'less than or equal to' }[sym]} ${sgn(x)}.` });
    },
  },
  {
    id: 'y8-expand', unit: 'y8', strand: 'Algebra', icon: '📦', title: 'Expand & factorise', placement: true,
    curriculum: 'Y8: expand brackets; simple factorising; simplify',
    gen(d) {
      const t = pick(['exp', 'fac', 'simp']);
      const a = rand(2, 9), b = rand(1, 9), sgnB = Math.random() < 0.5 ? 1 : -1;
      const term = (c) => (c < 0 ? ` − ${-c}` : ` + ${c}`);
      if (t === 'exp') return mc(`Expand <b>${a}(x${term(sgnB * b)})</b>`, `${a}x${term(sgnB * a * b)}`, [`${a}x${term(sgnB * b)}`, `x${term(sgnB * a * b)}`, `${a}x${term(-sgnB * a * b)}`], { explain: `Multiply both terms by ${a}: ${a} × x = ${a}x, ${a} × ${sgnB * b} = ${sgnB * a * b}.` });
      if (t === 'fac') return mc(`Factorise <b>${a}x${term(sgnB * a * b)}</b>`, `${a}(x${term(sgnB * b)})`, [`${a}(x${term(sgnB * a * b)})`, `x(${a}${term(sgnB * a * b)})`, `${b}(${a}x${term(sgnB * a)})`], { explain: `${a} goes into both terms: ${a}(x${term(sgnB * b)}).` });
      const c = rand(1, 9);
      return mc(`Simplify <b>${a}(x + ${b}) + ${c}</b>`, `${a}x + ${a * b + c}`, [`${a}x + ${b + c}`, `${a}x + ${a * b * c}`, `${a + c}x + ${a * b}`], { explain: `${a}x + ${a * b} + ${c} = ${a}x + ${a * b + c}.` });
    },
  },
  {
    id: 'y8-pattern', unit: 'y8', strand: 'Algebra', icon: '🔺', title: 'Patterns & special numbers',
    curriculum: 'Y8: decreasing linear patterns; triangular, square and cube patterns',
    gen(d) {
      const t = pick(['dec', 'tri', 'lin']);
      if (t === 'dec') {
        const a = rand(2, 6), start = rand(20, 60);
        const seq = [0, 1, 2, 3].map((i) => start - a * i);
        const n = rand(8, 15);
        return num(`What is the ${n}th term of <b>${seq.join(', ')}, …</b>?`, start - a * (n - 1), { hint: `It goes down by ${a} each time. Rule: t = −${a}n + ${start + a}.`, explain: `${start} − ${a} × ${n - 1} = ${sgn(start - a * (n - 1))}.` });
      }
      if (t === 'tri') { const n = rand(5, 15); return num(`Triangular numbers go 1, 3, 6, 10, 15, … What is the <b>${n}th</b> triangular number?`, (n * (n + 1)) / 2, { hint: `Add 1 + 2 + 3 + … + ${n}. Or n(n + 1) ÷ 2.`, explain: `${n} × ${n + 1} ÷ 2 = ${(n * (n + 1)) / 2}.` }); }
      const seqs = [['1, 4, 9, 16', 'No'], ['2, 5, 8, 11', 'Yes'], ['1, 8, 27, 64', 'No'], ['30, 26, 22, 18', 'Yes'], ['1, 2, 4, 8', 'No'], ['3.5, 5, 6.5, 8', 'Yes']];
      const [s, a] = pick(seqs);
      return mc(`Is this pattern <b>linear</b>? ${s}, …`, a, [a === 'Yes' ? 'No' : 'Yes'], { n: 2, explain: 'A pattern is linear if it changes by the same amount every step.' });
    },
  },
  {
    id: 'y8-units', unit: 'y8', strand: 'Measurement', icon: '🧊', title: 'Area & volume units',
    curriculum: 'Y8: convert mm², cm², m², km²; cm³, m³; mL and L',
    gen(d) {
      const t = pick(['m2', 'cm2', 'ml', 'tank', 'm3']);
      if (t === 'm2') { const x = r(rand(5, 90) / 10); return num(`${x} m² = ? cm²`, r(x * 10000), { unit: 'cm²', hint: '1 m² = 100 cm × 100 cm = 10 000 cm².', explain: `${x} × 10 000 = ${fmt(r(x * 10000))} cm².` }); }
      if (t === 'cm2') { const x = rand(2, 60); return num(`${x} cm² = ? mm²`, x * 100, { unit: 'mm²', hint: '1 cm² = 10 mm × 10 mm = 100 mm².', explain: `${x} × 100 = ${x * 100} mm².` }); }
      if (t === 'ml') { const x = rand(200, 5000); return num(`A jug holds ${fmt(x)} cm³. How many <b>litres</b> is that?`, r(x / 1000), { unit: 'L', hint: '1 cm³ = 1 mL, and 1000 mL = 1 L.', explain: `${fmt(x)} cm³ = ${fmt(x)} mL = ${r(x / 1000)} L.` }); }
      if (t === 'm3') { const x = rand(2, 9); return num(`${x} m³ = ? litres`, x * 1000, { unit: 'L', hint: '1 m³ = 1000 L.', explain: `${x} × 1000 = ${fmt(x * 1000)} L.` }); }
      const l = rand(1, 4), w = pick([0.5, 1, 1.5, 2]), h = pick([0.5, 1]);
      return num(`A fish tank is <b>${l} m × ${w} m × ${h} m</b>. How many litres does it hold?`, r(l * w * h * 1000), { unit: 'L', hint: 'Find the volume in m³, then × 1000.', explain: `${l} × ${w} × ${h} = ${r(l * w * h)} m³ = ${fmt(r(l * w * h * 1000))} L.` });
    },
  },
  {
    id: 'y8-area', unit: 'y8', strand: 'Measurement', icon: '▱', title: 'Parallelograms & trapeziums',
    curriculum: 'Y8: area of parallelograms (bh) and trapeziums (½(a + b)h)',
    gen(d) {
      const t = pick(['para', 'trap', 'trap', 'miss']);
      if (t === 'para') { const b = rand(4, 20), h = rand(3, 12); return num('Find the area of the parallelogram.', b * h, { unit: 'cm²', visual: V.parallelogram(`${b} cm`, `${h} cm`), hint: 'A = base × perpendicular height.', explain: `${b} × ${h} = ${b * h} cm².` }); }
      if (t === 'trap') { const a = rand(3, 10), b = a + rand(2, 8), h = (a + b) % 2 ? rand(1, 5) * 2 : rand(2, 9); return num('Find the area of the trapezium.', ((a + b) * h) / 2, { unit: 'cm²', visual: V.trapezium(`${a} cm`, `${b} cm`, `${h} cm`), hint: 'A = ½ × (a + b) × h.', explain: `½ × (${a} + ${b}) × ${h} = ½ × ${a + b} × ${h} = ${((a + b) * h) / 2} cm².` }); }
      const a = rand(3, 8), b = a + rand(2, 6), h = rand(2, 8) * 2;
      return num(`A trapezium has parallel sides ${a} cm and ${b} cm, and area <b>${((a + b) * h) / 2} cm²</b>. What is its height?`, h, { unit: 'cm', hint: `½ × ${a + b} × h = ${((a + b) * h) / 2}.`, explain: `${((a + b) * h) / 2} × 2 = ${(a + b) * h}. ÷ ${a + b} = ${h} cm.` });
    },
  },
  {
    id: 'y8-prism', unit: 'y8', strand: 'Measurement', icon: '🔺', title: 'Prism volume',
    curriculum: 'Y8: triangular prism volume; composite solids',
    gen(d) {
      if (Math.random() < 0.65) {
        const b = rand(2, 8) * 2, h = rand(2, 9), l = rand(3, 15);
        return num('Find the volume of the triangular prism.', (b * h * l) / 2, { unit: 'cm³', visual: V.triPrism(`${b} cm`, `${h} cm`, `${l} cm`), hint: 'Volume = triangle area × length.', explain: `Triangle: ½ × ${b} × ${h} = ${(b * h) / 2}. × ${l} = ${(b * h * l) / 2} cm³.` });
      }
      const a = [rand(2, 6), rand(2, 5), rand(2, 5)], b = [rand(2, 6), rand(2, 5), rand(2, 5)];
      const v = a[0] * a[1] * a[2] + b[0] * b[1] * b[2];
      return num(`A block is made of two boxes: <b>${a.join(' × ')} cm</b> and <b>${b.join(' × ')} cm</b>. What is the total volume?`, v, { unit: 'cm³', hint: 'Find each volume, then add.', explain: `${a[0] * a[1] * a[2]} + ${b[0] * b[1] * b[2]} = ${v} cm³.` });
    },
  },
  {
    id: 'y8-polygon', unit: 'y8', strand: 'Geometry', icon: '⬢', title: 'Polygon angles', placement: true,
    curriculum: 'Y8: interior angle sum 180(n − 2); exterior angles sum to 360°',
    gen(d) {
      const shapes = [[5, 'pentagon'], [6, 'hexagon'], [8, 'octagon'], [9, 'nonagon'], [10, 'decagon'], [12, 'dodecagon']];
      const [n, nm] = pick(shapes);
      const t = pick(['sum', 'reg', 'ext', 'sides', 'miss']);
      if (t === 'sum') return num(`What do the interior angles of a <b>${nm}</b> add up to?`, 180 * (n - 2), { unit: deg, visual: V.polygon(n), hint: 'Sum = 180 × (n − 2), where n is the number of sides.', explain: `180 × (${n} − 2) = ${180 * (n - 2)}°.` });
      if (t === 'reg') return num(`What is each interior angle of a <b>regular ${nm}</b>?`, (180 * (n - 2)) / n, { unit: deg, visual: V.polygon(n), hint: 'Find the total, then share it equally.', explain: `${180 * (n - 2)} ÷ ${n} = ${r((180 * (n - 2)) / n)}°.` });
      if (t === 'ext') return num(`What is each exterior angle of a <b>regular ${nm}</b>?`, 360 / n, { unit: deg, hint: 'Exterior angles always add to 360°.', explain: `360 ÷ ${n} = ${r(360 / n)}°.` });
      if (t === 'sides') { const k = pick([3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20]); return num(`A regular polygon has exterior angles of <b>${360 / k}°</b>. How many sides does it have?`, k, { hint: 'Exterior angles add to 360°.', explain: `360 ÷ ${360 / k} = ${k} sides.` }); }
      const known = Array.from({ length: 4 }, () => rand(95, 125));
      return num(`A pentagon has four angles of ${known.join('°, ')}°. Find the fifth angle.`, 540 - known.reduce((a, b) => a + b, 0), { unit: deg, hint: 'Pentagon angles add to 540°.', explain: `540 − ${known.reduce((a, b) => a + b, 0)} = ${540 - known.reduce((a, b) => a + b, 0)}°.` });
    },
  },
  {
    id: 'y8-circle', unit: 'y8', strand: 'Geometry', icon: '⭕', title: 'Parts of a circle',
    curriculum: 'Y8: radius, diameter, circumference',
    gen(d) {
      if (Math.random() < 0.5) {
        const part = pick(['radius', 'diameter', 'chord', 'circumference']);
        return mc('What is the highlighted part called?', part, ['radius', 'diameter', 'chord', 'circumference'].filter((p) => p !== part), { visual: V.circlePart(part), explain: 'Radius: centre to edge. Diameter: edge to edge through the centre. Chord: edge to edge, not through the centre. Circumference: the distance around.' });
      }
      const rr = rand(2, 40) / (d === 1 ? 1 : 2);
      if (Math.random() < 0.5) return num(`A circle has a radius of <b>${rr} cm</b>. What is its diameter?`, rr * 2, { unit: 'cm', visual: V.circle(rr, `${rr} cm`), hint: 'The diameter is 2 radii.', explain: `${rr} × 2 = ${rr * 2} cm.` });
      return num(`A circle has a diameter of <b>${rr * 2} cm</b>. What is its radius?`, rr, { unit: 'cm', visual: V.circle(rr, `${rr * 2} cm`, true), hint: 'The radius is half the diameter.', explain: `${rr * 2} ÷ 2 = ${rr} cm.` });
    },
  },
  {
    id: 'y8-scale', unit: 'y8', strand: 'Geometry', icon: '🗺️', title: 'Map scales',
    curriculum: 'Y8: map scale as a ratio; distances on maps',
    gen(d) {
      if (Math.random() < 0.5) {
        const s = pick([25000, 50000, 100000]), cm = r(rand(10, 90) / 10);
        return num(`On a <b>1 : ${fmt(s)}</b> map, two towns are <b>${cm} cm</b> apart. How far apart are they in real life, in km?`, r((cm * s) / 100000), { unit: 'km', hint: `1 cm on the map = ${fmt(s)} cm real = ${s / 100000} km.`, explain: `${cm} × ${fmt(s)} = ${fmt(r(cm * s))} cm = ${r((cm * s) / 100000)} km.` });
      }
      const per = pick([200, 250, 500]), km = r((per * rand(2, 16)) / 1000);
      return num(`On a map, <b>1 cm = ${per} m</b>. A walk is <b>${km} km</b>. How long is it on the map?`, r((km * 1000) / per), { unit: 'cm', hint: `Change ${km} km to metres first.`, explain: `${km} km = ${fmt(km * 1000)} m. ÷ ${per} = ${r((km * 1000) / per)} cm.` });
    },
  },
  {
    id: 'y8-stats', unit: 'y8', strand: 'Statistics', icon: '📋', title: 'Frequency tables & outliers',
    curriculum: 'Y8: mean, median, mode from tables; outliers; describing data',
    gen(d) {
      const t = pick(['ftmean', 'ftmode', 'best']);
      if (t === 'ftmean' || t === 'ftmode') {
        const vals = [0, 1, 2, 3, 4];
        let fr = vals.map(() => rand(1, 8));
        const total = fr.reduce((a, b) => a + b, 0);
        const sum = vals.reduce((a, v, i) => a + v * fr[i], 0);
        const table = `<table class="mini"><tr><th>Goals</th>${vals.map((v) => `<td>${v}</td>`).join('')}</tr><tr><th>Games</th>${fr.map((f) => `<td>${f}</td>`).join('')}</tr></table>`;
        if (t === 'ftmode') {
          const mx = Math.max(...fr);
          if (fr.filter((f) => f === mx).length > 1) return this.gen(d);
          return num(`What is the <b>mode</b> number of goals?${table}`, vals[fr.indexOf(mx)], { hint: 'The goals value with the highest frequency.', explain: `${vals[fr.indexOf(mx)]} goals happened most often (${mx} games).` });
        }
        return num(`Find the <b>mean</b> goals per game, to 1 decimal place.${table}`, r(Math.round((sum / total) * 10) / 10), { hint: 'Multiply each value by its frequency, add them, then ÷ the number of games.', explain: `Total goals = ${vals.map((v, i) => `${v}×${fr[i]}`).join(' + ')} = ${sum}. Games = ${total}. ${sum} ÷ ${total} ≈ ${r(Math.round((sum / total) * 10) / 10)}.` });
      }
      const inc = [rand(500, 900), rand(500, 900), rand(500, 900), rand(500, 900), rand(9000, 20000)];
      return mc(`Weekly earnings: <b>$${inc.join(', $')}</b>. Which measure best describes a <b>typical</b> value?`, 'The median', ['The mean', 'The range'], { n: 3, explain: 'The big outlier drags the mean up a lot. The median is not affected, so it is more typical.' });
    },
  },
  {
    id: 'y8-prob', unit: 'y8', strand: 'Probability', icon: '🎰', title: 'Two-step probability',
    curriculum: 'Y8: tables and tree diagrams; two dice; complements',
    gen(d) {
      const t = pick(['sum', 'coins', 'atleast', 'count']);
      if (t === 'sum') {
        const s = rand(2, 12), ways = 6 - Math.abs(7 - s);
        return frac(`You roll two dice and add them. What is P(total = <b>${s}</b>)?`, ways, 36, { simplest: true, hint: 'There are 36 equally likely outcomes. List the pairs that make it.', explain: `${ways} way${ways > 1 ? 's' : ''} out of 36 = ${Fs(ways, 36)}.` });
      }
      if (t === 'coins') return frac('You flip two coins. What is P(two heads)?', 1, 4, { simplest: true, hint: 'Outcomes: HH, HT, TH, TT.', explain: '1 out of 4.' });
      if (t === 'atleast') { const n = rand(2, 3); return frac(`You flip ${n} coins. What is P(<b>at least one</b> head)?`, 2 ** n - 1, 2 ** n, { simplest: true, hint: `Use the complement: 1 − P(no heads).`, explain: `P(all tails) = ${F(1, 2 ** n)}. 1 − ${F(1, 2 ** n)} = ${F(2 ** n - 1, 2 ** n)}.` }); }
      const a = rand(2, 4), b = rand(2, 6);
      return num(`A menu has ${a} drinks and ${b} snacks. How many different drink + snack combos are there?`, a * b, { hint: 'Draw a tree diagram, or multiply.', explain: `${a} × ${b} = ${a * b}.` });
    },
  },
];
