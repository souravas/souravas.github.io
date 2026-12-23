# /kannada

## Writing lessons

[The note](note.md) teaches speaking and listening through 89 lessons. Keep lesson numbers stable for saved progress. Use `#` for levels and `## Lesson N — Title` for lessons. [render.js](render.js) prefixes lesson anchors with `lesson-N`. The index groups lessons by level with recording links. Keep the Ending Sheet after the final checkpoint.

- Use English-letter pronunciation cues. Lessons 1–32 put look-ups and extra examples in `> [!later]- For later` folds and a short English/Kannada table in `[!say]`. Later teaching lessons use prose `[!say] Try it aloud` with a nested folded “Compare your answer” example and meaning. Today shows the prompt alone.
- Every fifth lesson needs a `[!practice]` speaking situation, nested folded example and feedback. Today links to `#lesson-N-practice`. Keep these separate from oral checkpoints 33, 69 and 89, with solo tasks, folded models and targeted review links.
- Each lesson needs exactly one `[!listen]` question, standalone `[Play name](audio/name.mp3)` link and nested folded transcript with cues, meanings and feedback. Update clip and transcript together. Today and the index link to `lesson-N-listen`.
- Keep source and licence credits in Lesson 88. Lessons 13 and 87 use the credited OpenSLR 79 speakers. Others use Piper `kn_IN-google-medium` speakers 4 and 28 with pauses. Piper is only for authoring.

## Pronunciation and cards

- Use JetBrains Mono so capitals remain distinct (`iddIra`). `ENGLISH_COLUMNS` identifies English headers. In other columns mark English cells entirely italic or put Kannada in backticks. Otherwise Cover, speech and cards treat them as Kannada.
- [speech.js](speech.js) enables tap-to-speak with a device `kn` voice. List **every English word and name in Kannada text** in `ENGLISH` or `NAMES` in [script.js](script.js). Use `SAID_AS` for respelled names.
- Give conjugation tables a first header like `English — Eat` so drills identify the verb without changing IDs. Each eligible Kannada cell yields a card keyed by a ten-hex-character hash of English and Kannada. Exclude exercise tables followed by Answers, backticks, `SKIP_COLUMNS` and lines over 140 characters. Later folds yield drill-only cards. Checkpoints use `checkCards` for Run as cards instead of quizzes.
- [Vite](../../../build/documents.js) emits `/kannada/cards.<hash>.json` referenced by the cards meta tag. [cards.js](cards.js) loads it for [deck.js](deck.js) and [today.js](today.js). Allow asynchronous review counts.

## Progress, layout and offline

- [store.js](store.js) owns `kannada`, Leitner intervals, daily limits and progress. Keep working without storage. Include new fields in [the shared progress validator](progress.js) to survive validated [backup](backup.js) restores. Keep [LAST_LESSON](lessons.js) aligned with the note and Hope. Run tests for speech, rendering and storage.
- Start here groups backup and reset under Manage progress. Confirm before clearing reviews and activity and opening Lesson 1. Keep downloaded audio.
- Show Start Lesson 1 and the level roadmap before expandable guides. Centre the active lesson and mark checkpoints. Keep the inline `is-today` script before paint and the three-second CSS fallback if `is-ready` never arrives.
- Below 760px keep Today and Whole note in the bar, Start here in the footer and just the plan's Review button when Today shows. Test with reviews due. Use zoom-adjusted `--side` and `--side-end`. Measure `section.lesson` boxes to avoid laying out skipped content.
- Keep [standalone app](../../../public/kannada.webmanifest) scope `/kannada` and the maskable mark within the central 80%. The worker saves the course and cards. [Offline audio](offline-audio.js) downloads MP3s on request in batches to the same `kannada` cache. Preserve saved batches and byte-range seeking. Keep replay and speed independent per recording.
