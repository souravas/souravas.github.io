# /books

## Adding or editing a book

Write summaries only on request. Follow [booksummary](../../../.claude/skills/booksummary/SKILL.md), especially step 6. Cover chapters in order with enough detail to stand in for the book.

- Each book needs only `<category>/<slug>/note.md`. Use lowercase words separated by hyphens. The slug must be unique across categories and sets `/books/<slug>/`. The category folder supplies its display name.
- Open with `title`, `author`, four-digit `year` and `summary` front matter. Use `#` for chapters and parts. See `isPart` in [markdown.js](../../../shared/reader/markdown.js) for part labels and panels.
- Keep sourced `> **Later research.**` and `> **Fact check.**` blocks separate, immediately after the claim. Name affected chapters in the opening line. [booksummary](../../../.claude/skills/booksummary/SKILL.md) step 8 has the rules and adds them to each new book. Follow the same step when asked to check a published one. Never write them from memory.
- [shelf.js](shelf.js) discovers notes. [Readers](../../../build/readers.js) says what each page shows and [Vite](../../../build/documents.js) generates it in memory. Restart dev after adding a book. Keep the book stylesheet external in production so all readers reuse the same cached file. Existing notes refresh individually. [Tests](shelf.test.js) render every note.

## Library

- [main.js](main.js) and [library.js](library.js) keep filters and search in the URL. Category fragments from reader footers open the full category. Search includes chapter headings, full author names and descriptions. The headings outweigh the rest of the page, so `chapterNames` in [shelf.js](shelf.js) puts them in a hashed file that main.js fetches when a search begins and the offline worker keeps. A search in the address waits up to 1.5 seconds for it, and without it a search still covers the rest. Keep the title as the only accessible link text, stretching it over the book with `.book h3 a::after`.
- Compact is the default. Only `library-layout=shelf` selects Shelf, where each category scrolls horizontally or expands with See all. Move the same rows between the static shelves and the single sorted list. Shelf sorts within each category and Compact sorts across categories. Keep covers stable by slug and update shelf.js, [SVG symbols](index.html) and [styles](style.css) together.
- Continue shows up to three unfinished books. An inline script in shelf.js reserves space for Continue and hides the initial shelves when Compact or a URL will change the list. Keep `.reading-list:empty` as tall as a card. Sorting alone keeps Continue visible. Search and filters hide it. The static list must remain available if modules fail. Count only current books. Use [reader progress](../../../shared/reader/CLAUDE.md) for meters, completion and estimates based on rounded durations. These are estimates of reading time, independent of elapsed time.
- Recently added uses Git addition order with uncommitted notes first. Keep full history in CI. Hide this section without history. The library registers the /books worker. Individual titles have optional trailing-slash scopes managed by [offline.js](../../../shared/reader/offline.js). Keep the queue local and preserve the query and shelf position when returning through the reader breadcrumb.
