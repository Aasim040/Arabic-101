import { letterLessons } from './letters.js';
import a1 from './units-a1.js';
import a2 from './units-a2.js';
import extras from './extras.js';

const phrase = ([en, ar, tr]) => ({ en, ar, tr });
const word = (unit) => ([id, ar, tr, en, root]) => ({ id: `${unit}-${id}`, ar, tr, en, root: root || null, unit });

/** The answer sits in [brackets]. `before` and `after` are what surrounds the gap. */
function drill([en, marked, tr, wrong]) {
  const [before, gap, after] = marked.split(/[[\]]/);
  return { en, tr, ar: before + gap + after, before, gap, after, wrong };
}

function shapeUnit(raw, index) {
  return {
    ...raw,
    number: index + 1,
    words: raw.words.map(word(raw.id)),
    added: extras[raw.id].words.filter(Array.isArray).map(word(raw.id)), // extra words that belong to this unit
    drills: extras[raw.id].drills.map(drill),
    sentences: raw.sentences.map((s, i) => ({ id: `${raw.id}.s${i}`, ...phrase(s) })),
    story: {
      title: raw.story.title,
      lines: raw.story.lines.map(([who, en, ar, tr]) => ({ who, en, ar, tr })),
      questions: raw.story.questions.map(([q, options, answer]) => ({ q, options, answer })),
    },
  };
}

export const lessons = letterLessons;
export const units = [...a1, ...a2].map(shapeUnit);
export const unitById = new Map(units.map((u) => [u.id, u]));
export const lessonById = new Map(lessons.map((l) => [l.id, l]));
export const wordById = new Map(units.flatMap((u) => [...u.words, ...u.added]).map((w) => [w.id, w]));
export const sentenceById = new Map(units.flatMap((u) => u.sentences).map((s) => [s.id, s]));
// Words taught just before a unit's conversation: its own extras, and some borrowed from other units.
for (const u of units) u.needed = extras[u.id].words.map((w) => wordById.get(Array.isArray(w) ? `${u.id}-${w[0]}` : w));
export const letterById = new Map(lessons.flatMap((l) => l.letters).map((l) => [l.id, l]));

// The activities in each unit. `strand` ties each one to Nation's four strands.
export const STRANDS = {
  study: { name: 'Study', hint: 'words, patterns and review' },
  input: { name: 'Understand', hint: 'listening and reading' },
  output: { name: 'Speak', hint: 'saying things yourself' },
  fluency: { name: 'Speed', hint: 'getting faster with what you know' },
};

export const UNIT_STEPS = [
  { key: 'words1', name: 'New words, part 1', strand: 'study', minutes: 5 },
  { key: 'words2', name: 'New words, part 2', strand: 'study', minutes: 5 },
  { key: 'patterns', name: 'How it works', strand: 'study', minutes: 8 },
  { key: 'story', name: 'Listen and read', strand: 'input', minutes: 8 },
  { key: 'speak', name: 'Say it yourself', strand: 'output', minutes: 7 },
  { key: 'speed', name: 'Speed round', strand: 'fluency', minutes: 2 },
];

export const LETTER_STEPS = [
  { key: 'letters', name: 'Meet the letters', strand: 'study', minutes: 5 },
  { key: 'reading', name: 'Read real words', strand: 'input', minutes: 3 },
];

export const stepId = (parentId, key) => `${parentId}/${key}`;

/** Every step in course order, as { id, parent, step, kind }. */
export const course = [
  ...lessons.flatMap((parent) => LETTER_STEPS.map((step) => ({ id: stepId(parent.id, step.key), parent, step, kind: 'letters' }))),
  ...units.flatMap((parent) => UNIT_STEPS.map((step) => ({ id: stepId(parent.id, step.key), parent, step, kind: 'unit' }))),
];
export const stepById = new Map(course.map((s) => [s.id, s]));
