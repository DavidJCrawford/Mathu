// Profile + progress persistence. Auto-saves to localStorage; export/import a JSON backup file.
const KEY = 'mathu.profile.v1';

export function today(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function blank() {
  return {
    version: 1,
    name: '',
    created: new Date().toISOString(),
    xp: 0,
    notes: 0,              // currency (music notes)
    dailyGoal: 50,         // XP per day
    streak: { count: 0, last: null, best: 0, freezes: 1 },
    days: {},              // 'YYYY-MM-DD' -> { xp, seconds, correct, answered }
    skills: {},            // skillId -> { level 0..3, attempts, correct, recent: [1,0,...], last, due }
    facts: {},             // 'a x b' -> { seen, wrong, ms }
    collection: [],        // collectible ids owned
    equipped: { theme: 'teal', char: 'miku', song: 'hello' },
    quests: { date: null, list: [] },
    placementDone: false,
    startUnit: null,       // where the placement check put her, e.g. 'y6'
    settings: { sound: true, music: false },
    parent: { pin: null },
    lessons: 0,            // lessons finished, ever (unlocks characters)
    arcade: { best: 0, plays: 0 }, // Star Blaster, played after each Fact warm-up
    cruiser: { best: 0, plays: 0, day: null }, // Star Cruiser, once a day after the daily goal is met
    history: [],           // recent lessons { at, skill, correct, total, seconds }
    lastBackup: null,      // 'YYYY-MM-DD' of the last backup file saved
    snooze: {},            // banner -> 'YYYY-MM-DD' it is hidden until (install, backup)
  };
}

let state = null;

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? { ...blank(), ...JSON.parse(raw) } : null;
  } catch { state = null; }
  return state;
}

export function create(name) {
  state = blank();
  state.name = name;
  save();
  return state;
}

export function get() { return state; }

export function save() {
  if (state) localStorage.setItem(KEY, JSON.stringify(state));
}

export function reset() {
  localStorage.removeItem(KEY);
  state = null;
}

export function dayRecord(date = today()) {
  if (!state.days[date]) state.days[date] = { xp: 0, seconds: 0, correct: 0, answered: 0 };
  return state.days[date];
}

// Resolves true once the file has been handed over (shared or downloaded), false if she cancelled.
export function exportBackup() {
  const before = state.lastBackup;
  state.lastBackup = today();
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const name = `mikumath-backup-${(state.name || 'me').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${today()}.json`;
  const file = new File([blob], name, { type: 'application/json' });
  const done = (ok) => { if (!ok) state.lastBackup = before; save(); return ok; };
  // iPad and Chromebook: the share sheet offers "Save to Files". Fall back to a download link.
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    return navigator.share({ files: [file], title: 'MikuMath backup' })
      .then(() => done(true))
      .catch((err) => { if (err?.name === 'AbortError') return done(false); download(blob, name); return done(true); });
  }
  download(blob, name);
  return Promise.resolve(done(true));
}

// Whole days since the last backup, or null if there has never been one.
export function daysSinceBackup() {
  if (!state.lastBackup) return null;
  return Math.round((new Date(today() + 'T12:00') - new Date(state.lastBackup + 'T12:00')) / 86400000);
}

function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

export function importBackup(file) {
  return file.text().then((text) => {
    const data = JSON.parse(text);
    if (!data || data.version !== 1 || typeof data.xp !== 'number') throw new Error('That file is not a MikuMath backup.');
    state = { ...blank(), ...data };
    save();
    return state;
  });
}
