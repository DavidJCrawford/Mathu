// Companion characters: the Starlight Crew of Lumina City.
// Each has a square face portrait (cards, beside questions) and full-length art (the profile view).
// After Miku they alternate boy, girl, boy… and unlock in that order as she finishes lessons.

const art = (id) => ({ face: `assets/chars/${id}-face.webp`, art: `assets/chars/${id}.webp` });

export const CHARACTERS = [
  {
    id: 'miku', name: 'Miku', role: 'Lead singer', ...art('miku'), unlock: { free: true },
    story: 'The headliner of the Starlight Stage in Lumina City. She started the Starlight Crew to find friends who love a good beat and a good challenge. To Miku, a hard problem is just a song you haven’t learned yet.',
  },
  {
    id: 'haru', name: 'Haru', role: 'Sound engineer', ...art('haru'), unlock: { lessons: 3 },
    story: 'Miku’s oldest friend, who built the headset she wears on stage. He tunes every speaker in Lumina by counting beats in fractions. Quiet, kind and always the first to help pack up after a show.',
  },
  {
    id: 'yuki', name: 'Yuki', role: 'Harmony singer', ...art('yuki'), unlock: { lessons: 8 },
    story: 'A shy singer from the snowy north who writes harmonies as neat as a times table. Haru heard her singing on a frozen pier and invited her to Lumina. Her crystal hairclip was a welcome present from Lyra.',
  },
  {
    id: 'kenji', name: 'Kenji', role: 'Guitarist', ...art('kenji'), unlock: { lessons: 15 },
    story: 'Loud, fast and always first on stage. He is Suki’s big brother, and he has been trying to beat Miku’s rhythm-game high score since they were six. He hasn’t managed it yet, but he never gives up.',
  },
  {
    id: 'suki', name: 'Suki', role: 'Dancer', ...art('suki'), unlock: { lessons: 25 },
    story: 'Kenji’s little sister and the best dancer in the crew. She counts every routine in eights and can spot a pattern before anyone else. She is also the only one who can get Kenji to turn his amp down.',
  },
  {
    id: 'ryo', name: 'Ryo', role: 'Rival singer', ...art('ryo'), unlock: { lessons: 40 },
    story: 'Lead singer of Midnight Echo, the other big band in Lumina. His sing-off with Miku ended in an exact tie, so now the two bands play together. He still keeps score, just in case.',
  },
  {
    id: 'lyra', name: 'Lyra', role: 'Songwriter', ...art('lyra'), unlock: { lessons: 60 },
    story: 'The crew’s calm songwriter, who checks every lyric twice, the same way you check an answer. She made Yuki’s crystal hairclip, and she keeps a close eye on her little sister, Zuzu.',
  },
  {
    id: 'jun', name: 'Jun', role: 'Light-show coder', ...art('jun'), unlock: { lessons: 85 },
    story: 'Ryo’s best friend from Midnight Echo. He programs the crew’s hologram light shows, plotting every beam on a coordinate grid. When the lights glitch mid-song, Jun has them fixed before the chorus.',
  },
  {
    id: 'zuzu', name: 'Zuzu', role: 'Hype captain', ...art('zuzu'), unlock: { lessons: 115 },
    story: 'Lyra’s little sister, with twice the energy and half the patience. She gets the whole crowd jumping and invents a new dance move every week. Suki is teaching her to count her steps.',
  },
  {
    id: 'dex', name: 'Dex', role: 'Mystery DJ', ...art('dex'), unlock: { lessons: 150 },
    story: 'For months, someone posted brilliant remixes of the crew’s songs without a name. It turned out to be Dex, Haru’s cousin, who was too nervous to say hello. Now he mixes every Starlight show live.',
  },
];

export function characterImg(c, cls = '') {
  return `<img class="${cls}" src="${c.face}" alt="${c.name}">`;
}
