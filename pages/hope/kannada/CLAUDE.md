# /kannada

[The note](note.md) teaches speaking and listening through 89 lessons, in the [shared document reader](../../../shared/reader/CLAUDE.md). It has no code of its own, only an entry in [readers.js](../../../build/readers.js). Keep it that way. The user removed its quizzes, review, daily plan and progress backup on 26 December 2026 so that it works like the other courses.

- Use `#` for levels and `## Lesson N — Title` for lessons. Keep the Ending Sheet after the final checkpoint.
- Write Kannada in English-letter pronunciation cues and put every bit of it in backticks, table cells included. Backticks set it in JetBrains Mono, which tells the `I` of `iddIra` from an `l`. Leave English outside them, as in "`ooTa` — meal".
- Link a lesson by its full heading, `[[#Lesson 12 — Numbers and Prices|Lesson 12]]`, with the bar as `\|` in a table. A renamed lesson fails the build until its links follow.
- Lessons 1–32 put look-ups and extra examples in `> [!later]- For later` folds and a short English/Kannada table in `[!say]`. Later teaching lessons use prose `[!say] Try it aloud` with a nested folded "Compare your answer" example and meaning.
- Every fifth lesson has a `[!practice]` speaking situation, nested folded example and feedback. Keep these separate from the checkpoints in Lessons 33, 69 and 89, which have solo tasks, folded models and targeted review links.
- Each lesson needs exactly one `[!listen]` question with a standalone `[Play name](/kannada/audio/name.mp3)` link and a nested folded transcript with cues, meanings and feedback. Recordings are in [public](../../../public/kannada/audio/). Update clip and transcript together. [Tests](note.test.js) check the pairing.
- Keep source and licence credits in Lesson 88. Lessons 13 and 87 use the credited OpenSLR 79 speakers. Others use Piper `kn_IN-google-medium` speakers 4 and 28 with pauses. Piper is only for authoring.
- The page opens offline, without the recordings.
