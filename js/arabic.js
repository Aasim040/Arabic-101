const MARKS = /[\u064B-\u0652\u0670\u0640]/g;

/** Remove short-vowel marks (and the stretching character). */
export const bare = (text) => text.replace(MARKS, '');

/** Compare Arabic while ignoring vowel marks, punctuation and spacing. */
export const normalise = (text) => bare(text).replace(/[؟،.!«»:?,]/g, '').replace(/\s+/g, ' ').trim();

/**
 * Phones have a Modern Standard voice, not a Cairo one. Where our transliteration says ق is a
 * glottal stop, hand the voice an أ instead so it lands closer to Egyptian.
 */
export function speakable(ar, tr = '') {
  return tr && !/q/i.test(tr) ? ar.replace(/ق/g, 'أ') : ar;
}

/** Looser still, for searching: people often type ا for أ, or ه for ة. */
export const fold = (text) => normalise(text).replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

/** A short, stable file name for a phrase's recording (FNV-1a). */
export function clipName(ar) {
  let hash = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(ar.normalize('NFC'))) hash = Math.imul(hash ^ byte, 0x01000193) >>> 0;
  return hash.toString(16).padStart(8, '0');
}

/** Split a note into plain text and Arabic runs written as {…}. */
export function segments(text) {
  return text.split(/(\{[^}]+\})/).filter(Boolean)
    .map((part) => (part.startsWith('{') ? { ar: part.slice(1, -1) } : { text: part }));
}

/** The four shapes of a letter, joined with a stretch character so the font shapes them. */
export function letterForms(ch, joinsNext) {
  if (ch === 'ء') return [['alone', ch]];
  const forms = [['alone', ch]];
  if (joinsNext) forms.push(['start', `${ch}ـ`], ['middle', `ـ${ch}ـ`]);
  forms.push(['end', `ـ${ch}`]);
  return forms;
}
