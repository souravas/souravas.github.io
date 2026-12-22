# Editorial

`/v1/` is the portfolio as a dark-first editorial page: a serif headline, the photo beside it, numbered sections set on the page itself with hairline rules. `/` shows it, or one of the other three, at random (worker/).

The résumé comes from `shared/portfolio/resume.js`. Its sections are `shared/portfolio/editorial.js`, which Postmark and Sunday share; v1's options are in `shared/portfolio/designs.js`: numbered heads, a container per section, arrows on the certifications, icons on the contact links. This folder has the header, hero and footer (`index.html`), the stylesheet, and `main.js`, which calls the shared menu, scroll state and count-up in `shared/portfolio/page.js`. The accent words in the headline are italic in the accent colour. Removed in December 2026, as the look the site moved away from: the gradient on them, the outlined numerals behind the section heads, the tile spotlight, magnetic buttons and card tilt, and then the pills, the dots with a glow, the drop cap and the cards round the jobs, skills, certifications, photo and form. Keep new parts plain: a rule, not a box.

On phones and tablets (820px and under) the links fold into the menu and leave the header row, and `.nav-links + .nav-actions` pushes the buttons to the right. The phone rule has to keep that selector: the wider screens' rule of the same name sets the margin to 0 and outranks a plainer one. The résumé link keeps its word down to 320px; only narrower, where the row has no room for it, does its arrow stand alone.

**Print** (December 2026; v1 had none before, and printed dark it came out near-white on white): the light theme's ink on white, whichever theme is on screen, with the header, progress line, buttons, form and design switch left off.

The stand-ins cover Instrument Serif only and were measured on the headline's first line, which is why the headline keeps its three lines (the résumé's `headline`, set as `.line` spans). The hero has no entrance animation and nothing on the page loops; see the [portfolio guide](../../../shared/portfolio/CLAUDE.md).
