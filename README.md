# Arabic 101

A free web app for learning **Egyptian Arabic** (the Cairo dialect), from the alphabet to everyday conversation. It is built for a phone, works offline once opened, and needs no account.

## What's in it

- **28 lessons.** Eight on the alphabet, which you can skip, then 20 units covering roughly A1 and A2 on the CEFR scale.
- **Six short steps in each unit:** two sets of new words, patterns with grammar practice, a conversation to hear, read and rebuild by ear, speaking practice where you act out a part, and a speed round.
- **A daily review** that brings each word and sentence back shortly before you would forget it.
- **Missions** that take you into real Egyptian outside the app.
- **My words**, for adding what you pick up from songs, films and people, so the app stays useful after the last unit.

[docs/METHOD.md](docs/METHOD.md) explains the research behind it and how the levels work.

## Good to know

- Progress is saved only in your browser on that device. Use Settings to save a backup.
- Lesson audio is made with an AI voice, [VoiceTut-TTS](https://huggingface.co/mohammedaly22/VoiceTut-TTS) (Apache 2.0). Each clip was checked by a speech recognizer, not by a person. Your own words, and phrases without a clip, use the device's Arabic voice, which is normally Modern Standard.
- "Say it yourself" is graded with the browser's own speech recognition, so Apple or Google may process the recording. The app never stores it, and the grading can be turned off in Settings.
- The Latin spelling shows the Cairo pronunciation.
- The Arabic hasn't been reviewed by a native speaker yet. Corrections are welcome.

## Working on it

There is no build step. It is plain HTML, CSS and JavaScript.

```sh
npm start   # serve at http://localhost:8101
npm test    # check the lesson content and the engine
```

| Where | What |
| --- | --- |
| `js/content/` | All lessons, as plain data. Start here to fix or add Arabic. |
| `audio/` | Recorded clips, listed in `js/content/clips.js`. If you change a phrase, its clip no longer matches and must be made again. |
| `js/exercises.js` | Turns lessons into exercises |
| `js/srs.js` | Review scheduling, using [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) |
| `js/store.js` | Saved progress and backups |
| `js/views.js`, `js/player.js` | Screens |
| `sw.js` | Offline support. List any new file here. |

The tests compare each Arabic phrase with its Latin spelling, consonant by consonant, which catches most typos.

Bundled third-party work: ts-fsrs (MIT), Noto Naskh Arabic and Readex Pro (SIL Open Font License). Licences sit next to the files.
