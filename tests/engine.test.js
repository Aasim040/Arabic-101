import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { newCards, grade, preview, dueKeys, GRADES } from '../js/srs.js';
import { parse } from '../js/store.js';
import { units, lessons, UNIT_STEPS } from '../js/content/index.js';
import { unitQueue, letterQueue, practiceQueue, freshQueue, choice, build, turns, speakers } from '../js/exercises.js';
import { normalise, segments, speakable, letterForms, clipName, fold } from '../js/arabic.js';
import { clips } from '../js/content/clips.js';
import { wav } from '../js/effects.js';
import { rankVoice } from '../js/speech.js';
import { gradeSpeech, bestGrade, band } from '../js/listen.js';

const DAY = 86400000;
const now = new Date('2026-03-01T10:00:00');

test('new cards come back tomorrow, recall a day after recognition', () => {
  const cards = newCards('w', now);
  assert.deepEqual(dueKeys(cards, now), []);
  assert.deepEqual(dueKeys(cards, new Date(now.getTime() + DAY)), ['w|r']);
  assert.deepEqual(dueKeys(cards, new Date(now.getTime() + 2 * DAY)), ['w|r', 'w|p']);
});

test('better grades mean longer gaps, and gaps grow with success', () => {
  let card = newCards('w', now)['w|r'];
  const gaps = preview(card, now);
  assert.deepEqual([...gaps].sort((a, b) => a - b), gaps);
  let at = now;
  let last = 0;
  for (let i = 0; i < 4; i++) {
    card = grade(card, GRADES[2].rating, at);
    const gap = new Date(card.due) - at;
    assert.ok(gap > last);
    last = gap;
    at = new Date(card.due);
  }
  assert.ok(new Date(grade(card, GRADES[0].rating, at).due) - at < last);
});

test('cards survive being saved as JSON', () => {
  const card = grade(newCards('w', now)['w|r'], GRADES[2].rating, now);
  assert.deepEqual(JSON.parse(JSON.stringify(card)), card);
});

test('backups are checked before they replace anything', () => {
  assert.equal(parse('{"version":1}').settings.vowels, true);
  for (const bad of ['', 'null', '{}', '{"version":2}', '{"version":1,"cards":[]}', '{"version":1,"cards":{"a":{"due":"nope"}}}']) assert.throws(() => parse(bad), bad);
});

test('every step produces a playable queue', () => {
  for (const sound of [true, false]) {
    for (const u of units) {
      for (const { key } of UNIT_STEPS.filter((s) => s.key !== 'speed')) {
        const queue = unitQueue(u, key, { sound });
        assert.ok(queue.length);
        for (const item of queue.filter((q) => q.type === 'choice')) {
          assert.equal(item.options.length, 4);
          assert.ok(item.options.includes(item.word));
          assert.equal(new Set(item.options.map((o) => o.en)).size, 4);
        }
        if (!sound) assert.ok(!queue.some((q) => q.ask === 'listen'));
      }
    }
  }
});

test('the two word steps together cover every word', () => {
  for (const u of units) {
    const met = ['words1', 'words2'].flatMap((k) => unitQueue(u, k)).filter((q) => q.type === 'word').map((q) => q.word.id);
    assert.deepEqual(new Set(met), new Set(u.words.map((w) => w.id)));
  }
});

test('letter listening questions have one right answer', () => {
  lessons.forEach((lesson, i) => {
    const known = lessons.slice(0, i).flatMap((l) => l.letters);
    for (const item of letterQueue(lesson, 'letters', known, { sound: true }).filter((q) => q.type === 'hear')) {
      assert.ok(item.options.length >= 2, item.letter.name);
      for (const o of item.options) if (o !== item.letter) assert.ok(!item.letter.ex.ar.includes(o.ch));
    }
  });
});

test('sentence tiles can always rebuild the sentence', () => {
  for (const s of units.flatMap((u) => u.sentences)) {
    const { target, tiles } = build(s, units[0].sentences);
    for (const t of target) assert.ok(tiles.includes(t));
    assert.equal(normalise(target.join(' ')), normalise(s.ar));
  }
});

test('Arabic helpers', () => {
  assert.equal(normalise('إِزَّيَّك؟'), 'إزيك');
  assert.equal(fold('أَهْلًا'), fold('اهلا'));
  assert.deepEqual(segments('a {ب} c'), [{ text: 'a ' }, { ar: 'ب' }, { text: ' c' }]);
  assert.equal(speakable('قَهْوَة', 'ʾahwa'), 'أَهْوَة');
  assert.equal(speakable('القَاهْرَة', 'il-qahira'), 'القَاهْرَة');
  assert.equal(letterForms('د', false).length, 2);
  assert.equal(choice(units[0].words[0], units[0].words, 'read').options.length, 4);
});

test('each phrase gets its own clip name, and listed clips match the files', () => {
  const texts = new Set([...units.flatMap((u) => [...u.words, ...u.added, ...u.sentences, ...u.drills, ...u.story.lines]), ...lessons.flatMap((l) => [...l.read, ...l.letters.map((x) => x.ex)])].map((p) => p.ar.normalize('NFC')));
  const names = new Set([...texts].map(clipName));
  assert.equal(names.size, texts.size);
  for (const name of clips) assert.ok(names.has(name), `${name} isn't used by any lesson`);
  const files = existsSync('audio') ? readdirSync('audio').filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)) : [];
  assert.deepEqual(files.sort(), [...clips].sort());
});

