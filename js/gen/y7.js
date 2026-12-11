// Year 7 (NZC Phase 3, Year 7 teaching sequence).
import { rand, pick, shuffle, fmt, r, gcd, lcm, simplify, name } from '../util.js';
import { num, mc, frac, F, Fs, mixed, money, steps, deg } from './q.js';
import * as V from '../visuals.js';

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
const isPrime = (n) => PRIMES.includes(n);
const sup = (n) => String(n).replace(/-/g, '⁻').replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
const neg = (n) => (n < 0 ? `(−${-n})` : `${n}`);
const sgn = (n) => (n < 0 ? `−${-n}` : `${n}`);

export default [
  {
    id: 'y7-powers', unit: 'y7', strand: 'Number', icon: '⚡', title: 'Powers & exponents',
    curriculum: 'Y7: powers of 10, exponent notation, expanded form',
    gen(d) {
      const t = pick(['val', 'exp', 'small', 'expand']);
      if (t === 'val') { const n = rand(2, d + 4); return num(`Write 10${sup(n)} as an ordinary number.`, 10 ** n, { hint: `10${sup(n)} is 1 followed by ${n} zeros.`, explain: `10${sup(n)} = ${fmt(10 ** n)}.` }); }
      if (t === 'exp') { const n = rand(2, 7); return num(`${fmt(10 ** n)} = 10 to the power of what?`, n, { hint: 'Count the zeros.', explain: `${fmt(10 ** n)} has ${n} zeros, so 10${sup(n)}.` }); }
      if (t === 'small') { const b = rand(2, 5), e = b === 2 ? rand(3, 6) : rand(2, 4); return num('Work it out:', b ** e, { big: `${b}${sup(e)} =`, hint: `Multiply ${e} lots of ${b}.`, explain: `${Array(e).fill(b).join(' × ')} = ${b ** e}.` }); }
      const ds = [rand(1, 9), rand(0, 9), rand(1, 9), rand(0, 9), rand(1, 9)];
      const N = Number(ds.join(''));
      const exp = ds.map((x, i) => (x ? `${x} × 10${sup(4 - i)}` : null)).filter(Boolean).join(' + ').replace(' × 10⁰', '');
      const wrong1 = ds.map((x, i) => (x ? `${x} × 10${sup(5 - i)}` : null)).filter(Boolean).join(' + ');
      const sw = [...ds]; [sw[1], sw[2]] = [sw[2], sw[1]];
      const wrong2 = sw.map((x, i) => (x ? `${x} × 10${sup(4 - i)}` : null)).filter(Boolean).join(' + ').replace(' × 10⁰', '');
      return mc(`Which is <b>${fmt(N)}</b> in expanded form?`, exp, [wrong1, wrong2 === exp ? wrong1 + ' ' : wrong2], { explain: `${fmt(N)} = ${exp}.` });
    },
  },
  {
    id: 'y7-primes', unit: 'y7', strand: 'Number', icon: '🔑', title: 'Primes & divisibility',
    curriculum: 'Y7: primes to 100; divisibility rules for 2, 3, 4, 5, 6, 8, 9, 10',
    gen(d) {
      const t = pick(['which', 'isit', 'div']);
      if (t === 'which') {
        const p = pick(PRIMES.filter((x) => x > 10));
        const comps = shuffle([21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93, 15, 35, 45, 55, 65, 85, 95]).slice(0, 3);
        return mc('Which number is <b>prime</b>?', p, comps, { explain: `${p} has only two factors: 1 and itself. The others can be divided (e.g. ${comps[0]} = ${smallestFactor(comps[0])} × ${comps[0] / smallestFactor(comps[0])}).` });
      }
      if (t === 'isit') {
        const n = pick([1, 2, 9, 15, 17, 21, 23, 29, 39, 41, 51, 53, 57, 59, 61, 87, 89, 91, 97]);
        const a = n === 1 ? 'Neither' : isPrime(n) ? 'Prime' : 'Composite';
        return mc(`Is <b>${n}</b> prime, composite or neither?`, a, ['Prime', 'Composite', 'Neither'].filter((x) => x !== a), { n: 3, explain: n === 1 ? '1 is neither: it has only one factor.' : isPrime(n) ? `${n} has only 1 and ${n} as factors.` : `${n} = ${smallestFactor(n)} × ${n / smallestFactor(n)}.` });
      }
      const k = pick(d === 1 ? [2, 5, 10, 3] : [3, 4, 6, 8, 9]);
      const yes = Math.random() < 0.5;
      let n = rand(100, 999) * (d === 3 ? 11 : 1);
      if (yes) n = n - (n % k); else if (n % k === 0) n += 1;
      const rule = { 2: 'last digit is even', 3: 'digit sum is a multiple of 3', 4: 'last two digits make a multiple of 4', 5: 'last digit is 0 or 5', 6: 'divisible by both 2 and 3', 8: 'last three digits make a multiple of 8', 9: 'digit sum is a multiple of 9', 10: 'last digit is 0' }[k];
      const ds = String(n).split('').reduce((a, b) => a + +b, 0);
      return mc(`Is <b>${fmt(n)}</b> divisible by <b>${k}</b>?`, n % k === 0 ? 'Yes' : 'No', [n % k === 0 ? 'No' : 'Yes'], { n: 2, explain: `Rule: divisible by ${k} if the ${rule}.${[3, 9, 6].includes(k) ? ` Digit sum = ${ds}.` : ''} ${fmt(n)} ÷ ${k} = ${r(n / k, 3)}.` });
    },
  },
  {
    id: 'y7-hcf', unit: 'y7', strand: 'Number', icon: '🤝', title: 'HCF & LCM', placement: true,
    curriculum: 'Y7: HCF of numbers under 100; LCM of numbers under 10',
    gen(d) {
      if (Math.random() < 0.55) {
        let m, n; do { m = rand(2, 7); n = rand(2, 9); } while (gcd(m, n) !== 1 || m === n);
        const g = rand(2, d === 1 ? 6 : 12);
        const a = g * m, b = g * n;
        if (a >= 100 || b >= 100) return this.gen(d);
        return num(`What is the <b>highest common factor</b> (HCF) of ${a} and ${b}?`, g, { hint: `List the factors of ${Math.min(a, b)}. Which is the biggest that also divides ${Math.max(a, b)}?`, explain: `${a} = ${g} × ${m} and ${b} = ${g} × ${n}. The HCF is ${g}.` });
      }
      let a = rand(2, d === 3 ? 15 : 9), b = rand(2, d === 3 ? 12 : 9);
      if (a === b) b++;
      const l = lcm(a, b);
      return num(`What is the <b>lowest common multiple</b> (LCM) of ${a} and ${b}?`, l, { hint: `Count in ${Math.max(a, b)}s until you hit a multiple of ${Math.min(a, b)}.`, explain: `Multiples of ${Math.max(a, b)}: ${Array.from({ length: l / Math.max(a, b) }, (_, i) => (i + 1) * Math.max(a, b)).join(', ')}. ${l} is the first that ${Math.min(a, b)} goes into.` });
    },
  },
  {
    id: 'y7-int', unit: 'y7', strand: 'Number', icon: '↔️', title: 'Integers: add & subtract', placement: true,
    curriculum: 'Y7: integers on a number line; add and subtract; additive inverse',
    gen(d) {
      const t = pick(['add', 'add', 'ctx', 'inv']);
      const R = [6, 12, 25][d - 1];
      if (t === 'add') {
        let a = rand(-R, R), b = rand(-R, R);
        const op = pick(['+', '−']);
        if (a >= 0 && b >= 0) a = -a - 1;
        const ans = op === '+' ? a + b : a - b;
        if (b < 0 && op === '−' && d < 3) return this.gen(d);
        return num('Work it out:', ans, { big: `${sgn(a)} ${op} ${neg(b)} =`, hint: op === '+' && b < 0 ? 'Adding a negative is the same as moving left.' : 'Use a number line: start at the first number and move.', explain: `${sgn(a)} ${op} ${neg(b)} = ${sgn(ans)}.` });
      }
      if (t === 'ctx') {
        if (Math.random() < 0.5) {
          const s = rand(-9, -1), up = rand(3, 15);
          return num(`It’s ${sgn(s)} °C at 6 am. By noon it has warmed up by ${up} degrees. What’s the temperature at noon?`, s + up, { unit: '°C', hint: 'Count up from the starting temperature.', explain: `${sgn(s)} + ${up} = ${sgn(s + up)} °C.` });
        }
        const bal = rand(5, 40), spend = bal + rand(5, 30);
        return num(`${name()} has $${bal} in the bank and spends $${spend}. What is the balance now?`, bal - spend, { pre: '$', hint: 'Spending more than you have makes the balance negative.', explain: `${bal} − ${spend} = ${sgn(bal - spend)}.` });
      }
      const a = rand(1, 30) * (Math.random() < 0.5 ? -1 : 1);
      return num(`What number do you add to <b>${sgn(a)}</b> to make 0?`, -a, { hint: 'The additive inverse is the same distance from 0 on the other side.', explain: `${sgn(a)} + ${neg(-a)} = 0.` });
    },
  },
  {
    id: 'y7-round', unit: 'y7', strand: 'Number', icon: '🎯', title: 'Rounding & estimating',
    curriculum: 'Y7: round decimals and whole numbers; estimate to check',
    gen(d) {
      const t = pick(['dec', 'dec', 'whole', 'est']);
      if (t === 'dec') {
        const x = r(rand(1000, 99999) / 1000);
        const [dp, label] = pick([[0, 'the nearest whole number'], [1, 'one decimal place (tenths)'], [2, 'two decimal places (hundredths)']]);
        const ans = r(Math.round(x * 10 ** dp + 1e-9) / 10 ** dp);
        return num(`Round <b>${x}</b> to ${label}.`, ans, { hint: 'Look at the next digit along. 5 or more rounds up.', explain: `${x} → ${ans}.` });
      }
      if (t === 'whole') {
        const N = rand(100000, 9999999), p = pick([100, 1000, 10000, 100000]);
        return num(`Round <b>${fmt(N)}</b> to the nearest ${fmt(p)}.`, Math.round(N / p) * p, { hint: 'Look at the digit to the right of that place.', explain: `${fmt(N)} → ${fmt(Math.round(N / p) * p)}.` });
      }
      const a = r(rand(21, 99) + rand(1, 9) / 10), b = rand(3, 9) + rand(1, 9) / 10;
      const est = Math.round(a) * Math.round(b);
      const ex = r(a * b, 2);
      return mc(`Which is the best estimate for <b>${a} × ${r(b)}</b>?`, fmt(est), [fmt(est * 10), fmt(Math.round(est / 10)), fmt(Math.round(a) + Math.round(b))], { explain: `${a} ≈ ${Math.round(a)}, ${r(b)} ≈ ${Math.round(b)}. ${Math.round(a)} × ${Math.round(b)} = ${est}. (Exact: ${ex}.)` });
    },
  },
  {
    id: 'y7-div', unit: 'y7', strand: 'Number', icon: '➗', title: 'Division & remainders',
    curriculum: 'Y7: divide by 1- and 2-digit divisors; remainders as fractions or decimals',
    gen(d) {
      const t = pick(['dec', 'frac', 'two']);
      if (t === 'dec') {
        const dv = pick([2, 4, 5, 8]), q = rand(20, 200), rm = rand(1, dv - 1);
        const N = dv * q + rm;
        return num(`Give the answer as a <b>decimal</b>:`, r(N / dv), { big: `${N} ÷ ${dv} =`, hint: `${N} ÷ ${dv} = ${q} r ${rm}. The remainder is ${rm}/${dv} of one.`, explain: `${q} r ${rm} = ${q} + ${F(rm, dv)} = ${r(N / dv)}.` });
      }
      if (t === 'frac') {
        const dv = rand(3, 9), q = rand(5, 60), rm = rand(1, dv - 1), N = dv * q + rm;
        return mc(`Write <b>${N} ÷ ${dv}</b> as a mixed number.`, mixed(N, dv), [`${q} ${F(rm, 10)}`, mixed(N + 1, dv), `${q} ${F(dv, rm)}`, mixed(N - dv, dv)], { explain: `${N} ÷ ${dv} = ${q} r ${rm} = ${mixed(N, dv)}.` });
      }
      const dv = rand(11, d === 1 ? 15 : 25), q = rand(12, d === 3 ? 99 : 40);
      return num('Work it out:', q, { big: `${fmt(dv * q)} ÷ ${dv} =`, hint: `Estimate first: how many ${dv}s in ${fmt(dv * q)}? Try ${dv} × 10 = ${dv * 10}.`, explain: `${dv} × ${q} = ${fmt(dv * q)}, so the answer is ${q}.` });
    },
  },
  {
    id: 'y7-fdp', unit: 'y7', strand: 'Number', icon: '🔄', title: 'Fractions, decimals & %',
    curriculum: 'Y7: convert, compare and order fractions, decimals and percentages',
    gen(d) {
      const t = pick(['f2p', 'p2d', 'd2p', 'order', 'rep']);
      const pool = d === 1 ? [[1, 2], [1, 4], [3, 4], [1, 5], [3, 10]] : [[3, 5], [7, 20], [9, 25], [3, 8], [1, 8], [5, 8], [7, 50], [11, 20], [4, 25]];
      const [n, dd] = pick(pool);
      const p = r((n / dd) * 100);
      if (t === 'f2p') return num(`Write ${F(n, dd)} as a percentage.`, p, { unit: '%', hint: 'Turn the denominator into 100, or divide top by bottom and × 100.', explain: `${n} ÷ ${dd} = ${r(n / dd)} = ${p}%.` });
      if (t === 'p2d') { const q = rand(1, 199); return num(`Write <b>${q}%</b> as a decimal.`, q / 100, { hint: '÷ 100.', explain: `${q} ÷ 100 = ${q / 100}.` }); }
      if (t === 'd2p') { const x = r(rand(1, 150) / 100); return num(`Write <b>${x}</b> as a percentage.`, r(x * 100), { unit: '%', hint: '× 100.', explain: `${x} × 100 = ${r(x * 100)}%.` }); }
      if (t === 'rep') {
        const [a, b, s] = pick([[1, 3, '0.333…'], [2, 3, '0.666…'], [1, 9, '0.111…'], [1, 6, '0.1666…']]);
        return mc(`Which decimal is ${F(a, b)}?`, s, ['0.3', '0.13', '0.33', '0.6', '0.16', '0.9'].filter((x) => x !== s).slice(0, 3), { explain: `${a} ÷ ${b} = ${s}, a repeating decimal.` });
      }
      const vals = shuffle([[F(n, dd), n / dd], [`${r(n / dd + 0.03)}`, n / dd + 0.03], [`${Math.round(p - 4)}%`, (p - 4) / 100], [`${r(n / dd - 0.07)}`, n / dd - 0.07]].filter((v) => v[1] > 0));
      const best = vals.reduce((a, b) => (b[1] > a[1] ? b : a));
      return mc('Which is the <b>largest</b>?', best[0], vals.filter((v) => v !== best).map((v) => v[0]), { explain: `As decimals: ${vals.map((v) => `${v[0].includes('fr') ? F(n, dd) : v[0]} = ${r(v[1], 3)}`).join(', ')}.` });
    },
  },
  {
    id: 'y7-fracadd', unit: 'y7', strand: 'Number', icon: '🥧', title: 'Adding any fractions', placement: true,
    curriculum: 'Y7: add/subtract fractions and mixed numbers, simplest form',
    gen(d) {
      let b1, b2;
      do { b1 = rand(2, d === 1 ? 6 : 9); b2 = rand(2, d === 1 ? 6 : 9); } while (b1 === b2 || b1 % b2 === 0 || b2 % b1 === 0);
      let a1 = rand(1, b1 - 1), a2 = rand(1, b2 - 1);
      while (gcd(a1, b1) !== 1) a1 = rand(1, b1 - 1);
      while (gcd(a2, b2) !== 1) a2 = rand(1, b2 - 1);
      let w1 = 0, w2 = 0;
      if (d === 3) { w1 = rand(1, 3); w2 = rand(1, 2); }
      const L = lcm(b1, b2);
      const n1 = (w1 * b1 + a1) * (L / b1), n2 = (w2 * b2 + a2) * (L / b2);
      let add = Math.random() < 0.55;
      if (!add && n1 <= n2) add = true;
      const n = add ? n1 + n2 : n1 - n2;
      const left = w1 ? mixed(w1 * b1 + a1, b1) : F(a1, b1), right = w2 ? mixed(w2 * b2 + a2, b2) : F(a2, b2);
      return frac('Work it out (simplest form):', n, L, {
        big: `${left} ${add ? '+' : '−'} ${right} =`, simplest: true, showMixed: true,
        hint: `Use a common denominator: ${L}.`,
        explain: steps(`Common denominator ${L}: ${F(n1, L)} ${add ? '+' : '−'} ${F(n2, L)} = ${F(n, L)}`, gcd(n, L) > 1 || n > L ? `= ${mixed(n, L)}` : ''),
        tag: 'Type an improper fraction like 17/12',
      });
    },
  },
  {
    id: 'y7-fracmul', unit: 'y7', strand: 'Number', icon: '✳️', title: 'Fractions × and ÷',
    curriculum: 'Y7: whole × fraction; fraction ÷ whole; whole ÷ unit fraction; decimal × whole',
    gen(d) {
      const t = pick(['wxf', 'fdw', 'wdu', 'dxw']);
      const cp = (b) => { let a = rand(1, b - 1); while (gcd(a, b) !== 1) a = rand(1, b - 1); return a; };
      if (t === 'wxf') { const b = rand(3, 8), a = cp(b), w = rand(2, 12); return frac('Work it out (simplest form):', w * a, b, { big: `${w} × ${F(a, b)} =`, simplest: true, showMixed: true, allowDecimal: true, hint: `${w} × ${a} = ${w * a}, so ${w * a} ${b}ths.`, explain: `${w} × ${F(a, b)} = ${F(w * a, b)} = ${mixed(w * a, b)}.` }); }
      if (t === 'fdw') { const b = rand(2, 6), a = cp(b), w = rand(2, 5); return frac('Work it out (simplest form):', a, b * w, { big: `${F(a, b)} ÷ ${w} =`, simplest: true, hint: `Split each ${b}th into ${w} pieces.`, explain: `${F(a, b)} ÷ ${w} = ${F(a, b * w)}${gcd(a, b * w) > 1 ? ' = ' + Fs(a, b * w) : ''}.` }); }
      if (t === 'wdu') { const u = rand(2, 8), w = rand(2, 9); return num(`How many ${F(1, u)}s are in ${w}?`, w * u, { big: `${w} ÷ ${F(1, u)} =`, hint: `Each whole has ${u} pieces of size ${F(1, u)}.`, explain: `${w} × ${u} = ${w * u}.` }); }
      const a = rand(2, 9), b = rand(2, 9) * 10;
      return num('Work it out:', r((a / 10) * b), { big: `0.${a} × ${b} =`, hint: `Use ${a} × ${b / 10} = ${a * (b / 10)}.`, explain: `0.${a} × ${b} = ${a} × ${b / 10} = ${r((a / 10) * b)}.` });
    },
  },
  {
    id: 'y7-pct', unit: 'y7', strand: 'Number', icon: '💯', title: 'Percentages of amounts', placement: true,
    curriculum: 'Y7: % of whole numbers; find the whole',
    gen(d) {
      if (Math.random() < 0.6) {
        const p = pick(d === 1 ? [10, 20, 25, 50, 75] : [5, 15, 30, 35, 40, 45, 60, 65]);
        const N = rand(2, 40) * 20;
        return num(`Find <b>${p}%</b> of ${N}.`, (p * N) / 100, { hint: `10% of ${N} is ${N / 10}. Build ${p}% from 10% and 5%.`, explain: `10% = ${N / 10}, 5% = ${N / 20}. ${p}% = ${(p * N) / 100}.` });
      }
      const p = pick([20, 40, 25, 60, 30]), whole = rand(2, 25) * 10;
      const part = (p * whole) / 100;
      if (!Number.isInteger(part)) return this.gen(d);
      return num(`<b>${p}%</b> is ${part}. What is 100%?`, whole, { hint: `Find 10% first: ${part} ÷ ${p / 10}.`, explain: `10% = ${part} ÷ ${p / 10} = ${r(whole / 10)}. 100% = ${whole}.` });
    },
  },
  {
    id: 'y7-prop', unit: 'y7', strand: 'Number', icon: '⚗️', title: 'Proportional reasoning',
    curriculum: 'Y7: proportional reasoning with ratios and rates',
    gen(d) {
      const t = pick(['ratio', 'recipe', 'rate']);
      if (t === 'ratio') {
        const a = rand(2, 5), b = rand(2, 9), k = rand(2, 8);
        if (a === b) return this.gen(d);
        return num(`A bag has ${a} red balls for every ${b} blue balls. There are <b>${a * k} red</b> balls. How many balls altogether?`, (a + b) * k, { hint: `${a * k} red is ${k} groups of ${a}.`, explain: `${k} groups of (${a} red + ${b} blue) = ${k} × ${a + b} = ${(a + b) * k}.` });
      }
      if (t === 'recipe') {
        const ppl = pick([2, 4, 6]), g = ppl * rand(3, 15) * 10, want = ppl * pick([2, 3]) + (d >= 2 ? ppl / 2 : 0);
        return num(`A recipe for ${ppl} people uses ${g} g of flour. How much flour for <b>${want}</b> people?`, (g / ppl) * want, { unit: 'g', hint: `Find the flour for 1 person first: ${g} ÷ ${ppl}.`, explain: `${g} ÷ ${ppl} = ${g / ppl} g each. × ${want} = ${(g / ppl) * want} g.` });
      }
      const n = rand(3, 6), each = rand(5, 30) / 10, m = rand(7, 12);
      return num(`${n} pens cost ${money(n * each)}. How much do ${m} pens cost?`, r(m * each), { pre: '$', hint: 'Find the cost of 1 pen first.', explain: `${money(n * each)} ÷ ${n} = ${money(each)} each. × ${m} = ${money(m * each)}.` });
    },
  },
  {
    id: 'y7-money', unit: 'y7', strand: 'Number', icon: '🪙', title: 'Money & cash rounding',
    curriculum: 'Y7: cash rounding to 10c; money to 2 dp; % discounts',
    gen(d) {
      const t = pick(['cash', 'share', 'disc']);
      if (t === 'cash') {
        let c = rand(100, 4999); if (c % 10 === 5) c += 1;
        const rounded = Math.round(c / 10) * 10;
        return num(`Your shopping costs <b>${money(c / 100)}</b>. You pay with cash, so it’s rounded to the nearest 10c. What do you pay?`, rounded / 100, { pre: '$', hint: 'NZ has no 1c, 2c or 5c coins. Look at the cents digit.', explain: `${money(c / 100)} rounds to ${money(rounded / 100)}.` });
      }
      if (t === 'share') {
        const tot = rand(10, 100), n = pick([3, 6, 7]);
        return num(`${money(tot)} is shared equally between ${n} friends. How much does each get? (Round to the nearest cent.)`, r(Math.round((tot / n) * 100) / 100), { pre: '$', hint: 'Divide, then round to 2 decimal places.', explain: `${tot} ÷ ${n} = ${r(tot / n, 4)}… ≈ ${money(tot / n)}.` });
      }
      const p = pick([15, 20, 30, 35, 40]), price = rand(2, 30) * 5;
      return num(`A pair of shoes is <b>${money(price)}</b> with <b>${p}% off</b>. What is the sale price?`, r(price * (1 - p / 100)), { pre: '$', hint: `Work out ${p}% of ${price}, then subtract. Or find ${100 - p}%.`, explain: `${p}% of ${price} = ${r((price * p) / 100)}. ${price} − ${r((price * p) / 100)} = ${money(price * (1 - p / 100))}.` });
    },
  },
  {
    id: 'y7-eq', unit: 'y7', strand: 'Algebra', icon: '⚖️', title: 'Solving equations', placement: true,
    curriculum: 'Y7: form and solve one- and two-step equations',
    gen(d) {
      const x = rand(d === 3 ? -9 : 1, 15) || 4;
      const v = pick(['x', 'n', 't', 's', 'y']);
      const t = pick(d === 1 ? ['add', 'mul', 'div'] : ['two', 'two', 'word', 'sub']);
      if (t === 'add') { const a = rand(2, 30); return num(`Solve for ${v}:`, x, { big: `${v} + ${a} = ${x + a}`, pre: `${v} =`, hint: `Subtract ${a} from both sides.`, explain: `${v} = ${x + a} − ${a} = ${x}.` }); }
      if (t === 'mul') { const a = rand(2, 12); return num(`Solve for ${v}:`, x, { big: `${a}${v} = ${a * x}`, pre: `${v} =`, hint: `${a}${v} means ${a} × ${v}. Divide both sides by ${a}.`, explain: `${v} = ${a * x} ÷ ${a} = ${x}.` }); }
      if (t === 'div') { const a = rand(2, 9); return num(`Solve for ${v}:`, x * a, { big: `${v} ÷ ${a} = ${x}`, pre: `${v} =`, hint: `Multiply both sides by ${a}.`, explain: `${v} = ${x} × ${a} = ${x * a}.` }); }
      const a = rand(2, 9), b = rand(1, 20);
      if (t === 'two') { const c = a * x + b; return num(`Solve for ${v}:`, x, { big: `${a}${v} + ${b} = ${sgn(c)}`, pre: `${v} =`, hint: `Undo + ${b} first, then ÷ ${a}.`, explain: `${a}${v} = ${sgn(c)} − ${b} = ${sgn(a * x)}. ${v} = ${sgn(a * x)} ÷ ${a} = ${sgn(x)}.` }); }
      if (t === 'sub') { const c = a * x - b; return num(`Solve for ${v}:`, x, { big: `${a}${v} − ${b} = ${sgn(c)}`, pre: `${v} =`, hint: `Undo − ${b} first (add ${b}), then ÷ ${a}.`, explain: `${a}${v} = ${sgn(c)} + ${b} = ${sgn(a * x)}. ${v} = ${sgn(x)}.` }); }
      const xx = Math.abs(x) + 2;
      const w = pick([['Triple', 3], ['Double', 2], ['Multiply by 4', 4], ['Multiply by 5', 5]]);
      return num(`${w[0]} a number and add ${b}. The answer is ${w[1] * xx + b}. What is the number?`, xx, { hint: `Write it as ${w[1]}n + ${b} = ${w[1] * xx + b}.`, explain: `${w[1]}n + ${b} = ${w[1] * xx + b} → ${w[1]}n = ${w[1] * xx} → n = ${xx}.` });
    },
  },
  {
    id: 'y7-expr', unit: 'y7', strand: 'Algebra', icon: '🔤', title: 'Substitution & like terms',
    curriculum: 'Y7: substitute into expressions and formulae; collect like terms',
    gen(d) {
      const t = pick(['sub', 'sub', 'like', 'formula']);
      if (t === 'sub') {
        const a = rand(2, 6), b = rand(1, 9), p = rand(2, 5), q = rand(2, 9);
        const forms = [[`${p}a + ${q}`, p * a + q], [`${p}a²`, p * a * a], [`a² + ${b}`, a * a + b], [`${p}(a + ${b})`, p * (a + b)], [`${p}a − ${b}`, p * a - b]];
        const [e, v] = pick(d === 1 ? forms.slice(0, 1).concat(forms.slice(4)) : forms);
        return num(`Find the value of <b>${e}</b> when <b>a = ${a}</b>.`, v, { hint: `Replace a with ${a}. Remember ${p}a means ${p} × a.`, explain: `${e.replace(/a/g, `(${a})`)} = ${v}.` });
      }
      if (t === 'formula') {
        const l = rand(3, 12), w = rand(2, 9);
        if (Math.random() < 0.5) return num(`The area of a rectangle is <b>A = lw</b>. If A = ${l * w} and l = ${l}, what is w?`, w, { hint: 'Rearrange: w = A ÷ l.', explain: `w = ${l * w} ÷ ${l} = ${w}.` });
        return num(`Perimeter <b>P = 2(l + w)</b>. Find P when l = ${l} and w = ${w}.`, 2 * (l + w), { hint: 'Brackets first.', explain: `2 × (${l} + ${w}) = 2 × ${l + w} = ${2 * (l + w)}.` });
      }
      const a = rand(2, 6), b = rand(1, 5), c = rand(1, 4), dd = rand(1, 6);
      const ans = `${a + b - c === 1 ? '' : a + b - c}x + ${dd}y`;
      return mc(`Simplify: <b>${a}x + ${dd}y + ${b}x − ${c}x</b>`, ans, [`${a + b + c}x + ${dd}y`, `${a + b - c + dd}xy`, `${a + b - c}x`, `${a + b}x + ${dd - c}y`], { explain: `Collect the x terms: ${a} + ${b} − ${c} = ${a + b - c}. The y term stays: ${ans}.` });
    },
  },
  {
    id: 'y7-linear', unit: 'y7', strand: 'Algebra', icon: '📈', title: 'Linear patterns',
    curriculum: 'Y7: linear pattern rules t = an + d; predict and test terms',
    gen(d) {
      const a = rand(2, 7), c = rand(-3, 9);
      const seq = [1, 2, 3, 4].map((n) => a * n + c);
      const t = pick(['rule', 'term', 'in']);
      if (t === 'rule') {
        const rule = (aa, cc) => `t = ${aa}n${cc ? (cc > 0 ? ` + ${cc}` : ` − ${-cc}`) : ''}`;
        return mc(`Which rule fits <b>${seq.join(', ')}, …</b>?`, rule(a, c), [rule(a, c + a), rule(c + a, a), rule(a + 1, c - 1)], { explain: `It goes up by ${a} each time, so ${a}n. When n = 1, ${a} × 1 = ${a}. Adjust by ${c} to get ${seq[0]}: ${rule(a, c)}.` });
      }
      if (t === 'term') { const n = rand(10, 30); return num(`For the pattern <b>${seq.join(', ')}, …</b> what is the ${n}th term?`, a * n + c, { hint: `The rule is t = ${a}n ${c >= 0 ? '+ ' + c : '− ' + -c}.`, explain: `${a} × ${n} ${c >= 0 ? '+ ' + c : '− ' + -c} = ${a * n + c}.` }); }
      const target = rand(40, 120);
      const yes = (target - c) % a === 0;
      return mc(`Is <b>${target}</b> in the pattern <b>${seq.join(', ')}, …</b>?`, yes ? 'Yes' : 'No', [yes ? 'No' : 'Yes'], { n: 2, explain: `Rule: t = ${a}n ${c >= 0 ? '+ ' + c : '− ' + -c}. ${target} ${c >= 0 ? '− ' + c : '+ ' + -c} = ${target - c}. ${yes ? `${target - c} ÷ ${a} = ${(target - c) / a}, a whole number, so yes.` : `${target - c} isn’t a multiple of ${a}, so no.`}` });
    },
  },
  {
    id: 'y7-coords', unit: 'y7', strand: 'Algebra', icon: '📍', title: 'Coordinates (4 quadrants)',
    curriculum: 'Y7: plot points in all four quadrants; transform on a grid',
    gen(d) {
      let x = rand(-5, 5), y = rand(-5, 5);
      if (x === 0 || y === 0) { x = x || -3; y = y || 2; }
      const P = (a, b) => `(${sgn(a)}, ${sgn(b)})`;
      const t = pick(d === 1 ? ['read'] : ['read', 'quad', 'reflect']);
      if (t === 'read') return mc('What are the coordinates of point A?', P(x, y), [P(y, x), P(-x, y), P(x, -y)], { visual: V.grid([[x, y, 'A']]), explain: `Across ${sgn(x)} (x first), then ${y > 0 ? 'up' : 'down'} ${Math.abs(y)}: ${P(x, y)}.` });
      if (t === 'quad') {
        const q = x > 0 ? (y > 0 ? 1 : 4) : y > 0 ? 2 : 3;
        return mc(`Which quadrant is <b>${P(x, y)}</b> in?`, `Quadrant ${q}`, [1, 2, 3, 4].filter((k) => k !== q).map((k) => `Quadrant ${k}`), { explain: 'Quadrant 1 is top right (+, +). Go anticlockwise: 2 top left, 3 bottom left, 4 bottom right.' });
      }
      const axis = pick(['x', 'y']);
      const ans = axis === 'y' ? P(-x, y) : P(x, -y);
      return mc(`Reflect <b>${P(x, y)}</b> in the <b>${axis}-axis</b>. Where does it land?`, ans, [P(-x, -y), axis === 'y' ? P(x, -y) : P(-x, y), P(y, x)], { visual: V.grid([[x, y, 'A']]), explain: axis === 'y' ? 'Reflecting in the y-axis flips the x sign.' : 'Reflecting in the x-axis flips the y sign.' });
    },
  },
  {
    id: 'y7-perim', unit: 'y7', strand: 'Measurement', icon: '📏', title: 'Perimeter & area formulas',
    curriculum: 'Y7: P = 4l, P = 2(l + w), A = ½bh; missing sides; composite shapes',
    gen(d) {
      const t = pick(['sq', 'rectside', 'tri', 'trimiss', 'comp']);
      if (t === 'sq') { const s = rand(3, 25); return num(`A square has a perimeter of <b>${4 * s} cm</b>. How long is each side?`, s, { unit: 'cm', hint: 'P = 4 × side.', explain: `${4 * s} ÷ 4 = ${s} cm.` }); }
      if (t === 'rectside') { const l = rand(5, 20), w = rand(2, l - 1); return num(`A rectangle has perimeter <b>${2 * (l + w)} m</b> and length <b>${l} m</b>. What is its width?`, w, { unit: 'm', hint: 'Half the perimeter is length + width.', explain: `${2 * (l + w)} ÷ 2 = ${l + w}. ${l + w} − ${l} = ${w} m.` }); }
      if (t === 'tri') { const b = rand(3, 16), h = rand(2, 12); return num('Find the area of the triangle.', (b * h) / 2, { unit: 'cm²', visual: V.rightTri(`${b} cm`, `${h} cm`), hint: 'A = ½ × base × height.', explain: `½ × ${b} × ${h} = ${(b * h) / 2} cm².` }); }
      if (t === 'trimiss') { const b = rand(3, 14), h = rand(2, 10); return num(`A triangle has area <b>${(b * h) / 2} cm²</b> and height <b>${h} cm</b>. What is its base?`, b, { unit: 'cm', hint: 'Area × 2 = base × height.', explain: `${(b * h) / 2} × 2 = ${b * h}. ${b * h} ÷ ${h} = ${b} cm.` }); }
      const w = rand(4, 12) * 2, h = rand(3, 8), th = rand(2, 6);
      return num(`A house shape is a <b>${w} × ${h} m</b> rectangle with a triangle roof on top (base ${w} m, height ${th} m). What is the total area?`, w * h + (w * th) / 2, { unit: 'm²', hint: 'Rectangle area + triangle area.', explain: `${w} × ${h} = ${w * h}. ½ × ${w} × ${th} = ${(w * th) / 2}. Total ${w * h + (w * th) / 2} m².` });
    },
  },
  {
    id: 'y7-vol', unit: 'y7', strand: 'Measurement', icon: '📦', title: 'Volume',
    curriculum: 'Y7: V = l³ and V = lwh, including finding a side',
    gen(d) {
      const t = pick(['cube', 'side', 'box', 'miss']);
      if (t === 'cube') { const s = rand(2, 10); return num(`A cube has sides of <b>${s} cm</b>. What is its volume?`, s ** 3, { unit: 'cm³', hint: 'V = side × side × side.', explain: `${s} × ${s} × ${s} = ${s ** 3} cm³.` }); }
      if (t === 'side') { const s = rand(2, 10); return num(`A cube has a volume of <b>${s ** 3} cm³</b>. How long is each side?`, s, { unit: 'cm', hint: 'Which number × itself × itself makes it?', explain: `${s} × ${s} × ${s} = ${s ** 3}, so each side is ${s} cm.` }); }
      const l = rand(3, 12), w = rand(2, 8), h = rand(2, 9);
      if (t === 'box') return num('Find the volume of the box.', l * w * h, { unit: 'cm³', visual: V.box(`${l} cm`, `${w} cm`, `${h} cm`), hint: 'V = l × w × h.', explain: `${l} × ${w} × ${h} = ${l * w * h} cm³.` });
      return num(`A box has volume <b>${l * w * h} cm³</b>, length ${l} cm and width ${w} cm. How tall is it?`, h, { unit: 'cm', hint: `First find the base area: ${l} × ${w}.`, explain: `Base = ${l * w} cm². ${l * w * h} ÷ ${l * w} = ${h} cm.` });
    },
  },
  {
    id: 'y7-angles', unit: 'y7', strand: 'Geometry', icon: '📐', title: 'Angles & parallel lines', placement: true,
    curriculum: 'Y7: corresponding, alternate and co-interior angles; angle equations; isosceles triangles',
    gen(d) {
      const t = pick(['par', 'par', 'eq', 'iso']);
      if (t === 'par') {
        const a = rand(45, 75) + (Math.random() < 0.5 ? 0 : 50);
        const cases = [[0, 0, 'corresponding', 'are equal'], [1, 1, 'corresponding', 'are equal'], [2, 0, 'alternate', 'are equal'], [3, 1, 'alternate', 'are equal'], [2, 1, 'co-interior', 'add to 180°'], [3, 0, 'co-interior', 'add to 180°']];
        const [pa, pb, nm, rule] = pick(cases);
        const sizes = [a, 180 - a, a, 180 - a];
        const given = sizes[pa], ans = sizes[pb];
        return num(`The two lines are parallel. Find <b>x</b>.`, ans, { unit: deg, visual: V.parallel(a, pa, pb, `${given}°`, 'x'), hint: `These are ${nm} angles. They ${rule}.`, explain: `${nm[0].toUpperCase() + nm.slice(1)} angles ${rule}: x = ${ans}°.` });
      }
      if (t === 'eq') {
        const x = rand(10, 40), p = rand(2, 3), q = rand(5, 30);
        const kind = pick([['supplementary', 180], ['complementary', 90]]);
        const rest = kind[1] - (p * x + q);
        if (rest <= 5) return this.gen(d);
        return num(`Two angles are <b>${kind[0]}</b> (they add to ${kind[1]}°). One is <b>${p}x + ${q}</b>, the other is <b>${rest}°</b>. Find x.`, x, { hint: `${p}x + ${q} + ${rest} = ${kind[1]}.`, explain: `${p}x + ${q + rest} = ${kind[1]} → ${p}x = ${kind[1] - q - rest} → x = ${x}.` });
      }
      const apex = rand(10, 70) * 2;
      return num(`An isosceles triangle has a top (apex) angle of <b>${apex}°</b>. What is each base angle?`, (180 - apex) / 2, { unit: deg, hint: 'The two base angles are equal. All three add to 180°.', explain: `180 − ${apex} = ${180 - apex}. Half each: ${(180 - apex) / 2}°.` });
    },
  },
  {
    id: 'y7-compass', unit: 'y7', strand: 'Geometry', icon: '🧭', title: 'Compass & turns',
    curriculum: 'Y7: 8 compass points; turns in degrees; describe pathways',
    gen(d) {
      const pts = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
      const i = rand(0, 7), k = rand(1, 7);
      if (Math.random() < 0.5) return num(`How many degrees <b>clockwise</b> from ${pts[i]} to ${pts[(i + k) % 8]}?`, k * 45, { unit: deg, visual: V.compass(pts[(i + k) % 8]), hint: 'Each compass step is 45°.', explain: `${k} steps × 45° = ${k * 45}°.` });
      const cw = Math.random() < 0.5;
      const end = cw ? (i + k) % 8 : (i - k + 8) % 8;
      return mc(`You face <b>${pts[i]}</b> and turn <b>${k * 45}° ${cw ? 'clockwise' : 'anticlockwise'}</b>. Which way are you facing now?`, pts[end], shuffle(pts.filter((p) => p !== pts[end])).slice(0, 3), { visual: V.compass(pts[i]), explain: `${k * 45}° is ${k} steps of 45° ${cw ? 'clockwise' : 'anticlockwise'}: ${pts[end]}.` });
    },
  },
  {
    id: 'y7-stats', unit: 'y7', strand: 'Statistics', icon: '📊', title: 'Mean, median, mode, range',
    curriculum: 'Y7–8: measures of centre and spread; outliers',
    gen(d) {
      const n = d === 1 ? 5 : rand(6, 8);
      const vals = Array.from({ length: n }, () => rand(2, 20));
      const sorted = [...vals].sort((a, b) => a - b);
      const t = pick(['median', 'mode', 'mean', 'outlier']);
      if (t === 'median') {
        const m = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
        return num('Find the <b>median</b>:', m, { big: vals.join(', '), hint: 'Put them in order and find the middle. With two middle numbers, take halfway.', explain: `In order: ${sorted.join(', ')}. Median = ${m}.` });
      }
      if (t === 'mode') {
        const v = [...vals]; const m = v[0]; v[1] = m; v[2] = m;
        return num('Find the <b>mode</b>:', m, { big: shuffle(v).join(', '), hint: 'The value that appears most often.', explain: `${m} appears most often.` });
      }
      if (t === 'mean') {
        const mean = rand(5, 15), base = Array.from({ length: n - 1 }, () => mean + rand(-4, 4));
        const last = mean * n - base.reduce((a, b) => a + b, 0);
        if (last < 0) return this.gen(d);
        const all = shuffle([...base, last]);
        return num('Find the <b>mean</b>:', mean, { big: all.join(', '), hint: 'Add them up, divide by how many.', explain: `${all.reduce((a, b) => a + b, 0)} ÷ ${n} = ${mean}.` });
      }
      const base = [rand(10, 14), rand(10, 14), rand(10, 14), rand(10, 14)];
      return mc(`Data: <b>${base.join(', ')}</b>. If you add an outlier of <b>${rand(80, 99)}</b>, which changes more?`, 'The mean', ['The median'], { n: 2, explain: 'An outlier pulls the mean towards it. The median just shifts to the next middle value.' });
    },
  },
  {
    id: 'y7-prob', unit: 'y7', strand: 'Probability', icon: '🎲', title: 'Probability',
    curriculum: 'Y7–8: theoretical vs experimental probability; complements',
    gen(d) {
      const t = pick(['theo', 'exp', 'expect', 'comp']);
      if (t === 'theo') {
        const sec = pick([4, 5, 8, 10]), win = rand(1, sec - 1);
        return frac(`A spinner has ${sec} equal sections. ${win} are pink. What is P(pink)?`, win, sec, { allowDecimal: true, hint: 'Favourable ÷ total.', explain: `${win} out of ${sec} = ${Fs(win, sec)}.` });
      }
      if (t === 'exp') {
        const n = pick([20, 25, 40, 50]), h = rand(Math.round(n * 0.3), Math.round(n * 0.7));
        return frac(`A coin is flipped ${n} times and lands on heads ${h} times. What is the <b>experimental</b> probability of heads?`, h, n, { allowDecimal: true, hint: 'Number of times it happened ÷ number of trials.', explain: `${h} ÷ ${n} = ${Fs(h, n)} = ${r(h / n)}.` });
      }
      if (t === 'expect') {
        const rolls = rand(2, 10) * 6;
        return num(`You roll a dice <b>${rolls}</b> times. About how many sixes would you expect?`, rolls / 6, { hint: 'P(six) = 1/6.', explain: `${F(1, 6)} × ${rolls} = ${rolls / 6}.` });
      }
      const p = rand(1, 19) * 5;
      return num(`The probability a bus is late is <b>${p}%</b>. What is the probability it is <b>not</b> late?`, 100 - p, { unit: '%', hint: 'All outcomes add to 100%.', explain: `100 − ${p} = ${100 - p}%.` });
    },
  },
];

function smallestFactor(n) { for (let i = 2; i <= Math.sqrt(n); i++) if (n % i === 0) return i; return n; }
