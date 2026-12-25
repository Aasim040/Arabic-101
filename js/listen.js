// Speaking practice: hears a phrase with the browser's speech recognition and grades it word by word.
import { normalise } from './arabic.js';

const Recognition = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : undefined;

export const canListen = () => Boolean(Recognition);

/* ---------- Grading ---------- */

// Recognizers write numbers as digits. These are the Egyptian words for them.
const NUMBERS = { 0: 'صفر', 1: 'واحد', 2: 'اتنين', 3: 'تلاتة', 4: 'اربعة', 5: 'خمسة', 6: 'ستة', 7: 'سبعة', 8: 'تمانية', 9: 'تسعة', 10: 'عشرة', 11: 'حداشر', 12: 'اتناشر', 20: 'عشرين', 30: 'تلاتين', 40: 'اربعين', 50: 'خمسين', 60: 'ستين', 70: 'سبعين', 80: 'تمانين', 90: 'تسعين', 100: 'مية', 200: 'ميتين', 300: 'تلتمية', 400: 'ربعمية', 500: 'خمسمية', 1000: 'الف' };

// Letters that Cairo speech, or a recognizer tuned to Modern Standard, treats as one sound.
// V, W and Y are vowels, and Q is a catch in the throat that is often written as a vowel or left out.
const FAMILY = { ج: 'G', غ: 'G', ق: 'Q', ص: 'س', ث: 'س', ط: 'ت', ض: 'د', ظ: 'ز', ذ: 'ز', ء: 'Q', ئ: 'Q', ؤ: 'Q', أ: 'V', إ: 'V', آ: 'V', ا: 'V', ى: 'V', ة: 'V', و: 'W', ي: 'Y' };
const WEAK = new Set('VWYQ');
const NEAR = new Set(['GQ', 'Gك', 'Qك', 'حه', 'تس', 'دز', 'تد']);

/** A word as a list of sounds. */
function sounds(word) {
  return word
    .replace(/^(و?)ال/, '$1ل')
    .replace(/ه$/, 'ة')
    .replace(/./g, (c) => FAMILY[c] || c)
    .replace(/(.)\1+/g, '$1');
}

const words = (text) => normalise(text)
  .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660)
  .replace(/\d+/g, (n) => NUMBERS[n] || '')
  .split(' ').map(sounds).filter(Boolean);

const gap = (a) => (WEAK.has(a) ? 0.35 : 1);
function swap(a, b) {
  if (a === b) return 0;
  if (WEAK.has(a) && WEAK.has(b)) return 0.3;
  return NEAR.has(a + b) || NEAR.has(b + a) ? 0.4 : 1;
}

/**
 * Compare what was heard with what was meant, by sound. Word breaks in what was heard are ignored,
 * because recognizers join and split Egyptian words freely.
 * Returns a score from 0 to 1 for each word of `ar`, and for the whole phrase.
 */
export function gradeSpeech(ar, heard) {
  const shown = normalise(ar).split(' ');
  const parts = shown.map(sounds);
  const want = parts.flatMap((part, word) => [...part].map((sound) => ({ sound, word })));
  const got = [...words(heard).join('')];

  // Least-cost alignment.
  const cost = [[0]];
  for (let j = 1; j <= got.length; j++) cost[0][j] = cost[0][j - 1] + gap(got[j - 1]);
  for (let i = 1; i <= want.length; i++) {
    cost[i] = [cost[i - 1][0] + gap(want[i - 1].sound)];
    for (let j = 1; j <= got.length; j++) {
      cost[i][j] = Math.min(
        cost[i - 1][j - 1] + swap(want[i - 1].sound, got[j - 1]),
        cost[i - 1][j] + gap(want[i - 1].sound),
        cost[i][j - 1] + gap(got[j - 1]),
      );
    }
  }

  // Walk back, charging each mistake to the word it falls in. Extra sounds only count against the whole.
  const walk = (skipFirst) => {
    const lost = parts.map(() => 0);
    let i = want.length;
    let j = got.length;
    while (i > 0) {
      const { sound, word } = want[i - 1];
      const matched = j > 0 && cost[i][j] === cost[i - 1][j - 1] + swap(sound, got[j - 1]);
      const skipped = cost[i][j] === cost[i - 1][j] + gap(sound);
      if (matched && !(skipFirst && skipped)) { lost[word] += swap(sound, got[j - 1]); i -= 1; j -= 1; }
      else if (skipped) { lost[word] += gap(sound); i -= 1; }
      else j -= 1;
    }
    return lost;
  };

  const weight = (part) => [...part].reduce((sum, sound) => sum + gap(sound), 0);
  const total = want.reduce((sum, { sound }) => sum + gap(sound), 0);
  const clamp = (n) => Math.max(0, Math.min(1, n));
  const mark = (lost) => shown.map((word, n) => ({ word, score: clamp(1 - lost[n] / weight(parts[n])) }));
  // Equally good alignments can spread one mistake over two words. Keep the one with more whole words.
  const whole = (marks) => marks.filter((m) => m.score === 1).length;
  const [late, early] = [mark(walk(false)), mark(walk(true))];
  return {
    words: whole(early) > whole(late) ? early : late,
    score: got.length ? clamp(1 - cost[want.length][got.length] / total) : 0,
  };
}

