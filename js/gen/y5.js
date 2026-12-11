// Stage 0: Year 5, covering Year 5 content (NZC Phase 2, Year 5): the base that Year 6 builds on.
// Each skill names the Year 6 skill it leads into (feeds). If the placement check shows a gap in that
// Year 6 skill, the app suggests the Year 5 skill first.
import { rand, pick, shuffle, fmt, r, gcd, name } from '../util.js';
import { num, mc, frac, F, Fs, money, steps } from './q.js';
import * as V from '../visuals.js';

const PLACE_NAMES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands'];
const ROUND_TO = [[10, 'ten'], [100, 'hundred'], [1000, 'thousand'], [10000, 'ten thousand'], [100000, 'hundred thousand']];
const dp2 = (x) => x.toFixed(2);

export default [
  {
    id: 'y5-place', unit: 'y5', strand: 'Number', icon: '🔢', title: 'Numbers to a million', feeds: 'y6-place',
    curriculum: 'Y5: read, order and round whole numbers up to 1,000,000',
    gen(d) {
      const t = pick(['value', 'round', 'order', 'count']);
      if (t === 'value') {
        const len = [4, 5, 6][d - 1];
        const ds = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, len);
        const N = Number(ds.join(''));
        const pos = rand(1, len - 1);
        const digit = ds[len - 1 - pos];
        return num(`What is the <b>value</b> of the ${digit} in <b>${fmt(N)}</b>?`, digit * 10 ** pos, {
          hint: 'Count places from the right: ones, tens, hundreds, thousands…',
          explain: `The ${digit} is in the ${PLACE_NAMES[pos]} place, so it is worth ${fmt(digit * 10 ** pos)}.`,
        });
      }
      if (t === 'round') {
        const digits = [4, 5, 6][d - 1];
        const N = rand(10 ** (digits - 1), 10 ** digits - 1);
        const [p, label] = pick(ROUND_TO.filter(([x]) => x < 10 ** (digits - 1)).slice(-3));
        const ans = Math.round(N / p) * p, lo = Math.floor(N / p) * p;
        return num(`Round <b>${fmt(N)}</b> to the nearest ${label}.`, ans, {
          hint: `Find the ${label}s digit, then look at the digit to its right. 5 or more rounds up.`,
          explain: `${fmt(N)} is between ${fmt(lo)} and ${fmt(lo + p)}. It is closer to ${fmt(ans)}.`,
        });
      }
      if (t === 'order') {
        // Same digits in different orders, so she has to compare place by place.
        const ds = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, d + 3);
        const set = new Set();
        while (set.size < 4) set.add(Number(shuffle(ds).join('')));
        const nums = [...set], big = Math.max(...nums);
        return mc(`Which number is the <b>largest</b>?`, fmt(big), nums.filter((x) => x !== big).map(fmt), {
          explain: `Compare from the left. The first place where they differ decides it: ${fmt(big)} is largest.`,
        });
      }
      const step = pick([1000, 10000, 100000].slice(0, d));
      const start = rand(1, 89) * 1000 + rand(0, 9) * 100 + rand(0, 9) * 10;
      const n = rand(2, 4);
      const back = d > 1 && Math.random() < 0.5 && start > n * step;
      const ans = back ? start - n * step : start + n * step;
      return num(`Start at <b>${fmt(start)}</b>. Count ${back ? 'back' : 'on'} in ${fmt(step)}s, ${n} times. Where do you land?`, ans, {
        hint: `Only the ${step === 1000 ? 'thousands' : step === 10000 ? 'ten thousands' : 'hundred thousands'} digit changes (unless it rolls over).`,
        explain: `${fmt(start)} ${back ? '−' : '+'} ${n} × ${fmt(step)} = ${fmt(ans)}.`,
      });
    },
  },
  {
    id: 'y5-neg', unit: 'y5', strand: 'Number', icon: '🧊', title: 'Below zero', feeds: 'y6-neg',
    curriculum: 'Y5: count back through 0 into negative numbers; negative numbers in context',
    gen(d) {
      const t = pick(d === 1 ? ['line', 'count', 'smaller'] : ['line', 'count', 'smaller', 'temp', 'temp']);
      if (t === 'line') {
        const v = -rand(1, 5);
        return num('What number is at the <b>?</b> on the number line?', v, {
          visual: V.numberLine(-6, 4, v), hint: 'Numbers left of 0 are negative.',
          explain: `It is ${Math.abs(v)} steps left of 0, so it is −${Math.abs(v)}.`,
        });
      }
      if (t === 'count') {
        const start = rand(1, 5), n = start + rand(1, 3 + d);
        return num(`Start at <b>${start}</b> and count back <b>${n}</b> steps. Where do you land?`, start - n, {
          hint: `Count back to 0 first (${start} steps), then keep going.`,
          explain: `${start} steps gets you to 0. ${n - start} more takes you to −${n - start}.`,
        });
      }
      if (t === 'smaller') {
        const [a, b] = shuffle([-rand(1, 4), -rand(5, 10)]);
        const small = Math.min(a, b);
        return mc(`Which is <b>smaller</b>?`, `−${-small}`, [`−${-Math.max(a, b)}`], {
          explain: `−${-small} is further left of 0 on the number line, so it is smaller.`,
        });
      }
      const now = rand(1, 6), drop = now + rand(1, 3 + d);
      return num(`It is <b>${now} °C</b>. The temperature drops by <b>${drop} degrees</b>. What is it now?`, now - drop, {
        unit: '°C', hint: `Drop ${now} degrees to get to 0, then keep going.`,
        explain: `${now} − ${drop} = −${drop - now} °C.`,
      });
    },
  },
  {
    id: 'y5-addsub', unit: 'y5', strand: 'Number', icon: '➕', title: 'Add & subtract big numbers', feeds: 'y6-place',
    curriculum: 'Y5: add and subtract increasingly large whole numbers',
    gen(d) {
      const digits = [3, 4, 5][d - 1];
      const a = rand(10 ** (digits - 1), 10 ** digits - 1), b = rand(10 ** (digits - 1), 10 ** digits - 1);
      if (Math.random() < 0.5) {
        return num('Work out the answer:', a + b, { big: `${fmt(a)} + ${fmt(b)} =`, hint: 'Line up the places. Add the ones first and carry when you make 10.', explain: `${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}.` });
      }
      if (d === 3 && Math.random() < 0.4) {
        const big = rand(2, 9) * 10000 + rand(0, 9), small = rand(10000, big - 1000);
        return num('Work out the answer:', big - small, { big: `${fmt(big)} − ${fmt(small)} =`, hint: 'Lots of zeros? Count up from the smaller number instead.', explain: `Count up from ${fmt(small)} to ${fmt(big)}: the gap is ${fmt(big - small)}.` });
      }
      const [x, y] = a > b ? [a, b] : [b, a];
      return num('Work out the answer:', x - y, { big: `${fmt(x)} − ${fmt(y)} =`, hint: 'Line up the places. Subtract the ones first; trade from the next place if you need to.', explain: `${fmt(x)} − ${fmt(y)} = ${fmt(x - y)}. Check: ${fmt(x - y)} + ${fmt(y)} = ${fmt(x)}.` });
    },
  },
  {
    id: 'y5-tables', unit: 'y5', strand: 'Number', icon: '🎹', title: 'Times tables to 12', feeds: 'y6-multdiv',
    curriculum: 'Y5: recall × and ÷ facts for the 2s to 12s; count in 11s and 12s',
    gen(d) {
      const t = pick(['mul', 'div', 'missing', 'count']);
      const a = d === 1 ? pick([11, 12, 6, 7, 8, 9]) : pick([6, 7, 8, 9, 11, 12]), b = rand(2, 12);
      if (t === 'mul') return num('Quick! What is…', a * b, { big: `${b} × ${a} =`, hint: a === 11 ? '× 10, then add one more lot.' : a === 12 ? '× 10, then add two more lots.' : `Use a fact you know nearby, like ${b} × ${a === 9 ? 10 : 5}.`, explain: `${b} × ${a} = ${a * b}.` });
      if (t === 'div') return num('Quick! What is…', b, { big: `${a * b} ÷ ${a} =`, hint: `Think: what times ${a} makes ${a * b}?`, explain: `${b} × ${a} = ${a * b}, so ${a * b} ÷ ${a} = ${b}.` });
      if (t === 'missing') return num('Find the missing number:', b, { big: `☐ × ${a} = ${a * b}`, hint: `Count in ${a}s, or think ${a * b} ÷ ${a}.`, explain: `${b} × ${a} = ${a * b}.` });
      const s = pick([11, 12]), k = rand(2, 8), back = d > 1 && Math.random() < 0.5;
      const seq = Array.from({ length: 4 }, (_, i) => s * (back ? 12 - k - i + 2 : k + i));
      return num(`Count in ${s}s. What comes next?`, back ? seq[3] - s : seq[3] + s, { big: `${seq.join(', ')}, ☐`, hint: back ? `Take away ${s} each time.` : `Add ${s} each time.`, explain: `${seq[3]} ${back ? '−' : '+'} ${s} = ${back ? seq[3] - s : seq[3] + s}.` });
    },
  },
  {
    id: 'y5-mult', unit: 'y5', strand: 'Number', icon: '✖️', title: 'Multiplying bigger numbers', feeds: 'y6-multdiv',
    curriculum: 'Y5: multiply 3–4 digit numbers by 1 digit and 2 digits by 2 digits; mental strategies',
    gen(d) {
      const t = pick(d === 1 ? ['by1', 'by1', 'mental'] : d === 2 ? ['by1', 'by2', 'mental'] : ['by1', 'by2', 'by2', 'mental']);
      if (t === 'by1') {
        const a = rand(d === 1 ? 100 : 1000, d === 1 ? 999 : 9999), b = rand(3, 9);
        return num('Work out the answer:', a * b, { big: `${fmt(a)} × ${b} =`, hint: `Split it up: ${fmt(a)} = ${String(a).split('').map((c, i, arr) => c + '0'.repeat(arr.length - 1 - i)).filter((x) => !/^0/.test(x)).join(' + ')}. Multiply each part by ${b}.`, explain: `${fmt(a)} × ${b} = ${fmt(a * b)}.` });
      }
      if (t === 'by2') {
        const a = rand(12, 49), b = rand(12, 39);
        const t1 = a * Math.floor(b / 10) * 10, t2 = a * (b % 10);
        return num('Work out the answer:', a * b, { big: `${a} × ${b} =`, hint: `Split ${b} into ${Math.floor(b / 10) * 10} + ${b % 10}.`, explain: `${a} × ${Math.floor(b / 10) * 10} = ${fmt(t1)}, ${a} × ${b % 10} = ${t2}. Add: ${fmt(t1 + t2)}.` });
      }
      const [x, y, why] = pick([[16, 25, '16 × 25 = 4 × 4 × 25 = 4 × 100'], [24, 25, '24 × 25 = 6 × 4 × 25 = 6 × 100'], [12, 50, '12 × 50 = 6 × 2 × 50 = 6 × 100'], [18, 5, '18 × 5 = 9 × 2 × 5 = 9 × 10'], [14, 5, '14 × 5 = 7 × 10'], [32, 25, '32 × 25 = 8 × 4 × 25 = 8 × 100'], [44, 25, '44 × 25 = 11 × 4 × 25 = 11 × 100'], [36, 5, '36 × 5 = 18 × 10'], [28, 50, '28 × 50 = 14 × 100']]);
      return num('Do this one in your head:', x * y, { big: `${x} × ${y} =`, hint: y === 25 ? 'Four 25s make 100. Look for a 4 hiding in the other number.' : 'Two 5s make 10 and two 50s make 100. Halve one number, double the other.', explain: `${why} = ${fmt(x * y)}.` });
    },
  },
  {
    id: 'y5-div', unit: 'y5', strand: 'Number', icon: '➗', title: 'Division & remainders', feeds: 'y6-multdiv',
    curriculum: 'Y5: divide up to 4-digit numbers by 1 digit, with remainders; interpret remainders',
    gen(d) {
      const t = pick(d === 1 ? ['exact', 'rem'] : ['exact', 'rem', 'context', 'share']);
      const b = rand(3, 9);
      if (t === 'exact') {
        const q = rand(d === 1 ? 12 : 105, d === 1 ? 99 : 999);
        return num('Work out the answer:', q, { big: `${fmt(q * b)} ÷ ${b} =`, hint: `How many ${b}s fit into each part? Start from the left.`, explain: `${fmt(q)} × ${b} = ${fmt(q * b)}, so the answer is ${fmt(q)}.` });
      }
      if (t === 'rem') {
        const q = rand(d === 1 ? 11 : 60, d === 1 ? 40 : 400), rem = rand(1, b - 1), n = q * b + rem;
        return num(`<b>${fmt(n)} ÷ ${b}</b> = ${fmt(q)} remainder ☐`, rem, { hint: `Work out ${fmt(q)} × ${b}, then see what is left over.`, explain: `${fmt(q)} × ${b} = ${fmt(q * b)}. ${fmt(n)} − ${fmt(q * b)} = ${rem} left over.` });
      }
      if (t === 'context') {
        const per = pick([4, 6, 8]), n = per * rand(5, 12) + rand(1, per - 1);
        const up = Math.random() < 0.5;
        const ans = up ? Math.ceil(n / per) : Math.floor(n / per);
        return num(up ? `<b>${n}</b> kids are going on a trip. Each car takes <b>${per}</b> kids. How many cars are needed?` : `You have <b>${n}</b> eggs. An egg box holds <b>${per}</b>. How many <b>full</b> boxes can you make?`, ans, {
          hint: up ? 'Nobody gets left behind! Think about the leftover kids.' : 'Leftover eggs don’t make a full box.',
          explain: `${n} ÷ ${per} = ${Math.floor(n / per)} remainder ${n % per}. ${up ? `The ${n % per} extra kids need one more car: ${ans}.` : `So ${ans} full boxes.`}`,
        });
      }
      const people = pick([2, 4, 5]), whole = rand(3, 9) * 1;
      const n = whole * people + rand(1, people - 1);
      const w = Math.floor(n / people), rem = n % people;
      return mc(`<b>${n}</b> pizzas are shared equally between <b>${people}</b> people. How much does each person get?`, `${w} ${F(rem, people)}`, [`${w} r ${rem}`, `${w}`, `${w + 1}`, `${w} ${F(1, rem + people)}`], {
        explain: `${n} ÷ ${people} = ${w} remainder ${rem}. The ${rem} leftover pizza${rem > 1 ? 's are' : ' is'} cut up too, so each gets ${w} and ${rem}/${people}.`,
      });
    },
  },
  {
    id: 'y5-factors', unit: 'y5', strand: 'Number', icon: '🧱', title: 'Factors & multiples', feeds: 'y6-sqcube',
    curriculum: 'Y5: factors and factor pairs; multiples',
    gen(d) {
      const t = pick(['isfactor', 'pair', 'multiple', 'count']);
      if (t === 'isfactor') {
        const f = rand(3, 9), yes = Math.random() < 0.5;
        const n = yes ? f * rand(4, 12) : f * rand(4, 11) + rand(1, f - 1);
        return mc(`Is <b>${f}</b> a factor of <b>${n}</b>?`, yes ? 'Yes' : 'No', [yes ? 'No' : 'Yes'], { explain: yes ? `${n} ÷ ${f} = ${n / f} exactly, so yes.` : `${n} ÷ ${f} leaves a remainder of ${n % f}, so no.` });
      }
      if (t === 'pair') {
        const a = rand(2, 10), b = rand(2, 10);
        return num(`<b>${a}</b> and ☐ are a factor pair of <b>${a * b}</b>.`, b, { hint: `${a} × ☐ = ${a * b}`, explain: `${a} × ${b} = ${a * b}.` });
      }
      if (t === 'multiple') {
        const m = rand(3, 12);
        const good = m * rand(3, 9);
        const bad = [good + 1, good + rand(2, m - 1), good - 1].filter((x) => x % m !== 0);
        return mc(`Which number is a <b>multiple of ${m}</b>?`, good, bad, { explain: `${good} = ${m} × ${good / m}.` });
      }
      const n = pick(d === 1 ? [12, 16, 20, 18] : [24, 36, 30, 40, 48, 60]);
      const fs = []; for (let i = 1; i <= n; i++) if (n % i === 0) fs.push(i);
      const pairs = fs.filter((x) => x * x <= n).map((x) => `${x} × ${n / x}`);
      return num(`How many <b>factors</b> does <b>${n}</b> have?`, fs.length, { hint: 'Find factor pairs: 1 × ?, 2 × ?, 3 × ?… stop when they meet.', explain: `Pairs: ${pairs.join(', ')}. Factors: ${fs.join(', ')}. That is ${fs.length}.` });
    },
  },
  {
    id: 'y5-dec', unit: 'y5', strand: 'Number', icon: '🔍', title: 'Tenths & hundredths', feeds: 'y6-dec',
    curriculum: 'Y5: decimals to two places; compare and order; × and ÷ by 10 and 100',
    gen(d) {
      const t = pick(d === 1 ? ['hundredths', 'compare', 'x10'] : ['hundredths', 'compare', 'compare', 'x10', 'div', 'round']);
      if (t === 'hundredths') {
        const n = rand(1, 99);
        const s = (n / 100).toFixed(2);
        return num(`<b>${s}</b> is how many <b>hundredths</b>?`, n, { big: `${s} = ${F('☐', 100)}`, hint: 'The second digit after the point is hundredths.', explain: `${s} = ${n}/100.` });
      }
      if (t === 'compare') {
        // the classic trap: 0.2 vs 0.15 (more digits isn't bigger)
        const w = rand(0, 5), a = rand(2, 8);
        const longWins = Math.random() < 0.4;
        const b = longWins ? a * 10 + rand(1, 9) : rand(10, a * 10 - 1);
        const x = `${w}.${a}`, y = `${w}.${String(b).padStart(2, '0')}`;
        const [win, lose] = longWins ? [y, x] : [x, y];
        return mc(`Which is <b>bigger</b>?`, win, [lose], { explain: `Write both with two decimal places: ${x} = ${w}.${a}0 and ${y}. Compare ${a}0 hundredths with ${b} hundredths, so ${win} is bigger.` });
      }
      if (t === 'x10') {
        const v = rand(101, 999) / 100, k = pick([10, 100]);
        return num('Work out the answer:', r(v * k), { big: `${dp2(v)} × ${k} =`, hint: `× ${k}: every digit moves ${k === 10 ? 'one place' : 'two places'} to the left.`, explain: `${dp2(v)} × ${k} = ${fmt(r(v * k))}.` });
      }
      if (t === 'div') {
        const v = rand(1, 99), k = pick([10, 100]);
        return num('Work out the answer:', r(v / k), { big: `${v} ÷ ${k} =`, hint: `÷ ${k}: every digit moves ${k === 10 ? 'one place' : 'two places'} to the right.`, explain: `${v} ÷ ${k} = ${fmt(r(v / k))}.` });
      }
      const v = rand(101, 999) / 100;
      return num(`Round <b>${dp2(v)}</b> to the nearest <b>whole number</b>.`, Math.round(v), { hint: 'Look at the tenths digit. 5 or more rounds up.', explain: `${dp2(v)} is between ${Math.floor(v)} and ${Math.floor(v) + 1}. It rounds to ${Math.round(v)}.` });
    },
  },
  {
    id: 'y5-decadd', unit: 'y5', strand: 'Number', icon: '🧾', title: 'Adding decimals', feeds: 'y6-decadd',
    curriculum: 'Y5: add and subtract decimals to two places',
    gen(d) {
      const a = rand(d === 1 ? 11 : 101, d === 3 ? 4999 : 999) / 100, b = rand(11, d === 3 ? 2999 : 499) / 100;
      const plus = Math.random() < 0.5;
      const [x, y] = plus || a >= b ? [a, b] : [b, a];
      const ans = r(plus ? x + y : x - y);
      return num('Work out the answer:', ans, { big: `${dp2(x)} ${plus ? '+' : '−'} ${dp2(y)} =`, hint: 'Line up the decimal points first.', explain: `${dp2(x)} ${plus ? '+' : '−'} ${dp2(y)} = ${dp2(ans)}.` });
    },
  },
  {
    id: 'y5-fdp', unit: 'y5', strand: 'Number', icon: '🔄', title: 'Halves, quarters & percents', feeds: 'y6-pct',
    curriculum: 'Y5: decimal equivalents of 1/2, 1/4, 3/4; 10%, 25%, 50% as fractions and decimals',
    gen() {
      const facts = [[1, 2, '0.5', 50], [1, 4, '0.25', 25], [3, 4, '0.75', 75], [1, 10, '0.1', 10]];
      const [n, dd, dec, pc] = pick(facts);
      const t = pick(['f2d', 'p2d', 'd2p', 'p2f']);
      const decs = ['0.5', '0.25', '0.75', '0.1', '0.4', '0.3', '0.04'].filter((x) => x !== dec);
      if (t === 'f2d') return mc(`What is ${F(n, dd)} as a <b>decimal</b>?`, dec, shuffle(decs), { explain: `${n}/${dd} = ${dec}.` });
      if (t === 'p2d') return mc(`What is <b>${pc}%</b> as a <b>decimal</b>?`, dec, shuffle(decs), { explain: `${pc}% means ${pc} out of 100 = ${dec}.` });
      if (t === 'd2p') return num(`<b>${dec}</b> is what <b>percentage</b>?`, pc, { unit: '%', hint: 'How many hundredths is it?', explain: `${dec} = ${pc}/100 = ${pc}%.` });
      const fr = facts.filter((f) => f[3] !== pc).map((f) => F(f[0], f[1]));
      return mc(`What is <b>${pc}%</b> as a <b>fraction</b>?`, F(n, dd), [...fr, F(pc, 10)], { explain: `${pc}% = ${pc}/100 = ${n}/${dd}.` });
    },
  },
  {
    id: 'y5-frac', unit: 'y5', strand: 'Number', icon: '🍕', title: 'Fraction families', feeds: 'y6-frac',
    curriculum: 'Y5: families of equivalent fractions; compare when one denominator is a multiple of the other; improper fractions',
    gen(d) {
      const t = pick(d === 1 ? ['equiv', 'compare'] : ['equiv', 'compare', 'improper']);
      if (t === 'equiv') {
        let a = rand(1, 4), b = rand(a + 1, 6);
        while (gcd(a, b) !== 1) b++;
        const k = rand(2, d === 1 ? 4 : 8);
        return num('Fill in the box to make the fractions equal:', a * k, { big: `${F(a, b)} = ${F('☐', b * k)}`, hint: `${b} was multiplied by ${k}. Do the same to the top.`, explain: `${a} × ${k} = ${a * k}, so ${a}/${b} = ${a * k}/${b * k}.` });
      }
      if (t === 'compare') {
        const b = pick([2, 3, 4, 5]), k = pick([2, 3]), big = b * k;
        let a = rand(1, b - 1), c = rand(1, big - 1);
        if (a * k === c) c = c === big - 1 ? c - 1 : c + 1;
        const ans = a * k > c ? F(a, b) : F(c, big);
        const other = a * k > c ? F(c, big) : F(a, b);
        return mc(`Which fraction is <b>bigger</b>?`, ans, [other], { explain: `${a}/${b} = ${a * k}/${big}. Compare ${a * k}/${big} with ${c}/${big}.` });
      }
      const dd = rand(2, 6), w = rand(1, 3), n = rand(1, dd - 1);
      return num(`Write <b>${w} ${F(n, dd)}</b> as an improper fraction. What is the top number?`, w * dd + n, { big: `${w} ${F(n, dd)} = ${F('☐', dd)}`, hint: `Each whole is ${dd}/${dd}. How many ${dd}ths in ${w} whole${w > 1 ? 's' : ''}?`, explain: `${w} × ${dd} = ${w * dd}, plus ${n} = ${w * dd + n}. So ${w * dd + n}/${dd}.` });
    },
  },
  {
    id: 'y5-fracadd', unit: 'y5', strand: 'Number', icon: '🥧', title: 'Adding related fractions', feeds: 'y6-fracadd',
    curriculum: 'Y5: add and subtract fractions where one denominator is a multiple of the other',
    gen(d) {
      if (d === 1) {
        const dd = rand(3, 9), a = rand(1, dd - 2), b = rand(1, dd - a - 1);
        return frac('Work out the answer:', a + b, dd, { big: `${F(a, dd)} + ${F(b, dd)} =`, hint: 'Same denominator: just add the tops.', explain: `${a} + ${b} = ${a + b}, so ${Fs(a + b, dd)}.` });
      }
      const b = pick([2, 3, 4, 5]), k = pick([2, 3]), big = b * k;
      let a = rand(1, b - 1);
      if (gcd(a, b) !== 1) a = 1;
      const c = rand(1, big - 1);
      const plus = d === 2 || a * k <= c ? true : Math.random() < 0.5;
      const top = plus ? a * k + c : a * k - c;
      return frac('Work out the answer as a fraction.', top, big, {
        big: `${F(a, b)} ${plus ? '+' : '−'} ${F(c, big)} =`,
        hint: `Change ${a}/${b} into ${big}ths first.`,
        explain: steps(`${a}/${b} = ${a * k}/${big}.`, `${a * k}/${big} ${plus ? '+' : '−'} ${c}/${big} = ${top}/${big}${Fs(top, big) !== F(top, big) ? ` = ${Fs(top, big)}` : ''}.`),
      });
    },
  },
  {
    id: 'y5-fracof', unit: 'y5', strand: 'Number', icon: '🍰', title: 'Parts of amounts', feeds: 'y6-fracof',
    curriculum: 'Y5: non-unit fraction of a number; 10%, 25%, 50% of a number; find the whole from a part',
    gen(d) {
      const t = pick(d === 1 ? ['frac', 'pct'] : ['frac', 'pct', 'whole', 'wholepct']);
      if (t === 'frac') {
        const dd = rand(3, 8), n = rand(2, dd - 1), k = rand(2, 12);
        return num(`Find ${F(n, dd)} of <b>${dd * k}</b>.`, n * k, { hint: `First find 1/${dd} (divide by ${dd}), then times by ${n}.`, explain: `${dd * k} ÷ ${dd} = ${k}. ${k} × ${n} = ${n * k}.` });
      }
      if (t === 'pct') {
        const [p, div] = pick([[10, 10], [25, 4], [50, 2]]);
        const n = div * rand(2, 30);
        return num(`Find <b>${p}%</b> of <b>${n}</b>.`, n / div, { hint: `${p}% is the same as 1/${div}.`, explain: `${p}% = 1/${div}. ${n} ÷ ${div} = ${n / div}.` });
      }
      if (t === 'whole') {
        const dd = rand(3, 8), n = rand(1, dd - 1), k = rand(2, 9);
        return num(`<b>${n * k}</b> is ${F(n, dd)} of a number. What is the number?`, dd * k, { hint: `If ${n} parts are ${n * k}, one part is ${n * k} ÷ ${n}.`, explain: `One part = ${k}. All ${dd} parts = ${dd * k}.` });
      }
      const [p, m] = pick([[50, 2], [25, 4]]);
      const part = rand(3, 40);
      return num(`<b>${p}%</b> of a number is <b>${part}</b>. What is the whole number?`, part * m, { hint: `${p}% is 1/${m} of the whole.`, explain: `${part} × ${m} = ${part * m}.` });
    },
  },
  {
    id: 'y5-money', unit: 'y5', strand: 'Number', icon: '💰', title: 'Money & change', feeds: 'y6-money',
    curriculum: 'Y5: totals in dollars and cents; change from the nearest $10; rounding to the nearest dollar',
    gen(d) {
      const t = pick(d === 1 ? ['total', 'round'] : ['total', 'change', 'change', 'round']);
      if (t === 'total') {
        const items = shuffle([['a pie', 450, 690], ['a juice', 180, 320], ['an apple', 70, 150], ['a muffin', 250, 420], ['a comic', 590, 1290], ['some stickers', 199, 450]]).slice(0, d === 1 ? 2 : 3);
        const priced = items.map(([n, lo, hi]) => [n, rand(lo / 5, hi / 5) * 5]);
        const tot = priced.reduce((a, x) => a + x[1], 0);
        return num(`${name()} buys ${priced.map(([n, c]) => `${n} (${money(c / 100)})`).join(' and ')}. What is the total?`, tot / 100, { pre: '$', hint: 'Add the dollars, then the cents. 100 cents make a dollar.', explain: `${priced.map((x) => money(x[1] / 100)).join(' + ')} = ${money(tot / 100)}.` });
      }
      if (t === 'change') {
        const cost = rand(105, 1995 - 5) , pay = Math.ceil(cost / 1000) * 1000 === cost ? cost + 1000 : Math.ceil(cost / 1000) * 1000;
        return num(`The total is <b>${money(cost / 100)}</b>. You pay with <b>${money(pay / 100)}</b>. How much change?`, (pay - cost) / 100, { pre: '$', hint: `Count up from ${money(cost / 100)} to the next whole dollar, then to ${money(pay / 100)}.`, explain: `${money(pay / 100)} − ${money(cost / 100)} = ${money((pay - cost) / 100)}.` });
      }
      const c = rand(101, 4999);
      return num(`Round <b>${money(c / 100)}</b> to the nearest dollar.`, Math.round(c / 100), { pre: '$', hint: '50 cents or more rounds up.', explain: `${money(c / 100)} rounds to $${Math.round(c / 100)}.` });
    },
  },
  {
    id: 'y5-compare', unit: 'y5', strand: 'Algebra', icon: '⚖️', title: 'Balance & compare', feeds: 'y6-alg',
    curriculum: 'Y5: use =, <, > to compare expressions; complete open number sentences',
    gen(d) {
      const t = pick(d === 1 ? ['open', 'sym'] : ['open', 'sym', 'sym']);
      if (t === 'open') {
        const a = rand(2, 9) * 10 ** (d + 2), b = rand(1, 9) * 10 ** (d + 1);
        const sub = Math.random() < 0.5;
        return num('Find the missing number:', b, { big: sub ? `${fmt(a + b)} − ☐ = ${fmt(a)}` : `${fmt(a)} + ☐ = ${fmt(a + b)}`, hint: 'What is the difference between the two numbers you can see?', explain: `${fmt(a + b)} − ${fmt(a)} = ${fmt(b)}.` });
      }
      // Compare two expressions without (fully) working them out.
      const k = rand(2, 4), n = rand(12, 60) * 2;
      const pairs = [
        () => { const x = rand(20, 90), y = rand(20, 90), e = pick([-1, 0, 1]); return [`${x} + ${y}`, `${x + e} + ${y}`, x + y, x + e + y, 'One number is the same on both sides, so compare the other one.']; },
        () => { const e = pick([0, 0, 1]); return [`${n} × ${k}`, `${n / 2} × ${k * 2 + e}`, n * k, (n / 2) * (k * 2 + e), 'Halving one number and doubling the other keeps the answer the same.']; },
        () => { const x = rand(100, 900), y = rand(10, 90), e = pick([-5, 5]); return [`${x} − ${y}`, `${x} − ${y + e}`, x - y, x - y - e, 'Taking away more leaves less.']; },
      ];
      const [L, R, lv, rv, hint] = pick(pairs)();
      const ans = lv === rv ? '=' : lv < rv ? '<' : '>';
      return mc(`Which sign goes in the box? Try it without working out both sides.<br><b>${L} ☐ ${R}</b>`, ans, ['<', '>', '='].filter((x) => x !== ans), { explain: `${hint} ${L} = ${lv} and ${R} = ${rv}, so ${L} ${ans} ${R}.` });
    },
  },
  {
    id: 'y5-pattern', unit: 'y5', strand: 'Algebra', icon: '🧩', title: 'Step patterns', feeds: 'y6-pattern',
    curriculum: 'Y5: growing and shrinking patterns with a constant step, including decimal steps',
    gen(d) {
      const t = pick(d === 1 ? ['next'] : ['next', 'nth']);
      const dec = d === 3 && Math.random() < 0.6;
      const stepv = dec ? pick([0.5, 1.5, 0.2, 2.5]) : rand(2, 12);
      const down = d > 1 && Math.random() < 0.4;
      const start = down ? rand(60, 120) : dec ? rand(1, 10) : rand(1, 30);
      const term = (i) => r(start + (down ? -1 : 1) * stepv * i);
      const shown = [0, 1, 2, 3].map(term);
      if (t === 'next') return num('What comes next?', term(4), { big: `${shown.map(fmt).join(', ')}, ☐`, hint: 'What is the gap between each number?', explain: `The pattern ${down ? 'goes down' : 'goes up'} by ${fmt(stepv)} each time. ${fmt(shown[3])} ${down ? '−' : '+'} ${fmt(stepv)} = ${fmt(term(4))}.` });
      const n = rand(6, 10);
      return num(`What is the <b>${n}th</b> number in this pattern?`, term(n - 1), { big: `${shown.map(fmt).join(', ')}, …`, hint: `The 1st number is ${fmt(start)}. The ${n}th is ${n - 1} steps later.`, explain: `${fmt(start)} ${down ? '−' : '+'} ${n - 1} × ${fmt(stepv)} = ${fmt(term(n - 1))}.` });
    },
  },
  {
    id: 'y5-length', unit: 'y5', strand: 'Measurement', icon: '📏', title: 'mm, cm, m, km', feeds: 'y6-measure',
    curriculum: 'Y5: know mm/cm/m/km relationships; convert m ↔ cm; mixed and decimal units',
    gen(d) {
      const conv = [
        ['cm', 'mm', 10], ['m', 'cm', 100], ['km', 'm', 1000], ['m', 'mm', 1000],
      ].slice(0, d === 1 ? 3 : 4);
      const [big, small, k] = pick(conv);
      const t = pick(d === 1 ? ['down', 'down', 'up'] : ['down', 'up', 'mixed']);
      if (t === 'down') {
        const v = d === 1 ? rand(2, 12) : rand(11, 499) / (k === 10 ? 10 : 100);
        return num(`How many <b>${small}</b> are in <b>${fmt(v)} ${big}</b>?`, r(v * k), { unit: small, hint: `1 ${big} = ${fmt(k)} ${small}. Multiply by ${fmt(k)}.`, explain: `${fmt(v)} × ${fmt(k)} = ${fmt(r(v * k))} ${small}.` });
      }
      if (t === 'up') {
        const v = rand(2, 99) * (k / 10) * (d === 1 ? 10 : 1);
        return num(`Write <b>${fmt(v)} ${small}</b> in <b>${big}</b>.`, r(v / k), { unit: big, hint: `${fmt(k)} ${small} = 1 ${big}. Divide by ${fmt(k)}.`, explain: `${fmt(v)} ÷ ${fmt(k)} = ${fmt(r(v / k))} ${big}.` });
      }
      const m = rand(1, 9), cm = rand(1, 99);
      return num(`Write <b>${m} m ${cm} cm</b> in metres.`, r(m + cm / 100), { unit: 'm', hint: `${cm} cm is ${cm} hundredths of a metre.`, explain: `${m} m ${cm} cm = ${m}.${String(cm).padStart(2, '0')} m.` });
    },
  },
  {
    id: 'y5-perim', unit: 'y5', strand: 'Measurement', icon: '🟩', title: 'Perimeter, area & cubes', feeds: 'y6-area',
    curriculum: 'Y5: perimeter of polygons; area of rectangles; same area, different perimeter; volume by layers of cubes',
    gen(d) {
      const t = pick(d === 1 ? ['rectP', 'rectA', 'poly'] : ['rectP', 'rectA', 'poly', 'layers', 'samearea']);
      if (t === 'rectP' || t === 'rectA') {
        const w = rand(3, 15), hh = rand(2, 12);
        const area = t === 'rectA';
        return num(`Find the <b>${area ? 'area' : 'perimeter'}</b> of the rectangle.`, area ? w * hh : 2 * (w + hh), { unit: area ? 'cm²' : 'cm', visual: V.rect(`${w} cm`, `${hh} cm`), hint: area ? 'Area = length × width.' : 'Perimeter is the distance all the way around: add all four sides.', explain: area ? `${w} × ${hh} = ${w * hh} cm².` : `${w} + ${hh} + ${w} + ${hh} = ${2 * (w + hh)} cm.` });
      }
      if (t === 'poly') {
        const [n, nm] = pick([[3, 'triangle'], [5, 'pentagon'], [6, 'hexagon'], [8, 'octagon']]);
        const s = rand(3, 12);
        return num(`A <b>regular ${nm}</b> has sides of <b>${s} cm</b>. What is its perimeter?`, n * s, { unit: 'cm', visual: V.polygon(n), hint: `A regular ${nm} has ${n} equal sides.`, explain: `${n} × ${s} = ${n * s} cm.` });
      }
      if (t === 'layers') {
        const a = rand(2, 6), b = rand(2, 5), c = rand(2, 6);
        return num(`A box is filled with cubes. Each layer is <b>${a} by ${b}</b> cubes, and there are <b>${c} layers</b>. How many cubes?`, a * b * c, { visual: V.box(`${a}`, `${b}`, `${c}`), hint: 'Cubes in one layer × number of layers.', explain: `${a} × ${b} = ${a * b} per layer. ${a * b} × ${c} = ${a * b * c} cubes.` });
      }
      const area = pick([12, 16, 18, 24, 36]);
      const opts = []; for (let i = 1; i * i <= area; i++) if (area % i === 0) opts.push([i, area / i]);
      const [p1, p2] = shuffle(opts).slice(0, 2);
      const per = (x) => 2 * (x[0] + x[1]);
      if (!p2 || per(p1) === per(p2)) return num(`A rectangle is <b>${p1[0]} cm</b> by <b>${p1[1]} cm</b>. What is its perimeter?`, per(p1), { unit: 'cm', hint: 'Add all four sides.', explain: `${p1[0]} + ${p1[1]} + ${p1[0]} + ${p1[1]} = ${per(p1)} cm.` });
      const ans = per(p1) > per(p2) ? `${p1[0]} cm × ${p1[1]} cm` : `${p2[0]} cm × ${p2[1]} cm`;
      const other = per(p1) > per(p2) ? `${p2[0]} cm × ${p2[1]} cm` : `${p1[0]} cm × ${p1[1]} cm`;
      return mc(`Both rectangles have an area of <b>${area} cm²</b>. Which has the <b>longer perimeter</b>?`, ans, [other, 'They are the same'], { explain: `Perimeters: ${p1[0]} × ${p1[1]} → ${per(p1)} cm, ${p2[0]} × ${p2[1]} → ${per(p2)} cm. Same area doesn’t mean same perimeter.` });
    },
  },
  {
    id: 'y5-angles', unit: 'y5', strand: 'Measurement', icon: '📐', title: 'Types of angle', feeds: 'y6-angles',
    curriculum: 'Y5: classify angles as acute, right, obtuse, straight or reflex',
    gen(d) {
      const types = ['acute', 'right', 'obtuse', 'straight', 'reflex'];
      const pickAngle = (k) => ({ acute: rand(2, 8) * 10, right: 90, obtuse: rand(10, 17) * 10, straight: 180, reflex: rand(20, 33) * 10 })[k];
      const k = pick(d === 1 ? ['acute', 'right', 'obtuse'] : types);
      const a = pickAngle(k);
      if (d === 3 && Math.random() < 0.5) {
        return mc(`An angle measures <b>${a}°</b>. What type of angle is it?`, k, types.filter((x) => x !== k), { explain: `Acute is less than 90°, right is 90°, obtuse is between 90° and 180°, straight is 180°, reflex is more than 180°. So ${a}° is ${k}.` });
      }
      return mc('What type of angle is this?', k, types.filter((x) => x !== k), { visual: V.angleShape(a), explain: `This angle is about ${a}°, so it is ${k === 'acute' ? 'an acute' : k === 'obtuse' ? 'an obtuse' : 'a ' + k} angle.` });
    },
  },
  {
    id: 'y5-time', unit: 'y5', strand: 'Measurement', icon: '⏰', title: 'am, pm & 24-hour time', feeds: 'y6-time',
    curriculum: 'Y5: tell the time; durations using am/pm and 24-hour time',
    gen(d) {
      const t = pick(d === 1 ? ['to24', 'from24'] : ['to24', 'from24', 'dur', 'dur']);
      const pad = (n) => String(n).padStart(2, '0');
      const h12 = (H, M) => `${H % 12 || 12}:${pad(M)} ${H < 12 ? 'am' : 'pm'}`;
      const H = rand(13, 22), M = rand(0, 11) * 5;
      if (t === 'to24') return mc(`What is <b>${h12(H, M)}</b> in 24-hour time?`, `${H}:${pad(M)}`, [`${H - 12}:${pad(M)}`, `${H + 1}:${pad(M)}`, `${pad(H - 12)}:${pad(M)}`, `${H - 10}:${pad(M)}`], { explain: `For pm times, add 12 to the hour: ${H - 12} + 12 = ${H}.` });
      if (t === 'from24') return mc(`What is <b>${H}:${pad(M)}</b> in am/pm time?`, h12(H, M), [h12(H - 12, M), `${H - 10}:${pad(M)} pm`, `${H - 11}:${pad(M)} pm`], { explain: `${H} − 12 = ${H - 12}, and it’s after midday, so ${h12(H, M)}.` });
      const sH = rand(7, d === 3 ? 15 : 12), sM = rand(0, 11) * 5, len = d === 2 ? rand(5, 23) * 5 : rand(14, 50) * 5;
      const start = sH * 60 + sM, end = start + len;
      const use24 = d === 3 && Math.random() < 0.5;
      const fmtT = (x) => use24 ? `${Math.floor(x / 60)}:${pad(x % 60)}` : h12(Math.floor(x / 60), x % 60);
      if (len < 120) return num(`A movie starts at <b>${fmtT(start)}</b> and ends at <b>${fmtT(end)}</b>. How many <b>minutes</b> long is it?`, len, { unit: 'min', hint: 'Count up to the next o’clock, then on to the end time.', explain: `From ${fmtT(start)} to ${fmtT(end)} is ${Math.floor(len / 60) ? `${Math.floor(len / 60)} h ${len % 60} min = ` : ''}${len} minutes.` });
      const hm = (x) => `${Math.floor(x / 60)} h ${x % 60} min`;
      return mc(`A trip leaves at <b>${fmtT(start)}</b> and arrives at <b>${fmtT(end)}</b>. How long does it take?`, hm(len), [hm(len + 60), hm(len - 20), hm(len + 40), hm(len - 60)].filter((x) => !x.startsWith('0 h') && !x.includes('-')), { explain: `Count up hour by hour, then the extra minutes: ${hm(len)}.` });
    },
  },
  {
    id: 'y5-shapes', unit: 'y5', strand: 'Geometry', icon: '🧊', title: 'Prisms, nets & moves', feeds: 'y6-shapes',
    curriculum: 'Y5: parallel and perpendicular lines; prisms (faces, edges, vertices) and nets; reflection, translation, rotation',
    gen(d) {
      const t = pick(d === 1 ? ['lines', 'prism'] : ['lines', 'prism', 'move', 'net']);
      if (t === 'lines') {
        const [q, a, o] = pick([
          ['Lines that never meet and stay the same distance apart are…', 'parallel', ['perpendicular', 'diagonal']],
          ['Lines that meet at a right angle (90°) are…', 'perpendicular', ['parallel', 'curved']],
          ['How many pairs of parallel sides does a rectangle have?', '2', ['1', '4', '0']],
          ['How many pairs of parallel sides does a trapezium have?', '1', ['2', '0', '4']],
          ['Which shape has no parallel sides?', 'triangle', ['square', 'rectangle', 'hexagon']],
        ]);
        return mc(q, a, o, { explain: `The answer is ${a}.` });
      }
      if (t === 'prism') {
        const [nm, base] = pick(d === 1 ? [['cube', 4], ['triangular prism', 3]] : [['triangular prism', 3], ['cube', 4], ['pentagonal prism', 5], ['hexagonal prism', 6]]);
        const what = pick(['faces', 'edges', 'vertices']);
        const ans = { faces: base + 2, edges: base * 3, vertices: base * 2 }[what];
        return num(`How many <b>${what}</b> does a <b>${nm}</b> have?`, ans, { visual: base === 3 ? V.triPrism('', '', '') : base === 4 ? V.box('', '', '') : undefined, hint: { faces: `2 ends, plus one rectangle for each side of the end shape (${base}).`, edges: `${base} edges round each end, plus ${base} joining the ends.`, vertices: `${base} corners on each end.` }[what], explain: `The end shape has ${base} sides. ${what}: ${{ faces: `2 + ${base}`, edges: `${base} + ${base} + ${base}`, vertices: `${base} + ${base}` }[what]} = ${ans}.` });
      }
      if (t === 'move') {
        const [q, a] = pick([
          ['A shape slides 3 squares right without turning or flipping. What is this called?', 'translation'],
          ['A shape is flipped over a mirror line. What is this called?', 'reflection'],
          ['A shape is turned a quarter turn around a point. What is this called?', 'rotation'],
          ['Your reflection in a mirror is an example of a…', 'reflection'],
          ['A clock hand moving from 12 to 3 is an example of a…', 'rotation'],
        ]);
        return mc(q, a, ['translation', 'reflection', 'rotation', 'enlargement'].filter((x) => x !== a), { explain: 'Translation = slide, reflection = flip, rotation = turn.' });
      }
      const [desc, a, o] = pick([
        ['A net has <b>6 squares</b>.', 'cube', ['square-based pyramid', 'triangular prism']],
        ['A net has <b>2 triangles and 3 rectangles</b>.', 'triangular prism', ['square-based pyramid', 'cube']],
        ['A net has <b>1 square and 4 triangles</b>.', 'square-based pyramid', ['triangular prism', 'cube']],
        ['A net has <b>2 hexagons and 6 rectangles</b>.', 'hexagonal prism', ['hexagonal pyramid', 'cube']],
      ]);
      return mc(`${desc} What 3D shape does it fold into?`, a, o, { explain: 'Prisms have 2 matching ends joined by rectangles. Pyramids have 1 base and triangles that meet at a point.' });
    },
  },
  {
    id: 'y5-stats', unit: 'y5', strand: 'Statistics', icon: '📊', title: 'Reading graphs & data', feeds: 'y6-stats',
    curriculum: 'Y5: read frequencies from tables and graphs; categorical vs numerical data; grouped data',
    gen(d) {
      const t = pick(d === 1 ? ['read', 'most'] : ['read', 'most', 'diff', 'kind']);
      const cats = shuffle(['Cats', 'Dogs', 'Fish', 'Birds', 'Rabbits']).slice(0, 4);
      const vals = cats.map(() => rand(1, 12));
      const data = cats.map((c, i) => [c, vals[i]]);
      if (t === 'read') { const i = rand(0, 3); return num(`The graph shows the pets in Room 9. How many students have <b>${cats[i].toLowerCase()}</b>?`, vals[i], { visual: V.bars(data), hint: 'Go to the top of the bar, then across to the number.', explain: `The ${cats[i]} bar reaches ${vals[i]}.` }); }
      if (t === 'most') {
        const max = Math.max(...vals);
        if (vals.filter((v) => v === max).length > 1) { vals[0] = max + 1; data[0][1] = max + 1; }
        const top = cats[vals.indexOf(Math.max(...vals))];
        return mc('The graph shows the pets in Room 9. Which pet is the <b>most common</b>?', top, cats.filter((c) => c !== top), { visual: V.bars(data), explain: `${top} has the tallest bar.` });
      }
      if (t === 'diff') {
        let [i, j] = shuffle([0, 1, 2, 3]).slice(0, 2);
        if (vals[i] < vals[j]) [i, j] = [j, i];
        return num(`How many <b>more</b> students have ${cats[i].toLowerCase()} than ${cats[j].toLowerCase()}?`, vals[i] - vals[j], { visual: V.bars(data), hint: 'Read both bars, then subtract.', explain: `${vals[i]} − ${vals[j]} = ${vals[i] - vals[j]}.` });
      }
      const [q, a, o] = pick([
        ['Favourite colour', 'categorical (words or groups)', ['numerical (numbers)']],
        ['Height in cm', 'numerical (numbers)', ['categorical (words or groups)']],
        ['Type of pet', 'categorical (words or groups)', ['numerical (numbers)']],
        ['Number of siblings', 'numerical (numbers)', ['categorical (words or groups)']],
        ['Time to run 100 m', 'numerical (numbers)', ['categorical (words or groups)']],
      ]);
      return mc(`What kind of data is <b>${q}</b>?`, a, o, { explain: 'Categorical data sorts things into groups; numerical data is counted or measured.' });
    },
  },
  {
    id: 'y5-chance', unit: 'y5', strand: 'Probability', icon: '🎯', title: 'Chance words & the 0–1 line', feeds: 'y6-prob',
    curriculum: 'Y5: likelihood words; place events on a 0–1 scale; 0 impossible, 0.5 even chance, 1 certain',
    gen(d) {
      const words = ['impossible', 'unlikely', 'even chance', 'likely', 'certain'];
      const t = pick(d === 1 ? ['word'] : ['word', 'num', 'scale']);
      if (t === 'word') {
        const [s, a] = pick([
          ['The sun will rise tomorrow.', 'certain'], ['A coin lands on tails.', 'even chance'], ['You roll a 10 on a normal dice.', 'impossible'],
          ['It snows in Hamilton in January.', 'unlikely'], ['You pick a red sock from a drawer of 9 red and 1 blue.', 'likely'],
          ['You roll a 6 on a normal dice.', 'unlikely'], ['You pick a vowel from the letters A, E, I, O, B.', 'likely'],
        ]);
        return mc(`How likely is this? <b>${s}</b>`, a, words.filter((x) => x !== a), { explain: `That is ${a}.` });
      }
      if (t === 'num') {
        const [v, a] = pick([[0, 'impossible'], [0.5, 'even chance'], [1, 'certain'], [0.1, 'unlikely'], [0.2, 'unlikely'], [0.8, 'likely'], [0.9, 'likely']]);
        return mc(`An event has a probability of <b>${v}</b>. How likely is it?`, a, words.filter((x) => x !== a), { explain: '0 is impossible, 0.5 is even chance, 1 is certain. Below 0.5 is unlikely; above is likely.' });
      }
      const [s, a] = pick([['Flipping heads on a coin', '0.5'], ['Rolling a number less than 7 on a dice', '1'], ['Rolling a 0 on a dice', '0'], ['Rolling an even number on a dice', '0.5']]);
      return mc(`Where does this go on a 0–1 probability line? <b>${s}</b>`, a, ['0', '0.5', '1', '2'].filter((x) => x !== a), { explain: `0 = impossible, 0.5 = even chance, 1 = certain. This one goes at ${a}.` });
    },
  },
];
