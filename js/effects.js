// Sounds and movement that react to the learner. Everything here is decoration: if it can't run, lessons still work.
import { h } from './dom.js';
import { state } from './store.js';

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Sounds ----------
   Worked out here and played as ordinary audio. Web Audio is the usual tool for this, but iPhones
   switch it off as soon as the speaking voice is used, and it doesn't reliably come back. */
const RATE = 22050;

/** One tone: pitch, start and length in seconds, loudness from 0 to 1. */
const tone = (hz, at, length, loud, soft = false) => ({ hz, at, length, loud, soft });
const bell = (hz, at, length = 0.5) => [tone(hz, at, length, 0.4), tone(hz * 2.76, at, length * 0.4, 0.08)];

const TUNES = {
  // The ding climbs a little with each right answer in a row.
  right: (step) => { const up = 2 ** (step / 12); return [...bell(784 * up, 0, 0.25), ...bell(1175 * up, 0.09, 0.5)]; },
  wrong: () => [tone(233, 0, 0.2, 0.35, true), tone(185, 0.13, 0.3, 0.35, true)],
  tap: () => [tone(520, 0, 0.06, 0.15, true)],
  finish: () => [523, 659, 784, 1047].flatMap((hz, i) => bell(hz, i * 0.12, i === 3 ? 0.9 : 0.3)),
};

/** Mix tones into the bytes of a mono 16-bit WAV file. */
export function wav(tones) {
  const count = Math.ceil(Math.max(...tones.map((t) => t.at + t.length)) * RATE);
  const mix = new Float32Array(count);
  for (const { hz, at, length, loud, soft } of tones) {
    const first = Math.floor(at * RATE);
    for (let i = 0; i < length * RATE && first + i < count; i++) {
      const t = i / RATE;
      const wave = Math.sin(2 * Math.PI * hz * t) + (soft ? Math.sin(6 * Math.PI * hz * t) / 9 : 0);
      mix[first + i] += wave * loud * Math.min(1, t / 0.008) * Math.exp((-5 * t) / length);
    }
  }
  const view = new DataView(new ArrayBuffer(44 + count * 2));
  const text = (at, value) => [...value].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF'); view.setUint32(4, 36 + count * 2, true); text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true); view.setUint32(28, RATE * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  text(36, 'data'); view.setUint32(40, count * 2, true);
  mix.forEach((v, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true));
  return view.buffer;
}

const players = new Map();

export function chime(name, streak = 1) {
  if (!state.settings.effects) return;
  try {
    const step = name === 'right' ? Math.min(streak - 1, 7) : 0;
    const key = `${name}${step}`;
    if (!players.has(key)) players.set(key, new Audio(URL.createObjectURL(new Blob([wav(TUNES[name](step))], { type: 'audio/wav' }))));
    const player = players.get(key);
    player.currentTime = 0;
    player.play().catch(() => {});
  } catch { /* no sound is fine */ }
}

/* ---------- Confetti ---------- */
const COLOURS = ['#f59e2b', '#2f7be8', '#e5484d', '#2fa36b', '#f7d154'];

/** Throw paper from the middle of an element, or from the top of the screen. */
export function confetti(from, count = 26) {
  if (still()) return;
  const box = from?.getBoundingClientRect();
  const x = box ? box.left + box.width / 2 : innerWidth / 2;
  const y = box ? box.top + box.height / 2 : innerHeight * 0.3;
  const layer = h('div', { class: 'confetti', 'aria-hidden': 'true' });
  document.body.append(layer);
  const flights = Array.from({ length: count }, (_, i) => {
    const bit = h('i', { style: `left:${x}px;top:${y}px;background:${COLOURS[i % COLOURS.length]};${i % 3 ? '' : 'border-radius:50%'}` });
    layer.append(bit);
    const angle = Math.random() * Math.PI * 2;
    const reach = 60 + Math.random() * (count > 40 ? 230 : 120);
    const dx = Math.cos(angle) * reach;
    const dy = Math.sin(angle) * reach - 70;
    const spin = Math.random() * 720 - 360;
    return bit.animate([
      { transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
      { transform: `translate(${dx}px,${dy}px) rotate(${spin}deg)`, opacity: 1, offset: 0.45, easing: 'ease-in' },
      { transform: `translate(${dx * 1.2}px,${dy + 220}px) rotate(${spin * 2}deg)`, opacity: 0 },
    ], { duration: 900 + Math.random() * 600, easing: 'cubic-bezier(.15,.8,.4,1)', fill: 'forwards' }).finished;
  });
  Promise.allSettled(flights).then(() => layer.remove());
}

/* ---------- Mishmish the cat ---------- */
const CAT = `
<svg viewBox="0 0 120 112" aria-hidden="true">
  <path class="cat-tail" d="M88 98c22 2 26-18 18-30" fill="none" stroke="#e98a1c" stroke-width="10" stroke-linecap="round"/>
  <ellipse cx="60" cy="90" rx="31" ry="21" fill="#f59e2b"/>
  <ellipse cx="60" cy="96" rx="17" ry="14" fill="#ffe3b8"/>
  <g class="cat-head">
    <path class="cat-ear left" d="M29 38 26 9q0-4 4-2l22 16z" fill="#f59e2b"/>
    <path class="cat-ear right" d="M91 38 94 9q0-4-4-2L68 23z" fill="#f59e2b"/>
    <ellipse cx="60" cy="46" rx="36" ry="30" fill="#f59e2b"/>
    <path d="M60 17v11M50 19l2 8M70 19l-2 8" stroke="#d97706" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="60" cy="59" rx="16" ry="11" fill="#ffe3b8"/>
    <g class="cat-open" fill="#1b2430"><ellipse cx="45" cy="45" rx="5" ry="6.5"/><ellipse cx="75" cy="45" rx="5" ry="6.5"/><circle cx="47" cy="42.500" r="1.800" fill="#fff"/><circle cx="77" cy="42.500" r="1.800" fill="#fff"/></g>
    <g class="cat-smile" fill="none" stroke="#1b2430" stroke-width="3.500" stroke-linecap="round"><path d="M39 47q6-8 12 0M69 47q6-8 12 0"/></g>
    <path d="M56 53h8l-4 4.500z" fill="#c2410c"/>
    <path class="cat-mouth" d="M60 57q-1 6-7 5M60 57q1 6 7 5" fill="none" stroke="#1b2430" stroke-width="2.500" stroke-linecap="round"/>
    <path d="M22 52l12 2M22 61l12-2M98 52l-12 2M98 61l-12-2" stroke="#d97706" stroke-width="2" stroke-linecap="round"/>
  </g>
  <path d="M38 76q22 9 44 0" fill="none" stroke="#2f7be8" stroke-width="7" stroke-linecap="round"/>
  <circle cx="60" cy="84" r="5.500" fill="#f7d154"/>
</svg>`;

/** mood: 'calm', 'happy' or 'sad' */
export function cat(mood = 'calm') {
  const el = h('div', { class: `cat ${mood}` });
  el.innerHTML = CAT;
  return el;
}

/* ---------- Small touches ---------- */
/** Count a number up from zero. */
export function countUp(el, to) {
  if (still() || !to) { el.textContent = to; return; }
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / 700);
    el.textContent = Math.round(to * (1 - (1 - t) ** 3));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
