# /code and /code/python

## Hub and migration

Keep Python at 00, followed by NeetCode 150 and AlgoMonster. Keep TuF and LeetCode under collapsed Others. Use [hub.css](../hub.css). [hub.js](hub.js) redirects old reference fragments to `/code/python/`. Import [moved.js](python/moved.js) before reader initialization to migrate `reader:/code` pins and highlights once. Register separate offline scopes for the hub and Python.

## Editing the reference

- [Patterns](PATTERNS.md) contains algorithm templates. [Cheatsheet](CHEATSHEET.md) covers syntax and idioms. [Overview](README.md) explains solution trees, running them and interview-day tips. Keep the only copies here. Solutions stay in `souravas/code`.
- Cover interview techniques used in the solutions. Leave out course-only topics such as quadratic sorts, bounded knapsack, modular inverses, nth prime and reverse union-find, plus unrelated Python features. Give a problem its own subsection only for a distinct technique. Keep this a reference without quizzes or review.
- Write for phones under time pressure. Keep code self-contained, prose short and explanations beside non-obvious steps. Aim for at most 93 characters per code line so it fits from 900px. Narrower screens wrap under the indent.
- Update the table of contents and links when changing `##` headings. Use GitHub file anchors such as `PATTERNS.md#fast--slow-pointers`. A comment like `PATTERNS.md → Sorting` becomes a link.

## Rendering

[render.js](render.js) lists the documents. [Vite](../../../build/documents.js) fills hub reading time and renders the [Python template](python/index.html). Follow the [reader guide](../../../shared/reader/CLAUDE.md). [Tests](render.test.js) verify exact source text. Keep the 36px code header in height estimates, indentation guides in CSS and mobile document links on the first sticky row.

Keep frequent sections after four seconds at rest in the rail and mobile outline. Back to start clears only the current history position and fragment. Preserve frequent sections, bookmarks and highlights.
