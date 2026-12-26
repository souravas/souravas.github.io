# Document readers

[Books](../../pages/hope/books/CLAUDE.md), [Python](../../pages/hope/code/CLAUDE.md), [System Design](../../pages/hope/systemdesign/CLAUDE.md) and [Kannada](../../pages/hope/kannada/CLAUDE.md) share [document-reader.js](document-reader.js) and [document-reader.css](document-reader.css).

## Rendering and layout

- [template.js](template.js) fills navigation, shortcuts, search and settings before Vite parses the HTML. Keep page-specific heads, introductions, footers and asset imports in the templates. [Document content](../../build/documents.js) arrives after parsing, before CSP hashing and minification. Its URLs must resolve as written.
- [markdown.js](markdown.js) renders documents and estimates reading time and section heights. Recheck `WIDE` (840px column) and `NARROW` (375px phone) after changing type, spacing or wrapping. Measure section boxes to avoid forcing layout inside skipped `content-visibility: auto` sections.
- [reader-head.js](reader-head.js) sets the outline layout before paint. [reading-tools.js](reading-tools.js) takes over on the body. Preserve inline contents for print, direct fragments and missing scripts. From 1180px the outline is a rail and tools sit in the bar. Below that width the outline opens as a sheet and tools sit at the foot, moving aside on downward scroll.
- An Obsidian callout (`> [!kind] Title`) renders as a quote with the class `callout-kind`, or as a closed `details` when a hyphen follows (`[!kind]-`). A paragraph that is only a link to an `.mp3` address renders as its player.
- Quotes opening with **Fact check.** or **Later research.** get a class of their own and a colour each.
- Keep the code element's `textContent` identical to its source, including newlines. Copy, selection and [search](document-search.js) rely on it. An empty top-left table header turns first-column cells into row headings. [The table observer](tables.js) adds keyboard access and edge hints only while a table overflows. The outline's id is `reader-outline` so a heading can use `jump`. Its class stays `jump`, which its rail and sheet styles depend on. After changing the template's ids or classes, look at a reader at 375, 1000 and 1440px.

## Reading position and saved data

- On reload, restore the block recorded in the history entry. Estimated heights can change, so a pixel offset alone is unreliable. Leave same-page Back and Forward to the browser.
- Books and courses have `data-fold` on the chapter sheet and `#percent` for progress. The latter enables `learn-reading` across visits. Python omits both. [resume.js](resume.js) runs at `<!--resume-->` on Hope and the System Design hub. [The library](../../pages/hope/books/main.js) reads the same records.
- [Reading tools](reading-tools.js) store bookmarks, offsets and quotes in `reader:<path>`. Restore a highlight only when the text still matches. Offsets count everything in the section, so whatever adds text to one ([code-tools.js](code-tools.js)) must load before reading-tools.js draws the highlights. Resetting reading progress preserves bookmarks and highlights. Keep typography in `reading-layout` for books and courses and `reference-layout` for Python.
