// High School Ready: a preview of Year 9 (NZC Phase 4) plus entry-test style mental maths.
import { rand, pick, shuffle, fmt, r, gcd, simplify, name } from '../util.js';
import { num, mc, frac, F, Fs, mixed, money, steps, deg } from './q.js';
import * as V from '../visuals.js';

const sup = (n) => String(n).replace(/-/g, '⁻').replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
const sgn = (n) => (n < 0 ? `−${fmt(-n)}` : `${fmt(n)}`);
const par = (n) => (n < 0 ? `(−${fmt(-n)})` : `${fmt(n)}`);
const P = (a, b) => `(${sgn(a)}, ${sgn(b)})`;

export default [
  {
    id: 'y9-sci', unit: 'y9', strand: 'Number', icon: '🚀', title: 'Scientific notation',
    curriculum: 'Y9: write, compare and order numbers in scientific notation',
    gen(d) {
      const t = pick(['big', 'small', 'to', 'cmp']);
      const m = r(rand(11, 99) / 10), e = rand(3, 8);
      if (t === 'big') return num(`${fmt(r(m * 10 ** e))} = ${m} × 10 to the power of?`, e, { hint: `How many places does the point move to get from ${m} to ${fmt(r(m * 10 ** e))}?`, explain: `${m} × 10${sup(e)} = ${fmt(r(m * 10 ** e))}.` });
      if (t === 'small') { const k = rand(2, 5); return num(`${r(m * 10 ** -k)} = ${m} × 10 to the power of?`, -k, { keys: ['−'], hint: 'Small numbers have negative powers.', explain: `The point moves ${k} places right to get ${m}, so 10${sup(-k)}.` }); }
      if (t === 'to') { const k = rand(2, 5); return num(`Write <b>${m} × 10${sup(k)}</b> as an ordinary number.`, r(m * 10 ** k), { hint: `Move the point ${k} places right.`, explain: `${m} × 10${sup(k)} = ${fmt(r(m * 10 ** k))}.` }); }
      const a = [r(rand(11, 99) / 10), -rand(2, 5)], b = [r(rand(11, 99) / 10), a[1] + pick([-1, 1])];
      const va = a[0] * 10 ** a[1], vb = b[0] * 10 ** b[1];
      const s = (x) => `${x[0]} × 10${sup(x[1])}`;
      return mc('Which is <b>bigger</b>?', s(va > vb ? a : b), [s(va > vb ? b : a)], { n: 2, explain: `Compare the powers first: 10${sup(Math.max(a[1], b[1]))} is bigger than 10${sup(Math.min(a[1], b[1]))}.` });
    },
  },
  {
    id: 'y9-index', unit: 'y9', strand: 'Number', icon: '🧨', title: 'Powers & reciprocals', placement: true,
    curriculum: 'Y9: powers of 2; x⁰ and x¹; negative powers; reciprocals; (−3)² vs −3²',
    gen(d) {
      const t = pick(['p2', 'zero', 'negsq', 'negpow', 'recip']);
      if (t === 'p2') { const e = rand(4, 10); return num('Work it out:', 2 ** e, { big: `2${sup(e)} =`, hint: 'Keep doubling: 2, 4, 8, 16, …', explain: `2${sup(e)} = ${2 ** e}.` }); }
      if (t === 'zero') { const a = rand(2, 12); return num('Work it out:', 1 + a, { big: `${a}⁰ + ${a}¹ =`, hint: 'Anything (except 0) to the power 0 is 1.', explain: `${a}⁰ = 1, ${a}¹ = ${a}. 1 + ${a} = ${a + 1}.` }); }
      if (t === 'negsq') { const a = rand(2, 9), br = Math.random() < 0.5; return num('Work it out:', br ? a * a : -a * a, { big: br ? `(−${a})² =` : `−${a}² =`, hint: br ? 'The bracket means the whole −' + a + ' is squared.' : 'No bracket: square first, then make it negative.', explain: br ? `(−${a}) × (−${a}) = ${a * a}.` : `−(${a} × ${a}) = −${a * a}.` }); }
      if (t === 'negpow') { const a = rand(2, 5), e = rand(1, 3); return frac(`Write <b>${a}${sup(-e)}</b> as a fraction.`, 1, a ** e, { hint: `${a}${sup(-e)} = 1 ÷ ${a}${sup(e)}.`, explain: `${a}${sup(-e)} = ${F(1, a ** e)}.` }); }
      let a = rand(1, 8), b = rand(2, 9); while (gcd(a, b) !== 1 || a === b) { a = rand(1, 8); b = rand(2, 9); }
      return frac(`What is the <b>reciprocal</b> of ${F(a, b)}?`, b, a, { hint: 'Flip the fraction.', explain: `${F(a, b)} × ${Fs(b, a)} = 1.`, answerText: Fs(b, a) });
    },
  },
  {
    id: 'y9-intmul', unit: 'y9', strand: 'Number', icon: '✴️', title: 'Integers: × and ÷', placement: true,
    curriculum: 'Y9: all four operations with integers',
    gen(d) {
      const a = rand(2, 12) * pick([1, -1]), b = rand(2, 12) * pick([1, -1]);
      const t = pick(['mul', 'div', 'mix']);
      if (t === 'mul') return num('Work it out:', a * b, { big: `${par(a)} × ${par(b)} =`, hint: 'Same signs give a positive. Different signs give a negative.', explain: `${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(a * b)}, and the signs make it ${a * b > 0 ? 'positive' : 'negative'}: ${sgn(a * b)}.` });
      if (t === 'div') return num('Work it out:', b, { big: `${par(a * b)} ÷ ${par(a)} =`, hint: 'Same signs give a positive. Different signs give a negative.', explain: `${Math.abs(a * b)} ÷ ${Math.abs(a)} = ${Math.abs(b)}. The signs make it ${sgn(b)}.` });
      const c = rand(2, 5) * pick([1, -1]), k = rand(2, 6);
      return num('Work it out:', a * b + k, { big: `${par(a)} × ${par(b)} + ${par(c * k)} ÷ ${par(c)} =`, hint: 'Do × and ÷ first, then add.', explain: `${par(a)} × ${par(b)} = ${sgn(a * b)}. ${par(c * k)} ÷ ${par(c)} = ${k}. ${sgn(a * b)} + ${k} = ${sgn(a * b + k)}.` });
    },
  },
  {
    id: 'y9-fracdiv', unit: 'y9', strand: 'Number', icon: '➗', title: 'Dividing fractions', placement: true,
    curriculum: 'Y9: divide by a fraction; all four operations with fractions',
    gen(d) {
      if (d === 1 || Math.random() < 0.3) {
        const b = rand(2, 6);
        let a = rand(1, b - 1);
        while (gcd(a, b) !== 1) a = rand(1, b - 1);
        const w = a * rand(1, 6);
        return frac(`How many lots of ${F(a, b)} fit into ${w}?`, w * b, a, { big: `${w} ÷ ${F(a, b)} =`, allowDecimal: true, showMixed: true, hint: `Dividing by ${F(a, b)} is the same as × ${F(b, a)}.`, explain: `${w} × ${F(b, a)} = ${F(w * b, a)} = ${mixed(w * b, a)}.` });
      }
      const b = rand(2, 9), dd = rand(2, 9);
      let a = rand(1, b - 1), c = rand(1, dd - 1);
      while (gcd(a, b) !== 1) a = rand(1, b - 1);
      while (gcd(c, dd) !== 1) c = rand(1, dd - 1);
      return frac('Work it out (simplest form):', a * dd, b * c, { big: `${F(a, b)} ÷ ${F(c, dd)} =`, simplest: true, showMixed: true, hint: 'Keep, change, flip: keep the first, change ÷ to ×, flip the second.', explain: `${F(a, b)} × ${F(dd, c)} = ${F(a * dd, b * c)} = ${mixed(a * dd, b * c)}.` });
    },
  },
  {
    id: 'y9-gst', unit: 'y9', strand: 'Number', icon: '🧾', title: 'GST, mark-ups & interest',
    curriculum: 'Y9: GST at 15%; mark-ups and discounts; simple interest',
    gen(d) {
      const t = pick(['gst', 'gstin', 'si', 'markup']);
      if (t === 'gst') { const p = rand(2, 60) * 20; return num(`How much <b>GST (15%)</b> is added to <b>$${p}</b>?`, r(p * 0.15), { pre: '$', hint: '10% + 5% (half of 10%).', explain: `10% = ${p / 10}, 5% = ${p / 20}. 15% = ${r(p * 0.15)}.` }); }
      if (t === 'gstin') { const p = rand(2, 60) * 20; return num(`A plumber charges <b>$${p} + GST</b>. What is the total including 15% GST?`, r(p * 1.15), { pre: '$', hint: 'Multiply by 1.15, or add 15%.', explain: `${p} × 1.15 = ${money(p * 1.15)}.` }); }
      if (t === 'si') { const P0 = rand(2, 20) * 100, rt = pick([2, 3, 4, 5]), yr = rand(2, 5); return num(`You invest <b>$${fmt(P0)}</b> at <b>${rt}% simple interest</b> per year for <b>${yr} years</b>. How much interest do you earn?`, (P0 * rt * yr) / 100, { pre: '$', hint: 'Interest = principal × rate × time.', explain: `${fmt(P0)} × ${rt}% = $${(P0 * rt) / 100} a year. × ${yr} = $${(P0 * rt * yr) / 100}.` }); }
      const cost = rand(4, 40) * 5, mk = pick([20, 25, 40, 50]);
      return num(`A shop buys a hoodie for <b>$${cost}</b> and marks it up by <b>${mk}%</b>. What is the selling price?`, r(cost * (1 + mk / 100)), { pre: '$', hint: `Find ${mk}% of ${cost} and add it.`, explain: `${mk}% of ${cost} = ${r((cost * mk) / 100)}. ${cost} + ${r((cost * mk) / 100)} = ${r(cost * (1 + mk / 100))}.` });
    },
  },
  {
    id: 'y9-pctmult', unit: 'y9', strand: 'Number', icon: '🔁', title: 'Percentage multipliers', placement: true,
    curriculum: 'Y9: increase/decrease by a percentage using decimal multipliers; one number as a % of another',
    gen(d) {
      const t = pick(['mult', 'apply', 'as']);
      const p = pick([5, 12, 15, 20, 25, 30, 35, 8]), up = Math.random() < 0.5;
      if (t === 'mult') return num(`What decimal do you multiply by to <b>${up ? 'increase' : 'decrease'}</b> an amount by <b>${p}%</b>?`, r(1 + (up ? p : -p) / 100), { hint: `100% ${up ? '+' : '−'} ${p}% = ${100 + (up ? p : -p)}%.`, explain: `${100 + (up ? p : -p)}% = ${r(1 + (up ? p : -p) / 100)}.` });
      if (t === 'apply') { const N = rand(2, 40) * 10; return num(`Use a multiplier to ${up ? 'increase' : 'decrease'} <b>${N}</b> by <b>${p}%</b>.`, r(N * (1 + (up ? p : -p) / 100)), { hint: `× ${r(1 + (up ? p : -p) / 100)}.`, explain: `${N} × ${r(1 + (up ? p : -p) / 100)} = ${r(N * (1 + (up ? p : -p) / 100))}.` }); }
      const tot = pick([20, 25, 40, 50, 80]), part = rand(1, tot - 1);
      return num(`${name()} got <b>${part} out of ${tot}</b> on a test. What percentage is that?`, r((part / tot) * 100), { unit: '%', hint: `${part} ÷ ${tot} × 100.`, explain: `${part} ÷ ${tot} = ${r(part / tot)} = ${r((part / tot) * 100)}%.` });
    },
  },
  {
    id: 'y9-alg', unit: 'y9', strand: 'Algebra', icon: '🔣', title: 'Algebra skills',
    curriculum: 'Y9: collect like terms; expand; factorise with a common factor; simplify powers',
    gen(d) {
      const t = pick(['like', 'exp', 'fac', 'pow']);
      const a = rand(2, 7), b = rand(2, 7), c = rand(1, a - 1), e = rand(1, 6);
      if (t === 'like') return mc(`Simplify <b>${a}x + ${b}y − ${c}x + ${e}y</b>`, `${a - c === 1 ? '' : a - c}x + ${b + e}y`, [`${a + c}x + ${b + e}y`, `${a - c + b + e}xy`, `${a - c}x + ${b - e}y`], { explain: `x terms: ${a} − ${c} = ${a - c}. y terms: ${b} + ${e} = ${b + e}.` });
      if (t === 'exp') return mc(`Expand <b>${a}(${b}a − ${e})</b>`, `${a * b}a − ${a * e}`, [`${a * b}a − ${e}`, `${a + b}a − ${a * e}`, `${a * b}a + ${a * e}`], { explain: `${a} × ${b}a = ${a * b}a, ${a} × ${e} = ${a * e}.` });
      if (t === 'fac') { const g = rand(2, 5), p = rand(2, 4), q = rand(1, 5); if (gcd(p, q) !== 1) return this.gen(d); return mc(`Factorise fully: <b>${g * p}x² + ${g * q}x</b>`, `${g}x(${p}x + ${q})`, [`${g}(${p}x² + ${q}x)`, `x(${g * p}x + ${g * q})`, `${g}x(${p}x + ${g * q})`], { explain: `The common factor is ${g}x: ${g}x × ${p}x = ${g * p}x², ${g}x × ${q} = ${g * q}x.` }); }
      const m = rand(2, 5), n = rand(2, 4), x1 = rand(2, 4), x2 = rand(2, 4);
      return mc(`Simplify <b>${m}a${sup(x1)} × ${n}a${sup(x2)}</b>`, `${m * n}a${sup(x1 + x2)}`, [`${m * n}a${sup(x1 * x2)}`, `${m + n}a${sup(x1 + x2)}`, `${m * n}a${sup(x1 + x2 + 1)}`], { explain: `Multiply the numbers: ${m} × ${n} = ${m * n}. Add the powers: ${x1} + ${x2} = ${x1 + x2}.` });
    },
  },
  {
    id: 'y9-eq', unit: 'y9', strand: 'Algebra', icon: '🧷', title: 'Harder equations', placement: true,
    curriculum: 'Y9: linear equations with fractions, decimals and brackets',
    gen(d) {
      const t = pick(['frac', 'br', 'div', 'dec']);
      const x = rand(2, 15);
      if (t === 'frac') { const k = pick([2, 3, 4, 5]), a = rand(1, k - 1 || 1), b = rand(1, 9); const X = k * rand(1, 6); return num('Solve for x:', X, { big: `${a === 1 ? '' : a}x/${k} + ${b} = ${(a * X) / k + b}`, pre: 'x =', hint: `Subtract ${b}, then × ${k}, then ÷ ${a}.`, explain: `${a === 1 ? '' : a}x/${k} = ${(a * X) / k}. ${a === 1 ? '' : a}x = ${a * X}. x = ${X}.` }); }
      if (t === 'br') { const a = rand(2, 6), b = rand(1, 9); return num('Solve for x:', x, { big: `${a}(x − ${b}) = ${a * (x - b)}`, pre: 'x =', hint: `÷ ${a} first, then add ${b}.`, explain: `x − ${b} = ${x - b}. x = ${x}.` }); }
      if (t === 'div') { const a = rand(2, 6), b = rand(1, 9); return num('Solve for x:', x * a, { big: `x/${a} − ${b} = ${x - b}`, pre: 'x =', hint: `Add ${b}, then × ${a}.`, explain: `x/${a} = ${x}. x = ${x * a}.` }); }
      const b = rand(1, 9);
      return num('Solve for x:', x * 2, { big: `0.5x − ${b} = ${x - b}`, pre: 'x =', hint: '0.5x means half of x.', explain: `0.5x = ${x}. x = ${2 * x}.` });
    },
  },
  {
    id: 'y9-linear', unit: 'y9', strand: 'Algebra', icon: '📉', title: 'Straight-line graphs',
    curriculum: 'Y9: tables of values for y = mx + c; gradient and y-intercept',
    gen(d) {
      const m = rand(-4, 5) || 2, c = rand(-6, 8);
      const eq = `y = ${m === 1 ? '' : m === -1 ? '−' : sgn(m)}x${c ? (c > 0 ? ` + ${c}` : ` − ${-c}`) : ''}`;
      const t = pick(['m', 'c', 'y', 'grad']);
      if (t === 'm') return num(`What is the <b>gradient</b> of <b>${eq}</b>?`, m, { hint: 'In y = mx + c, m is the gradient.', explain: `The number in front of x is ${sgn(m)}.` });
      if (t === 'c') return num(`Where does <b>${eq}</b> cross the y-axis? (Give the y value.)`, c, { hint: 'In y = mx + c, c is the y-intercept.', explain: `When x = 0, y = ${sgn(c)}.` });
      if (t === 'y') { const x = rand(-4, 6); return num(`For <b>${eq}</b>, what is y when x = ${sgn(x)}?`, m * x + c, { hint: 'Substitute x.', explain: `${sgn(m)} × ${par(x)} ${c >= 0 ? '+ ' + c : '− ' + -c} = ${sgn(m * x + c)}.` }); }
      const x1 = rand(-3, 2), x2 = x1 + rand(1, 4);
      return num(`A line goes through <b>${P(x1, m * x1 + c)}</b> and <b>${P(x2, m * x2 + c)}</b>. What is its gradient?`, m, { hint: 'Gradient = rise ÷ run.', explain: `Rise = ${sgn(m * (x2 - x1))}, run = ${x2 - x1}. ${sgn(m * (x2 - x1))} ÷ ${x2 - x1} = ${sgn(m)}.` });
    },
  },
  {
    id: 'y9-pyth', unit: 'y9', strand: 'Measurement', icon: '📐', title: 'Pythagoras', placement: true,
    curriculum: 'Y9: Pythagoras’ theorem; Pythagorean triples',
    gen(d) {
      const [a0, b0, c0] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10]]);
      const k = d === 1 ? 1 : rand(1, 3);
      const [a, b, c] = [a0 * k, b0 * k, c0 * k];
      const t = pick(d === 1 ? ['hyp', 'check'] : ['hyp', 'leg', 'check', 'round']);
      if (t === 'hyp') return num('Find the length of the hypotenuse <b>c</b>.', c, { unit: 'cm', visual: V.pythag(`${a} cm`, `${b} cm`, 'c'), hint: 'c² = a² + b².', explain: `${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}. √${c * c} = ${c} cm.` });
      if (t === 'leg') return num('Find the missing side <b>x</b>.', a, { unit: 'cm', visual: V.pythag('x', `${b} cm`, `${c} cm`), hint: 'x² = c² − b².', explain: `${c}² − ${b}² = ${c * c} − ${b * b} = ${a * a}. √${a * a} = ${a} cm.` });
      if (t === 'check') { const ok = Math.random() < 0.5; const cc = ok ? c : c + 1; return mc(`Is a triangle with sides <b>${a}, ${b} and ${cc}</b> right-angled?`, ok ? 'Yes' : 'No', [ok ? 'No' : 'Yes'], { n: 2, explain: `${a}² + ${b}² = ${a * a + b * b}. ${cc}² = ${cc * cc}. ${ok ? 'They match, so yes.' : 'They don’t match, so no.'}` }); }
      const p = rand(2, 9), q = rand(2, 9), h = r(Math.sqrt(p * p + q * q), 1);
      return num(`A right-angled triangle has shorter sides ${p} cm and ${q} cm. Find the hypotenuse to <b>1 decimal place</b>.`, h, { unit: 'cm', tol: 0.051, visual: V.pythag(`${p} cm`, `${q} cm`, 'c'), hint: 'c = √(a² + b²).', explain: `√(${p * p} + ${q * q}) = √${p * p + q * q} ≈ ${h} cm.` });
    },
  },
  {
    id: 'y9-circ', unit: 'y9', strand: 'Measurement', icon: '🌀', title: 'Circumference',
    curriculum: 'Y9: circumference C = πd; perimeter of semicircles',
    gen(d) {
      const rr = rand(2, 15);
      const t = pick(['cd', 'cr', 'semi']);
      if (t === 'cd') return num(`Find the circumference of a circle with <b>diameter ${rr * 2} cm</b>. Use π ≈ 3.14 and round to 1 dp.`, r(3.14 * rr * 2, 1), { unit: 'cm', tol: 0.051, visual: V.circle(rr, `${rr * 2} cm`, true), hint: 'C = π × d.', explain: `3.14 × ${rr * 2} = ${r(3.14 * rr * 2, 2)} cm.` });
      if (t === 'cr') return num(`Find the circumference of a circle with <b>radius ${rr} cm</b>. Use π ≈ 3.14 and round to 1 dp.`, r(2 * 3.14 * rr, 1), { unit: 'cm', tol: 0.051, visual: V.circle(rr, `${rr} cm`), hint: 'C = 2 × π × r.', explain: `2 × 3.14 × ${rr} = ${r(6.28 * rr, 2)} cm.` });
      const dd = rr * 2;
      return num(`Find the <b>perimeter</b> of a semicircle with diameter ${dd} cm. Use π ≈ 3.14, round to 1 dp.`, r(3.14 * dd / 2 + dd, 1), { unit: 'cm', tol: 0.051, hint: 'Half the circumference plus the straight edge.', explain: `3.14 × ${dd} ÷ 2 = ${r(1.57 * dd, 2)}. + ${dd} = ${r(1.57 * dd + dd, 2)} cm.` });
    },
  },
  {
    id: 'y9-speed', unit: 'y9', strand: 'Measurement', icon: '🚄', title: 'Speed, distance, time',
    curriculum: 'Y9: speed = distance ÷ time; find distance or time',
    gen(d) {
      const s = rand(4, 24) * 5, mins = pick([30, 45, 90, 120, 150, 20, 40]);
      const dist = (s * mins) / 60;
      const t = pick(['d', 't', 's']);
      if (t === 'd') return num(`A bus travels at <b>${s} km/h</b> for <b>${mins} minutes</b>. How far does it go?`, dist, { unit: 'km', hint: `Distance = speed × time. ${mins} min = ${r(mins / 60)} h.`, explain: `${s} × ${r(mins / 60)} = ${dist} km.` });
      if (t === 't') return num(`A car drives <b>${dist} km</b> at <b>${s} km/h</b>. How many <b>minutes</b> does it take?`, mins, { unit: 'min', hint: 'Time = distance ÷ speed (in hours), then × 60.', explain: `${dist} ÷ ${s} = ${r(mins / 60)} h = ${mins} min.` });
      return num(`A cyclist rides <b>${dist} km</b> in <b>${mins} minutes</b>. What is their average speed in km/h?`, s, { unit: 'km/h', hint: `Speed = distance ÷ time in hours. ${mins} min = ${r(mins / 60)} h.`, explain: `${dist} ÷ ${r(mins / 60)} = ${s} km/h.` });
    },
  },
  {
    id: 'y9-transform', unit: 'y9', strand: 'Geometry', icon: '🔄', title: 'Transformations',
    curriculum: 'Y9: translate, reflect (including in y = x), rotate by 90°',
    gen(d) {
      let x = rand(-5, 5) || 3, y = rand(-5, 5) || -2;
      const t = pick(['trans', 'yx', 'rot']);
      if (t === 'trans') { const dx = rand(-4, 4) || 2, dy = rand(-4, 4) || -3; return mc(`Translate <b>${P(x, y)}</b> by ${dx >= 0 ? dx + ' right' : -dx + ' left'} and ${dy >= 0 ? dy + ' up' : -dy + ' down'}.`, P(x + dx, y + dy), [P(x - dx, y + dy), P(x + dx, y - dy), P(x + dy, y + dx)], { visual: V.grid([[x, y, 'A']], 8), explain: `x: ${sgn(x)} ${dx >= 0 ? '+' : '−'} ${Math.abs(dx)} = ${sgn(x + dx)}. y: ${sgn(y)} ${dy >= 0 ? '+' : '−'} ${Math.abs(dy)} = ${sgn(y + dy)}.` }); }
      if (t === 'yx') { if (x === y) y = x - 2; return mc(`Reflect <b>${P(x, y)}</b> in the line <b>y = x</b>.`, P(y, x), [P(-x, y), P(x, -y), P(-y, -x)], { explain: 'Reflecting in y = x swaps the coordinates.' }); }
      const cw = Math.random() < 0.5;
      return mc(`Rotate <b>${P(x, y)}</b> 90° <b>${cw ? 'clockwise' : 'anticlockwise'}</b> about the origin.`, cw ? P(y, -x) : P(-y, x), [cw ? P(-y, x) : P(y, -x), P(-x, -y), P(y, x)], { visual: V.grid([[x, y, 'A']]), explain: cw ? '90° clockwise: (x, y) → (y, −x).' : '90° anticlockwise: (x, y) → (−y, x).' });
    },
  },
  {
    id: 'y9-iqr', unit: 'y9', strand: 'Statistics', icon: '📦', title: 'Quartiles & IQR',
    curriculum: 'Y9: five-number summary; interquartile range',
    gen(d) {
      const n = pick([7, 11]);
      const vals = Array.from({ length: n }, () => rand(1, 40)).sort((a, b) => a - b);
      const med = vals[(n - 1) / 2], q1 = vals[n === 7 ? 1 : 2], q3 = vals[n === 7 ? 5 : 8];
      const shown = shuffle(vals).join(', ');
      const t = pick(['med', 'q1', 'q3', 'iqr']);
      const ordered = `In order: ${vals.join(', ')}.`;
      if (t === 'med') return num('Find the <b>median</b>:', med, { big: shown, hint: 'Put them in order. Take the middle one.', explain: `${ordered} Median = ${med}.` });
      if (t === 'q1') return num('Find the <b>lower quartile</b> (Q1):', q1, { big: shown, hint: 'Q1 is the median of the lower half (not counting the middle value).', explain: `${ordered} Lower half: ${vals.slice(0, (n - 1) / 2).join(', ')}. Q1 = ${q1}.` });
      if (t === 'q3') return num('Find the <b>upper quartile</b> (Q3):', q3, { big: shown, hint: 'Q3 is the median of the upper half.', explain: `${ordered} Upper half: ${vals.slice((n + 1) / 2).join(', ')}. Q3 = ${q3}.` });
      return num('Find the <b>interquartile range</b> (Q3 − Q1):', q3 - q1, { big: shown, hint: 'Find Q1 and Q3 first (medians of each half).', explain: `${ordered} Q1 = ${q1}, Q3 = ${q3}. IQR = ${q3 - q1}.` });
    },
  },
  {
    id: 'y9-mental', unit: 'y9', strand: 'Number', icon: '🧠', title: 'Mental maths sprint',
    curriculum: 'Entry-test style: quick mental arithmetic across Years 7–8',
    gen(d) {
      const T = [
        () => { const k = rand(2, 9) * 4; return [`25 × ${k}`, 25 * k, `25 × 4 = 100, so 25 × ${k} = ${k / 4} × 100 = ${25 * k}.`]; },
        () => { const n = rand(12, 49); return [`99 × ${n}`, 99 * n, `100 × ${n} − ${n} = ${100 * n} − ${n} = ${99 * n}.`]; },
        () => { const n = rand(2, 40) * 20; return [`15% of ${n}`, n * 0.15, `10% = ${n / 10}, 5% = ${n / 20}. Total ${n * 0.15}.`]; },
        () => { const a = rand(11, 19); return [`${a}²`, a * a, `${a}² = ${a * a}.`]; },
        () => { const a = rand(2, 9), b = rand(2, 9); return [`${a * 6} × ${b * 5}`, a * 6 * b * 5, `${a * 6} × ${b * 5} = ${a * 6 * b * 5}. Tip: regroup into ${a * b} × 30.`]; },
        () => { const a = r(rand(11, 99) / 10); return [`${a} + ${r(10 - a)} + ${a}`, r(10 + a), `${a} + ${r(10 - a)} = 10. Plus ${a} = ${r(10 + a)}.`]; },
        () => { const n = rand(2, 9) * 8; return [`${n} ÷ 0.5`, n * 2, `Dividing by a half doubles: ${n * 2}.`]; },
        () => { const n = rand(101, 999); return [`${n} × 11`, n * 11, `${n} × 10 + ${n} = ${n * 10} + ${n} = ${n * 11}.`]; },
        () => { const a = rand(3, 9); return [`${F(3, 4)} of ${a * 8}`, a * 6, `A quarter of ${a * 8} is ${a * 2}. × 3 = ${a * 6}.`]; },
        () => { const a = rand(2, 9) * 10 + 5; return [`${a} × 2 × 5`, a * 10, `2 × 5 = 10, so ${a} × 10 = ${a * 10}.`]; },
      ];
      const [q, ans, ex] = pick(T)();
      return num('Quick! Work it out in your head:', ans, { big: `${q} =`, hint: 'Look for a shortcut: rounding, doubling, regrouping.', explain: ex });
    },
  },
];
