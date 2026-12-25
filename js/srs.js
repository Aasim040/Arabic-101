import { fsrs, createEmptyCard, Rating } from './vendor/ts-fsrs.mjs';

// Day-sized steps only: a card missed today is asked again within the session by the review screen.
const scheduler = fsrs({ request_retention: 0.9, enable_short_term: false, enable_fuzz: true });

const DAY = 86400000;
const revive = (c) => ({ ...c, due: new Date(c.due), last_review: c.last_review ? new Date(c.last_review) : undefined });
const freeze = (c) => JSON.parse(JSON.stringify(c));

export const GRADES = [
  { rating: Rating.Again, name: 'Forgot' },
  { rating: Rating.Hard, name: 'Hard' },
  { rating: Rating.Good, name: 'Good' },
  { rating: Rating.Easy, name: 'Easy' },
];

/** Cards for something just learned. Recognition comes back first, then recall from English. */
export function newCards(id, now = new Date(), both = true) {
  const later = new Date(now.getTime() + DAY);
  const cards = { [`${id}|r`]: freeze({ ...createEmptyCard(now), due: later }) };
  if (both) cards[`${id}|p`] = freeze({ ...createEmptyCard(now), due: new Date(now.getTime() + 2 * DAY) });
  return cards;
}

export const grade = (card, rating, now = new Date()) => freeze(scheduler.next(revive(card), now, rating).card);

/** Whole days until the next review for each grade. */
export function preview(card, now = new Date()) {
  return GRADES.map(({ rating }) => Math.max(1, Math.round((scheduler.next(revive(card), now, rating).card.due - now) / DAY)));
}

/** Anything due before the end of the local day, oldest first. */
export function dueKeys(cards, now = new Date()) {
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  return Object.keys(cards)
    .filter((key) => new Date(cards[key].due) <= end)
    .sort((a, b) => new Date(cards[a].due) - new Date(cards[b].due));
}

/** A word counts as "solid" once FSRS expects it to last three weeks. */
export const isSolid = (card) => card.stability >= 21;
