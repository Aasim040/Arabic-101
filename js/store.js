const KEY = 'arabic101.v1';

const fresh = () => ({
  version: 1,
  start: null, // the step the learner chose to start from
  settings: { vowels: true, latin: true, autoplay: true, effects: true, speaking: true, heardVoice: false },
  done: {}, // stepId -> ISO date
  cards: {}, // "wordId|r" or "wordId|p" -> FSRS card
  custom: {}, // wordId -> { id, ar, tr, en }
  log: {}, // "2026-01-31" -> { study: seconds, input, output, fluency, reviews }
  missions: {}, // unitId -> ISO date
  best: 0,
});

/** Accept saved or imported data, filling in anything missing. Throws if it isn't ours. */
export function parse(text) {
  const data = JSON.parse(text);
  if (!data || typeof data !== 'object' || data.version !== 1) throw new Error('This isn’t an Arabic 101 backup.');
  const base = fresh();
  const state = { ...base, ...data, settings: { ...base.settings, ...data.settings } };
  for (const key of ['done', 'cards', 'custom', 'log', 'missions']) {
    if (!state[key] || typeof state[key] !== 'object' || Array.isArray(state[key])) throw new Error('This backup is damaged.');
  }
  for (const card of Object.values(state.cards)) {
    if (Number.isNaN(Date.parse(card?.due))) throw new Error('This backup is damaged.');
  }
  return state;
}

function load() {
  try {
    const text = localStorage.getItem(KEY);
    return text ? parse(text) : fresh();
  } catch (error) {
    console.warn('Could not read saved progress', error);
    // Keep the unreadable copy so it isn't overwritten by the next save.
    try { localStorage.setItem(`${KEY}.unreadable`, localStorage.getItem(KEY) || ''); } catch { /* storage is off */ }
    return fresh();
  }
}

export let state = load();
export let saveFailed = false;

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    saveFailed = false;
  } catch {
    saveFailed = true;
  }
}

export const backup = () => JSON.stringify(state);
export function restore(text) { state = parse(text); save(); }
export function reset() { state = fresh(); save(); }

export function dayKey(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function logTime(strand, seconds, reviews = 0) {
  const day = (state.log[dayKey()] ||= {});
  day[strand] = (day[strand] || 0) + Math.round(seconds);
  if (reviews) day.reviews = (day.reviews || 0) + reviews;
  save();
}

/** The last seven days, oldest first. */
export function week(now = new Date()) {
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i);
    return { date, log: state.log[dayKey(date)] || null };
  });
}
