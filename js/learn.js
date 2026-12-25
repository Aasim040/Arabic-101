import { state, save } from './store.js';
import { newCards } from './srs.js';

/** Put things just learned in the library and the review, without resetting any already there. */
export function remember(ids, both = true) {
  for (const id of ids) {
    for (const [key, card] of Object.entries(newCards(id, new Date(), both))) state.cards[key] ||= card;
  }
  save();
}
