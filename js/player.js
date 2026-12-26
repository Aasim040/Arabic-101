import { h, icon } from './dom.js';
import { ar, latin, sounds, soundButton, rich, button } from './ui.js';
import { letterForms, normalise } from './arabic.js';
import { NON_JOINERS } from './content/letters.js';
import { say, hush, hasVoice, canSay } from './speech.js';
import { cat, chime, confetti } from './effects.js';
import { shuffle, distractors, speakers, turns } from './exercises.js';
import { canListen, listen, bestGrade, band } from './listen.js';
import { remember, rememberSentence } from './learn.js';
import { state, save, logTime } from './store.js';

const MAX_SECONDS_PER_ITEM = 90; // don't count time when the phone was put down

/** The full-screen frame shared by lessons, review and the speed round. */
function frame(root, onExit) {
  const bar = h('i');
  const run = h('span', { class: 'run', 'aria-live': 'polite' });
  const stage = h('div', { class: 'stage' });
  const foot = h('div', { class: 'foot' });
  const exit = h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Leave', onclick: () => { hush(); ui.leave?.(); onExit(); } }, icon('close'));
  const meter = h('div', { class: 'meter' }, bar);
  const status = h('span', { class: 'player-status' });
  root.replaceChildren(h('div', { class: 'player' }, h('header', { class: 'player-top' }, exit, meter, run, status), stage, foot));
  const ui = {
    leave: null, // set by a step that has something to switch off
    status,
    /** Show how many in a row, from three up. */
    streak(n) {
      run.textContent = n >= 3 ? `${n} in a row` : '';
      if (n >= 3) { run.classList.remove('pop'); void run.offsetWidth; run.classList.add('pop'); }
    },
    progress(fraction) { bar.style.width = `${Math.round(fraction * 100)}%`; },
    show(body, footer) {
      stage.replaceChildren(...[body].flat().filter(Boolean));
      foot.replaceChildren(...[footer].flat().filter(Boolean));
      stage.scrollTop = 0;
      stage.classList.remove('enter');
      void stage.offsetWidth; // restart the entrance
      stage.classList.add('enter');
    },
    foot,
  };
  return ui;
}

function stopwatch(strand) {
  let last = Date.now();
  return (reviews = 0) => {
    const seconds = Math.min(MAX_SECONDS_PER_ITEM, (Date.now() - last) / 1000);
    last = Date.now();
    logTime(strand, seconds, reviews);
  };
}

const autoplay = (phrase) => { if (state.settings.autoplay) say(phrase); };

/** Play a queue of exercises. Missed ones return at the end. */
export function play(root, { queue, strand, onExit, onDone }) {
  const ui = frame(root, onExit);
  const items = [...queue];
  const tick = stopwatch(strand);
  let index = 0;
  let missed = 0;
  let streak = 0;

  const next = () => {
    tick();
    hush();
    index += 1;
    if (index >= items.length) onDone({ missed });
    else render();
  };

  /** Put more items straight after this one. */
  const insert = (more) => items.splice(index + 1, 0, ...more);

  // `aloud` is the phrase to say once the ding has rung.
  const verdict = (right, item, answer, aloud) => {
    streak = right ? streak + 1 : 0;
    ui.streak(streak);
    chime(right ? 'right' : 'wrong', streak);
    if (aloud) {
      const at = index;
      setTimeout(() => { if (at === index && ui.foot.isConnected) say(aloud); }, state.settings.effects ? 420 : 0);
    }
    if (!right) {
      missed += 1;
      items.push(item.options ? { ...item, options: shuffle(item.options) } : item);
    }
    ui.foot.replaceChildren(h('div', { class: `verdict ${right ? 'good' : 'bad'}`, role: 'status' },
      cat(right ? 'happy' : 'sad'),
      h('div', { class: 'verdict-text' }, h('strong', {}, right ? praise(streak) : 'Not quite. You’ll see this one again.'), answer || null),
      button('Continue', next)));
    ui.foot.querySelector('.btn').focus({ preventScroll: true });
    // The panel takes room, so bring the right answer back into view.
    const mark = root.querySelector('.option.good, .build-line');
    mark?.scrollIntoView({ block: 'nearest' });
    if (right) confetti(mark, streak % 5 === 0 ? 50 : 18);
  };

  function render() {
    ui.progress(index / items.length);
    const item = items[index];
    VIEWS[item.type](item, { ui, next, verdict, insert });
  }
  render();
}

