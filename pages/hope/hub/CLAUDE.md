# /hope

- Add, reorder, or update the learning links in [index.html](index.html). Use public URLs for the study pages so their routes can stay the same when their source folders move.
- The list runs Books, Code, System Design, Courses, Kannada, Finance, Quotes. Books opens [the library](../books/CLAUDE.md) at /books; Code and System Design open hubs that also list the sites to practise on ([code](../code/CLAUDE.md), [systemdesign](../systemdesign/CLAUDE.md)); Courses opens [/courses](../courses/CLAUDE.md); Finance opens Zerodha Varsity. The links form two columns on wide screens, with Books spanning the first row. On phones they stack. Continue includes the progress meter filled by shared/reader/resume.js.
- The list shares [directory.css](../directory.css) with the hubs (through [groups.css](../groups.css)). Each resource has a decorative inline SVG in [index.html](index.html). The icons use the theme accent. The Lantern Lotus beside the heading uses the heading colour.
- [style.css](style.css) uses the shared personal-page styles. [main.js](main.js) loads the shared Settings dialog, which saves appearance under `learn-settings` (every Learn page shares it), and registers the service worker for `/hope` in production. The former `/learn` redirects here.
- The Continue group at the top is hidden until a book or a course has been left unfinished. [shared/reader/resume.js](../../../shared/reader/resume.js), inlined at `<!--resume-->` straight after it so the page never shifts, fills it with the one read last.
- The Hope key in the Daily group on [/start](../../launchers/start/CLAUDE.md) opens this page. The `l` shortcut in Start's prompt opens Kannada directly.

The directory reads saved places and Kannada completion locally. Activity counts distinct titles last visited in seven days and Kannada active days, not reading sessions.

Reset progress in the Continue options menu removes just the displayed title from `learn-reading`. [shared/reader/reading-progress.js](../../../shared/reader/reading-progress.js) sends `readingreset` so Continue and the dashboard refresh in this tab. Other tabs receive the storage event. Continue then shows the next unfinished title or hides.
