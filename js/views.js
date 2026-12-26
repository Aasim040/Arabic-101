import { h, icon } from './dom.js';
import { ar, latin, rich, plate, button, soundButton, sounds } from './ui.js';
import { cat, chime, confetti, countUp } from './effects.js';
import { hasVoice, hasDeviceVoice, say } from './speech.js';
import { state, save, saveFailed, backup, restore, reset, week } from './store.js';
import { dueKeys, isSolid } from './srs.js';
import { remember } from './learn.js';
import { fold } from './arabic.js';
import { lessons, units, course, unitById, wordById, letterById, sentenceById, UNIT_STEPS, LETTER_STEPS, STRANDS, stepId } from './content/index.js';
import { levels, resources, method } from './content/guide.js';

export const SESSION = 30; // most cards in one review sitting

/** The word or letter behind a review card key such as "u1-ahlan|r". */
export function lookup(key) {
  const id = key.split('|')[0];
  const letter = letterById.get(id);
  if (letter) return { ar: letter.ch, tr: letter.name, en: `Sounds like ${letter.sound}`, say: letter.ex };
  const sentence = sentenceById.get(id);
  if (sentence) return { ...sentence, sentence: true };
  return wordById.get(id) || state.custom[id] || null;
}
export const due = () => dueKeys(state.cards).filter(lookup);

/** The next unfinished step from the learner's starting point. */
export function nextStep() {
  const from = Math.max(0, course.findIndex((s) => s.id === state.start));
  return course.slice(from).find((s) => !state.done[s.id]) || null;
}

const go = (hash) => { location.hash = hash; };
const stepsOf = (kind) => (kind === 'letters' ? LETTER_STEPS : UNIT_STEPS);
const doneCount = (parent, kind) => stepsOf(kind).filter((s) => state.done[stepId(parent.id, s.key)]).length;

/* ---------- First visit ---------- */
export function welcome(root) {
  const start = (id, hash) => { state.start = id; save(); go(hash); };
  root.replaceChildren(h('main', { class: 'welcome' },
    h('div', { class: 'greeting' }, plate('Arabic 101', 'عَرَبِي ١٠١', 'hero'), cat('happy')),
    h('h1', {}, 'Learn to speak Egyptian Arabic'),
    h('p', { class: 'lead' }, 'Short daily practice, from your first letter to real conversations. Where would you like to get on?'),
    h('div', { class: 'choices' },
      h('button', { type: 'button', class: 'choice', onclick: () => start('l1/letters', '#/today') }, h('strong', {}, 'I’m starting from zero'), h('span', {}, 'Begin with the alphabet, eight short lessons')),
      h('button', { type: 'button', class: 'choice', onclick: () => start('u1/words1', '#/today') }, h('strong', {}, 'I can read the alphabet'), h('span', {}, 'Skip to the first conversation')),
      h('button', { type: 'button', class: 'choice', onclick: () => start('u1/words1', '#/path') }, h('strong', {}, 'I already speak some'), h('span', {}, 'Look at the whole route and pick a unit'))),
    h('p', { class: 'hint' }, 'You can change this at any time, and every lesson is always open.')));
}

