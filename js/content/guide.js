// The long view: what each level means, and what to do beyond the app.
export const levels = [
  { code: 'A0', name: 'The script', where: 'here', can: 'Read any voweled word aloud, slowly.', next: 'Eight short alphabet lessons. Skip them if you can already read.' },
  { code: 'A1', name: 'First conversations', where: 'here', can: 'Introduce yourself, order food, ask where things are, and follow slow, clear speech about familiar things.', next: 'Units 1 to 10, a daily review, and one small mission a day.' },
  { code: 'A2', name: 'Everyday life', where: 'here', can: 'Handle routine exchanges, talk about yesterday and tomorrow, shop, and tell a short story.', next: 'Units 11 to 20. Start switching the vowel marks off, and book your first conversations with a tutor or exchange partner.' },
  { code: 'B1', name: 'Getting by on your own', where: 'beyond', can: 'Cope with most situations while travelling, follow the main points of familiar talk, and explain opinions and plans.', next: 'Two or three conversations a week. Watch series with Arabic subtitles. Collect ten new words a week under My words, so the daily review keeps working for you.' },
  { code: 'B2', name: 'Comfortable', where: 'beyond', can: 'Talk with Egyptians without strain on either side, and follow most films and TV.', next: 'Stop using English subtitles. Join in where Egyptians already are: comments, calls, clubs, a trip.' },
  { code: 'C1–C2', name: 'At home in it', where: 'beyond', can: 'Follow fast, implied and playful speech, and express yourself with precision and humour.', next: 'Live parts of your life in Arabic. At this stage most learners add Modern Standard Arabic for books and news.' },
];

export const resources = [
  { name: 'Lisaan Masry', url: 'https://www.lisaanmasry.org/online/search.php?ui=en', what: 'An Egyptian Arabic dictionary with recorded words and example sentences. Good for finding words to add.', from: 'A1' },
  { name: 'Language Transfer: Introduction to Arabic', url: 'https://www.languagetransfer.org/arabic', what: 'A free audio course built on Egyptian Arabic. It trains you to build your own sentences out loud.', from: 'A1' },
  { name: 'Desert Sky', url: 'https://arabic.desert-sky.net/', what: 'Written grammar notes and vocabulary lists that cover Egyptian colloquial.', from: 'A2' },
  { name: 'Lingualism: Egyptian Arabic', url: 'https://resources.lingualism.com/egyptian-arabic/', what: 'Vocabulary, pronunciation and grammar mini-lessons.', from: 'A2' },
];

export const method = [
  { title: 'Four kinds of practice, in balance', body: 'Paul Nation’s “four strands” idea says a good course splits time about equally between understanding, producing, deliberate study, and getting faster with what you already know. Each unit has all four, and the Today page shows your balance.' },
  { title: 'Testing yourself, spread out over time', body: 'In a review of 242 studies, spacing practice out and testing yourself came out as the two most effective of ten common learning techniques. The daily review does both. It uses FSRS, the scheduler that Anki also offers, to bring each word back when you’re about to forget it.' },
  { title: 'Feedback, then another try', body: 'Classroom research finds that correction has lasting effects, and that prompting you to fix it yourself works better than just hearing the right answer. Missed questions come back before a lesson ends.' },
  { title: 'Real input from the first week', body: 'You learn to understand by understanding. Every unit has a short conversation using words you’ve met, and a mission that takes you outside the app.' },
  { title: 'An honest timescale', body: 'The US Foreign Service puts Arabic in its hardest group for English speakers, at up to 2,200 class hours for professional ability. Daily life takes far less. Twenty minutes most days beats one long session a week.' },
];
