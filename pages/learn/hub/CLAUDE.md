# /learn

- Add, reorder, or update the learning links and short descriptions in [index.html](index.html). Use public URLs for the study pages so their routes can stay the same when their source folders move.
- The Books group, a `section.group` whose `h2` labels it (so its cards' titles are `h3`) and opens /books (a link in the label, with an accent arrow), is filled at `<!--books-->` with a card per book category, each opening /books at it; the `books` plugin renders them ([../books/CLAUDE.md](../books/CLAUDE.md)), so no book card is written here. A new group of links is another `section.group` in the same `nav`.
- [style.css](style.css) uses the shared personal-page styles. [main.js](main.js) loads the shared Settings dialog, which saves appearance under `learn-settings` (every Learn page shares it), and registers the service worker for `/learn` in production.
- The Continue group at the top is hidden until a book or a course has been left unfinished. [shared/resume.js](../../../shared/resume.js), inlined at `<!--resume-->` straight after it so the page never shifts, fills it with the one read last.
- The Learn key on [/start](../../launchers/start/CLAUDE.md) opens this page. The `l` shortcut in Start's prompt opens Spoken Kannada directly.