/** 'good', 'close' or 'miss' */
export const band = (score) => (score >= 0.75 ? 'good' : score >= 0.45 ? 'close' : 'miss');

/** Grade several guesses at what was said, and keep the kindest. */
export function bestGrade(ar, guesses) {
  return guesses.map((heard) => ({ heard, ...gradeSpeech(ar, heard) }))
    .reduce((best, next) => (next.score > best.score ? next : best));
}

/* ---------- Listening ---------- */

// Apple's recognizer has Saudi Arabic but no Egyptian. Google's has both.
const apple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && !/Chrome\//.test(navigator.userAgent));
const languages = () => (apple() ? ['ar-SA', 'ar-EG'] : ['ar-EG', 'ar-SA']);

const PAUSE = 1600; // stop this long after the last word heard
const NOTHING = 8000; // give up if nothing is heard at all
const LONGEST = 15000;

/**
 * Listen for one phrase. Call it straight from a tap, or phones refuse the microphone.
 * `result` resolves to { guesses } or { error }: 'blocked', 'silent', 'offline', 'unsupported' or 'cancelled'.
 */
export function listen(onHeard = () => {}) {
  let session;
  let finish;
  const result = new Promise((resolve) => { finish = resolve; });
  let guesses = [];
  let timer;
  let over = false;
  let cancelled = false;
  let limit;

  const end = (value) => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    clearTimeout(limit);
    finish(value);
    try { session?.abort(); } catch { /* already closed */ }
  };
  const settle = (error = 'silent') => end(cancelled ? { error: 'cancelled' } : guesses.length ? { guesses } : { error });
  // Ask for the final words, but don't depend on them: Safari doesn't always send any.
  const stop = () => { try { session?.stop(); } catch { /* not started */ } clearTimeout(timer); timer = setTimeout(settle, 900); };

  const start = ([lang, ...others]) => {
    const mine = new Recognition();
    session = mine;
    Object.assign(mine, { lang, continuous: false, interimResults: true, maxAlternatives: 5 });
    mine.onresult = ({ results }) => {
      if (session !== mine || over) return;
      const pieces = [...results];
      const first = pieces.map((r) => r[0].transcript).join(' ').trim();
      if (!first) return;
      guesses = [first];
      if (pieces.length === 1) guesses.push(...[...pieces[0]].slice(1).map((a) => a.transcript));
      onHeard(first);
      if (pieces.every((r) => r.isFinal)) { settle(); return; }
      clearTimeout(timer);
      timer = setTimeout(stop, PAUSE);
    };
    mine.onerror = ({ error }) => {
      if (session !== mine || over) return;
      if (error === 'language-not-supported' && others.length) { start(others); return; }
      settle({ 'not-allowed': 'blocked', 'service-not-allowed': 'blocked', 'audio-capture': 'blocked', network: 'offline', 'language-not-supported': 'unsupported' }[error]);
    };
    mine.onend = () => { if (session === mine) settle(); };
    try { mine.start(); } catch { settle('unsupported'); }
  };

  // The wait starts once the microphone is on, so the permission question doesn't use it up.
  const begin = () => { clearTimeout(timer); timer = setTimeout(stop, NOTHING); limit = setTimeout(stop, LONGEST); };
  start(languages());
  if (session && !over) session.onaudiostart = begin;
  return { result, stop, cancel() { cancelled = true; settle(); } };
}
