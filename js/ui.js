import { h, icon } from './dom.js';
import { bare, segments } from './arabic.js';
import { say, canSay } from './speech.js';
import { state } from './store.js';

/** Arabic text, with or without vowel marks depending on the setting. */
export const ar = (text, cls = '', keepMarks = false) =>
  h('span', { class: `ar ${cls}`, lang: 'ar-EG', dir: 'rtl' }, keepMarks || state.settings.vowels ? text : bare(text));

export const latin = (text) => (state.settings.latin && text ? h('span', { class: 'latin' }, text) : null);

export function soundButton(phrase, { slow = false, label } = {}) {
  if (!canSay(phrase)) return null;
  return h('button', {
    type: 'button',
    class: 'sound',
    'aria-label': label || (slow ? 'Play slowly' : 'Play sound'),
    onclick: (e) => { e.stopPropagation(); say(phrase, { slow }); },
  }, icon('sound'), slow ? h('small', {}, 'slow') : null);
}

export const sounds = (phrase) => (canSay(phrase) ? h('div', { class: 'sounds' }, soundButton(phrase), soundButton(phrase, { slow: true })) : null);

/** Note text, where {…} marks Arabic. */
export const rich = (text) => segments(text).map((s) => (s.ar ? ar(s.ar, 'inline', true) : s.text));

export const plate = (en, arabic, cls = '') =>
  h('div', { class: `plate ${cls}` }, h('span', { class: 'plate-ar ar', lang: 'ar-EG', dir: 'rtl' }, arabic), h('span', { class: 'plate-en' }, en));

export function button(text, onclick, cls = 'primary') {
  return h('button', { type: 'button', class: `btn ${cls}`, onclick }, text);
}