const MIC_TROUBLE = {
  blocked: 'The microphone or speech recognition is turned off for this browser. On an iPhone, open Settings, find your browser under Apps, and turn on Microphone and Speech Recognition. Also check that Dictation is on under General, Keyboard.',
  silent: 'I didn’t catch anything. Tap Speak, wait a moment, then say it.',
  offline: 'Speech recognition needs a connection. You can still tap Show me and compare by ear.',
  unsupported: 'This browser can’t listen for Arabic. Tap Show me and compare by ear.',
};

const PRAISE = ['Correct', 'Yes!', 'Nice one', 'Exactly', 'You’ve got it'];
const praise = (streak) => (streak && streak % 5 === 0 ? `${streak} in a row!` : PRAISE[Math.floor(Math.random() * PRAISE.length)]);

const wordFace = (w) => [ar(w.ar, 'huge'), latin(w.tr)];

const VIEWS = {
  word({ word }, { ui, next }) {
    remember([word.id]);
    ui.show([
      h('p', { class: 'ask' }, 'New word'),
      h('div', { class: 'face' }, wordFace(word), h('p', { class: 'meaning' }, word.en), sounds(word)),
      word.root ? h('p', { class: 'aside' }, 'Root ', ar(word.root, 'inline', true)) : null,
      h('p', { class: 'hint' }, 'Say it out loud before you go on.'),
    ], button('Got it', next));
    autoplay(word);
  },

  note({ note }, { ui, next }) {
    ui.show([h('h2', { class: 'note-title' }, note.title), h('p', { class: 'note-body' }, rich(note.body))], button('Continue', next));
  },

  letter({ letter }, { ui, next }) {
    remember([letter.id], false);
    const joins = !NON_JOINERS.has(letter.ch);
    ui.show([
      h('div', { class: 'letter-head' },
        h('div', {}, h('h2', {}, letter.name), h('p', { class: 'meaning' }, 'Sounds like ', h('b', {}, letter.sound))),
        tracer(letter.ch)),
      h('p', { class: 'note-body' }, letter.tip),
      h('div', { class: 'forms' }, letterForms(letter.ch, joins).reverse().map(([name, shape]) => h('div', {}, ar(shape, 'form', true), h('small', {}, name)))),
      h('div', { class: 'example' }, ar(letter.ex.ar, 'big', true), h('span', { class: 'latin' }, letter.ex.tr), h('span', {}, letter.ex.en), soundButton(letter.ex)),
    ], button('Got it', next));
    autoplay(letter.ex);
  },

  choice(item, { ui, verdict }) {
    const { word, options, ask } = item;
    const toArabic = ask === 'recall';
    const spoken = word.say || word;
    const prompt = {
      read: () => h('div', { class: 'face' }, ar(word.ar, 'huge')),
      listen: () => h('div', { class: 'face' }, sounds(word)),
      recall: () => h('div', { class: 'face' }, h('p', { class: 'meaning big' }, word.en)),
    }[ask]();
    const label = { read: 'What does this mean?', listen: 'What do you hear?', recall: 'Which one is it?' }[ask];
    choose(ui, [h('p', { class: 'ask' }, word.say ? 'Match the letter and its sound' : label), prompt], options, word,
      (o) => (toArabic ? ar(o.ar, 'big') : o.en),
      (right) => {
        verdict(right, item, h('span', {}, ar(word.ar, 'inline'), ' ', h('span', { class: 'latin' }, word.tr), ' ', word.en), ask === 'listen' ? null : spoken);
      }, toArabic);
    if (ask === 'listen') say(word);
  },

  hear(item, { ui, verdict }) {
    const { letter, options } = item;
    choose(ui, [h('p', { class: 'ask' }, 'Which letter is in the word you hear?'), h('div', { class: 'face' }, sounds(letter.ex))], options, letter,
      (o) => ar(o.ch, 'big', true),
      (right) => verdict(right, item, h('span', {}, ar(letter.ex.ar, 'inline', true), ' ', h('span', { class: 'latin' }, letter.ex.tr), ' ', letter.ex.en)), true);
    say(letter.ex);
  },

  question(item, { ui, verdict }) {
    const { q, options, answer } = item.question;
    choose(ui, [h('p', { class: 'ask' }, 'What happened?'), h('h2', { class: 'note-title' }, q)], options, options[answer], (o) => o,
      (right) => verdict(right, item, h('span', {}, options[answer])));
  },

  drill(item, { ui, verdict }) {
    const { drill, options } = item;
    // Marks always show here, because they are often the only difference between the choices.
    const gap = h('span', { class: 'gap' }, '\u00a0');
    const line = h('span', { class: 'ar large', lang: 'ar-EG', dir: 'rtl' }, drill.before, gap, drill.after);
    choose(ui, [h('p', { class: 'ask' }, 'Fill the gap'), h('h2', { class: 'note-title' }, drill.en), h('div', { class: 'face' }, line)], options, drill.gap,
      (o) => ar(o, 'mid', true),
      (right) => {
        gap.textContent = drill.gap;
        gap.classList.add('filled');
        verdict(right, item, h('span', { class: 'latin' }, drill.tr), drill);
      }, true);
  },

  decode({ word }, { ui, next }) {
    const answer = h('div', { class: 'reveal', hidden: true }, h('span', { class: 'latin' }, word.tr), h('p', { class: 'meaning' }, word.en), sounds(word));
    ui.show([h('p', { class: 'ask' }, 'Read this out loud, right to left'), h('div', { class: 'face' }, ar(word.ar, 'huge', true), answer)],
      button('Check', () => { answer.hidden = false; say(word); ui.foot.replaceChildren(button('Continue', next)); }));
  },

  build(item, { ui, verdict }) {
    const { sentence, target, tiles, heard } = item;
    const picked = [];
    const line = h('div', { class: 'build-line ar', dir: 'rtl', lang: 'ar-EG', 'aria-label': 'Your sentence' });
    const bank = h('div', { class: 'bank', dir: 'rtl' });
    const check = button('Check', () => {
      const right = normalise(picked.map((i) => tiles[i]).join(' ')) === normalise(target.join(' '));
      line.classList.add(right ? 'good' : 'bad');
      ui.foot.parentElement.querySelectorAll('.tile').forEach((t) => { t.disabled = true; });
      verdict(right, item, h('span', {}, ar(sentence.ar, 'inline'), ' ', h('span', { class: 'latin' }, sentence.tr), heard ? [' ', sentence.en] : null), sentence);
    });
    const draw = () => {
      line.replaceChildren(...picked.map((i, at) => tile(i, () => { picked.splice(at, 1); draw(); })));
      bank.replaceChildren(...tiles.map((_, i) => {
        const t = tile(i, () => { chime('tap'); picked.push(i); draw(); });
        if (picked.includes(i)) { t.disabled = true; t.classList.add('used'); }
        return t;
      }));
      check.disabled = picked.length === 0;
    };
    const tile = (i, onclick) => h('button', { type: 'button', class: 'tile', onclick }, ar(tiles[i]));
    draw();
    ui.show([...(heard
      ? [h('p', { class: 'ask' }, 'Build what you hear'), h('div', { class: 'face' }, sounds(sentence))]
      : [h('p', { class: 'ask' }, 'Build this in Egyptian'), h('h2', { class: 'note-title' }, sentence.en)]), line, bank], check);
    if (heard) say(sentence);
  },

  story({ story }, { ui, next }) {
    let playing = false;
    let hidden = hasVoice(); // listen before reading
    const box = h('div', { class: `story ${hidden ? 'unread' : ''}` });
    const hint = h('p', { class: 'hint', role: 'status' }, hidden
      ? 'Listen first, without the words. Catch what you can, as often as you like.'
      : 'Read it once without help. Then tap a line to see the English.');
    const rows = story.lines.map((line) => {
      const english = h('p', { class: 'line-en', hidden: true }, line.en);
      return h('button', { type: 'button', class: 'line', onclick: () => {
        playing = false;
        if (!hidden) english.hidden = !english.hidden;
        say(line);
      } }, h('small', {}, line.who), h('span', { class: 'line-text' }, ar(line.ar, 'mid'), latin(line.tr)), english);
    });
    box.append(...rows);
    const playAll = async (slow) => {
      if (playing) { playing = false; hush(); return; }
      playing = true;
      for (const [i, line] of story.lines.entries()) {
        if (!playing || !rows[i].isConnected) break;
        rows.forEach((r, j) => r.classList.toggle('now', j === i));
        rows[i].scrollIntoView({ block: 'center', behavior: 'smooth' });
        await say(line, { slow });
      }
      rows.forEach((r) => r.classList.remove('now'));
      playing = false;
    };
    const questions = button('Answer the questions', () => { playing = false; next(); });
    const show = button('Show the words', () => {
      hidden = false;
      box.classList.remove('unread');
      hint.textContent = 'Listen again and follow along. Tap a line to hear it and see the English.';
      ui.foot.replaceChildren(questions);
    });
    ui.show([
      h('h2', { class: 'note-title' }, story.title),
      hint,
      hasVoice() ? h('div', { class: 'pair' },
        h('button', { type: 'button', class: 'btn quiet', onclick: () => playAll(false) }, icon('sound'), 'Play'),
        h('button', { type: 'button', class: 'btn quiet', onclick: () => playAll(true) }, icon('sound'), 'Slowly')) : null,
      box,
    ], hidden ? show : questions);
  },

  role({ story }, { ui, next, insert }) {
    ui.show([
      h('p', { class: 'ask' }, 'Act it out'),
      h('h2', { class: 'note-title' }, story.title),
      h('p', { class: 'note-body' }, 'You take one part and the app plays the rest. Who do you want to be?'),
      h('div', { class: 'options' }, speakers(story).map((who) => h('button', { type: 'button', class: 'option', onclick: () => { insert(turns(story, who)); next(); } }, who))),
    ], button('Skip this', next, 'quiet'));
  },

  speak({ sentence, before }, { ui, next }) {
    if (sentence.id) rememberSentence(sentence.id);
    const graded = canListen() && state.settings.speaking;
    const words = h('span', { class: 'ar large', lang: 'ar-EG', dir: 'rtl' });
    const answer = h('div', { class: 'reveal', hidden: true }, words, h('span', { class: 'latin' }, sentence.tr), sounds(sentence));
    const note = h('p', { class: 'hint', role: 'status' }, graded
      ? 'Try from memory first. Your phone’s own speech recognition does the listening, and Apple or Google may process the recording.'
      : 'Try before you look, even if you only have half of it.');
    let ear = null;

    const paint = (marks) => {
      const shown = sentence.ar.split(' ');
      words.replaceChildren(...shown.flatMap((word, i) => [ar(word, marks ? `said ${band(marks[i].score)}` : ''), ' ']));
    };
    const speakButton = (text, cls) => (graded ? h('button', { type: 'button', class: `btn mic ${cls}`, onclick: attempt }, icon('mic'), text) : null);
    const reveal = () => {
      paint();
      answer.hidden = false;
      say(sentence);
      note.textContent = 'Now copy it out loud, twice.';
      ui.foot.replaceChildren(...[speakButton('Say it', 'quiet'), button('Next', next)].filter(Boolean));
    };
    const start = () => ui.foot.replaceChildren(...[speakButton('Speak', 'primary'), button('Show me', reveal, graded ? 'quiet' : 'primary')].filter(Boolean));

    async function attempt() {
      hush();
      answer.hidden = true;
      note.textContent = 'Say it now, in Egyptian.';
      ear = listen((text) => { note.replaceChildren('Hearing: ', ar(text, 'inline')); });
      ui.foot.replaceChildren(h('button', { type: 'button', class: 'btn mic listening', onclick: ear.stop }, icon('mic'), 'Listening. Tap when done.'));
      const { guesses, error } = await ear.result;
      ear = null;
      if (!note.isConnected || error === 'cancelled') return;
      if (error) {
        note.textContent = MIC_TROUBLE[error];
        start();
        return;
      }
      const grade = bestGrade(sentence.ar, guesses);
      const result = band(grade.score);
      const clear = grade.words.filter((w) => band(w.score) === 'good').length;
      paint(grade.words);
      answer.hidden = false;
      note.replaceChildren('Your phone heard: ', ar(grade.heard, 'inline'));
      chime({ good: 'right', close: 'tap', miss: 'wrong' }[result], 1);
      ui.foot.replaceChildren(h('div', { class: `verdict ${result === 'good' ? 'good' : result === 'close' ? 'close' : 'bad'}`, role: 'status' },
        cat(result === 'miss' ? 'sad' : 'happy'),
        h('div', { class: 'verdict-text' },
          h('strong', {}, `${Math.round(grade.score * 100)}%. ${{ good: praise(0), close: 'Nearly there', miss: 'Not clear yet' }[result]}`),
          h('span', {}, `${clear} of ${grade.words.length} ${grade.words.length === 1 ? 'word' : 'words'} came through clearly.`)),
        h('div', { class: 'pair' }, speakButton('Try again', 'quiet'), button('Next', next))));
      if (result === 'good') confetti(words, 18);
      setTimeout(() => { if (words.isConnected && !ear) say(sentence); }, state.settings.effects ? 700 : 0);
    }

    const heard = (before || []).map((line) => h('div', { class: 'line' }, h('small', {}, line.who), ar(line.ar, 'mid'), latin(line.tr), soundButton(line)));
    ui.show([...heard, h('p', { class: 'ask' }, before ? `Your turn, ${sentence.who}. Say this in Egyptian` : 'Say this out loud in Egyptian'), h('h2', { class: 'note-title big' }, sentence.en), answer, note]);
    start();
    ui.leave = () => ear?.cancel();
    (async () => { for (const line of before || []) if (!note.isConnected || !(await say(line))) break; })();
  },

  mission({ unit }, { ui, next }) {
    ui.show([h('p', { class: 'ask' }, 'Your mission'), h('p', { class: 'note-body mission-text' }, rich(unit.mission)),
      h('p', { class: 'hint' }, 'It stays on the Today page until you tick it off.')], button('Finish', next));
  },
};