/* ---------- Today ---------- */
export function today() {
  const cards = due();
  const step = nextStep();
  const learned = learnedWords();
  const mission = [...units].reverse().find((u) => state.done[stepId(u.id, 'speak')] && !state.missions[u.id]);
  const reviewed = Object.values(state.log).some((d) => d.reviews);
  const row = (cls, title, detail, action) => h('li', { class: cls }, h('div', {}, h('strong', {}, title), h('span', {}, detail)), action);
  const reviewNow = Math.min(cards.length, SESSION);

  const list = [];
  if (cards.length) list.push(row('todo', `Review ${reviewNow} ${reviewNow === 1 ? 'card' : 'cards'}`, cards.length > SESSION ? `${cards.length} are due. The rest can wait.` : 'Before they slip away', button('Review', () => go('#/review'))));
  else if (reviewed) list.push(row('todo done', 'Review', 'Nothing due right now', h('span', { class: 'tick' }, icon('check'))));
  if (step) list.push(row('todo', step.step.name, `${step.parent.title}, about ${step.step.minutes} minutes`, button(cards.length ? 'Open' : 'Start', () => go(`#/do/${step.id}`), cards.length ? 'quiet' : 'primary')));
  else list.push(row('todo done', 'You’ve finished the course', 'Keep reviewing, and grow My words from real Egyptian', h('span', { class: 'tick' }, icon('check'))));
  const old = outdated();
  if (old) list.push(row('todo', `New in ${old.title}`, 'Words and practice added since you finished it', button('Open', () => go(`#/fresh/${old.id}`), 'quiet')));
  if (learned.length >= 12) list.push(row('todo', 'Speed round', `One minute. Best: ${state.best}`, button('Go', () => go('#/speed'), 'quiet')));

  return page('Today', [
    header(),
    h('h1', { class: 'day' }, new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })),
    saveFailed ? h('p', { class: 'warn' }, 'This browser isn’t letting the app save. Leave private browsing, or your progress will be lost.') : null,
    h('ul', { class: 'plan' }, list),
    mission ? h('section', { class: 'card mission' }, h('h2', {}, 'Mission: ', mission.title), h('p', {}, rich(mission.mission)),
      button('I did it', () => { state.missions[mission.id] = new Date().toISOString(); save(); go('#/today'); window.dispatchEvent(new Event('hashchange')); }, 'quiet')) : null,
    weekCard(),
    hasVoice() ? null : h('p', { class: 'note' }, 'Your device hasn’t offered an Arabic voice, so sound is off. ', h('a', { href: '#/settings' }, 'Test it in Settings')),
  ]);
}

function header() {
  return h('header', { class: 'top' }, plate('Arabic 101', 'عَرَبِي ١٠١'), cat(), h('a', { class: 'icon-btn', href: '#/settings', 'aria-label': 'Settings' }, icon('gear')));
}

function weekCard() {
  const days = week();
  const totals = Object.fromEntries(Object.keys(STRANDS).map((k) => [k, days.reduce((sum, d) => sum + (d.log?.[k] || 0), 0)]));
  const sum = Object.values(totals).reduce((a, b) => a + b, 0);
  const top = Math.max(...Object.values(totals), 1);
  const low = Object.keys(totals).reduce((a, b) => (totals[b] < totals[a] ? b : a));
  const advice = { study: 'Learn some new words next.', input: 'Replay a conversation from any unit you’ve done.', output: 'Open a “Say it yourself” step next.', fluency: 'Try a speed round.' };
  const mins = (s) => (s && s < 60 ? 'under 1 min' : `${Math.round(s / 60)} min`);
  return h('section', { class: 'card' },
    h('h2', {}, 'Your week'),
    h('div', { class: 'days' }, days.map((d) => h('div', { class: d.log ? 'on' : '' }, h('i', { role: 'img', 'aria-label': d.log ? 'practiced' : 'no practice' }), h('small', {}, d.date.toLocaleDateString('en-US', { weekday: 'narrow' }))))),
    sum ? h('div', { class: 'strands' }, Object.entries(STRANDS).map(([k, s]) => h('div', { class: 'strand' }, h('span', {}, s.name), h('div', { class: 'track' }, h('i', { style: `width:${(totals[k] / top) * 100}%` })), h('small', {}, mins(totals[k]))))) : null,
    h('p', { class: 'hint' }, sum >= 600 ? `Aim for four roughly equal bars. ${advice[low]}` : 'Aim for four roughly equal kinds of practice: study, understanding, speaking and speed.'));
}

