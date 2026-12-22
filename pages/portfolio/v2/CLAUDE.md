# Systems Ledger

Newsreader is also used on v3 and v4. Generate each `-core.woff2` from its sibling with FontTools `pyftsubset`, using the core Unicode range in shared/portfolio-type.css, `--layout-features=*` and `--flavor=woff2`. Keep both character sets disjoint and check their union and advance widths against the source.

`/v2/` is the portfolio as a technical broadsheet: paper and ink, hairline rules, condensed display caps (Big Shoulders), Newsreader text, Plex Mono marginalia and vermillion accents. The front page leads with the role as its headline, over the thick-thin Oxford rule; the masthead carries the name.

`render.js` renders the sections from the shared résumé (`shared/portfolio/resume.js`): the ledger of work, the band of outcomes (the résumé's `outcomes`), the bill of materials, the record rows and the contact form. `index.html` has the masthead, hero and colophon. `style.css` is the design, with its fonts in `fonts/` and the stand-ins measured for them; the masthead's SOURAV has a stand-in of its own. `main.js` calls the shared menu, scroll state and count-up.

On windows wider than 1320px, margin rails frame the page, each broken by a note set along it, centred on the window's height; `--rail` places them. The stamp on the photo is solid paper: blended with the photo, it could not be read in the dark theme. The band of outcomes runs between the rails, and edge to edge where they are hidden.
