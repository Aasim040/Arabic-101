import { speakable, clipName } from './arabic.js';
import { clips } from './content/clips.js';
import { state } from './store.js';

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
let voice = null;

/** Higher is better: Egyptian first, then the fuller-sounding downloads, then anything but the robotic ones. */
export function rankVoice(v) {
  const id = `${v.name} ${v.voiceURI || ''}`;
  let score = 0;
  if (/EG/i.test(v.lang)) score += 8;
  if (/premium|siri|natural|neural/i.test(id)) score += 4;
  if (/enhanced/i.test(id)) score += 2;
  if (/eloquence|espeak/i.test(id)) score -= 4;
  return score;
}

function pick() {
  const voices = (synth?.getVoices() || []).filter((v) => /^ar([-_]|$)/i.test(v.lang));
  voice = voices.sort((a, b) => rankVoice(b) - rankVoice(a))[0] || null;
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
export const hasDeviceVoice = () => Boolean(voice || pick() || (synth && state.settings.heardVoice));
const hasClip = (ar) => clips.has(clipName(ar));

/** Is there sound for lessons at all? */
export const hasVoice = () => clips.size > 0 || hasDeviceVoice();
/** Is there sound for this phrase? */
export const canSay = ({ ar }) => hasClip(ar) || hasDeviceVoice();

/* Recorded clips. One player is reused, because iPhones only trust a player that a tap has started. */
let player = null;
let current = 0; // goes up each time a new sound starts, so older ones know to give up
const loaded = new Map(); // clip name -> promise of a blob URL

function load(name) {
  if (!loaded.has(name)) {
    const url = fetch(`audio/${name}.mp3`)
      .then((r) => { if (!r.ok) throw new Error(`No clip ${name}`); return r.blob(); })
      .then((blob) => URL.createObjectURL(blob));
    url.catch(() => loaded.delete(name)); // allow another try later
    loaded.set(name, url);
  }
  return loaded.get(name);
}

/** Fetch clips ahead of time so they start at once. */
export function prepare(phrases) {
  for (const { ar } of phrases) if (hasClip(ar)) load(clipName(ar)).catch(() => {});
}

const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
if (typeof document !== 'undefined' && clips.size) {
  player = new Audio();
  document.addEventListener('click', () => { if (!player.src) { player.src = SILENCE; player.play().catch(() => {}); } }, { capture: true, once: true });
}

async function playClip(name, slow, turn) {
  const url = await load(name);
  if (turn !== current) return false;
  player.src = url;
  player.preservesPitch = true;
  player.defaultPlaybackRate = slow ? 0.7 : 1;
  player.playbackRate = slow ? 0.7 : 1;
  return new Promise((resolve, reject) => {
    player.onended = () => resolve(true);
    player.onpause = () => resolve(false);
    player.onerror = () => reject(new Error('Clip would not play'));
    player.play().catch(reject);
  });
}

function speakOnDevice({ ar, tr }, slow) {
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(speakable(ar, tr));
    if (voice) u.voice = voice;
    u.lang = voice?.lang || 'ar-SA';
    u.rate = slow ? 0.6 : 0.95;
    u.onend = () => resolve(true);
    u.onerror = () => resolve(false);
    synth.speak(u);
  });
}

/** Say a phrase. Resolves when it finishes, is interrupted, or can't be said. */
export async function say(phrase, { slow = false, device = false } = {}) {
  hush();
  const turn = current;
  if (!device && hasClip(phrase.ar)) {
    try { return await playClip(clipName(phrase.ar), slow, turn); } catch { if (turn !== current) return false; }
  }
  if (!synth || !(device || hasDeviceVoice())) return false;
  return speakOnDevice(phrase, slow);
}

export function hush() {
  current += 1;
  player?.pause();
  synth?.cancel();
}
