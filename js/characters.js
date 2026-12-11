// Companion characters. Miku uses the supplied art; the rest are original chibi designs drawn in SVG.
// The equipped companion appears beside every question and on the results screen.

export const CHARACTERS = [
  { id: 'miku', name: 'Miku', blurb: 'Your first stage partner.', image: 'assets/miku.jpg', unlock: { free: true } },
  { id: 'nova', name: 'Nova', blurb: 'Loves star charts and big numbers.', hair: '#ff8fc8', shade: '#e0609f', eyes: '#c2185b', style: 'buns', acc: 'star', unlock: { stars: 5 } },
  { id: 'riff', name: 'Riff', blurb: 'Plays guitar, counts in fours.', hair: '#ff9f43', shade: '#e07b1a', eyes: '#7a3e00', style: 'spiky', acc: 'headphones', unlock: { lessons: 8 } },
  { id: 'lumi', name: 'Lumi', blurb: 'Calm, clever and great at fractions.', hair: '#b79cff', shade: '#8f6ff0', eyes: '#5b3fc4', style: 'bob', acc: 'flower', unlock: { price: 150 } },
  { id: 'bea', name: 'Bea', blurb: 'Never misses a practice day.', hair: '#ffd34d', shade: '#e9b400', eyes: '#2f7d32', style: 'pony', acc: 'bow', unlock: { streak: 3 } },
  { id: 'tempo', name: 'Tempo', blurb: 'Keeps the beat and the pattern.', hair: '#5fd38d', shade: '#2fae66', eyes: '#1b5e20', style: 'twin', acc: 'cat', unlock: { stars: 20 } },
  { id: 'kai', name: 'Kai', blurb: 'Draws maps and measures everything.', hair: '#3b4a6b', shade: '#28324a', eyes: '#1e88e5', style: 'short', acc: 'headphones', unlock: { level: 5 } },
  { id: 'melo', name: 'Melo', blurb: 'Writes songs about equations.', hair: '#ff6b6b', shade: '#e04848', eyes: '#8e1b1b', style: 'twin', acc: 'bow', unlock: { price: 250 } },
  { id: 'sora', name: 'Sora', blurb: 'Head in the clouds, feet on the number line.', hair: '#7fd0ff', shade: '#3fb0f0', eyes: '#0d47a1', style: 'pony', acc: 'star', unlock: { stars: 40 } },
  { id: 'pixel', name: 'Pixel', blurb: 'Speaks fluent binary.', hair: '#ff4fd8', shade: '#d61fb3', eyes: '#00bfa5', style: 'short', acc: 'cat', unlock: { streak: 7 } },
  { id: 'echo', name: 'Echo', blurb: 'Repeats what works. Changes what doesn’t.', hair: '#d9e2ec', shade: '#aebccb', eyes: '#39c5bb', style: 'bob', acc: 'crown', unlock: { stars: 75 } },
  { id: 'aria', name: 'Aria', blurb: 'The headline act. Earned, not bought.', hair: '#39c5bb', shade: '#1f9e95', eyes: '#e12885', style: 'twin', acc: 'crown', unlock: { stage: true } },
];

const SKIN = '#ffe6d5';

function hairBack(c) {
  const f = `fill="${c.hair}"`;
  switch (c.style) {
    case 'twin': return `<rect x="4" y="34" width="20" height="60" rx="10" ${f}/><rect x="76" y="34" width="20" height="60" rx="10" ${f}/><circle cx="50" cy="48" r="38" ${f}/>`;
    case 'buns': return `<circle cx="20" cy="20" r="14" ${f}/><circle cx="80" cy="20" r="14" ${f}/><circle cx="50" cy="48" r="38" ${f}/>`;
    case 'pony': return `<path d="M78 40 Q100 60 86 92 Q80 70 70 56 Z" ${f}/><circle cx="50" cy="48" r="38" ${f}/>`;
    case 'bob': return `<path d="M12 50 Q12 10 50 10 Q88 10 88 50 L88 78 Q70 84 50 84 Q30 84 12 78 Z" ${f}/>`;
    case 'spiky': return `<path d="M14 52 L8 30 L24 34 L22 12 L38 24 L50 6 L62 24 L78 12 L76 34 L92 30 L86 52 Z" ${f}/><circle cx="50" cy="48" r="36" ${f}/>`;
    default: return `<circle cx="50" cy="46" r="37" ${f}/>`;
  }
}

function bangs(c) {
  return `<path d="M16 48 Q18 16 50 14 Q82 16 84 48 L76 40 L70 50 L62 36 L54 48 L46 34 L38 48 L30 38 L24 50 Z" fill="${c.hair}"/>
    <path d="M30 38 L38 48 M62 36 L54 48" stroke="${c.shade}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
}

function accessory(c) {
  switch (c.acc) {
    case 'headphones': return `<path d="M14 54 Q14 12 50 12 Q86 12 86 54" stroke="#2b3036" stroke-width="5" fill="none"/><rect x="6" y="48" width="14" height="22" rx="6" fill="#e12885"/><rect x="80" y="48" width="14" height="22" rx="6" fill="#e12885"/>`;
    case 'bow': return `<path d="M62 16 L76 8 L76 26 Z M62 16 L50 6 L50 26 Z" fill="#e12885"/><circle cx="62" cy="16" r="4" fill="#ff8fc8"/>`;
    case 'star': return `<path d="M70 10 L73.5 18 L82 18.5 L75.5 24 L78 32 L70 27.5 L62 32 L64.5 24 L58 18.5 L66.5 18 Z" fill="#ffd34d" stroke="#e9a400" stroke-width="1.5"/>`;
    case 'flower': return `<g transform="translate(70 18)">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-7" rx="4.5" ry="7" fill="#fff" transform="rotate(${a})"/>`).join('')}<circle r="4" fill="#ffd34d"/></g>`;
    case 'cat': return `<path d="M18 26 L22 2 L38 16 Z M82 26 L78 2 L62 16 Z" fill="${c.hair}"/><path d="M23 20 L25 9 L32 15 Z M77 20 L75 9 L68 15 Z" fill="#ffb3c7"/>`;
    case 'crown': return `<path d="M34 16 L38 2 L46 12 L50 0 L54 12 L62 2 L66 16 Z" fill="#ffd34d" stroke="#e9a400" stroke-width="1.5"/><circle cx="50" cy="10" r="2.5" fill="#e12885"/>`;
    default: return '';
  }
}

export function characterSVG(c, cls = '') {
  if (c.image) return `<img class="${cls}" src="${c.image}" alt="${c.name}">`;
  return `<svg class="${cls}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${c.name}" style="background:#fff">
    ${hairBack(c)}
    <ellipse cx="50" cy="56" rx="28" ry="27" fill="${SKIN}"/>
    ${bangs(c)}
    <ellipse cx="39" cy="60" rx="5.5" ry="7" fill="${c.eyes}"/><ellipse cx="61" cy="60" rx="5.5" ry="7" fill="${c.eyes}"/>
    <circle cx="41" cy="57" r="2.2" fill="#fff"/><circle cx="63" cy="57" r="2.2" fill="#fff"/>
    <ellipse cx="31" cy="70" rx="5" ry="3" fill="#ffb3c7" opacity=".7"/><ellipse cx="69" cy="70" rx="5" ry="3" fill="#ffb3c7" opacity=".7"/>
    <path d="M45 72 Q50 77 55 72" stroke="#7a4a3a" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${accessory(c)}
  </svg>`;
}
