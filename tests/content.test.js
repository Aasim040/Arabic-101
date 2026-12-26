import test from 'node:test';
import assert from 'node:assert/strict';
import { units, lessons, course } from '../js/content/index.js';
import { bare } from '../js/arabic.js';

const SOUND = { ب: 'b', ت: 't', ث: 's', ج: 'g', ح: 'ḥ', خ: 'x', د: 'd', ذ: 'z', ر: 'r', ز: 'z', س: 's', ش: 'š', ص: 'ṣ', ض: 'ḍ', ط: 'ṭ', ظ: 'ẓ', ع: 'ʿ', غ: 'ġ', ف: 'f', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h' };
const squash = (s) => s.replace(/(.)\1+/gu, '$1');

const assimilate = (s) => s.replace(/nb/g, 'mb'); // n is said m before b

/** Consonants only, so the Arabic and the Latin spelling can be checked against each other. */
const fromArabic = (ar) => assimilate(squash([...bare(ar).split(/\s+/)
  .map((w) => w.replace(/^([وفب]?)ال(?!ل|ك$)/, '$1').replace(/^لل(?!ه)/, 'ل')).join('')].map((c) => SOUND[c] || '').join('')));
const fromLatin = (tr) => assimilate(squash([...tr.toLowerCase()
  .replace(/(^|[\s-])i?(sh|[lsṣtṭdḍzẓrngz])-(?=\S)/g, '$1')
  .replace(/kh/g, 'x').replace(/sh/g, 'š').replace(/gh/g, 'ġ')].filter((c) => 'btsgḥxdzršṣḍṭẓʿġfklmnh'.includes(c)).join('')));

const phrases = [
  ...units.flatMap((u) => [...u.words, ...u.added, ...u.sentences, ...u.drills, ...u.story.lines]),
  ...lessons.flatMap((l) => [...l.read, ...l.letters.map((x) => x.ex)]),
];

// Spellings where Arabic writes a letter that isn't said, or says one that isn't written.
const SILENT = new Set(['دَه', 'كِدَه', 'أَيْوَه', 'النَّهَارْدَه', 'لِسَّه']);
const clean = (ar) => ar.split(/\s+/).map((w) => {
  const core = w.replace(/[؟!،.«»:]/g, '');
  for (const s of SILENT) if (core === s || core === `وِ${s}`) return core.slice(0, -1);
  if (/ُّ?ه$/.test(core.normalize('NFC')) || /ُّه$/.test(core)) return core.slice(0, -1); // "his" is said -u
  if (/ِّ?ة$/.test(core.normalize('NFC')) || /ِّة$/.test(core)) return `${core.slice(0, -1)}ت`; // "of" keeps the t: maḥaṭṭit il-metru
  return core.replace(/ًا$/, 'ن'); // -an
}).join(' ');

test('the Latin spelling has the same consonants as the Arabic', () => {
  const wrong = phrases.filter((p) => fromArabic(clean(p.ar)) !== fromLatin(p.tr)).map((p) => `${p.ar} | ${p.tr} | ${fromArabic(clean(p.ar))} vs ${fromLatin(p.tr)}`);
  assert.deepEqual(wrong, []);
});

test('ids are unique', () => {
  const words = units.flatMap((u) => [...u.words, ...u.added].map((w) => w.id));
  assert.equal(new Set(words).size, words.length);
  assert.equal(new Set(course.map((s) => s.id)).size, course.length);
});

test('every unit is complete', () => {
  for (const u of units) {
    assert.ok(u.words.length >= 12, u.id);
    assert.ok(u.sentences.length >= 5, u.id);
    assert.ok(u.notes.length && u.goal && u.mission, u.id);
    assert.equal(u.story.questions.length, 3, u.id);
    for (const q of u.story.questions) assert.ok(q.options[q.answer], u.id);
    for (const p of [...u.words, ...u.sentences, ...u.story.lines]) assert.ok(p.ar && p.tr && p.en, JSON.stringify(p));
  }
});

test('Arabic text holds no stray Latin letters, and Latin spelling no Arabic', () => {
  for (const p of phrases) {
    assert.doesNotMatch(p.ar, /[A-Za-z]/, p.ar);
    assert.doesNotMatch(p.tr, /[\u0600-\u06FF]/, p.tr);
  }
});

test('words in one unit have different meanings, so choices are never ambiguous', () => {
  for (const u of units) {
    const all = [...new Set([...u.words, ...u.needed])];
    assert.equal(new Set(all.map((w) => w.en)).size, all.length, u.id);
  }
});

test('every gap has one right answer and different wrong ones', () => {
  for (const u of units) {
    assert.ok(u.drills.length >= 5, u.id);
    assert.ok(u.needed.length && u.needed.every(Boolean), u.id);
    for (const d of u.drills) {
      assert.ok(d.gap && d.en && d.tr && d.after !== undefined, d.en);
      assert.doesNotMatch(d.ar, /[[\]]/, d.en);
      assert.equal(d.wrong.length, 2, d.en);
      assert.equal(new Set([d.gap, ...d.wrong].map((x) => x.normalize('NFC'))).size, 3, d.en);
    }
  }
});

test('no word is taught twice under two entries', () => {
  const seen = new Map();
  for (const w of units.flatMap((u) => [...u.words, ...u.added])) {
    const key = w.ar.normalize('NFC');
    assert.ok(!seen.has(key), `${w.id} repeats ${seen.get(key)}`);
    seen.set(key, w.id);
  }
});
