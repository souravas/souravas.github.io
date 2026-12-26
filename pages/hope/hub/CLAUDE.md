# /hope

Edit links and decorative SVGs in [index.html](index.html) using public routes. Keep Books spanning the first row, two columns on wide screens and one on phones. Each resource icon has its own hue class, the same as its page's mark. The Lantern Lotus takes the heading colour. Use [hub.css](../hub.css) and register offline for `/hope`.

- Inline [resume.js](../../../shared/reader/resume.js) at `<!--resume-->` immediately after Continue to avoid layout shifts. Show the last unfinished book or course. Hide if none.
- Reset only the displayed title via [reading-progress.js](../../../shared/reader/reading-progress.js). Refresh Continue and dashboard on `readingreset` locally and storage events in other tabs.
- [Dashboard](main.js) counts distinct titles last visited in seven days and Kannada active days, leaving out either at zero. Use `LAST_LESSON` for completion. Start’s Daily key opens Hope and `l` opens Kannada directly.