/** Multiple choice. */
function choose(ui, prompt, options, answer, label, onPick, arabic = false) {
  const buttons = options.map((option) => h('button', {
    type: 'button',
    class: 'option',
    onclick: (e) => {
      buttons.forEach((b, i) => { b.disabled = true; if (options[i] === answer) b.classList.add('good'); });
      if (option !== answer) e.currentTarget.classList.add('bad');
      onPick(option === answer);
    },
  }, label(option)));
  ui.show([...prompt, h('div', { class: `options ${arabic ? 'arabic' : ''}` }, buttons)], null);
}

/** Finger-tracing pad with the letter ghosted behind it. */
function tracer(ch) {
  const size = 150;
  const canvas = h('canvas', { width: size * 2, height: size * 2, 'aria-label': `Trace the letter ${ch} with your finger`, role: 'img' });
  const ctx = canvas.getContext('2d');
  let drawing = false;
  const at = (e) => {
    const box = canvas.getBoundingClientRect();
    return [(e.clientX - box.left) * (canvas.width / box.width), (e.clientY - box.top) * (canvas.height / box.height)];
  };
  canvas.addEventListener('pointerdown', (e) => {
    drawing = true;
    canvas.setPointerCapture(e.pointerId);
    Object.assign(ctx, { lineWidth: 16, lineCap: 'round', lineJoin: 'round', strokeStyle: getComputedStyle(canvas).color });
    ctx.beginPath();
    ctx.moveTo(...at(e));
    ctx.lineTo(...at(e));
    ctx.stroke();
  });
  canvas.addEventListener('pointermove', (e) => { if (drawing) { ctx.lineTo(...at(e)); ctx.stroke(); } });
  for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, () => { drawing = false; });
  return h('div', { class: 'tracer' }, ar(ch, 'ghost', true), canvas,
    h('button', { type: 'button', class: 'link', onclick: () => ctx.clearRect(0, 0, canvas.width, canvas.height) }, 'Trace it, or clear'));
}