/* ---------- Path ---------- */
export function path() {
  const here = nextStep();
  const station = (parent, kind) => {
    const total = stepsOf(kind).length;
    const n = doneCount(parent, kind);
    const cls = n === total ? 'full' : parent === here?.parent ? 'here' : n ? 'part' : '';
    return h('li', { class: `station ${cls}` }, h('a', { href: `#/unit/${parent.id}` },
      h('span', { class: 'stop' }, n === total ? icon('check') : null),
      h('span', { class: 'names' }, h('strong', {}, parent.title), h('small', {}, kind === 'letters' ? 'Alphabet' : parent.goal)),
      h('span', { class: 'ar st-ar', dir: 'rtl', lang: 'ar-EG' }, parent.ar)));
  };
  const line = (code, name, list, kind, cls) => h('section', { class: `line-map ${cls}` }, h('h2', {}, h('b', {}, code), name), h('ol', {}, list.map((p) => station(p, kind))));
  return page('Path', [
    h('h1', {}, 'The route'),
    h('p', { class: 'lead' }, 'Every stop is open. Get on wherever suits you.'),
    line('A0', 'The alphabet', lessons, 'letters', 'l-a0'),
    line('A1', 'First conversations', units.filter((u) => u.level === 'A1'), 'unit', 'l-a1'),
    line('A2', 'Everyday life', units.filter((u) => u.level === 'A2'), 'unit', 'l-a2'),
    h('p', { class: 'note' }, 'After A2 the best teacher is Egypt itself. The ', h('a', { href: '#/guide' }, 'guide'), ' shows how to keep going.'),
  ]);
}

export function unit(id) {
  const parent = unitById.get(id) || lessons.find((l) => l.id === id);
  if (!parent) return path();
  const kind = parent.words ? 'unit' : 'letters';
  const first = stepId(parent.id, stepsOf(kind)[0].key);
  return page('Path', [
    h('a', { class: 'back', href: '#/path' }, icon('back'), 'The route'),
    plate(parent.title, parent.ar, 'wide'),
    h('p', { class: 'lead' }, parent.goal || rich(parent.note)),
    h('ol', { class: 'steps' }, stepsOf(kind).map((s) => {
      const sid = stepId(parent.id, s.key);
      return h('li', {}, h('a', { href: `#/do/${sid}`, class: state.done[sid] ? 'done' : '' },
        h('span', {}, h('strong', {}, s.name), h('small', {}, `${STRANDS[s.strand].name}, ${s.minutes} min`)), state.done[sid] ? icon('check') : null));
    })),
    state.start !== first ? button('Make this my starting point', () => { state.start = first; save(); go('#/today'); }, 'quiet') : null,
    kind === 'unit' ? [
      h('details', { class: 'card' }, h('summary', {}, `All ${parent.words.length + parent.added.length} words`), h('ul', { class: 'words' }, [...parent.words, ...parent.added].map((w) => wordRow(w)))),
      h('details', { class: 'card' }, h('summary', {}, 'Notes'), parent.notes.map((n) => [h('h3', {}, n.title), h('p', {}, rich(n.body))])),
    ] : null,
  ]);
}

const wordRow = (w, extra) => h('li', {}, h('div', { class: 'w-ar' }, ar(w.ar, 'mid'), latin(w.tr)), h('span', { class: 'w-en' }, w.en), soundButton(w), extra instanceof Node ? extra : null);

/* ---------- Words ---------- */
export function learnedWords() {
  const ids = new Set(Object.keys(state.cards).map((k) => k.split('|')[0]));
  return [...ids].filter((id) => !letterById.has(id) && !sentenceById.has(id)).map((id) => lookup(`${id}|r`)).filter(Boolean);
}

/** The words most likely to be forgotten first, with a little chance mixed in so practice varies. */
export function weakestFirst(list) {
  const hold = (w) => Math.min(...['r', 'p'].map((side) => state.cards[`${w.id}|${side}`]?.stability || 0));
  return list.map((w) => [w, (hold(w) + 1) * (0.5 + Math.random())]).sort((a, b) => a[1] - b[1]).map(([w]) => w);
}

