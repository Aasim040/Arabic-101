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

export function build(sentence, others = []) {
  const target = sentence.ar.split(' ');
  const extra = shuffle(others.flatMap((s) => s.ar.split(' ')).filter((t) => !target.includes(t))).slice(0, 2);
  return { type: 'build', sentence, target, tiles: shuffle([...target, ...extra]) };
}

/** Extra practice on words already met: a mix of question types, up to `limit` words. */
export function practiceQueue(words, pool, { sound = false, limit = 15 } = {}) {
  const asks = sound ? ['read', 'recall', 'listen'] : ['read', 'recall'];
  return shuffle(words).slice(0, limit).map((w, i) => choice(w, pool, asks[i % asks.length]));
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

export function unitQueue(unit, key, { sound = false } = {}) {
  const half = Math.ceil(unit.words.length / 2);
  switch (key) {
    case 'words1': return wordQueue(unit.words.slice(0, half), unit.words, sound);
    case 'words2': return wordQueue(unit.words.slice(half), unit.words, sound);
    case 'patterns': return [
      ...unit.notes.map((note) => ({ type: 'note', note })),
      ...unit.sentences.map((s) => build(s, unit.sentences.filter((o) => o !== s))),
    ];
    case 'story': return [
      { type: 'story', story: unit.story },
      ...unit.story.questions.map((question) => ({ type: 'question', question })),
    ];
    case 'speak': return [
      ...shuffle(unit.sentences).map((sentence) => ({ type: 'speak', sentence })),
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