/** Daily review: recall, reveal, grade yourself. */
export function review(root, { keys, lookup, grade, preview, GRADES, onExit, onDone }) {
  const ui = frame(root, onExit);
  const tick = stopwatch('study');
  const queue = keys.map((key) => ({ key, repeat: false }));
  let index = 0;

  const render = () => {
    if (index >= queue.length) { onDone(keys.length); return; }
    ui.progress(index / queue.length);
    const { key, repeat } = queue[index];
    const word = lookup(key);
    const recall = key.endsWith('|p');
    const card = state.cards[key];
    const spoken = word.say || word;
    // Every other time, a familiar word is asked by ear instead of by sight.
    const byEar = !recall && !word.say && card.reps % 2 === 1 && canSay(word);
    const size = word.sentence ? 'large' : 'huge';
    const answer = h('div', { class: 'reveal', hidden: true },
      recall || byEar ? ar(word.ar, size) : null, word.tr ? h('span', { class: 'latin' }, word.tr) : null,
      recall ? null : h('p', { class: 'meaning' }, word.en), byEar ? null : sounds(spoken));
    const days = preview(card);
    const settle = (g) => {
      const again = g === GRADES[0];
      if (!repeat) { state.cards[key] = grade(card, g.rating); save(); }
      if (again) queue.push({ key, repeat: true });
      tick(repeat ? 0 : 1);
      index += 1;
      render();
    };
    ui.show([
      h('p', { class: 'ask' }, recall ? 'Say it in Egyptian' : byEar ? 'Listen. What does this mean?' : 'What does this mean?'),
      h('div', { class: 'face' }, recall ? h('p', { class: 'meaning big' }, word.en) : byEar ? sounds(word) : ar(word.ar, 'huge'), answer),
    ], button('Show answer', () => {
      answer.hidden = false;
      say(spoken);
      ui.foot.replaceChildren(h('div', { class: 'grades' }, GRADES.map((g, i) => h('button', { type: 'button', class: `grade g${i}`, onclick: () => settle(g) },
        g.name, h('small', {}, repeat ? (i ? 'done' : 'again') : i ? `${days[i]} day${days[i] === 1 ? '' : 's'}` : 'today')))));
    }));
    if (byEar) say(word);
  };
  render();
}

