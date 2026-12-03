# Editorial

`/v1/` is the portfolio as a dark-first editorial page: a serif headline, a profile card with the photo, numbered sections. `/` shows it, or one of the other three, at random (worker/).

The résumé comes from `shared/portfolio/resume.js`. Its sections are `shared/portfolio/editorial.js`, which Postmark and Sunday share; v1's options are in `shared/portfolio/designs.js`: numbered heads, a container per section, arrows on the certifications, icons on the contact links. This folder has the header, hero and footer (`index.html`), the stylesheet, and `main.js`, which calls the shared menu, scroll state and count-up in `shared/portfolio/page.js`. The accent word in the headline and the section titles is italic in the accent colour. The gradient on it, the outlined numerals behind the section heads, and the tile spotlight, magnetic buttons and card tilt were removed in December 2026 as the look the site moved away from; the plain hover lifts remain.

On phones and tablets (820px and under) the links fold into the menu and leave the header row, and `.nav-links + .nav-actions` pushes the buttons to the right. The phone rule has to keep that selector: the wider screens' rule of the same name sets the margin to 0 and outranks a plainer one. The résumé link keeps its word down to 320px; only narrower, where the row has no room for it, does its arrow stand alone.

**Print** (December 2026; v1 had none before, and printed dark it came out near-white on white): the light theme's ink on white, whichever theme is on screen, with the header, progress line, buttons, form and design switch left off. The photo's shading is a gradient laid over it (`.hero-card-frame::after`), which prints as solid white when background graphics are off, as they are by default, so print hides it; the location badge loses its dark backing on paper, so it moves under the photo in ink.

The stand-ins cover Instrument Serif only and were measured on the headline's first line, which is why the headline keeps its three lines (the résumé's `headline`, set as `.line` spans). The hero has no entrance animation and nothing on the page loops; see the root guide.
