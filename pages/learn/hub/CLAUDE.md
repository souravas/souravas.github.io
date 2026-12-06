# /learn

- Add, reorder, or update the learning links and short descriptions in [index.html](index.html). Use public URLs for the study pages so their routes can stay the same when their source folders move.
- Book notes (Social, whose source is in [../books/](../books/); /habits was deleted on 6 December 2026) sit under the Books heading, a `section.group` whose `h2` labels it, so their cards' titles are `h3`. A new group of links is another `section.group` in the same `nav`.
- [style.css](style.css) uses the shared personal-page styles. [main.js](main.js) loads the shared Settings dialog, which saves appearance under `learn-settings` (every Learn page shares it), and registers the service worker for `/learn` in production.
- The Learn key on [/start](../../launchers/start/CLAUDE.md) opens this page. The `l` shortcut in Start's prompt opens Spoken Kannada directly.