/** One minute of fast choices using words already met. */
export function speed(root, { words, onExit, onDone, seconds = 60 }) {
  let timer;
  const stop = () => clearInterval(timer);
  const ui = frame(root, () => { stop(); onExit(); });
  const tick = stopwatch('fluency');
  let score = 0;
  let bag = [];

  const ask = () => {
    if (!bag.length) bag = shuffle(words);
    const word = bag.pop();
    const options = shuffle([word, ...distractors(word, words, 1)]);
    ui.show([
      h('div', { class: 'face' }, ar(word.ar, 'huge')),
      h('div', { class: 'options fast' }, options.map((o) => h('button', {
        type: 'button',
        class: 'option',
        onclick: (e) => {
          if (o === word) { score += 1; chime('right', 1 + (score % 8)); ui.status.textContent = score; ask(); } else { chime('wrong'); e.currentTarget.classList.add('bad'); e.currentTarget.disabled = true; }
        },
      }, o.en))),
    ]);
  };

  ui.show([h('h2', { class: 'note-title' }, 'One minute, easy words'), h('p', { class: 'note-body' }, 'You already know these. The goal is to stop translating and just see the meaning. Your best so far is ', h('b', {}, String(state.best)), '.')],
    button('Start', () => {
      const end = Date.now() + seconds * 1000;
      ui.status.textContent = '0';
      ask();
      timer = setInterval(() => {
        if (!root.querySelector('.player')) { stop(); return; }
        const left = Math.max(0, end - Date.now());
        ui.progress(1 - left / (seconds * 1000));
        if (left === 0) {
          stop();
          tick();
          const record = score > state.best;
          if (record) { state.best = score; save(); }
          onDone({ score, record });
        }
      }, 200);
    }));
}
