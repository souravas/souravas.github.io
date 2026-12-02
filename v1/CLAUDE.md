# Editorial

`/v1/` is the portfolio as a dark-first editorial page: a serif headline, a profile card with the photo, numbered sections. It is the default design, so the build also copies it to `/` (`DEFAULT_PAGES`).

The résumé comes from `shared/portfolio/resume.js`. Its sections are `shared/portfolio/editorial.js`, which Postmark and Sunday share; v1's options are in `shared/portfolio/designs.js`: numbered heads, a container per section, arrows on the certifications, icons on the contact links. This folder has the header, hero and footer (`index.html`), the stylesheet, and `main.js`, which calls the shared menu, scroll state and count-up in `shared/portfolio/page.js`. The accent word in the headline and the section titles is italic in the accent colour. The gradient on it, the outlined numerals behind the section heads, and the tile spotlight, magnetic buttons and card tilt were removed in December 2026 as the look the site moved away from; the plain hover lifts remain.

On phones and tablets (820px and under) the links fold into the menu and leave the header row, and `.nav-links + .nav-actions` pushes the buttons to the right. The phone rule has to keep that selector: the wider screens' rule of the same name sets the margin to 0 and outranks a plainer one.

The stand-ins cover Instrument Serif only and were measured on the headline's first line, which is why the headline keeps its three lines (the résumé's `headline`, set as `.line` spans). The hero has no entrance animation and nothing on the page loops; see the root guide.
