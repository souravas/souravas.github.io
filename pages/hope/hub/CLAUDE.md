# /hope

- Add, reorder, or update the learning links and short descriptions in [index.html](index.html). Use public URLs for the study pages so their routes can stay the same when their source folders move.
- The list runs Books, Code, System Design, Courses, Kannada, Finance, Quotes. Books opens [the library](../books/CLAUDE.md) at /books; Code and System Design open hubs that also list the sites to practise on ([code](../code/CLAUDE.md), [systemdesign](../systemdesign/CLAUDE.md)); Courses opens [/courses](../courses/CLAUDE.md); Finance opens Zerodha Varsity. Each resource is a row. Descriptions are optional in a narrow column. Continue includes the progress meter filled by shared/resume.js.
- The list shares [directory.css](../directory.css) with the hubs (through [groups.css](../groups.css)). Each resource has a decorative inline SVG in [index.html](index.html). Its stroke follows the theme and the link's hover and focus states. The Lantern Lotus beside the heading is in the heading's colour, like them, not the accent that directory.css gives a heading's icon (System Design's keeps that).
- [style.css](style.css) uses the shared personal-page styles. [main.js](main.js) loads the shared Settings dialog, which saves appearance under `learn-settings` (every Learn page shares it), and registers the service worker for `/hope` in production. The former `/learn` redirects here.
- The Continue group at the top is hidden until a book or a course has been left unfinished. [shared/resume.js](../../../shared/resume.js), inlined at `<!--resume-->` straight after it so the page never shifts, fills it with the one read last.
- The Hope key in the Daily group on [/start](../../launchers/start/CLAUDE.md) opens this page. The `l` shortcut in Start's prompt opens Kannada directly.

The directory reads saved places and Kannada completion locally. Activity counts distinct titles last visited in seven days and Kannada active days, not reading sessions.