/** The first finished unit that has gained material since. */
const outdated = () => units.find((u) => state.done[stepId(u.id, 'story')] && !state.done[stepId(u.id, 'fresh')] && u.needed.some((w) => !state.cards[`${w.id}|r`]));

/** How well a word is known, from its two review cards. */
function strength(w) {
  const cards = ['r', 'p'].map((side) => state.cards[`${w.id}|${side}`]).filter(Boolean);
  if (!cards.some((c) => c.reps)) return 'new';
  return cards.every(isSolid) ? 'solid' : 'learning';
}
const STRENGTHS = { new: 'New', learning: 'Learning', solid: 'Solid' };

export function words() {
  const learned = learnedWords().map((w) => ({ ...w, strength: strength(w) }));
  const refresh = () => window.dispatchEvent(new Event('hashchange'));

  const field = (name, label, attrs = {}) => h('label', {}, label, h('input', { name, autocomplete: 'off', ...attrs }));
  const form = h('form', { class: 'add', onsubmit: (e) => {
    e.preventDefault();
    const data = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
    if (!data.ar || !data.en) return;
    const id = `my-${Date.now().toString(36)}`;
    state.custom[id] = { id, ...data };
    remember([id]);
    refresh();
  } },
  h('p', { class: 'hint' }, 'From a song, a friend or a film. It joins your daily review tomorrow.'),
  field('ar', 'Arabic', { dir: 'rtl', lang: 'ar', required: true, class: 'ar-input' }), field('en', 'Meaning', { required: true }), field('tr', 'How it sounds (optional)', { autocapitalize: 'none' }),
  h('button', { class: 'btn primary' }, 'Add word'));
  const adder = h('details', { class: 'card' }, h('summary', {}, 'Add a word of your own'), form);

  if (!learned.length) {
    return page('Words', [h('h1', {}, 'Words'), h('div', { class: 'empty' }, cat(), h('p', {}, 'Every word you meet in a lesson is kept here, ready to study again.'), button('Learn your first words', () => { const next = nextStep(); go(next ? `#/do/${next.id}` : '#/path'); })), adder]);
  }

  const remove = (w) => h('button', { type: 'button', class: 'icon-btn', 'aria-label': `Remove ${w.en}`, onclick: () => {
    if (!window.confirm(`Remove “${w.en}” and its review history?`)) return;
    delete state.custom[w.id];
    delete state.cards[`${w.id}|r`];
    delete state.cards[`${w.id}|p`];
    save();
    refresh();
  } }, icon('close'));

  const groups = [
    { title: 'My words', list: learned.filter((w) => state.custom[w.id]) },
    ...[...units].reverse().map((u) => ({ unit: u, title: `${u.number}. ${u.title}`, list: learned.filter((w) => w.unit === u.id) })),
  ].filter((g) => g.list.length);

  const shelves = h('div', { class: 'shelves', 'aria-live': 'polite' });
  let query = '';
  let filter = 'all';
  const draw = () => {
    const wanted = query.toLowerCase();
    const plain = fold(query);
    const match = (w) => (filter === 'all' || w.strength === filter)
      && (!query || w.en.toLowerCase().includes(wanted) || (w.tr || '').toLowerCase().includes(wanted) || (plain && fold(w.ar).includes(plain)));
    const shown = groups.map((g) => ({ ...g, list: g.list.filter(match) })).filter((g) => g.list.length);
    shelves.replaceChildren(...(shown.length ? shown.map((g) => h('section', {},
      h('div', { class: 'shelf-head' }, h('h2', {}, g.title), g.unit && !query && filter === 'all' ? h('a', { class: 'link', href: `#/practice/${g.unit.id}` }, 'Practice') : null),
      h('ul', { class: 'words' }, g.list.map((w) => wordRow(w, h('span', { class: 'row-end' }, h('i', { class: `level ${w.strength}`, role: 'img', 'aria-label': STRENGTHS[w.strength], title: STRENGTHS[w.strength] }), state.custom[w.id] ? remove(w) : null))))))
      : [h('p', { class: 'hint' }, 'No words match.')]));
  };
  const count = (key) => learned.filter((w) => key === 'all' || w.strength === key).length;
  const chips = Object.entries({ all: 'All', ...STRENGTHS }).map(([key, name]) => h('button', {
    type: 'button',
    class: 'chip',
    'aria-pressed': String(key === filter),
    onclick: (e) => { filter = key; chips.forEach((c) => c.setAttribute('aria-pressed', String(c === e.currentTarget))); draw(); },
  }, key === 'all' ? null : h('i', { class: `level ${key}` }), `${name} ${count(key)}`));
  draw();

  return page('Words', [
    h('div', { class: 'shelf-head' }, h('h1', {}, `${learned.length} ${learned.length === 1 ? 'word' : 'words'}`), h('a', { class: 'btn primary', href: '#/practice' }, 'Practice')),
    h('input', { type: 'search', placeholder: 'Search in Arabic or English', 'aria-label': 'Search your words', oninput: (e) => { query = e.target.value.trim(); draw(); } }),
    h('div', { class: 'chips' }, chips),
    shelves,
    adder,
    h('p', { class: 'hint' }, 'A word turns solid once you’re likely to remember it for three weeks.'),
  ]);
}

