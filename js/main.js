import { state, save } from './store.js';
import { grade, preview, GRADES } from './srs.js';
import { hasVoice, hush, prepare } from './speech.js';
import { unitQueue, letterQueue, practiceQueue, freshQueue, drill, shuffle } from './exercises.js';
import { lessons, units, unitById, stepById, stepId } from './content/index.js';
import { play, review, speed } from './player.js';
import * as views from './views.js';
import { button } from './ui.js';

const root = document.getElementById('app');
const go = (hash) => { location.hash = hash; };

function wordsSoFar(unit) {
  const met = views.learnedWords();
  const ids = new Set(met.map((w) => w.id));
  return [...met, ...unit.words.filter((w) => !ids.has(w.id))];
}

/** Drills from units whose patterns are done. */
const drillsDone = (except) => units.filter((u) => u !== except && state.done[stepId(u.id, 'patterns')]).flatMap((u) => u.drills);
const metIds = () => new Set(views.learnedWords().map((w) => w.id));
const phrasesIn = (queue) => queue.flatMap((i) => [i.word, i.sentence, i.drill, i.letter?.ex, ...(i.story?.lines || [])]).filter((p) => p?.ar);

function finish(entry, lines) {
  state.done[entry.id] = new Date().toISOString();
  save();
  const next = views.nextStep();
  views.finished(root, {
    title: `${entry.step.name}: done`,
    lines,
    action: next ? button(`Next: ${next.step.name}`, () => go(`#/do/${next.id}`)) : null,
  });
}

function runStep(id) {
  const entry = stepById.get(id);
  if (!entry) { go('#/path'); return; }
  const { parent, step, kind } = entry;
  const onExit = () => go(`#/unit/${parent.id}`);

  if (step.key === 'speed') {
    speed(root, { words: wordsSoFar(parent), onExit, onDone: ({ score, record }) => finish(entry, [`${score} right in a minute.`, record ? 'That’s your best yet.' : null]) });
    return;
  }

  const sound = hasVoice();
  const known = kind === 'letters' ? lessons.slice(0, lessons.indexOf(parent)).flatMap((l) => l.letters) : [];
  const queue = kind === 'letters' ? letterQueue(parent, step.key, known, { sound }) : unitQueue(parent, step.key, { sound, known: metIds(), earlier: drillsDone(parent) });
  prepare(phrasesIn(queue));
  play(root, {
    queue,
    strand: step.strand,
    onExit,
    onDone: ({ missed }) => {
      const learned = queue.filter((i) => i.type === 'word').map((i) => i.word.id);
      const letters = queue.filter((i) => i.type === 'letter').map((i) => i.letter.id);
      const count = learned.length || letters.length;
      const what = learned.length ? 'words' : 'letters';
      finish(entry, [
        count ? `${count} new ${what} will come back in tomorrow’s review.` : null,
        missed ? 'The ones you missed came round again, and that’s what makes them stick.' : null,
      ]);
    },
  });
}

function route() {
  hush();
  const [, name, ...rest] = location.hash.split('/');
  const arg = decodeURIComponent(rest.join('/'));
  window.scrollTo(0, 0);
  if (!state.start || name === 'welcome') { views.welcome(root); return; }
  switch (name) {
    case 'do': runStep(arg); return;
    case 'review': {
      const keys = views.due().slice(0, views.SESSION);
      if (!keys.length) { go('#/today'); return; }
      review(root, {
        keys, lookup: views.lookup, grade, preview, GRADES,
        onExit: () => go('#/today'),
        onDone: (count) => {
          const next = views.nextStep();
          views.finished(root, { score: count, title: ` ${count === 1 ? 'card' : 'cards'} reviewed`, lines: ['Each one is now booked for the day you’re likely to need it.'], action: next ? button(`Next: ${next.step.name}`, () => go(`#/do/${next.id}`)) : null });
        },
      });
      return;
    }
    case 'fresh': {
      const parent = unitById.get(arg);
      if (!parent) { go('#/today'); return; }
      const queue = freshQueue(parent, metIds());
      prepare(phrasesIn(queue));
      play(root, {
        queue,
        strand: 'study',
        onExit: () => go('#/today'),
        onDone: () => {
          state.done[stepId(parent.id, 'fresh')] = new Date().toISOString();
          save();
          views.finished(root, { title: `${parent.title}: up to date`, lines: ['The new words join tomorrow’s review.'], action: null });
        },
      });
      return;
    }
    case 'practice': {
      const met = views.learnedWords();
      const words = views.weakestFirst(arg ? met.filter((w) => w.unit === arg) : met);
      if (!words.length) { go('#/words'); return; }
      const drills = arg ? [] : shuffle(drillsDone()).slice(0, 5).map(drill);
      const queue = [...practiceQueue(words, [...met, ...units[0].words], { sound: hasVoice() }), ...drills];
      prepare(phrasesIn(queue));
      play(root, {
        queue,
        strand: 'study',
        onExit: () => go('#/words'),
        onDone: () => views.finished(root, { score: queue.length, title: ` ${queue.length === 1 ? 'question' : 'questions'} practiced`, lines: ['Your shakiest words came first. This is extra practice, so it doesn’t change your daily review.'], action: button('Practice more', route) }),
      });
      return;
    }
    case 'speed': {
      const words = views.learnedWords();
      speed(root, { words: words.length >= 12 ? words : units[0].words, onExit: () => go('#/today'), onDone: ({ score, record }) => views.finished(root, { score, title: ' right in a minute', lines: [record ? 'That’s your best yet.' : `Your best is ${state.best}.`], action: null }) });
      return;
    }
    default: {
      const view = { today: views.today, path: views.path, unit: views.unit, words: views.words, guide: views.guide, settings: views.settings }[name] || views.today;
      root.replaceChildren(...view(arg));
    }
  }
}

window.addEventListener('hashchange', route);
route();

// Voices can arrive after the first paint on iPhone. Redraw Today so its sound notice is right.
window.speechSynthesis?.addEventListener?.('voiceschanged', () => { if (/^#\/today|^$/.test(location.hash) && state.start) route(); });

// Ask the browser not to clear saved progress. It may say no, which is why there are backups.
navigator.storage?.persist?.();

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js');