test('sound effects are valid, audible WAV files', () => {
  const buffer = wav([{ hz: 440, at: 0, length: 0.1, loud: 0.4 }]);
  const view = new DataView(buffer);
  assert.equal(Buffer.from(buffer).toString('latin1', 0, 4), 'RIFF');
  assert.equal(view.getUint32(40, true), buffer.byteLength - 44);
  const loudest = Math.max(...new Int16Array(buffer, 44).map(Math.abs));
  assert.ok(loudest > 3000 && loudest < 32767);
});

test('practice asks about words you have met, each once', () => {
  const met = units[1].words.slice(0, 3);
  const queue = practiceQueue(met, [...met, ...units[0].words], { sound: true });
  assert.deepEqual(new Set(queue.map((q) => q.word.id)), new Set(met.map((w) => w.id)));
  assert.ok(queue.every((q) => q.options.length === 4));
});

test('the most natural device voice wins', () => {
  const voices = [{ lang: 'ar-SA', name: 'Eloquence Reed' }, { lang: 'ar-SA', name: 'Majed' }, { lang: 'ar-SA', name: 'Majed (Enhanced)' }, { lang: 'ar-EG', name: 'Salma' }];
  assert.deepEqual([...voices].sort((a, b) => rankVoice(b) - rankVoice(a)).map((v) => v.name), ['Salma', 'Majed (Enhanced)', 'Majed', 'Eloquence Reed']);
});

test('the offline list matches the files on disk', () => {
  const listed = readFileSync('sw.js', 'utf8').match(/'[^']+\.(?:js|mjs|css|woff2|png)'/g).map((s) => s.slice(1, -1)).sort();
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(`${dir}/${f.name}`) : `${dir}/${f.name}`));
  const actual = ['js', 'css', 'fonts', 'icons'].flatMap(walk).filter((f) => /\.(js|mjs|css|woff2|png)$/.test(f)).sort();
  assert.deepEqual(listed, actual);
});

test('speaking: the right phrase scores well however a recognizer spells it', () => {
  const same = [
    ['أَنَا مِن مَصْر', 'انا من مصر'],
    ['دَه كِتَاب جِدِيد', 'ده كتاب غديد'],
    ['إِنْتِي مَصْرِيَّة؟', 'انت مصرية'],
    ['عَنْدِي أَخّ وِأُخْت', 'عندي اخ واخت'],
    ['عَنْدِي خَمْسَة', 'عندي ٥'],
  ];
  for (const [ar, heard] of same) assert.equal(band(gradeSpeech(ar, heard).score), 'good', `${ar} / ${heard} ${gradeSpeech(ar, heard).score}`);
  for (const unit of units) for (const s of unit.sentences) {
    const { score, words } = gradeSpeech(s.ar, s.ar);
    assert.equal(score, 1);
    assert.equal(words.length, s.ar.split(' ').length, s.ar);
  }
});

test('speaking: a wrong or missing word is the one marked', () => {
  const { words } = gradeSpeech('دَه كِتَاب جِدِيد', 'ده جديد');
  assert.deepEqual(words.map((w) => band(w.score)), ['good', 'miss', 'good']);
  assert.equal(gradeSpeech('أَنَا مِن مَصْر', '').score, 0);
  const all = units.flatMap((u) => u.sentences);
  const passed = all.filter((s, i) => band(gradeSpeech(s.ar, all[(i + 7) % all.length].ar).score) === 'good');
  assert.deepEqual(passed, []);
});

test('speaking: the kindest of several guesses counts', () => {
  assert.equal(bestGrade('فِين المُفْتَاح؟', ['في المطار', 'فين المفتاح']).heard, 'فين المفتاح');
});

test('a conversation is preceded only by the words not met yet', () => {
  const [u] = units;
  const known = new Set([u.needed[0].id]);
  const words = (q) => q.filter((i) => i.type === 'word').map((i) => i.word.id);
  assert.deepEqual(words(unitQueue(u, 'story', { known })), u.needed.slice(1).map((w) => w.id));
  assert.deepEqual(words(freshQueue(u, known)), u.needed.slice(1).map((w) => w.id));
});

test('dictation uses real lines and can be rebuilt', () => {
  for (const u of units) {
    const heard = unitQueue(u, 'story', { sound: true }).filter((q) => q.heard);
    assert.equal(heard.length, 2, u.id);
    for (const q of heard) {
      assert.equal(normalise(q.target.join(' ')), normalise(q.sentence.ar));
      assert.ok(q.target.every((t) => q.tiles.includes(t)));
    }
    assert.ok(!unitQueue(u, 'story', { sound: false }).some((q) => q.heard));
  }
});

test('acting a part covers all of that person’s lines in order', () => {
  for (const { story } of units) for (const who of speakers(story)) {
    const mine = turns(story, who);
    assert.deepEqual(mine.map((t) => t.sentence), story.lines.filter((l) => l.who === who));
    assert.ok(mine.every((t) => t.before.every((l) => l.who !== who)));
  }
});