/* ---------- Guide ---------- */
export function guide() {
  return page('Guide', [
    h('h1', {}, 'The long view'),
    h('p', { class: 'lead' }, 'Language levels run from A1 to C2. This app teaches A0 to A2, and its review keeps working for you long after that.'),
    h('ol', { class: 'levels' }, levels.map((l) => h('li', { class: l.where }, h('b', {}, l.code), h('div', {}, h('h2', {}, l.name), h('p', {}, l.can), h('p', { class: 'hint' }, l.next))))),
    h('h2', { class: 'section' }, 'Why the lessons work this way'),
    method.map((m) => h('details', { class: 'card' }, h('summary', {}, m.title), h('p', {}, m.body))),
    h('h2', { class: 'section' }, 'Immersion you can start now'),
    h('ul', { class: 'links' }, resources.map((r) => h('li', {}, h('a', { href: r.url, target: '_blank', rel: 'noopener' }, r.name), h('small', {}, `From ${r.from}`), h('p', {}, r.what)))),
    h('p', { class: 'note' }, 'An app can’t replace people. From about unit 6, one conversation a week with a tutor or exchange partner will do more for your speaking than anything here.'),
  ]);
}

/* ---------- Settings ---------- */
export function settings() {
  const toggle = (key, title, detail) => h('label', { class: 'toggle' }, h('span', {}, h('strong', {}, title), h('small', {}, detail)),
    h('input', { type: 'checkbox', role: 'switch', checked: state.settings[key], onchange: (e) => { state.settings[key] = e.target.checked; save(); } }));
  const message = h('p', { class: 'hint', role: 'status' });
  const tell = (text) => { message.textContent = text; };
  const box = h('textarea', { rows: 3, placeholder: 'Paste a backup here', 'aria-label': 'Backup text' });
  const load = (text) => {
    if (!window.confirm('Replace the progress on this device with this backup?')) return;
    try { restore(text); tell('Progress restored.'); } catch { tell('That doesn’t look like an Arabic 101 backup. Nothing was changed.'); }
  };
  const share = async () => {
    const file = new File([backup()], 'arabic-101-backup.json', { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); tell('Backup shared.'); } catch { /* closed the share sheet */ }
      return;
    }
    const url = URL.createObjectURL(file);
    h('a', { href: url, download: file.name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    tell('Backup saved to your downloads.');
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(backup()); tell('Copied. Paste it into Notes to keep it safe.'); } catch { box.value = backup(); box.select(); tell('Copy the text in the box and keep it somewhere safe.'); }
  };
  const lessonSample = units[0].words[2];
  const sample = { ar: 'أَهْلًا، إِزَّيَّك؟', tr: 'ahlan, izzayyak?' };
  return page('Today', [
    h('a', { class: 'back', href: '#/today' }, icon('back'), 'Today'),
    h('h1', {}, 'Settings'),
    h('section', { class: 'card' },
      toggle('vowels', 'Vowel marks', 'Real Egyptian writing leaves them out. Try switching them off around unit 11.'),
      toggle('latin', 'Latin spelling', 'Shows how words sound. Hide it once you trust your reading.'),
      toggle('effects', 'Sound effects', 'The ding for a right answer, and other small sounds.'),
      toggle('speaking', 'Grade my speaking', 'Uses your device’s speech recognition. Apple or Google may process the recording. This app never stores it.'),
      toggle('autoplay', 'Play sound automatically', 'When a new word or letter appears.')),
    h('section', { class: 'card' }, h('h2', {}, 'Sound'),
      h('p', {}, 'Lessons use AI-made Egyptian voices. Your own words, and any phrase without a clip yet, use your device’s Arabic voice.'),
      h('div', { class: 'example' }, ar(lessonSample.ar, 'mid'), sounds(lessonSample)),
      hasDeviceVoice() ? [h('p', {}, 'That voice is usually Modern Standard and not Cairo, so when it and the Latin spelling disagree, trust the spelling.')]
        : [h('p', {}, 'This device hasn’t listed an Arabic voice, but it may still have one. Turn your volume up and test it.'),
          h('div', { class: 'pair' }, button('Play a test', () => say(sample, { device: true })),
            button('I heard Arabic', () => { state.settings.heardVoice = true; save(); window.dispatchEvent(new Event('hashchange')); }, 'quiet')),
          h('p', { class: 'hint' }, 'If you heard nothing on an iPhone, open Settings, Accessibility, then Read & Speak (Spoken Content on older versions), then Voices, and look for Arabic. Then close this app and open it again.')]),
    h('section', { class: 'card' }, h('h2', {}, 'Keep your progress safe'),
      h('p', {}, 'Progress lives only in this browser on this device. iPhones can clear a site’s data if you don’t open it for a week or so, so save a backup now and then.'),
      h('div', { class: 'pair' }, button('Save a backup', share), button('Copy as text', copy, 'quiet')),
      message, box, button('Restore from text', () => { if (box.value.trim()) load(box.value); }, 'quiet'),
      h('label', { class: 'file' }, 'Or restore from a file', h('input', { type: 'file', accept: '.json,application/json', onchange: async (e) => { const f = e.target.files[0]; if (f) load(await f.text()); } }))),
    h('section', { class: 'card' }, h('h2', {}, 'Start over'),
      button('Erase all progress', () => { if (window.confirm('Erase all progress on this device? This can’t be undone.')) { reset(); go('#/welcome'); } }, 'danger')),
    h('p', { class: 'hint' }, 'The Arabic in this app hasn’t yet been checked by a native speaker. If something looks off, trust the Egyptians you meet.'),
  ]);
}

/* ---------- After an activity ---------- */
export function finished(root, { title, score, lines, action }) {
  const number = score == null ? null : h('span', {}, '0');
  root.replaceChildren(h('main', { class: 'finish' }, h('div', { class: 'greeting' }, plate('Well done', 'بْرَافُو', 'hero'), cat('happy')), h('h1', {}, number, title), lines.filter(Boolean).map((l) => h('p', { class: 'lead' }, l)), action, h('a', { class: 'btn quiet', href: '#/today' }, 'Back to Today')));
  if (number) countUp(number, score);
  chime('finish');
  confetti(root.querySelector('.cat'), 70);
}

export const TABS = [['Today', 'today', 'today'], ['Path', 'path', 'path'], ['Words', 'words', 'words'], ['Guide', 'guide', 'guide']];
function page(tab, body) {
  return [h('main', { class: 'page' }, body),
    h('nav', { class: 'tabs', 'aria-label': 'Main' }, TABS.map(([name, hash, ic]) => h('a', { href: `#/${hash}`, 'aria-current': name === tab ? 'page' : null }, icon(ic), name)))];
}

