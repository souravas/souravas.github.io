# /hope

Edit links and decorative SVGs in [index.html](index.html) using public routes. Keep the first resource spanning the first row (Books unless pins reorder it), two columns on wide screens and one on phones. Each resource icon has its own hue class, the same as its page's mark. The Lantern Lotus takes the heading colour. Use [hub.css](../hub.css) and register offline for `/hope`.

- Inline [resume.js](../../../shared/reader/resume.js) at `<!--resume-->` immediately after the resource list to avoid layout shifts. Show the last unfinished book or course. Hide if none.
- An inline script after the list puts pinned cards first before paint and notes each card's own place for [main.js](main.js).
- Reset only the displayed title via [reading-progress.js](../../../shared/reader/reading-progress.js). Refresh Continue and dashboard on `readingreset` locally and storage events in other tabs.
- [Dashboard](../../../shared/reader/resume.js) counts distinct titles last visited in seven days, and hides the line at zero. Books and System Design show how many are under way and finished, and Kannada how far it has been read. Start’s Daily key opens Hope and `l` opens Kannada directly.
