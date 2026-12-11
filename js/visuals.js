// Small SVG diagrams for questions. Colours follow the theme via CSS variables.
const S = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" xmlns="http://www.w3.org/2000/svg" font-family="ui-rounded, system-ui, sans-serif" font-weight="700">${body}</svg>`;
const T = (x, y, t, size = 20, fill = '#2b3036', anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" dominant-baseline="middle">${t}</text>`;
const STROKE = 'stroke="#2b3036" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"';
const ACC = 'var(--accent)';
const ACC2 = 'var(--accent2)';
const rad = (d) => (d * Math.PI) / 180;

function arc(cx, cy, r, a1, a2, color = ACC) {
  // angles in degrees, measured anticlockwise from +x (SVG y flipped)
  const x1 = cx + r * Math.cos(rad(a1)), y1 = cy - r * Math.sin(rad(a1));
  const x2 = cx + r * Math.cos(rad(a2)), y2 = cy - r * Math.sin(rad(a2));
  const large = a2 - a1 > 180 ? 1 : 0;
  return `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 0 ${x2} ${y2} Z" fill="${color}" fill-opacity="0.22" stroke="${color}" stroke-width="2"/>`;
}
const labelAt = (cx, cy, r, a, t, color) => T(cx + r * Math.cos(rad(a)), cy - r * Math.sin(rad(a)), t, 20, color);

// Angles on a straight line: known a, unknown b = 180 - a
export function straightLine(a, labelA, labelB) {
  const cx = 200, cy = 140;
  const ex = cx + 150 * Math.cos(rad(a)), ey = cy - 150 * Math.sin(rad(a));
  return S(400, 170, `${arc(cx, cy, 46, 0, a, ACC)}${arc(cx, cy, 34, a, 180, ACC2)}
    <line x1="30" y1="${cy}" x2="370" y2="${cy}" ${STROKE}/><line x1="${cx}" y1="${cy}" x2="${ex}" y2="${ey}" ${STROKE}/>
    ${labelAt(cx, cy, 72, a / 2, labelA, ACC)}${labelAt(cx, cy, 64, (a + 180) / 2, labelB, ACC2)}`);
}

// Angles round a point: list of [size, label]
export function aroundPoint(parts) {
  const cx = 160, cy = 150;
  let start = 15, body = '';
  const colors = [ACC, ACC2, '#ffb627', '#7b8cff'];
  const ink = (label) => (label === 'x' ? ACC2 : '#2b3036');
  parts.forEach(([size, label], i) => {
    body += arc(cx, cy, 40 + (i % 2) * 8, start, start + size, colors[i % 4]);
    body += labelAt(cx, cy, 82, start + size / 2, label, ink(label));
    start += size;
  });
  start = 15;
  parts.forEach(([size]) => {
    body += `<line x1="${cx}" y1="${cy}" x2="${cx + 125 * Math.cos(rad(start))}" y2="${cy - 125 * Math.sin(rad(start))}" ${STROKE}/>`;
    start += size;
  });
  return S(320, 300, body + `<circle cx="${cx}" cy="${cy}" r="4" fill="#2b3036"/>`);
}

// Triangle with two labelled angles (A at left, B at right) and unknown at top.
export function triangle(A, B, la, lb, lc) {
  const w = 300, base = 210;
  const xa = 40, xb = 40 + w;
  // apex from angles
  const ta = Math.tan(rad(A)), tb = Math.tan(rad(B));
  const x = (w * tb) / (ta + tb);
  let hgt = x * ta;
  const scale = hgt > 170 ? 170 / hgt : 1;
  const ax = xa + x, ay = base - hgt * scale;
  return S(380, 240, `<polygon points="${xa},${base} ${xb},${base} ${ax},${ay}" ${STROKE} fill="var(--accent)" fill-opacity="0.08"/>
    ${T(xa + 38, base - 16, la, 18, ACC)}${T(xb - 38, base - 16, lb, 18, ACC)}${T(ax, ay + 32, lc, 18, ACC2)}`);
}

// Rectangle with side labels
export function rect(wl, hl, w = 240, h = 140) {
  return S(w + 120, h + 70, `<rect x="60" y="20" width="${w}" height="${h}" ${STROKE} fill="var(--accent)" fill-opacity="0.1"/>
    ${T(60 + w / 2, h + 48, wl)}${T(30, 20 + h / 2, hl, 20, '#2b3036')}`);
}

export function rightTri(bl, hl, w = 240, h = 150) {
  return S(w + 120, h + 70, `<polygon points="60,${20 + h} ${60 + w},${20 + h} 60,20" ${STROKE} fill="var(--accent)" fill-opacity="0.1"/>
    <polyline points="60,${h} 80,${h} 80,${20 + h}" stroke="#2b3036" stroke-width="2" fill="none"/>
    ${T(60 + w / 2, h + 48, bl)}${T(28, 20 + h / 2, hl)}`);
}

// Right triangle for Pythagoras with labels on legs and hypotenuse
export function pythag(la, lb, lc, w = 260, h = 160) {
  return S(w + 120, h + 80, `<polygon points="60,${20 + h} ${60 + w},${20 + h} 60,20" ${STROKE} fill="var(--accent)" fill-opacity="0.1"/>
    <polyline points="60,${h} 80,${h} 80,${20 + h}" stroke="#2b3036" stroke-width="2" fill="none"/>
    ${T(60 + w / 2, h + 50, lb)}${T(28, 20 + h / 2, la)}${T(60 + w / 2 + 26, 20 + h / 2 - 16, lc, 20, ACC2)}`);
}

export function box(l, w, h) {
  return S(380, 230, `<path d="M60 90 L240 90 L240 200 L60 200 Z" ${STROKE} fill="var(--accent)" fill-opacity="0.1"/>
    <path d="M60 90 L120 40 L300 40 L240 90 M300 40 L300 150 L240 200" ${STROKE}/>
    ${T(150, 220, l)}${T(300, 190, w, 20, '#2b3036', 'start')}${T(30, 145, h)}`);
}

export function parallelogram(bl, hl) {
  return S(380, 210, `<polygon points="60,170 260,170 330,40 130,40" ${STROKE} fill="var(--accent)" fill-opacity="0.1"/>
    <line x1="130" y1="40" x2="130" y2="170" stroke="${ACC2}" stroke-width="2.5" stroke-dasharray="6 5"/>
    ${T(160, 192, bl)}${T(122, 105, hl, 20, ACC2, 'end')}`);
}

export function trapezium(al, bl, hl) {
  return S(400, 220, `<polygon points="40,170 360,170 280,40 120,40" ${STROKE} fill="var(--accent)" fill-opacity="0.1"/>
    <line x1="120" y1="40" x2="120" y2="170" stroke="${ACC2}" stroke-width="2.5" stroke-dasharray="6 5"/>
    ${T(200, 22, al)}${T(200, 195, bl)}${T(112, 105, hl, 20, ACC2, 'end')}`);
}

export function triPrism(bl, hl, ll) {
  return S(400, 230, `<polygon points="50,190 170,190 110,90" ${STROKE} fill="var(--accent)" fill-opacity="0.15"/>
    <path d="M110 90 L290 40 L350 140 L170 190 M290 40 L230 140 L50 190" ${STROKE}/>
    <line x1="110" y1="90" x2="110" y2="190" stroke="${ACC2}" stroke-width="2" stroke-dasharray="5 4"/>
    ${T(110, 212, bl)}${T(104, 145, hl, 18, ACC2, 'end')}${T(290, 180, ll)}`);
}

// Two parallel lines cut by a transversal. Marks angle a (given) at top intersection position pa and ? at bottom position pb.
// positions: 0 = top-right, 1 = top-left, 2 = bottom-left, 3 = bottom-right (around each intersection)
export function parallel(a, pa, pb, la, lb) {
  const y1 = 70, y2 = 170, slope = 1 / Math.tan(rad(a)); // transversal leans so the top-right angle = a
  const x1 = 200 + (120 - y1) * slope * 0.0 , x2 = x1 - (y2 - y1) * slope;
  const ang = [a, 180 - a, a, 180 - a]; // sizes in each position (TR, TL, BL, BR) measured from +x anticlockwise
  const starts = [0, a, 180, 180 + a];
  const mk = (cx, cy, p, label, color) => arc(cx, cy, 30, starts[p], starts[p] + ang[p], color) + labelAt(cx, cy, 52, starts[p] + ang[p] / 2, label, color);
  const ext = 110;
  return S(400, 240, `<line x1="30" y1="${y1}" x2="370" y2="${y1}" ${STROKE}/><line x1="30" y1="${y2}" x2="370" y2="${y2}" ${STROKE}/>
    <path d="M ${x1 + ext * Math.cos(rad(a))} ${y1 - ext * Math.sin(rad(a))} L ${x2 - ext * Math.cos(rad(a))} ${y2 + ext * Math.sin(rad(a))}" ${STROKE}/>
    ${T(372, y1 - 14, '›', 22, '#2b3036', 'end')}${T(372, y2 - 14, '›', 22, '#2b3036', 'end')}
    ${mk(x1, y1, pa, la, ACC)}${mk(x2, y2, pb, lb, ACC2)}`);
}

// Coordinate grid -r..r with labelled points [[x,y,label]]
export function grid(points, r = 6, quad4 = true) {
  const size = 300, pad = 20;
  const lo = quad4 ? -r : 0, n = r - lo;
  const step = (size - 2 * pad) / n;
  const X = (x) => pad + (x - lo) * step, Y = (y) => size - pad - (y - lo) * step;
  let body = '';
  for (let i = lo; i <= r; i++) {
    body += `<line x1="${X(i)}" y1="${Y(lo)}" x2="${X(i)}" y2="${Y(r)}" stroke="#e3e8ec" stroke-width="1"/>`;
    body += `<line x1="${X(lo)}" y1="${Y(i)}" x2="${X(r)}" y2="${Y(i)}" stroke="#e3e8ec" stroke-width="1"/>`;
    if (i !== 0 && i % 2 === 0) { const lab = i < 0 ? '−' + -i : i; body += T(X(i), Y(0) + 13, lab, 12, '#66707a'); body += T(X(0) - 12, Y(i), lab, 12, '#66707a'); }
  }
  body += `<line x1="${X(lo)}" y1="${Y(0)}" x2="${X(r)}" y2="${Y(0)}" stroke="#2b3036" stroke-width="2"/><line x1="${X(0)}" y1="${Y(lo)}" x2="${X(0)}" y2="${Y(r)}" stroke="#2b3036" stroke-width="2"/>`;
  body += T(X(r) - 6, Y(0) - 12, 'x', 15) + T(X(0) + 12, Y(r) + 8, 'y', 15);
  for (const [x, y, l] of points) body += `<circle cx="${X(x)}" cy="${Y(y)}" r="7" fill="${ACC2}"/>${T(X(x) + 16, Y(y) - 14, l, 18, ACC2)}`;
  return S(size, size, body);
}

// Number line with labelled ticks and a highlighted point
export function numberLine(min, max, mark, label = '?') {
  const w = 520, pad = 30, n = max - min, step = (w - 2 * pad) / n;
  const X = (v) => pad + (v - min) * step;
  let body = `<line x1="${pad - 10}" y1="60" x2="${w - pad + 10}" y2="60" ${STROKE}/>`;
  for (let i = min; i <= max; i++) body += `<line x1="${X(i)}" y1="52" x2="${X(i)}" y2="68" stroke="#2b3036" stroke-width="2"/>` + (i === mark ? '' : T(X(i), 88, i < 0 ? '−' + -i : i, 15, '#66707a'));
  body += `<circle cx="${X(mark)}" cy="60" r="9" fill="${ACC2}"/>${T(X(mark), 88, label, 18, ACC2)}`;
  return S(w, 110, body);
}

export function circle(r, label, showDiameter = false) {
  return S(300, 260, `<circle cx="150" cy="130" r="100" ${STROKE} fill="var(--accent)" fill-opacity="0.1"/><circle cx="150" cy="130" r="4" fill="#2b3036"/>
    ${showDiameter ? `<line x1="50" y1="130" x2="250" y2="130" stroke="${ACC2}" stroke-width="3"/>${T(150, 112, label, 20, ACC2)}` : `<line x1="150" y1="130" x2="250" y2="130" stroke="${ACC2}" stroke-width="3"/>${T(200, 112, label, 20, ACC2)}`}`);
}

// Circle with a highlighted part for naming: 'radius' | 'diameter' | 'chord' | 'circumference'
export function circlePart(part) {
  const p = {
    radius: `<line x1="150" y1="130" x2="221" y2="59" stroke="${ACC2}" stroke-width="5"/>`,
    diameter: `<line x1="50" y1="130" x2="250" y2="130" stroke="${ACC2}" stroke-width="5"/>`,
    chord: `<line x1="70" y1="70" x2="235" y2="183" stroke="${ACC2}" stroke-width="5"/>`,
    circumference: `<circle cx="150" cy="130" r="100" stroke="${ACC2}" stroke-width="7" fill="none"/>`,
  }[part];
  return S(300, 260, `<circle cx="150" cy="130" r="100" ${STROKE} fill="var(--accent)" fill-opacity="0.08"/><circle cx="150" cy="130" r="4" fill="#2b3036"/>${p}`);
}

export function compass(highlight) {
  const pts = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  let body = `<circle cx="150" cy="150" r="110" ${STROKE}/>`;
  pts.forEach((p, i) => {
    const a = 90 - i * 45;
    const x = 150 + 132 * Math.cos(rad(a)), y = 150 - 132 * Math.sin(rad(a));
    body += `<line x1="150" y1="150" x2="${150 + 110 * Math.cos(rad(a))}" y2="${150 - 110 * Math.sin(rad(a))}" stroke="${p === highlight ? ACC2 : '#c9d1d8'}" stroke-width="${p === highlight ? 4 : 2}"/>`;
    body += T(x, y, p, 17, p === highlight ? ACC2 : '#2b3036');
  });
  return S(300, 300, body);
}

// Simple bar chart [[label, value]]
export function bars(data, yLabel = '') {
  const w = 420, h = 230, pad = 40;
  const max = Math.max(...data.map((d) => d[1]));
  const top = Math.ceil(max / 5) * 5 || 5;
  const bw = (w - pad - 10) / data.length;
  let body = `<line x1="${pad}" y1="10" x2="${pad}" y2="${h - 30}" ${STROKE}/><line x1="${pad}" y1="${h - 30}" x2="${w}" y2="${h - 30}" ${STROKE}/>`;
  for (let v = 0; v <= top; v += top / 5) body += T(pad - 8, h - 30 - (v / top) * (h - 50), v, 12, '#66707a', 'end');
  data.forEach(([l, v], i) => {
    const bh = (v / top) * (h - 50);
    body += `<rect x="${pad + 8 + i * bw}" y="${h - 30 - bh}" width="${bw - 16}" height="${bh}" rx="6" fill="${i % 2 ? ACC2 : ACC}" fill-opacity="0.85"/>`;
    body += T(pad + i * bw + bw / 2 + 4, h - 14, l, 13, '#2b3036');
  });
  return S(w, h, body);
}

export function polygon(n) {
  let pts = [];
  for (let i = 0; i < n; i++) { const a = 90 + (360 / n) * i; pts.push(`${150 + 100 * Math.cos(rad(a))},${130 - 100 * Math.sin(rad(a))}`); }
  return S(300, 250, `<polygon points="${pts.join(' ')}" ${STROKE} fill="var(--accent)" fill-opacity="0.12"/>`);
}

// A single angle between two rays, for naming angle types (acute, right, obtuse, straight, reflex).
export function angleShape(a) {
  const cx = 150, cy = 120, L = 110, base = a > 180 ? -10 : 0;
  const ex = cx + L * Math.cos(rad(base + a)), ey = cy - L * Math.sin(rad(base + a));
  const bx = cx + L * Math.cos(rad(base)), by = cy - L * Math.sin(rad(base));
  const mark = a === 90
    ? `<path d="M ${cx + 22} ${cy} L ${cx + 22} ${cy - 22} L ${cx} ${cy - 22}" stroke="${ACC2}" stroke-width="3" fill="none"/>`
    : arc(cx, cy, 34, base, base + a, ACC2);
  return S(300, 240, `${mark}<line x1="${cx}" y1="${cy}" x2="${bx}" y2="${by}" ${STROKE}/><line x1="${cx}" y1="${cy}" x2="${ex}" y2="${ey}" ${STROKE}/><circle cx="${cx}" cy="${cy}" r="4" fill="#2b3036"/>`);
}
