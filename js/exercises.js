// Turns content into a queue of exercises. Pure functions, so they can be tested without a browser.

export function shuffle(list, random = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Pick wrong answers that differ from the right one in both languages. */
export function distractors(word, pool, count) {
  const seen = new Set([word.en]);
  const seenAr = new Set([word.ar]);
  const picks = [];
  for (const other of shuffle(pool)) {
    if (picks.length === count) break;
    if (seen.has(other.en) || seenAr.has(other.ar)) continue;
    seen.add(other.en);
    seenAr.add(other.ar);
    picks.push(other);
  }
  return picks;
}

/** ask: 'read' (Arabic → English), 'listen' (sound → English) or 'recall' (English → Arabic) */
export function choice(word, pool, ask, count = 3) {
  return { type: 'choice', ask, word, options: shuffle([word, ...distractors(word, pool, count)]) };
}

/** Put a sentence together from tiles, from its English or, with `heard`, from its sound. */
export function build(sentence, others = [], { heard = false } = {}) {
  const tiles = (s) => s.ar.replace(/[؟،.!«»:]/g, '').split(' ').filter(Boolean);
  const target = tiles(sentence);
  const extra = shuffle([...new Set(others.flatMap(tiles))].filter((t) => !target.includes(t))).slice(0, 2);
  return { type: 'build', sentence, target, heard, tiles: shuffle([...target, ...extra]) };
}

/** Fill the gap with the right form. */
export const drill = (d) => ({ type: 'drill', drill: d, options: shuffle([d.gap, ...d.wrong]) });

/** Short conversation lines to rebuild by ear. */
function dictation(story, count = 2) {
  const short = story.lines.filter((l) => { const n = l.ar.split(' ').length; return n >= 3 && n <= 7; });
  return shuffle(short).slice(0, count).map((line) => build(line, story.lines.filter((o) => o !== line), { heard: true }));
}

export const speakers = (story) => [...new Set(story.lines.map((l) => l.who))];

/** One person's turns in a conversation, each with what was said since their last one. */
export function turns(story, who) {
  const queue = [];
  let before = [];
  for (const line of story.lines) {
    if (line.who === who) { queue.push({ type: 'speak', sentence: line, before }); before = []; } else before.push(line);
  }
  return queue;
}

/** Meet a few words, then check them. */
function meet(words, pool) {
  return [...words.map((word) => ({ type: 'word', word })), ...shuffle(words).map((w) => choice(w, pool, 'read'))];
}

/** What was added to a unit after the learner finished it. */
export const freshQueue = (unit, known = new Set()) => [
  ...meet(unit.needed.filter((w) => !known.has(w.id)), [...unit.needed, ...unit.words]),
  ...unit.drills.map(drill),
];

/** Extra practice on words already met: a mix of question types on the first `limit` words. */
export function practiceQueue(words, pool, { sound = false, limit = 15 } = {}) {
  const asks = sound ? ['read', 'recall', 'listen'] : ['read', 'recall'];
  return shuffle(words.slice(0, limit)).map((w, i) => choice(w, pool, asks[i % asks.length]));
}

function wordQueue(words, pool, sound) {
  const queue = [];
  // Meet words three at a time, and test each group before moving on.
  for (let i = 0; i < words.length; i += 3) {
    const group = words.slice(i, i + 3);
    queue.push(...group.map((word) => ({ type: 'word', word })));
    queue.push(...shuffle(group).map((w) => choice(w, pool, 'read')));
  }
  queue.push(...shuffle(words).map((w, i) => choice(w, pool, sound && i % 2 ? 'listen' : 'recall')));
  return queue;
}

/** `known` holds ids of words already met. `earlier` holds drills from units already done, for mixing in. */
export function unitQueue(unit, key, { sound = false, known = new Set(), earlier = [] } = {}) {
  const half = Math.ceil(unit.words.length / 2);
  switch (key) {
    case 'words1': return wordQueue(unit.words.slice(0, half), unit.words, sound);
    case 'words2': return wordQueue(unit.words.slice(half), unit.words, sound);
    case 'patterns': return [
      ...unit.notes.map((note) => ({ type: 'note', note })),
      ...unit.drills.map(drill),
      ...unit.sentences.map((s) => build(s, unit.sentences.filter((o) => o !== s))),
      ...shuffle(earlier).slice(0, 2).map(drill),
    ];
    case 'story': return [
      ...meet(unit.needed.filter((w) => !known.has(w.id)), [...unit.needed, ...unit.words]),
      { type: 'story', story: unit.story },
      ...unit.story.questions.map((question) => ({ type: 'question', question })),
      ...(sound ? dictation(unit.story) : []),
    ];
    case 'speak': return [
      ...shuffle(unit.sentences).map((sentence) => ({ type: 'speak', sentence })),
      ...(speakers(unit.story).length > 1 ? [{ type: 'role', story: unit.story }] : []),
      { type: 'mission', unit },
    ];
    default: throw new Error(`Unknown step: ${key}`);
  }
}

export function letterQueue(lesson, key, known, { sound = false } = {}) {
  if (key === 'reading') {
    return shuffle(lesson.read).map((word) => ({ type: 'decode', word }));
  }
  const pool = [...known, ...lesson.letters];
  const asWord = (l) => ({ id: l.id, ar: l.ch, tr: l.name, en: `${l.sound} (${l.name})`, say: l.ex });
  const all = pool.map(asWord);
  return [
    { type: 'note', note: { title: lesson.title, body: lesson.note } },
    ...lesson.letters.map((letter) => ({ type: 'letter', letter })),
    ...shuffle(lesson.letters).map((l) => choice(asWord(l), all, 'read')),
    ...shuffle(lesson.letters).map((l) => choice(asWord(l), all, 'recall')),
    ...(sound ? shuffle(lesson.letters).map((l) => hearing(l, pool)) : []),
  ];
}

/** "Which letter is in this word?" The wrong options must not be in the word, by shape or by sound. */
function hearing(letter, pool) {
  const wrong = pool.filter((o) => !letter.ex.ar.includes(o.ch) && !letter.ex.tr.includes(o.sound));
  return { type: 'hear', letter, options: shuffle([letter, ...shuffle(wrong).slice(0, 2)]) };
}
