import { speakable } from './arabic.js';
import { state } from './store.js';

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
let voice = null;

function pick() {
  const voices = (synth?.getVoices() || []).filter((v) => /^ar([-_]|$)/i.test(v.lang));
  voice = voices.find((v) => /EG/i.test(v.lang)) || voices[0] || null;
  return voice;
}

if (synth) {
  pick();
  synth.addEventListener?.('voiceschanged', pick);
}

/**
 * True once the device reports an Arabic voice. Some iPhones can speak Arabic without listing a
 * voice for it, so the learner can also confirm in Settings that they heard one.
 */
export const hasVoice = () => Boolean(voice || pick() || (synth && state.settings.heardVoice));

/** Speak a phrase. Resolves when it finishes, fails, or there is no voice. */
export function say({ ar, tr }, { slow = false, anyway = false } = {}) {
  if (!synth || !(anyway || hasVoice())) return Promise.resolve(false);
  synth.cancel();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(speakable(ar, tr));
    if (voice) u.voice = voice;
    u.lang = voice?.lang || 'ar-SA';
    u.rate = slow ? 0.55 : 0.85;
    u.onend = () => resolve(true);
    u.onerror = () => resolve(false);
    synth.speak(u);
  });
}

export const hush = () => synth?.cancel();
