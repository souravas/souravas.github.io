# Editorial

`/v1/` is the portfolio as a dark-first editorial page: a serif headline, a profile card with the photo, numbered sections. It is the default design, so the build also copies it to `/` (`DEFAULT_PAGES`).

The résumé comes from `shared/portfolio/resume.js`. Its sections are `shared/portfolio/editorial.js`, which Postmark and Sunday share; v1's options are in `shared/portfolio/designs.js`: numbered heads, a container per section, arrows on the certifications, icons on the contact links. This folder has the header, hero and footer (`index.html`), the stylesheet, and `main.js`, which adds the hover effects (tile spotlight, magnetic buttons, card tilt) to the shared behaviour in `shared/portfolio/page.js`.

The stand-ins cover Instrument Serif only and were measured on the headline's first line, which is why the headline keeps its three lines (the résumé's `headline`, set as `.line` spans). The hero has no entrance animation and nothing on the page loops; see the root guide.
