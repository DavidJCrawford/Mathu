// Stage 1: Year 7 Ready, covering end-of-Year-6 content (NZC Phase 2, Year 6).
import { rand, pick, shuffle, fmt, r, gcd, simplify, name, ordinal } from '../util.js';
import { num, mc, frac, F, Fs, mixed, money, steps, deg } from './q.js';
import * as V from '../visuals.js';

const PLACES = [[10, 'ten'], [100, 'hundred'], [1000, 'thousand'], [10000, 'ten thousand'], [100000, 'hundred thousand'], [1000000, 'million']];

export default [
  {
    id: 'y6-place', unit: 'y7r', strand: 'Number', icon: '🔢', title: 'Big numbers & rounding', placement: true,
    curriculum: 'Y6: read, order and round whole numbers; place value',
    gen(d) {
      const t = pick(d === 1 ? ['round', 'value'] : ['round', 'value', 'times']);
      if (t === 'round') {
        const digits = [4, 6, 7][d - 1] + rand(0, 1);
        const N = rand(10 ** (digits - 1), 10 ** digits - 1);
        const options = PLACES.filter(([p]) => p < 10 ** (digits - 1));
        const [p, label] = pick(options.slice(-3));
        const ans = Math.round(N / p) * p;
        const lo = Math.floor(N / p) * p;
        return num(`Round <b>${fmt(N)}</b> to the nearest ${label}.`, ans, {
          hint: `Find the ${label}s digit, then look at the digit to its right. 5 or more rounds up.`,
          explain: `${fmt(N)} is between ${fmt(lo)} and ${fmt(lo + p)}. It is closer to ${fmt(ans)}.`,
        });
      }
      if (t === 'value') {
        const len = [5, 6, 7][d - 1];
        const ds = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, len);
        const N = Number(ds.join(''));
        const pos = rand(1, len - 1);
        const digit = ds[len - 1 - pos];
        return num(`What is the <b>value</b> of the ${digit} in <b>${fmt(N)}</b>?`, digit * 10 ** pos, {
          hint: 'Count places from the right: ones, tens, hundreds, thousands…',
          explain: `The ${digit} is in the ${['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'][pos]} place, so it is worth ${fmt(digit * 10 ** pos)}.`,
        });
      }
      const dgt = rand(2, 9);
      const a = rand(1, 3), b = rand(0, a - 1);
      return num(`How many times bigger is the ${dgt} in <b>${fmt(dgt * 10 ** a)}</b> than the ${dgt} in <b>${fmt(dgt * 10 ** b)}</b>?`, 10 ** (a - b), {
        hint: 'Each place to the left is worth 10 times more.',
        explain: `It moved ${a - b} place${a - b > 1 ? 's' : ''} left: ${Array(a - b).fill('×10').join(' ')} = ×${10 ** (a - b)}.`,
      });
    },
  },
  {
    id: 'y6-order', unit: 'y7r', strand: 'Number', icon: '🧮', title: 'Order of operations', placement: true,
    curriculum: 'Y6: brackets, exponents, × ÷, then + −',
    gen(d) {
      const T = [];
      const a = rand(2, 9), b = rand(2, 9), c = rand(2, 9);
      const q = rand(2, 5); // squares stay small (2² to 5²), like the curriculum's 2 + 3² × 2
      T.push(() => [`${a} + ${b} × ${c}`, a + b * c, `× first: ${b} × ${c} = ${b * c}, then ${a} + ${b * c} = ${a + b * c}.`]);
      T.push(() => [`(${a} + ${b}) × ${c}`, (a + b) * c, `Brackets first: ${a} + ${b} = ${a + b}, then × ${c} = ${(a + b) * c}.`]);
      T.push(() => { const big = b * c + rand(1, 20); return [`${big} − ${b} × ${c}`, big - b * c, `× first: ${b} × ${c} = ${b * c}, then ${big} − ${b * c} = ${big - b * c}.`]; });
      if (d >= 2) {
        T.push(() => [`${a} + ${q}² × 2`, a + q * q * 2, `Exponent first: ${q}² = ${q * q}. Then × 2 = ${q * q * 2}. Then + ${a} = ${a + q * q * 2}.`]);
        T.push(() => { const p = a * b; return [`${p * c} ÷ ${c} − ${a} × 2`, p - a * 2, `÷ and × first: ${p * c} ÷ ${c} = ${p}, ${a} × 2 = ${a * 2}. Then ${p} − ${a * 2} = ${p - 2 * a}.`]; });
      }
      if (d >= 3) {
        T.push(() => { const x = q + b; return [`(${x} − ${b})² + ${c} × 3`, q * q + c * 3, `Brackets: ${x} − ${b} = ${q}. Exponent: ${q}² = ${q * q}. × : ${c} × 3 = ${c * 3}. Add: ${q * q + c * 3}.`]; });
        T.push(() => { const k = rand(2, 6); return [`${b * c * k} ÷ (${b} × ${c}) + ${q}²`, k + q * q, `Brackets: ${b} × ${c} = ${b * c}. ${b * c * k} ÷ ${b * c} = ${k}. ${q}² = ${q * q}. ${k} + ${q * q} = ${k + q * q}.`]; });
      }
      const [expr, ans, ex] = pick(T)();
      return num('Work it out:', ans, { big: `${expr} =`, hint: 'Brackets, then exponents (²), then × and ÷, then + and −.', explain: ex });
    },
  },
  {
    id: 'y6-multdiv', unit: 'y7r', strand: 'Number', icon: '✖️', title: 'Multiply & divide', placement: true,
    curriculum: 'Y6: multiply by 2-digit numbers; divide with remainders',
    gen(d) {
      const t = pick(['mul', 'rem', 'ctx']);
      if (t === 'mul') {
        const a = d === 1 ? rand(13, 99) : d === 2 ? rand(102, 999) : rand(1002, 4999);
        const b = d === 1 ? rand(3, 9) : rand(11, d === 2 ? 19 : 48);
        const tens = Math.floor(b / 10) * 10, ones = b % 10;
        return num('Multiply:', a * b, {
          big: `${fmt(a)} × ${b} =`, hint: b > 10 ? `Split ${b} into ${tens} + ${ones}. Multiply by each part, then add.` : `Split ${a} into parts: ${Math.floor(a / 10) * 10} + ${a % 10}.`,
          explain: b > 10 ? `${fmt(a)} × ${tens} = ${fmt(a * tens)}, ${fmt(a)} × ${ones} = ${fmt(a * ones)}. Total ${fmt(a * b)}.` : `${fmt(a)} × ${b} = ${fmt(a * b)}.`,
        });
      }
      if (t === 'rem') {
        const dv = rand(3, 9), q = d === 1 ? rand(11, 40) : d === 2 ? rand(100, 400) : rand(500, 2000), rm = rand(1, dv - 1);
        const N = dv * q + rm;
        return num(`${fmt(N)} ÷ ${dv} = ${fmt(q)} remainder <b>?</b>`, rm, {
          hint: `${fmt(q)} × ${dv} = ${fmt(q * dv)}. How much is left over?`,
          explain: `${fmt(q)} × ${dv} = ${fmt(q * dv)}, and ${fmt(N)} − ${fmt(q * dv)} = ${rm}.`,
        });
      }
      const per = rand(4, 9), people = per * rand(8, 25) + rand(1, per - 1);
      const kind = pick(['vans', 'packs']);
      if (kind === 'vans') {
        const ans = Math.ceil(people / per);
        return num(`${people} students are going on a trip. Each van holds ${per} students. How many vans are needed?`, ans, {
          hint: 'Divide, then think: can anyone be left behind?', explain: `${people} ÷ ${per} = ${Math.floor(people / per)} r ${people % per}. The leftover students need a van too, so ${ans}.`,
        });
      }
      const ans = Math.floor(people / per);
      return num(`You have ${people} muffins. How many <b>full</b> boxes of ${per} can you make?`, ans, {
        hint: 'Divide. Leftovers don’t make a full box.', explain: `${people} ÷ ${per} = ${ans} r ${people % per}. Only ${ans} boxes are full.`,
      });
    },
  },
  {
    id: 'y6-sqcube', unit: 'y7r', strand: 'Number', icon: '🟦', title: 'Squares, cubes & factors',
    curriculum: 'Y6: squares to 144, cubes to 125, factor pairs',
    gen(d) {
      const t = pick(d === 1 ? ['sq', 'root', 'fp'] : ['sq', 'root', 'cube', 'fp', 'which']);
      if (t === 'sq') { const n = rand(d === 1 ? 2 : 4, 12); return num('Work it out:', n * n, { big: `${n}² =`, hint: `${n}² means ${n} × ${n}.`, explain: `${n} × ${n} = ${n * n}.` }); }
      if (t === 'root') { const n = rand(2, 12); return num(`Which number squared is <b>${n * n}</b>?`, n, { hint: 'Which number times itself makes it?', explain: `${n} × ${n} = ${n * n}, so ${n}² = ${n * n}.` }); }
      if (t === 'cube') { const n = rand(2, 5); return num('Work it out:', n ** 3, { big: `${n}³ =`, hint: `${n}³ means ${n} × ${n} × ${n}.`, explain: `${n} × ${n} = ${n * n}, × ${n} = ${n ** 3}.` }); }
      if (t === 'which') {
        const sq = pick([16, 25, 36, 49, 64, 81, 100, 121, 144]);
        const others = shuffle([18, 24, 27, 32, 45, 48, 50, 54, 72, 80, 90, 96, 120]).slice(0, 3);
        return mc('Which of these is a <b>square number</b>?', sq, others, { explain: `${sq} = ${Math.sqrt(sq)} × ${Math.sqrt(sq)}.` });
      }
      const a = rand(3, 12), b = rand(3, 12);
      return num(`Fill the gap in this factor pair of ${a * b}:`, b, { big: `${a} × ? = ${a * b}`, hint: `Think: ${a * b} ÷ ${a}.`, explain: `${a} × ${b} = ${a * b}.` });
    },
  },
  {
    id: 'y6-neg', unit: 'y7r', strand: 'Number', icon: '🌡️', title: 'Negative numbers',
    curriculum: 'Y6: count through zero; compare negatives',
    gen(d) {
      const t = pick(['temp', 'line', 'count', 'colder']);
      if (t === 'temp') {
        const s = rand(-5, 8), drop = rand(s + 2, s + 12);
        return num(`It is ${s < 0 ? '−' + -s : s} °C at sunset. Overnight the temperature drops ${drop} degrees. What is it now?`, s - drop, {
          unit: '°C', keys: ['−'], hint: 'Count down on a number line. Going below 0 makes it negative.', explain: `${s} − ${drop} = ${s - drop}.`,
        });
      }
      if (t === 'line') {
        const mark = rand(-7, -1);
        return num('What number is at the dot?', mark, { visual: V.numberLine(-8, 4, mark), keys: ['−'], hint: 'Count back from 0.', explain: `It is ${-mark} steps left of 0, so ${mark}.` });
      }
      if (t === 'count') {
        const start = rand(3, 12), step = rand(2, 4) + (d - 1), n = rand(4, 6);
        const ans = start - (n - 1) * step;
        return num(`Start at ${start} and count back in ${step}s. What is the ${ordinal(n)} number?`, ans, {
          keys: ['−'], hint: `Write them out: ${start}, ${start - step}, ${start - 2 * step}, …`, explain: Array.from({ length: n }, (_, i) => start - i * step).join(', ').replace(/-/g, '−'),
        });
      }
      const a = rand(-15, -1); let b = rand(-15, -1); while (b === a) b = rand(-15, -1);
      const lo = Math.min(a, b);
      const fmtT = (x) => `−${-x} °C`;
      return mc('Which temperature is <b>colder</b>?', fmtT(lo), [fmtT(Math.max(a, b))], { n: 2, explain: `${fmtT(lo)} is further below zero.` });
    },
  },
  {
    id: 'y6-dec', unit: 'y7r', strand: 'Number', icon: '🔍', title: 'Decimals to thousandths', placement: true,
    curriculum: 'Y6: decimal place value, compare, ×÷ 10/100/1000',
    gen(d) {
      const t = pick(['value', 'compare', 'shift', 'shift']);
      if (t === 'value') {
        const ds = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
        const pos = rand(1, 3);
        const s = `${ds[0]}.${ds[1]}${ds[2]}${ds[3]}`;
        const dig = ds[pos];
        const names = ['ones', 'tenths', 'hundredths', 'thousandths'];
        return mc(`What is the value of the <b>${dig}</b> in <b>${s}</b>?`, `${dig} ${names[pos]}`, names.filter((_, i) => i !== pos).map((nm) => `${dig} ${nm}`), {
          explain: `After the point: tenths, hundredths, thousandths. The ${dig} is in the ${names[pos]} place.`,
        });
      }
      if (t === 'compare') {
        const w = rand(0, 9);
        const pairs = [[`${w}.09`, `${w}.1`], [`${w}.375`, `${w}.38`], [`${w}.4`, `${w}.307`], [`${w}.05`, `${w}.5`], [`${w}.7`, `${w}.69`], [`${w}.199`, `${w}.2`]];
        const [x, y] = pick(pairs);
        const big = Number(x) > Number(y) ? x : y, small = big === x ? y : x;
        return mc('Which is <b>larger</b>?', big, [small], { n: 2, explain: `Compare place by place: ${big} has more tenths${Number(big.split('.')[1][0]) === Number(small.split('.')[1][0]) ? ' (then hundredths)' : ''}. Longer doesn’t mean bigger.` });
      }
      const p = pick([10, 100, 1000]);
      const x = d === 1 ? rand(11, 99) / 10 : r(rand(101, 9999) / 1000);
      const mul = Math.random() < 0.5;
      const ans = mul ? r(x * p) : r(x / p);
      return num('Work it out:', ans, {
        big: `${x} ${mul ? '×' : '÷'} ${fmt(p)} =`, hint: `${mul ? '×' : '÷'} ${p} moves the digits ${Math.log10(p)} place${p > 10 ? 's' : ''} to the ${mul ? 'left' : 'right'}.`,
        explain: `Each digit moves ${Math.log10(p)} place${p > 10 ? 's' : ''}: ${x} ${mul ? '×' : '÷'} ${p} = ${ans}.`,
      });
    },
  },
  {
    id: 'y6-decadd', unit: 'y7r', strand: 'Number', icon: '➕', title: 'Add & subtract decimals',
    curriculum: 'Y6: add and subtract decimals to 3 places',
    gen(d) {
      const dp = [[1, 1], [2, 1], [3, 1]][d - 1];
      const a = r(rand(10, 999) / 10 ** dp[0]);
      let b = r(rand(10, 99) / 10 ** dp[1]);
      const add = Math.random() < 0.5;
      if (!add && b > a) b = r(a / 2);
      const ans = add ? r(a + b) : r(a - b);
      if (Math.random() < 0.35) {
        const n = name();
        return num(add ? `${n} runs ${a} km on Saturday and ${b} km on Sunday. How far altogether?` : `A ribbon is ${a} m long. ${n} cuts off ${b} m. How much is left?`, ans, {
          unit: add ? 'km' : 'm', hint: 'Line up the decimal points. Fill gaps with zeros.', explain: `${a} ${add ? '+' : '−'} ${b} = ${ans}.`,
        });
      }
      return num('Work it out:', ans, { big: `${a} ${add ? '+' : '−'} ${b} =`, hint: 'Line up the decimal points. Fill gaps with zeros (2.7 = 2.70).', explain: `${a} ${add ? '+' : '−'} ${b} = ${ans}.` });
    },
  },
  {
    id: 'y6-frac', unit: 'y7r', strand: 'Number', icon: '🍕', title: 'Equivalent fractions', placement: true,
    curriculum: 'Y6: equivalent fractions, simplest form, mixed ↔ improper',
    gen(d) {
      const t = pick(d === 1 ? ['missing', 'simplify'] : ['missing', 'simplify', 'toImp', 'toMixed']);
      const b = rand(3, 9), a = rand(1, b - 1);
      const [sa, sb] = simplify(a, b);
      if (t === 'missing') {
        const k = rand(2, 6);
        return num(`Fill the gap:`, sa * k, { big: `${F(sa, sb)} = ${F('?', sb * k)}`, hint: `${sb} × ${k} = ${sb * k}. Do the same to the top.`, explain: `Multiply top and bottom by ${k}: ${F(sa * k, sb * k)}.` });
      }
      if (t === 'simplify') {
        const k = rand(2, d === 1 ? 4 : 9);
        return frac(`Write ${F(sa * k, sb * k)} in <b>simplest form</b>.`, sa, sb, { simplest: true, hint: `Find a number that divides into both ${sa * k} and ${sb * k}.`, explain: `Divide top and bottom by ${k}: ${F(sa, sb)}.` });
      }
      const w = rand(1, 4);
      if (t === 'toImp') {
        return frac(`Write ${mixed(w * sb + sa, sb)} as an <b>improper fraction</b>.`, w * sb + sa, sb, { hint: `${w} whole = ${w * sb}/${sb}. Add the ${sa}/${sb}.`, explain: `${w} × ${sb} + ${sa} = ${w * sb + sa}, so ${F(w * sb + sa, sb)}.`, answerText: F(w * sb + sa, sb) });
      }
      const n = w * sb + sa;
      return mc(`Write ${F(n, sb)} as a <b>mixed number</b>.`, mixed(n, sb), [mixed(n + sb, sb), `${w} ${F(sb - sa === sa ? sa + 1 : sb - sa, sb)}`, `${sa} ${F(w, sb)}`, mixed(n - 1, sb)], { explain: `${n} ÷ ${sb} = ${w} remainder ${sa}, so ${mixed(n, sb)}.` });
    },
  },
  {
    id: 'y6-fracadd', unit: 'y7r', strand: 'Number', icon: '🥧', title: 'Add & subtract fractions',
    curriculum: 'Y6: add/subtract fractions with related denominators',
    gen(d) {
      const base = pick([2, 3, 4, 5]);
      const k = d === 1 ? 1 : pick([2, 3]);
      const d2 = base * k; // related denominators
      let a = rand(1, base - 1), c = rand(1, d2 - 1);
      while (gcd(a, base) !== 1) a = rand(1, base - 1);
      while (gcd(c, d2) !== 1) c = rand(1, d2 - 1);
      const add = Math.random() < 0.6;
      let wa = 0, wc = 0;
      if (d === 3) { wa = rand(1, 3); wc = rand(1, 2); if (!add && wa <= wc) wa = wc + 1; }
      const n1 = (wa * base + a) * k, n2 = wc * d2 + c;
      if (!add && n1 <= n2) return this.gen(d);
      const n = add ? n1 + n2 : n1 - n2;
      const L = wa ? mixed(wa * base + a, base) : F(a, base), R = wc ? mixed(wc * d2 + c, d2) : F(c, d2);
      return frac(`Work it out${d >= 2 ? ' (simplest form)' : ''}:`, n, d2, {
        big: `${L} ${add ? '+' : '−'} ${R} =`, simplest: d >= 2, showMixed: true,
        hint: k > 1 ? `Change ${F(a, base)} into ${d2}ths first.` : 'Same denominator: just add or subtract the tops.',
        explain: steps(k > 1 || wa ? `${L} = ${F(n1, d2)}` : '', `${F(n1, d2)} ${add ? '+' : '−'} ${F(n2, d2)} = ${F(n, d2)}${gcd(n, d2) > 1 || n > d2 ? ' = ' + mixed(n, d2) : ''}`),
        tag: 'You can type an improper fraction, e.g. 9/4',
      });
    },
  },
  {
    id: 'y6-fracof', unit: 'y7r', strand: 'Number', icon: '🍰', title: 'Fractions of amounts', placement: true,
    curriculum: 'Y6: fraction of a whole number; find the whole',
    gen(d) {
      const b = pick([3, 4, 5, 6, 8, 10]);
      let a = rand(1, b - 1);
      while (gcd(a, b) !== 1) a = rand(1, b - 1);
      const unit = rand(2, d === 1 ? 9 : 25);
      if (d >= 2 && Math.random() < 0.45) {
        return num(`${Fs(a, b)} of a number is <b>${a * unit}</b>. What is the whole number?`, b * unit, {
          hint: `First find ${F(1, b)}: ${a * unit} ÷ ${a}.`, explain: `${F(1, b)} = ${a * unit} ÷ ${a} = ${unit}. Whole = ${unit} × ${b} = ${b * unit}.`,
        });
      }
      return num(`Find ${F(a, b)} of <b>${b * unit}</b>.`, a * unit, { hint: `Divide by ${b}, then multiply by ${a}.`, explain: `${b * unit} ÷ ${b} = ${unit}, × ${a} = ${a * unit}.` });
    },
  },
  {
    id: 'y6-pct', unit: 'y7r', strand: 'Number', icon: '💯', title: 'Percentages', placement: true,
    curriculum: 'Y6: fraction–decimal–% equivalents; common % of amounts',
    gen(d) {
      const t = pick(d === 1 ? ['eq', 'of'] : ['eq', 'of', 'of', 'whole']);
      if (t === 'eq') {
        const [n, dd] = pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 100], [31, 100]]);
        const p = (n / dd) * 100;
        const form = pick(['pct', 'dec']);
        if (form === 'pct') return num(`Write ${F(n, dd)} as a <b>percentage</b>.`, p, { unit: '%', hint: 'Percent means "out of 100".', explain: `${F(n, dd)} = ${F(p, 100)} = ${p}%.` });
        return num(`Write ${F(n, dd)} as a <b>decimal</b>.`, p / 100, { hint: 'Make the bottom 10 or 100 first.', explain: `${F(n, dd)} = ${F(p, 100)} = ${p / 100}.` });
      }
      if (t === 'of') {
        const p = pick(d === 1 ? [10, 50, 25] : [1, 10, 20, 25, 50, 75]);
        const N = p === 1 ? rand(2, 9) * 100 : p === 25 || p === 75 ? rand(2, 30) * 4 : rand(2, 60) * 10;
        return num(`Find <b>${p}%</b> of ${N}.`, (p * N) / 100, {
          hint: { 1: 'Divide by 100.', 10: 'Divide by 10.', 20: 'Find 10%, then double it.', 25: 'Divide by 4 (a quarter).', 50: 'Halve it.', 75: 'Find a quarter, then times 3.' }[p],
          explain: `${p}% of ${N} = ${(p * N) / 100}.`,
        });
      }
      const p = pick([10, 25, 50, 75, 20]), whole = p === 75 || p === 25 ? rand(2, 20) * 4 : rand(2, 30) * 10;
      const part = (p * whole) / 100;
      return num(`<b>${p}%</b> of a number is ${part}. What is the number (100%)?`, whole, {
        hint: p === 75 ? `Find 25% first (${part} ÷ 3).` : `How many lots of ${p}% make 100%?`,
        explain: p === 75 ? `25% = ${part} ÷ 3 = ${part / 3}. 100% = ${part / 3} × 4 = ${whole}.` : `100% = ${part} × ${100 / p} = ${whole}.`,
      });
    },
  },
  {
    id: 'y6-money', unit: 'y7r', strand: 'Number', icon: '💵', title: 'Money: change & discounts',
    curriculum: 'Y6: % discounts; total cost and change',
    gen(d) {
      if (Math.random() < 0.5) {
        const items = [['a pie', 450, 650], ['a drink', 220, 380], ['a bag of chips', 250, 450], ['an ice block', 150, 300], ['some sushi', 600, 1200], ['a book', 1200, 2500]];
        const k = d === 1 ? 2 : 3;
        const chosen = shuffle(items).slice(0, k).map(([n, lo, hi]) => [n, rand(lo / 5, hi / 5) * 5]);
        const total = chosen.reduce((a, [, c]) => a + c, 0);
        const note = [1000, 2000, 5000].find((x) => x > total);
        return num(`You buy ${chosen.map(([n, c]) => `${n} (${money(c / 100)})`).join(', ')} and pay with a ${money(note / 100).replace('.00', '')} note. How much change?`, (note - total) / 100, {
          pre: '$', hint: 'Add up the cost, then subtract from the note.', explain: `Total ${money(total / 100)}. ${money(note / 100)} − ${money(total / 100)} = ${money((note - total) / 100)}.`,
        });
      }
      const p = pick([10, 25, 50, 20]);
      const price = p === 25 ? rand(3, 30) * 4 : rand(2, 30) * 10;
      const ans = price - (price * p) / 100;
      return num(`A jacket costs <b>${money(price)}</b>. It’s <b>${p}% off</b>. What is the sale price?`, ans, {
        pre: '$', hint: `Find ${p}% of ${price}, then take it away.`, explain: `${p}% of ${price} = ${(price * p) / 100}. ${price} − ${(price * p) / 100} = ${ans}.`,
      });
    },
  },
  {
    id: 'y6-alg', unit: 'y7r', strand: 'Algebra', icon: '⚖️', title: 'Missing numbers', placement: true,
    curriculum: 'Y6: open number sentences, balance, true/false with inequalities',
    gen(d) {
      const t = pick(d === 1 ? ['mx', 'div'] : ['mx', 'div', 'br', 'tf']);
      if (t === 'mx') { const x = rand(2, 12), a = rand(2, 9), b = rand(1, 20); return num('What number goes in the box?', x, { big: `${a} × □ + ${b} = ${a * x + b}`, hint: `Undo the + ${b} first: ${a * x + b} − ${b}.`, explain: `${a * x + b} − ${b} = ${a * x}. ${a * x} ÷ ${a} = ${x}.` }); }
      if (t === 'div') { const x = rand(2, 9), q = rand(2, 9), b = rand(1, 15); return num('What number goes in the box?', x, { big: `${x * q} ÷ □ + ${b} = ${q + b}`, hint: `${x * q} ÷ □ must equal ${q}.`, explain: `${q + b} − ${b} = ${q}. ${x * q} ÷ ${q} = ${x}.` }); }
      if (t === 'br') { const x = rand(16, 40), a = rand(3, 15), m = rand(2, 5); return num('What number goes in the box?', x, { big: `(□ − ${a}) × ${m} = ${(x - a) * m}`, hint: `First: ${(x - a) * m} ÷ ${m}.`, explain: `${(x - a) * m} ÷ ${m} = ${x - a}. ${x - a} + ${a} = ${x}.` }); }
      const a = rand(3, 9), b = rand(3, 9), c = rand(2, 9);
      const L = a * b, Rv = a * c + rand(-3, 3) + (Math.random() < 0.5 ? L - a * c : 0);
      const sym = pick(['<', '>', '≤', '≥', '=']);
      const truth = { '<': L < Rv, '>': L > Rv, '≤': L <= Rv, '≥': L >= Rv, '=': L === Rv }[sym];
      return mc(`True or false?<span class="big">${a} × ${b} ${sym} ${Rv}</span>`, truth ? 'True' : 'False', [truth ? 'False' : 'True'], { n: 2, explain: `${a} × ${b} = ${L}. Is ${L} ${sym} ${Rv}? ${truth ? 'Yes' : 'No'}.` });
    },
  },
  {
    id: 'y6-pattern', unit: 'y7r', strand: 'Algebra', icon: '🧩', title: 'Growing patterns',
    curriculum: 'Y6: describe pattern rules; predict terms; tables',
    gen(d) {
      const a = rand(1, 9), s = rand(2, d === 1 ? 5 : 9) + (d === 3 ? 0.5 * rand(0, 1) : 0);
      const seq = [0, 1, 2, 3].map((i) => r(a + i * s));
      const t = pick(d === 1 ? ['next'] : ['next', 'nth', 'match']);
      if (t === 'next') return num('What comes next?', r(a + 4 * s), { big: seq.join(', ') + ', ?', hint: 'What is added each time?', explain: `The pattern adds ${s} each time: ${seq[3]} + ${s} = ${r(a + 4 * s)}.` });
      if (t === 'nth') { const n = rand(8, 15); return num(`In the pattern <b>${seq.join(', ')}, …</b> what is term number ${n}?`, r(a + (n - 1) * s), { hint: `From term 1 you add ${s} a total of ${n - 1} times.`, explain: `${a} + ${n - 1} × ${s} = ${r(a + (n - 1) * s)}.` }); }
      const n = rand(6, 15);
      return num(`Matchstick squares in a row: 1 square uses 4 sticks, 2 squares use 7, 3 squares use 10. How many sticks for <b>${n}</b> squares?`, 3 * n + 1, { hint: 'Each new square adds 3 sticks.', explain: `4 + 3 × ${n - 1} = ${3 * n + 1}. (Rule: 3n + 1.)` });
    },
  },
  {
    id: 'y6-measure', unit: 'y7r', strand: 'Measurement', icon: '📏', title: 'Converting units', placement: true,
    curriculum: 'Y6: m/cm, kg/g, L/mL, km/m with decimals',
    gen(d) {
      const C = [['m', 'cm', 100], ['km', 'm', 1000], ['kg', 'g', 1000], ['L', 'mL', 1000], ['cm', 'mm', 10]];
      const [big, small, f] = pick(C);
      if (d >= 2 && Math.random() < 0.4) {
        const w = rand(1, 12), part = rand(1, f - 1);
        return num(`Write <b>${w} ${big} ${part} ${small}</b> in ${big}.`, r(w + part / f), { unit: big, hint: `${part} ${small} = ${part}/${f} of a ${big}.`, explain: `${part} ${small} = ${r(part / f)} ${big}, so ${r(w + part / f)} ${big}.` });
      }
      const x = d === 1 ? rand(2, 20) : r(rand(105, 9999) / 100);
      if (Math.random() < 0.5) return num(`${x} ${big} = ? ${small}`, r(x * f), { unit: small, hint: `1 ${big} = ${f} ${small}. Multiply by ${f}.`, explain: `${x} × ${f} = ${r(x * f)} ${small}.` });
      const y = d === 1 ? rand(2, 9) * f : rand(101, 9999);
      return num(`${fmt(y)} ${small} = ? ${big}`, r(y / f), { unit: big, hint: `Divide by ${f}.`, explain: `${fmt(y)} ÷ ${f} = ${r(y / f)} ${big}.` });
    },
  },
  {
    id: 'y6-time', unit: 'y7r', strand: 'Measurement', icon: '⏰', title: 'Time',
    curriculum: 'Y6: 12↔24-hour time, elapsed time, convert units of time',
    gen(d) {
      const t = pick(['24', 'elapsed', 'conv']);
      if (t === '24') {
        const hh = rand(1, 11), mm = pick([5, 15, 20, 30, 45, 50]), pm = Math.random() < 0.7;
        const ans = `${String(pm ? hh + 12 : hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
        const alt = [`${String(pm ? hh : hh + 12).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, `${String(pm ? hh + 10 : hh + 2).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, `${hh}:${String(mm).padStart(2, '0')}`];
        return mc(`Write <b>${hh}:${String(mm).padStart(2, '0')} ${pm ? 'pm' : 'am'}</b> in 24-hour time.`, ans, alt, { explain: pm ? `pm times add 12 hours: ${hh} + 12 = ${hh + 12}.` : 'Morning times stay the same, with a leading 0.' });
      }
      if (t === 'elapsed') {
        const h1 = rand(8, 15), m1 = rand(0, 11) * 5, dur = d === 1 ? rand(2, 11) * 5 : rand(7, 30) * 5;
        const end = h1 * 60 + m1 + dur;
        const f12 = (mins) => { const h = Math.floor(mins / 60), m = mins % 60; return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'pm' : 'am'}`; };
        return num(`A movie starts at <b>${f12(h1 * 60 + m1)}</b> and ends at <b>${f12(end)}</b>. How many minutes long is it?`, dur, { unit: 'min', hint: 'Count up to the next o’clock, then on to the end.', explain: `From ${f12(h1 * 60 + m1)} to ${f12(end)} is ${Math.floor(dur / 60) ? Math.floor(dur / 60) + ' h ' : ''}${dur % 60} min = ${dur} min.` });
      }
      const c = pick([['hours', 'minutes', 60], ['minutes', 'seconds', 60], ['days', 'hours', 24]]);
      const x = d === 1 ? rand(2, 6) : rand(2, 9) + 0.5;
      if (Math.random() < 0.5 && d >= 2) {
        const big = rand(2, 5), rest = rand(5, 55);
        return num(`How many ${c[1]} is <b>${big} ${c[0]} ${rest} ${c[1]}</b>?`, big * c[2] + rest, { unit: c[1], hint: `1 ${c[0].slice(0, -1)} = ${c[2]} ${c[1]}.`, explain: `${big} × ${c[2]} + ${rest} = ${big * c[2] + rest}.` });
      }
      return num(`${x} ${c[0]} = ? ${c[1]}`, x * c[2], { unit: c[1], hint: `1 ${c[0].slice(0, -1)} = ${c[2]} ${c[1]}.`, explain: `${x} × ${c[2]} = ${x * c[2]}.` });
    },
  },
  {
    id: 'y6-area', unit: 'y7r', strand: 'Measurement', icon: '📐', title: 'Area & volume',
    curriculum: 'Y6: area of rectangles and right-angled triangles; volume of boxes',
    gen(d) {
      const t = pick(d === 1 ? ['rect', 'box'] : ['rect', 'tri', 'box', 'perim']);
      if (t === 'rect') { const w = rand(3, 15), h = rand(2, 12); return num('Find the <b>area</b> of the rectangle.', w * h, { unit: 'cm²', visual: V.rect(`${w} cm`, `${h} cm`), hint: 'Area = length × width.', explain: `${w} × ${h} = ${w * h} cm².` }); }
      if (t === 'tri') { const b = rand(2, 9) * 2, h = rand(3, 12); return num('Find the <b>area</b> of the right-angled triangle.', (b * h) / 2, { unit: 'cm²', visual: V.rightTri(`${b} cm`, `${h} cm`), hint: 'It’s half of a rectangle.', explain: `${b} × ${h} = ${b * h}, half is ${(b * h) / 2} cm².` }); }
      if (t === 'perim') { const w = rand(3, 15), h = rand(2, 12); return num('Find the <b>perimeter</b> of the rectangle.', 2 * (w + h), { unit: 'cm', visual: V.rect(`${w} cm`, `${h} cm`), hint: 'Add all four sides.', explain: `${w} + ${h} + ${w} + ${h} = ${2 * (w + h)} cm.` }); }
      const l = rand(2, 10), w = rand(2, 6), h = rand(2, 8);
      return num('Find the <b>volume</b> of the box.', l * w * h, { unit: 'cm³', visual: V.box(`${l} cm`, `${w} cm`, `${h} cm`), hint: 'Volume = length × width × height.', explain: `${l} × ${w} × ${h} = ${l * w * h} cm³.` });
    },
  },
  {
    id: 'y6-angles', unit: 'y7r', strand: 'Geometry', icon: '📐', title: 'Angles', placement: true,
    curriculum: 'Y6: angles on a line, at a point, vertically opposite; triangle and quadrilateral sums',
    gen(d) {
      const t = pick(d === 1 ? ['line', 'classify'] : ['line', 'point', 'tri', 'quad', 'classify']);
      if (t === 'line') { const a = rand(25, 155); return num(`Find the missing angle <b>x</b>.`, 180 - a, { unit: deg, visual: V.straightLine(a, `${a}°`, 'x'), hint: 'Angles on a straight line add to 180°.', explain: `180 − ${a} = ${180 - a}°.` }); }
      if (t === 'point') { const a = rand(70, 140), b = rand(60, 120); return num('Find the missing angle <b>x</b>.', 360 - a - b, { unit: deg, visual: V.aroundPoint([[a, `${a}°`], [b, `${b}°`], [360 - a - b, 'x']]), hint: 'Angles around a point add to 360°.', explain: `360 − ${a} − ${b} = ${360 - a - b}°.` }); }
      if (t === 'tri') { const A = rand(35, 80), B = rand(35, 80); return num('Find the missing angle <b>x</b> in the triangle.', 180 - A - B, { unit: deg, visual: V.triangle(A, B, `${A}°`, `${B}°`, 'x'), hint: 'Angles in a triangle add to 180°.', explain: `180 − ${A} − ${B} = ${180 - A - B}°.` }); }
      if (t === 'quad') { const a = rand(70, 110), b = rand(70, 110), c = rand(60, 120); return num(`A quadrilateral has angles ${a}°, ${b}° and ${c}°. What is the fourth angle?`, 360 - a - b - c, { unit: deg, hint: 'Angles in a quadrilateral add to 360°.', explain: `360 − ${a} − ${b} − ${c} = ${360 - a - b - c}°.` }); }
      const types = [['acute', 10, 89], ['obtuse', 91, 179], ['reflex', 181, 359]];
      const [nm, lo, hi] = pick(types);
      const a = rand(lo, hi);
      return mc(`What type of angle is <b>${a}°</b>?`, nm, ['acute', 'right', 'obtuse', 'reflex', 'straight'].filter((x) => x !== nm), { explain: 'Acute < 90°, right = 90°, obtuse 90–180°, straight = 180°, reflex > 180°.' });
    },
  },
  {
    id: 'y6-shapes', unit: 'y7r', strand: 'Geometry', icon: '🔷', title: 'Shapes & symmetry',
    curriculum: 'Y6: classify triangles and quadrilaterals; rotational symmetry; prisms and pyramids',
    gen() {
      const t = pick(['tri', 'quad', 'sym', 'solid']);
      if (t === 'tri') {
        const opts = [['equilateral', 'all three sides equal'], ['isosceles', 'two sides equal (e.g. 5 cm, 5 cm, 8 cm)'], ['scalene', 'sides 4 cm, 6 cm and 7 cm'], ['right-angled', 'one angle is exactly 90° and the other sides differ']];
        const [nm, desc] = pick(opts);
        return mc(`A triangle has ${desc}. What type is it?`, nm, opts.map((o) => o[0]).filter((x) => x !== nm), { explain: 'Equilateral: 3 equal sides. Isosceles: 2 equal sides. Scalene: no equal sides. Right-angled: has a 90° angle.' });
      }
      if (t === 'quad') {
        const facts = [['Every square is a rhombus.', 'True'], ['Every rhombus is a square.', 'False'], ['Every rectangle is a parallelogram.', 'True'], ['A kite has two pairs of parallel sides.', 'False'], ['A trapezium has at least one pair of parallel sides.', 'True'], ['Every parallelogram is a rectangle.', 'False'], ['A square is a special rectangle.', 'True']];
        const [s, a] = pick(facts);
        return mc(`True or false? <b>${s}</b>`, a, [a === 'True' ? 'False' : 'True'], { n: 2, explain: 'A square has all the properties of a rectangle and a rhombus. Not the other way round.' });
      }
      if (t === 'sym') {
        const [nm, n] = pick([['regular hexagon', 6], ['square', 4], ['equilateral triangle', 3], ['regular pentagon', 5], ['rectangle', 2], ['parallelogram', 2], ['regular octagon', 8]]);
        const an = /^[aeiou]/.test(nm) ? 'an' : 'a';
        return num(`What is the <b>order of rotational symmetry</b> of ${an} ${nm}?`, n, { hint: 'How many times does it look the same in one full turn?', explain: `It looks the same ${n} times in a full turn.` });
      }
      const solids = [['triangular prism', 5, 9, 6], ['square-based pyramid', 5, 8, 5], ['cube', 6, 12, 8], ['triangular pyramid', 4, 6, 4], ['pentagonal prism', 7, 15, 10]];
      const [nm, f, e, v] = pick(solids);
      const which = pick([['faces', f], ['edges', e], ['vertices (corners)', v]]);
      return num(`How many <b>${which[0]}</b> does a ${nm} have?`, which[1], { hint: 'Picture it, or sketch it.', explain: `A ${nm} has ${f} faces, ${e} edges and ${v} vertices.` });
    },
  },
  {
    id: 'y6-stats', unit: 'y7r', strand: 'Statistics', icon: '📊', title: 'Mean & range', placement: true,
    curriculum: 'Y6: calculate the mean and range',
    gen(d) {
      const n = d === 1 ? 4 : 5 + rand(0, 1);
      const mean = rand(4, 20);
      let vals = Array.from({ length: n - 1 }, () => mean + rand(-4, 4));
      const last = mean * n - vals.reduce((a, b) => a + b, 0);
      if (last < 0) return this.gen(d);
      vals.push(last);
      vals = shuffle(vals);
      const ctx = pick(['goals scored in netball games', 'books read each month', 'hours of sleep', 'points scored']);
      if (Math.random() < 0.5) return num(`Find the <b>mean</b> of these ${ctx}:`, mean, { big: vals.join(', '), hint: 'Add them up, then divide by how many there are.', explain: `Total ${vals.reduce((a, b) => a + b, 0)} ÷ ${n} = ${mean}.` });
      const rg = Math.max(...vals) - Math.min(...vals);
      return num(`Find the <b>range</b> of these ${ctx}:`, rg, { big: vals.join(', '), hint: 'Biggest minus smallest.', explain: `${Math.max(...vals)} − ${Math.min(...vals)} = ${rg}.` });
    },
  },
  {
    id: 'y6-prob', unit: 'y7r', strand: 'Probability', icon: '🎲', title: 'Probability',
    curriculum: 'Y6: sample space; probability as a fraction; complements',
    gen(d) {
      const t = pick(['die', 'bag', 'comp', 'words']);
      if (t === 'die') {
        const ev = pick([['a 5', 1], ['an even number', 3], ['a number greater than 4', 2], ['a number less than 3', 2], ['a multiple of 3', 2], ['a prime number', 3]]);
        return frac(`You roll a normal dice (1–6). What is the probability of rolling <b>${ev[0]}</b>?`, ev[1], 6, { hint: 'Count the outcomes that work, out of 6.', explain: `${ev[1]} out of 6 = ${Fs(ev[1], 6)}.` });
      }
      if (t === 'bag') {
        const rd = rand(1, 6), bl = rand(1, 6), gr = rand(1, 5), tot = rd + bl + gr;
        return frac(`A bag has ${rd} red, ${bl} blue and ${gr} green marbles. What is the probability of <b>not</b> picking blue?`, rd + gr, tot, { hint: 'Count everything that isn’t blue.', explain: `${rd + gr} not blue out of ${tot} = ${Fs(rd + gr, tot)}.` });
      }
      if (t === 'comp') {
        const p = rand(5, 95) / 100;
        return num(`The chance of rain tomorrow is <b>${p}</b>. What is the chance of <b>no</b> rain?`, r(1 - p), { hint: 'All the probabilities add to 1.', explain: `1 − ${p} = ${r(1 - p)}.` });
      }
      const items = [['Rolling a 7 on a normal dice', 'impossible'], ['Rolling a number less than 7 on a dice', 'certain'], ['Flipping heads on a coin', 'even chance'], ['Rolling a 6 on a dice', 'unlikely'], ['Rolling a number bigger than 1 on a dice', 'likely']];
      const [s, a] = pick(items);
      return mc(`How likely is it? <b>${s}</b>`, a, ['impossible', 'unlikely', 'even chance', 'likely', 'certain'].filter((x) => x !== a), { explain: `That one is ${a}.` });
    },
  },
];
