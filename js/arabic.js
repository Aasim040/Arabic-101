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
