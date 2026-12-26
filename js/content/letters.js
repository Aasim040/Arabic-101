// The alphabet stage, taught with Cairo pronunciation.
// L(letter, name, sound, how to say it, example, transliteration, meaning)
const L = (ch, name, sound, tip, ar, tr, en) => ({ id: `ltr-${name}`, ch, name, sound, tip, ex: { ar, tr, en } });
const R = (ar, tr, en) => ({ ar, tr, en });

// These letters never join to the letter after them.
export const NON_JOINERS = new Set(['ا', 'د', 'ذ', 'ر', 'ز', 'و', 'ء', 'ة', 'ى']);

export const letterLessons = [
  {
    id: 'l1', title: 'One boat, three letters', ar: 'ا ب ت ث',
    note: 'Arabic runs right to left, and letters join up like handwriting. Many letters share one body and differ only by dots, so learn the body first and then count the dots.',
    letters: [
      L('ا', 'alif', 'aa', 'A tall stroke. It usually stretches the vowel before it into a long “aa”.', 'بَاب', 'baab', 'door'),
      L('ب', 'beh', 'b', 'Like English b. One dot below.', 'بِنْت', 'bint', 'girl'),
      L('ت', 'teh', 't', 'Like English t, with the tongue touching the teeth. Two dots above.', 'تَحْت', 'taḥt', 'under'),
      L('ث', 'seh', 's', 'Three dots above. Egyptians say it as s in formal words; many everyday words have swapped it for a plain t.', 'ثَوْرَة', 'sawra', 'revolution'),
    ],
    read: [R('بَاب', 'baab', 'door'), R('بَابَا', 'baaba', 'dad'), R('تَاب', 'taab', 'he repented')],
  },
  {
    id: 'l2', title: 'Vowels, short and long', ar: 'ن ي و',
    note: 'Short vowels are small marks: {بَ} ba, {بِ} bi, {بُ} bu. The mark {بْ} means no vowel. Long vowels are full letters: {بَا} baa, {بِي} bii, {بُو} buu. Egyptian also has a long “ee”, as in {بِيت} beet, and a long “oo”, as in {يُوم} yoom, written with the same letters.',
    letters: [
      L('ن', 'nuun', 'n', 'Like English n. One dot above, and a deeper bowl than beh when it stands alone.', 'نَار', 'naar', 'fire'),
      L('ي', 'yeh', 'y', 'The y in “yes”, or a long “ii” or “ee”. Two dots below, which Egyptians often leave off at the end of a word.', 'يُوم', 'yoom', 'day'),
      L('و', 'waaw', 'w', 'The w in “we”, or a long “uu” or “oo”. It never joins to the next letter.', 'وَلَد', 'walad', 'boy'),
    ],
    read: [R('بِيت', 'beet', 'house'), R('بِنْت', 'bint', 'girl'), R('بِين', 'been', 'between'), R('تِين', 'tiin', 'figs')],
  },
  {
    id: 'l3', title: 'The hook family', ar: 'ج ح خ',
    note: 'The dot is everything here: below is {ج}, none is {ح}, above is {خ}. The last two are throat sounds, and they get easier with regular practice.',
    letters: [
      L('ج', 'giim', 'g', 'A hard g, as in “go”. This is the best-known sign of a Cairo accent, because most other Arabs say j.', 'جِدِيد', 'gidiid', 'new'),
      L('ح', 'ḥah', 'ḥ', 'A strong, breathy h from the middle of the throat, like fogging up a mirror.', 'حِلْو', 'ḥilw', 'sweet, nice'),
      L('خ', 'khah', 'kh', 'The ch in Scottish “loch”.', 'خَمْسَة', 'khamsa', 'five'),
    ],
    read: [R('تَاج', 'taag', 'crown'), R('تَحْت', 'taḥt', 'under'), R('نَجَح', 'nagaḥ', 'he succeeded'), R('خَبَّاز', 'khabbaaz', 'baker')],
  },
  {
    id: 'l4', title: 'Letters that never hold hands', ar: 'د ذ ر ز',
    note: 'These four, plus {ا} and {و}, join to the letter before them but never to the letter after. You will see a small gap inside words such as {دَار}.',
    letters: [
      L('د', 'daal', 'd', 'Like English d. An open corner that sits on the line.', 'دَرْس', 'dars', 'lesson'),
      L('ذ', 'zaal', 'z', 'Daal with a dot. Usually said as z in Egypt.', 'لَذِيذ', 'laziiz', 'delicious'),
      L('ر', 'reh', 'r', 'A quick tapped r, as in Spanish “pero”. It dips below the line.', 'رَاجِل', 'raagil', 'man'),
      L('ز', 'zeen', 'z', 'Like English z. It is reh with a dot.', 'زِيت', 'zeet', 'oil'),
    ],
    read: [R('بَارِد', 'baarid', 'cold'), R('جَزَر', 'gazar', 'carrots'), R('بَرِيد', 'bariid', 'mail'), R('وَرْد', 'ward', 'flowers')],
  },
  {
    id: 'l5', title: 'Teeth and the first heavy sounds', ar: 'س ش ص ض',
    note: 'Heavy letters such as {ص} and {ض} are said with the back of the tongue raised, which darkens the vowels around them. Compare {سَ} with {صَ}.',
    letters: [
      L('س', 'siin', 's', 'Like English s. Three small teeth.', 'سُكَّر', 'sukkar', 'sugar'),
      L('ش', 'shiin', 'sh', 'Like English sh. Three teeth and three dots.', 'شَمْس', 'shams', 'sun'),
      L('ص', 'ṣaad', 'ṣ', 'A heavy s. Say “sauce” with the tongue low and the mouth round.', 'صُبْح', 'ṣubḥ', 'morning'),
      L('ض', 'ḍaad', 'ḍ', 'A heavy d. Ṣaad with a dot.', 'بِيض', 'beeḍ', 'eggs'),
    ],
    read: [R('دَرْس', 'dars', 'lesson'), R('صَابُون', 'ṣabuun', 'soap'), R('شَاي', 'shaay', 'tea'), R('شَارِب', 'shaarib', 'having drunk')],
  },
  {
    id: 'l6', title: 'Heavy letters and the throat', ar: 'ط ظ ع غ',
    note: 'The sound of {ع} has no English match. Say “aah” and gently squeeze the middle of your throat. Listen a lot before you worry about producing it.',
    letters: [
      L('ط', 'ṭah', 'ṭ', 'A heavy t.', 'طَالِب', 'ṭaalib', 'student'),
      L('ظ', 'ẓah', 'ẓ', 'A heavy z in Egypt.', 'مَظْبُوط', 'maẓbuuṭ', 'exactly right'),
      L('ع', 'ʿeen', 'ʿ', 'A squeezed, voiced sound from the middle of the throat.', 'عَرَبِي', 'ʿarabi', 'Arabic'),
      L('غ', 'gheen', 'gh', 'Like a French r, or a gentle gargle.', 'غَالِي', 'ghaali', 'expensive'),
    ],
    read: [R('عَرَب', 'ʿarab', 'Arabs'), R('طَيِّب', 'ṭayyib', 'OK, kind'), R('شَارِع', 'shaariʿ', 'street'), R('بَعْد', 'baʿd', 'after')],
  },
  {
    id: 'l7', title: 'Loops and tall letters', ar: 'ف ق ك ل',
    note: 'When {ل} meets {ا} they fuse into one shape: {لا}. The word for “the” is {ال}, said “il” in Egypt, and it is always attached to its noun.',
    letters: [
      L('ف', 'feh', 'f', 'Like English f. One dot above.', 'فِين', 'feen', 'where'),
      L('ق', 'ʾaaf', 'ʾ', 'In Cairo this is usually a catch in the throat, like the middle of “uh-oh”. A few formal words, such as “Cairo” itself, keep a deep k sound written q.', 'قَلْب', 'ʾalb', 'heart'),
      L('ك', 'kaaf', 'k', 'Like English k.', 'كِتَاب', 'kitaab', 'book'),
      L('ل', 'laam', 'l', 'A light l, as in “leaf”.', 'لِيل', 'leel', 'night'),
    ],
    read: [R('كِتَاب', 'kitaab', 'book'), R('قَلْب', 'ʾalb', 'heart'), R('فِيل', 'fiil', 'elephant'), R('كَلْب', 'kalb', 'dog'), R('قُرَيِّب', 'ʾurayyib', 'near')],
  },
  {
    id: 'l8', title: 'The last letters', ar: 'م ه ء ة ى',
    note: 'The mark {بّ} is called shadda. It doubles a consonant, so hold it longer: {أُمّ} is “umm”. You now have every sign you need. Real Egyptian writing leaves the vowel marks out, so the app lets you switch them off when you are ready.',
    letters: [
      L('م', 'miim', 'm', 'Like English m.', 'مَصْر', 'maṣr', 'Egypt'),
      L('ه', 'heh', 'h', 'A light English h. Its shape changes more than any other letter.', 'هِنَا', 'hina', 'here'),
      L('ء', 'hamza', 'ʾ', 'The catch in “uh-oh”. It often sits on another letter: أ إ ؤ ئ.', 'أَهْلًا', 'ahlan', 'hello'),
      L('ة', 'teh marbuuṭa', 'a', 'Comes only at the end of a word, usually marks it as feminine, and sounds like a short a.', 'مَدْرَسَة', 'madrasa', 'school'),
      L('ى', 'alif maqṣuura', 'a', 'A final “a” that looks like yeh without dots.', 'عَلَى', 'ʿala', 'on'),
    ],
    read: [R('أُمّ', 'umm', 'mother'), R('مَصْر', 'maṣr', 'Egypt'), R('مَدْرَسَة', 'madrasa', 'school'), R('قَهْوَة', 'ʾahwa', 'coffee'), R('مُهِمّ', 'muhimm', 'important')],
  },
];
