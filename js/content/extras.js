// Extra material for each unit, kept apart so the unit files stay readable.
// words:  taught just before the unit's conversation, because the conversation needs them.
//         [id, Arabic, transliteration, English, root?], or the id of a word that a later unit teaches in full.
// drills: [English, Arabic with the answer in [brackets], transliteration, wrong answers]
export default {
  u1: {
    words: [
      ['sabahnuur', 'صَبَاح النُّور', 'ṣabaaḥ in-nuur', 'good morning (the reply)', 'ن و ر'],
      ['tishrab', 'تِشْرَب شَاي؟', 'tishrab shaay?', 'would you like some tea? (to a man)', 'ش ر ب'],
    ],
    drills: [
      ['How are you, Mona?', '[إِزَّيِّك] يَا مُنَى؟', 'izzayyik ya muna?', ['إِزَّيَّك', 'إِزَّيُّكُم']],
      ['Thank God, I’m good. (a woman speaking)', 'الحَمْدُ لله، أَنَا [كُوَيِّسَة]', 'il-ḥamdu li-llaah, ana kuwayyisa', ['كُوَيِّس', 'كُوَيِّسِين']],
      ['Good evening, Karim!', '[مَسَاء] الخِير يَا كَرِيم!', 'misaaʾ il-kheer ya kariim!', ['صَبَاح', 'السَّلَامُ']],
      ['Good morning to you too, Mona! (the reply)', 'صَبَاح [النُّور] يَا مُنَى!', 'ṣabaaḥ in-nuur ya muna!', ['السَّلَامَة', 'العَفْو']],
      ['You’re welcome, Omar.', '[العَفْو] يَا عُمَر', 'il-ʿafw ya ʿumar', ['شُكْرًا', 'أَهْلًا']],
    ],
  },
  u2: {
    words: [
      ['mineen', 'مِنِين', 'mineen', 'from where'],
      ['mamti', 'مَامْتِي', 'mamti', 'my mom'],
      ['hilw', 'حِلْو', 'ḥilw', 'nice, sweet', 'ح ل و'],
      'u18-bass',
    ],
    drills: [
      ['She’s Egyptian.', 'هِيَّ [مَصْرِيَّة]', 'hiyya maṣriyya', ['مَصْرِي', 'مَصْر']],
      ['Where are you? (to a man)', 'إِنْتَ [فِين]؟', 'inta feen?', ['مِين', 'مِنِين']],
      ['What’s her name?', '[اِسْمَهَا] إِيه؟', 'ismaha eeh?', ['اِسْمُه', 'اِسْمَك']],
      ['Sara is a teacher.', 'سَارَة [مُدَرِّسَة]', 'saara mudarrisa', ['مُدَرِّس', 'مَدْرَسَة']],
      ['Who are you? (to a woman)', '[إِنْتِي] مِين؟', 'inti miin?', ['إِنْتَ', 'هِيَّ']],
    ],
  },
  u3: {
    words: ['u7-fi', 'u7-ala'],
    drills: [
      ['The chair is new.', 'الكُرْسِي [جِدِيد]', 'il-kursi gidiid', ['جِدِيدَة', 'جُدَاد']],
      ['This table is big.', 'التَّرَابِيزَة [دِي] كِبِيرَة', 'it-tarabeeza di kbiira', ['دَه', 'دُول']],
      ['My car is small.', 'عَرَبِيِّتِي [صُغَيَّرَة]', 'ʿarabiyyiti ṣughayyara', ['صُغَيَّر', 'صُغَيَّرِين']],
      ['Where’s the window?', 'فِين [الشِّبَّاك]؟', 'feen ish-shibbaak?', ['البَاب', 'شِبَّاك']],
      ['This pen is new.', '[القَلَم] دَه جِدِيد', 'il-ʾalam da gidiid', ['قَلَم', 'الشَّنْطَة']],
    ],
  },
  u4: {
    words: [
      ['walad', 'وَلَد', 'walad', 'boy, son', 'و ل د'],
      ['awlaad', 'أَوْلَاد', 'awlaad', 'children, boys', 'و ل د'],
      ['gamiil', 'جَمِيل', 'gamiil', 'beautiful, lovely', 'ج م ل'],
      'u5-n1',
    ],
    drills: [
      ['My father is a teacher.', '[أَبُويَا] مُدَرِّس', 'abuuya mudarris', ['أَبُوك', 'أَبُوهَا']],
      ['My brother’s name is Adam.', '[أَخُويَا] اِسْمُه آدَم', 'akhuuya ismu aadam', ['أَخُوك', 'أَخُوهَا']],
      ['My wife is Egyptian.', '[مِرَاتِي] مَصْرِيَّة', 'miraati maṣriyya', ['مِرَاتَك', 'مِرَاتُه']],
      ['He has one son.', '[عَنْدُه] اِبْن وَاحِد', 'ʿandu ibn waaḥid', ['عَنْدَهَا', 'عَنْدِي']],
      ['My friend has a big family.', 'صَاحْبِي عَنْدُه عِيلَة [كِبِيرَة]', 'ṣaḥbi ʿandu ʿeela kbiira', ['كِبِير', 'كُبَار']],
    ],
  },
  u5: {
    words: [
      ['rub', 'رُبْع', 'rubʿ', 'quarter', 'ر ب ع'],
      ['liyya', 'لِيَّا', 'liyya', 'for me, to me'],
      'u15-mish', 'u15-mushkila', 'u10-tazkara', 'u10-urayyib',
    ],
    drills: [
      ['I have three books.', 'عَنْدِي [تَلَات] كُتُب', 'ʿandi talat kutub', ['تَلَاتَة', 'اِتْنِين']],
      ['It’s half past four.', 'السَّاعَة أَرْبَعَة [وِنُصّ]', 'is-saaʿa arbaʿa w-nuṣṣ', ['وِرُبْع', 'إِلَّا رُبْع']],
      ['It’s quarter past six.', 'السَّاعَة سِتَّة [وِرُبْع]', 'is-saaʿa sitta w-rubʿ', ['وِنُصّ', 'إِلَّا رُبْع']],
      ['How many books do you have? (to a man)', 'عَنْدَك كَام [كِتَاب]؟', 'ʿandak kaam kitaab?', ['كُتُب', 'كِتَابِين']],
      ['I have two books.', 'عَنْدِي [كِتَابِين]', 'ʿandi kitabeen', ['كِتَاب', 'كُتُب']],
      ['It’s quarter to ten.', 'السَّاعَة [عَشَرَة] إِلَّا رُبْع', 'is-saaʿa ʿashara illa rubʿ', ['تِسْعَة', 'تَمَانْيَة']],
    ],
  },
  u6: {
    words: [
      ['akl', 'أَكْل', 'akl', 'food', 'أ ك ل'],
      ['laziiz', 'لَذِيذ', 'laziiz', 'delicious', 'ل ذ ذ'],
      ['taaza', 'طَازَة', 'ṭaaza', 'fresh'],
      ['taban', 'طَبْعًا', 'ṭabʿan', 'of course'],
    ],
    drills: [
      ['I want bread and fish. (a woman speaking)', 'أَنَا [عَايْزَة] عِيش وِسَمَك', 'ana ʿayza ʿeesh wi-samak', ['عَايِز', 'عَايْزِين']],
      ['We want the bill, please.', '[عَايْزِين] الحِسَاب لَوْ سَمَحْت', 'ʿayziin il-ḥisaab law samaḥt', ['عَايِز', 'عَايْزَة']],
      ['Omar wants rice without chicken.', 'عُمَر [عَايِز] رُزّ مِن غِير فِرَاخ', 'ʿumar ʿaayiz ruzz min gheer firaakh', ['عَايْزَة', 'عَايْزِين']],
      ['Tea with milk, please. (to a woman)', 'شَاي بِلَبَن لَوْ [سَمَحْتِي]', 'shaay bi-laban law samaḥti', ['سَمَحْت', 'سَمَحْتُوا']],
      ['The coffee is delicious.', 'القَهْوَة [لَذِيذَة]', 'il-ʾahwa laziiza', ['لَذِيذ', 'لُذَاذ']],
    ],
  },
  u7: {
    words: [
      ['fiih', 'فِيه', 'fiih', 'there is, there are'],
      ['mafiish', 'مَفِيش', 'mafiish', 'there isn’t, there aren’t'],
      ['itfaddal', 'اِتْفَضَّل', 'itfaḍḍal', 'come in; here you go (to a man)', 'ف ض ل'],
      ['matam', 'مَطْعَم', 'maṭʿam', 'restaurant', 'ط ع م'],
    ],
    drills: [
      ['There’s no milk.', '[مَفِيش] لَبَن', 'mafiish laban', ['فِيه', 'مِش']],
      ['The bag is on the chair.', 'الشَّنْطَة [عَلَى] الكُرْسِي', 'ish-shanṭa ʿala l-kursi', ['تَحْت', 'جَنْب']],
      ['There’s a restaurant near here.', 'فِيه [مَطْعَم] قُرَيِّب مِن هِنَا', 'fiih maṭʿam ʾurayyib min hina', ['مَطْبَخ', 'مَكْتَب']],
      ['The kitchen is next to the bathroom.', 'المَطْبَخ [جَنْب] الحَمَّام', 'il-maṭbakh gamb il-ḥammaam', ['تَحْت', 'فِي']],
      ['The room is big and the house is small.', 'الأُوضَة [كِبِيرَة] وِالبِيت صُغَيَّر', 'il-ooḍa kbiira wi-l-beet ṣughayyar', ['كِبِير', 'كُبَار']],
    ],
  },
  u8: {
    words: [
      ['shwayya', 'شُوَيَّة', 'shwayya', 'a little'],
      ['ihna', 'إِحْنَا', 'iḥna', 'we'],
      ['intu', 'إِنْتُوا', 'intu', 'you (a group)'],
      ['humma', 'هُمَّا', 'humma', 'they'],
      'u17-baadeen',
    ],
    drills: [
      ['She drinks tea in the morning.', 'هِيَّ [بِتِشْرَب] شَاي الصُّبْح', 'hiyya bitishrab shaay iṣ-ṣubḥ', ['بِيِشْرَب', 'بَشْرَب']],
      ['We eat at home every day.', 'إِحْنَا [بِنَاكُل] فِي البِيت كُلّ يُوم', 'iḥna binaakul fi l-beet kulli yoom', ['بِيَاكُل', 'بَاكُل']],
      ['They work at night.', 'هُمَّا [بِيِشْتَغَلُوا] بِاللِّيل', 'humma biyishtaghalu bi-l-leel', ['بِيِشْتَغَل', 'بِنِشْتَغَل']],
      ['I write and read Arabic.', '[بَكْتِب] وِبَقْرَا عَرَبِي', 'baktib wi-baʾra ʿarabi', ['بِيِكْتِب', 'بِنِكْتِب']],
      ['What do you study? (to a woman)', '[بِتْذَاكْرِي] إِيه؟', 'bitzakri eeh?', ['بِتْذَاكِر', 'بِيْذَاكِر']],
      ['He sleeps at ten.', 'هُوَّ [بِيْنَام] السَّاعَة عَشَرَة', 'huwwa biynaam is-saaʿa ʿashara', ['بِتْنَام', 'بَنَام']],
    ],
  },
  u9: {
    words: [
      ['yoom', 'يُوم', 'yoom', 'day'],
      ['dars', 'دَرْس', 'dars', 'lesson', 'د ر س'],
      ['tamaam', 'تَمَام', 'tamaam', 'great, all good', 'ت م م'],
      ['inshallah', 'إِنْ شَاءَ الله', 'in shaaʾ allaah', 'God willing, hopefully'],
    ],
    drills: [
      ['Today is Monday.', 'النَّهَارْدَه [الاِتْنِين]', 'in-naharda l-itneen', ['التَّلَات', 'الحَدّ']],
      ['Tomorrow is Wednesday.', 'بُكْرَة [الأَرْبَع]', 'bukra l-arbaʿ', ['الخَمِيس', 'التَّلَات']],
      ['She’s free on Saturday.', 'هِيَّ [فَاضْيَة] يُوم السَّبْت', 'hiyya faḍya yoom is-sabt', ['فَاضِي', 'فَاضْيِين']],
      ['When are you free? (to a man)', 'إِنْتَ فَاضِي [إِمْتَى]؟', 'inta faaḍi imta?', ['فِين', 'مِين']],
      ['I have work this week.', 'الأُسْبُوع [دَه] عَنْدِي شُغْل', 'il-usbuuʿ da ʿandi shughl', ['دِي', 'دُول']],
    ],
  },
  u10: {
    words: [
      ['liff', 'لِفّ', 'liff', 'turn! (to a man)', 'ل ف ف'],
      ['uaf', 'اُقَف', 'uʾaf', 'stop! (to a man)', 'و ق ف'],
      ['haadir', 'حَاضِر', 'ḥaaḍir', 'sure, right away', 'ح ض ر'],
      ['arabi', 'عَرَبِي', 'ʿarabi', 'Arabic'],
    ],
    drills: [
      ['Turn left at the corner. (to a man)', '[لِفّ] شِمَال عَلَى النَّاصْيَة', 'liff shimaal ʿala n-naṣya', ['اُقَف', 'لِفِّي']],
      ['The airport isn’t near.', 'المَطَار مِش [قُرَيِّب]', 'il-maṭaar mish ʾurayyib', ['قُرَيِّبَة', 'بِعِيد']],
      ['I want two tickets, please. (a man speaking)', 'عَايِز [تَذْكَرْتِين] لَوْ سَمَحْت', 'ʿaayiz tazkarteen law samaḥt', ['تَذْكَرَة', 'تَذَاكِر']],
      ['The driver is in the car.', 'السَّوَّاق [فِي] العَرَبِيَّة', 'is-sawwaaʾ fi l-ʿarabiyya', ['عَلَى', 'تَحْت']],
      ['The train station is near.', 'مَحَطِّة القَطْر [قُرَيِّبَة]', 'maḥaṭṭit il-ʾaṭr ʾurayyiba', ['قُرَيِّب', 'بِعِيدَة']],
    ],
  },
  u11: {
    words: [
      ['kunt', 'كُنْت', 'kunt', 'I was', 'ك و ن'],
      ['raah', 'رَاح', 'raaḥ', 'he went', 'ر و ح'],
      'u14-bahr',
    ],
    drills: [
      ['She went to school.', '[رَاحِت] المَدْرَسَة', 'raaḥit il-madrasa', ['رُحْت', 'رَاح']],
      ['I saw your brother yesterday. (to a man)', '[شُفْت] أَخُوك إِمْبَارِح', 'shuft akhuuk imbaariḥ', ['شَاف', 'شُفْنَا']],
      ['We ate before work.', '[كَلْنَا] قَبْل الشُّغْل', 'kalna ʾabl ish-shughl', ['كَلْت', 'كَلُوا']],
      ['He wrote his name.', '[كَتَب] اِسْمُه', 'katab ismu', ['كَتَبْت', 'كَتَبِت']],
      ['They traveled by train.', '[سَافْرُوا] بِالقَطْر', 'safru bi-l-ʾaṭr', ['سَافِر', 'سَافِرْنَا']],
      ['The girl was at home.', 'البِنْت [كَانِت] فِي البِيت', 'il-bint kaanit fi l-beet', ['كَان', 'كُنْت']],
    ],
  },
  u12: {
    words: [
      ['awi', 'قَوِي', 'ʾawi', 'very'],
      ['maaaya', 'مَعَايَا', 'maʿaaya', 'with me, on me'],
      ['khud', 'خُد', 'khud', 'take! (to a man)', 'أ خ ذ'],
      ['mabruuk', 'مَبْرُوك', 'mabruuk', 'congratulations', 'ب ر ك'],
      'u20-mashi',
    ],
    drills: [
      ['This shirt is cheaper.', 'القَمِيص دَه [أَرْخَص]', 'il-ʾamiiṣ da arkhaṣ', ['رِخِيص', 'أَغْلَى']],
      ['I want a red bag. (a woman speaking)', 'عَايْزَة شَنْطَة [حَمْرَا]', 'ʿayza shanṭa ḥamra', ['أَحْمَر', 'زَرْقَا']],
      ['I want a white shirt. (a man speaking)', 'عَايِز قَمِيص [أَبْيَض]', 'ʿaayiz ʾamiiṣ abyaḍ', ['بِيضَا', 'أَزْرَق']],
      ['The blue car is expensive.', 'العَرَبِيَّة [الزَّرْقَا] غَالْيَة', 'il-ʿarabiyya z-zarʾa ghalya', ['الأَزْرَق', 'الحَمْرَا']],
      ['These shoes are cheap.', 'الجَزْمَة دِي [رِخِيصَة]', 'ig-gazma di rikhiiṣa', ['رِخِيص', 'أَرْخَص']],
      ['It’s twenty pounds.', 'بِعِشْرِين [جِنِيه]', 'bi-ʿishriin gineeh', ['جِنِيهَات', 'جِنِيهِين']],
    ],
  },
  u13: {
    words: [
      ['maalak', 'مَالَك؟', 'maalak?', 'what’s wrong? (to a man)'],
      ['kifaaya', 'كِفَايَة', 'kifaaya', 'enough', 'ك ف ي'],
      ['alfsalama', 'أَلْف سَلَامَة', 'alf salaama', 'get well soon', 'س ل م'],
      'u15-leeh', 'u12-khud',
    ],
    drills: [
      ['My hand hurts.', 'إِيدِي [بِتِوْجَعْنِي]', 'iidi bitiwgaʿni', ['بِيِوْجَعْنِي', 'بِتِوْجَعَك']],
      ['My back hurts.', 'ضَهْرِي [بِيِوْجَعْنِي]', 'ḍahri biyiwgaʿni', ['بِتِوْجَعْنِي', 'بِيِوْجَعَك']],
      ['Mona is sick today.', 'مُنَى [عَيَّانَة] النَّهَارْدَه', 'muna ʿayyaana n-naharda', ['عَيَّان', 'عَيَّانِين']],
      ['The children are thirsty.', 'الأَوْلَاد [عَطْشَانِين]', 'il-awlaad ʿaṭshaniin', ['عَطْشَان', 'جَعَانِين']],
      ['Are you hungry? (to a woman)', 'إِنْتِي [جَعَانَة]؟', 'inti gaʿaana?', ['جَعَان', 'عَطْشَانَة']],
      ['My eye is red.', 'عِينِي [حَمْرَا]', 'ʿeeni ḥamra', ['أَحْمَر', 'زَرْقَا']],
    ],
  },
  u14: {
    words: [
      ['aagi', 'آجِي', 'aagi', 'I come (after “can”, “want to”…)', 'ج ي أ'],
      ['argaa', 'أَرْجَع', 'argaʿ', 'I come back (after “have to”, “want to”…)', 'ر ج ع'],
      ['maaaak', 'مَعَاك', 'maʿaak', 'with you (to a man)'],
    ],
    drills: [
      ['We’ll travel together tomorrow.', '[هَنْسَافِر] سَوَا بُكْرَة', 'hansaafir sawa bukra', ['هَاسَافِر', 'سَافِرْنَا']],
      ['She has to sleep now.', 'لَازِم [تِنَام] دِلْوَقْتِي', 'laazim tinaam dilwaʾti', ['بِتْنَام', 'أَنَام']],
      ['He’ll eat with us.', '[هَيَاكُل] مَعَانَا', 'hayaakul maʿaana', ['هَاكُل', 'بِيَاكُل']],
      ['Maybe I’ll go next month.', 'يِمْكِن [أَرُوح] الشَّهْر الجَايّ', 'yimkin aruuḥ ish-shahr ig-gayy', ['رُحْت', 'بَرُوح']],
      ['I want to eat at the restaurant. (a man speaking)', 'عَايِز [آكُل] فِي المَطْعَم', 'ʿaayiz aakul fi l-maṭʿam', ['بَاكُل', 'كَلْت']],
      ['She likes to read.', '[بِتْحِبّ] تِقْرَا', 'bitḥibb tiʾra', ['بَحِبّ', 'بِيْحِبّ']],
    ],
  },
  u15: {
    words: [
      ['izzaay', 'إِزَّاي', 'izzaay', 'how'],
      ['aasif', 'آسِف', 'aasif', 'sorry (a man speaking)', 'أ س ف'],
      'u17-taani',
    ],
    drills: [
      ['It’s easy, not difficult.', 'سَهْل، [مِش] صَعْب', 'sahl, mish ṣaʿb', ['مَفِيش', 'مَا']],
      ['I didn’t see anything.', 'مَا [شُفْتِش] حَاجَة', 'ma-shuftish ḥaaga', ['شُفْت', 'شُفْنَاش']],
      ['She doesn’t drink coffee.', 'مَا [بِتِشْرَبْش] قَهْوَة', 'ma-bitishrabsh ʾahwa', ['بِيِشْرَبْش', 'بِتِشْرَب']],
      ['There’s no problem.', '[مَفِيش] مُشْكِلَة', 'mafiish mushkila', ['مَا', 'فِيه']],
      ['I don’t have a question.', 'مَا [عَنْدِيش] سُؤَال', 'ma-ʿandiish suʾaal', ['عَنْدِي', 'عَنْدَكْش']],
      ['I still don’t understand. (a woman speaking)', 'لِسَّه مِش [فَاهْمَة]', 'lissa mish fahma', ['فَاهِم', 'فَاهْمِين']],
    ],
  },
  u16: {
    words: [
      ['adiim', 'قَدِيم', 'ʾadiim', 'old (of things)', 'ق د م'],
      ['sukhn', 'سُخْن', 'sukhn', 'hot (to touch or drink)', 'س خ ن'],
      ['saaia', 'سَاقِع', 'saaʾiʿ', 'cold (to touch or drink)', 'س ق ع'],
      'u20-yalla', 'u18-ahsan',
    ],
    drills: [
      ['They play ball every day.', '[بِيِلْعَبُوا] كُورَة كُلّ يُوم', 'biyilʿabu koora kulli yoom', ['بِيِلْعَب', 'بِنِلْعَب']],
      ['She’s watching the movie.', 'بِتِتْفَرَّج [عَلَى] الفِيلْم', 'bititfarrag ʿala l-film', ['فِي', 'مَعَ']],
      ['I love this song.', 'بَحِبّ الأُغْنِيَّة [دِي]', 'baḥibb il-ughniyya di', ['دَه', 'دُول']],
      ['Tomorrow will be cold and rainy.', 'بُكْرَة [بَرْد] وِمَطَر', 'bukra bard wi-maṭar', ['سَاقِع', 'بَرْدَان']],
      ['I want cold water. (a man speaking)', 'عَايِز مَيَّة [سَاقْعَة]', 'ʿaayiz mayya saʾʿa', ['بَرْد', 'سَاقِع']],
      ['I’m hot from the sun. (a woman speaking)', 'أَنَا [حَرَّانَة] مِن الشَّمْس', 'ana ḥarraana min ish-shams', ['حَرَّان', 'سُخْنَة']],
    ],
  },
  u17: {
    words: [
      ['aloo', 'أَلُو', 'aloo', 'hello (on the phone)'],
      ['miinmaaaya', 'مِين مَعَايَا؟', 'miin maʿaaya?', 'who’s speaking?'],
    ],
    drills: [
      ['Call him later. (to a man)', '[كَلِّمُه] بَعْدِين', 'kallimu baʿdeen', ['كَلِّمْهَا', 'كَلِّمْنِي']],
      ['Send her the message. (to a man)', '[اِبْعَتْلَهَا] الرِّسَالَة', 'ibʿatlaha r-risaala', ['اِبْعَتْلُه', 'اِبْعَتْلِي']],
      ['Wait for me here. (to a man)', '[اِسْتَنَّانِي] هِنَا', 'istannaani hina', ['اِسْتَنَّاه', 'اِسْتَنَّاهَا']],
      ['Is there anyone there?', 'فِيه [حَدّ] هِنَاك؟', 'fiih ḥadd hinaak?', ['حَاجَة', 'وَقْت']],
      ['Mona is busy again.', 'مُنَى [مَشْغُولَة] تَانِي', 'muna mashghuula taani', ['مَشْغُول', 'مَشْغُولِين']],
    ],
  },
  u18: {
    words: [
      ['walla', 'وَلَّا', 'walla', 'or (in a question)'],
      ['aktar', 'أَكْتَر', 'aktar', 'more', 'ك ت ر'],
      ['ilqahira', 'القَاهْرَة', 'il-qahira', 'Cairo'],
    ],
    drills: [
      ['I think that he’s right.', 'أَفْتِكِر [إِنُّه] عَنْدُه حَقّ', 'aftikir innu ʿandu ḥaʾʾ', ['إِنَّهَا', 'إِنِّي']],
      ['Work is certainly important.', 'أَكِيد الشُّغْل [مُهِمّ]', 'akiid ish-shughl muhimm', ['مُهِمَّة', 'مُهِمِّين']],
      ['He speaks like Egyptians do.', 'بِيِتْكَلِّم [زَيّ] المَصْرِيِّين', 'biyitkallim zayy il-maṣriyyiin', ['مِن', 'مَعَ']],
      ['Tea or coffee?', 'شَاي [وَلَّا] قَهْوَة؟', 'shaay walla ʾahwa?', ['بَسّ', 'مِن']],
      ['This is the best restaurant.', 'دَه [أَحْسَن] مَطْعَم', 'da aḥsan maṭʿam', ['كُوَيِّس', 'حِلْو']],
    ],
  },
  u19: {
    words: [
      ['humaar', 'حُمَار', 'ḥumaar', 'donkey'],
      ['rikib', 'رِكِب', 'rikib', 'he rode, he got on', 'ر ك ب'],
      ['nizil', 'نِزِل', 'nizil', 'he got down, he got off', 'ن ز ل'],
      ['add', 'عَدّ', 'ʿadd', 'he counted', 'ع د د'],
      ['saakin', 'سَاكِن', 'saakin', 'living (in a place, a man)', 'س ك ن'],
    ],
    drills: [
      ['I was studying when he came.', '[كُنْت] بَذَاكِر لَمَّا جِه', 'kunt bazaakir lamma gih', ['كَان', 'كُنَّا']],
      ['The girl who works here is my friend.', 'البِنْت [اللِّي] بِتِشْتَغَل هِنَا صَاحْبِتِي', 'il-bint illi bitishtaghal hina ṣaḥbiti', ['إِنّ', 'لَمَّا']],
      ['The story that I read is nice.', 'الحِكَايَة اللِّي [قَرِيتْهَا] حِلْوَة', 'il-ḥikaaya illi ʾareetha ḥilwa', ['قَرِيتُه', 'قَرِيت']],
      ['She used to live here.', '[كَانِت] سَاكْنَة هِنَا', 'kaanit sakna hina', ['كَان', 'كُنْت']],
      ['The first word that he said.', 'أَوِّل كِلْمَة [قَالْهَا]', 'awwil kilma ʾalha', ['قَالُه', 'قَالِت']],
    ],
  },
  u20: {
    words: [
      ['yagamaaa', 'يَا جَمَاعَة', 'ya gamaaʿa', 'guys, everyone', 'ج م ع'],
      ['makaan', 'مَكَان', 'makaan', 'place', 'ك و ن'],
      ['gayy', 'جَايّ', 'gayy', 'coming, on my way (a man speaking)', 'ج ي أ'],
      ['yidfaa', 'يِدْفَع', 'yidfaʿ', 'he pays (after “have to”, “want to”…)', 'د ف ع'],
      'u15-izzaay',
    ],
    drills: [
      ['Watch out, Mona!', 'خَلِّي [بَالِك] يَا مُنَى!', 'khalli baalik ya muna!', ['بَالَك', 'بَالْكُم']],
      ['Lovely to have you, Sara!', '[نَوَّرْتِي] يَا سَارَة!', 'nawwarti ya saara!', ['نَوَّرْت', 'نَوَّرْتُوا']],
      ['He’s kind, but, I mean, always busy.', 'هُوَّ طَيِّب، بَسّ يَعْنِي، دَايْمًا [مَشْغُول]', 'huwwa ṭayyib, bass yaʿni, dayman mashghuul', ['مَشْغُولَة', 'مَشْغُولِين']],
      ['How do I get to the metro?', 'أَرُوح المِتْرُو [إِزَّاي]؟', 'aruuḥ il-metru izzaay?', ['إِمْتَى', 'لِيه']],
      ['I’m fed up with the traffic. (a woman speaking)', 'أَنَا [زَهْقَانَة] مِن الزَّحْمَة', 'ana zahʾaana min iz-zaḥma', ['زَهْقَان', 'زَهْقَانِين']],
    ],
  },
};
