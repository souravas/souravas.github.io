# /books

## Adding or editing a book

Write summaries only on request. Follow [booksummary](../../../.claude/skills/booksummary/SKILL.md), especially step 6. Cover chapters in order with enough detail to stand in for the book.

- Each book needs only `<category>/<slug>/note.md`. Use lowercase words separated by hyphens. The slug must be unique across categories and sets `/books/<slug>/`. The category folder supplies its display name.
- Open with `title`, `author`, four-digit `year` and `summary` front matter. Use `#` for chapters and parts. See `isPart` in [markdown.js](../../../shared/reader/markdown.js) for part labels and panels.
- Keep sourced `> **Later research.**` and `> **Fact check.**` blocks separate, immediately after the claim. Name affected chapters in the opening line. [booksummary](../../../.claude/skills/booksummary/SKILL.md) step 8 has the rules and adds them to each new book. Follow the same step when asked to check a published one. Never write them from memory.
- [shelf.js](shelf.js) discovers notes. [Readers](../../../build/readers.js) says what each page shows and [Vite](../../../build/documents.js) generates it in memory. Restart dev after adding a book. Keep the book stylesheet external in production so all readers reuse the same cached file. Existing notes refresh individually. [Tests](shelf.test.js) render every note.

## Library

- [main.js](main.js) and [library.js](library.js) keep filters and search in the URL. Category fragments from reader footers select categories. Search includes chapter headings and full descriptions even when Index clamps them to two lines. Keep the title as the only accessible link text, stretching it over the row with `.book h3 a::after`.
- Index is default. `library-layout` remembers Shelf. Keep covers stable by slug and update shelf.js, [SVG symbols](index.html) and [styles](style.css) together.
- Continue shows up to three unfinished books. An inline script in shelf.js restores the layout before paint. Keep `.reading-list:empty` as tall as a card. Sorting alone keeps Continue visible. Search and filters hide it. The static list must remain available if modules fail. Count only current books. Use [reader progress](../../../shared/reader/CLAUDE.md) for meters, completion and estimates based on rounded durations. These are estimates of reading time, independent of elapsed time.
- Recently added uses Git addition order with uncommitted notes first. Keep full history in CI. Hide this section without history. Library and books have no offline worker.
