# Portfolio designs

## Content and rendering

- [resume.js](resume.js) is the single source for facts, copy and contact details. Write each bullet as what was built followed by the result. Lead with the role and introduce Sourav at reading size in the lead. Reserve italic accent words for the headline. Keep section titles plain.
- Keep the sections and navigation in this order — Work, About, Skills, Credentials, Contact. [render.test.js](render.test.js) checks the designs against the résumé, navigation and metadata.
- Each design owns its hero markup. Use `<!--portfolio:…-->` markers even in attributes such as photo alt text. Wrap the availability line in `<!--portfolio:available-->` and `<!--portfolio:/available-->` so the résumé's `available` flag controls every design.
- [render.js](render.js) supplies the head, structured data, headline, lead, switcher and contact form. [editorial.js](editorial.js) renders sections for v1, v3 and v4. [v2/render.js](../../pages/portfolio/v2/render.js) renders the ledger.
- Vite runs `portfolio` before `build-stamps`. Use `__YEARS__` and its padded or word variants for completed years since the earliest job start. Use `__SERVICE_YEAR_00__` or `__SERVICE_YEAR_ORDINAL_CAP__` for the year in progress. [metadata.js](../../build/metadata.js) lists the exact tokens, including build dates. Leave counts off the [social card](og-cover.html), whose opening comment explains how to regenerate it.
- Keep canonical and `og:url` at `/`. Structured data and switcher links use the design's own `/vN/`. To add a design, follow the [page checklist](../../CLAUDE.md#adding-a-page), register its renderer in [designs.js](designs.js) in switcher order and include it in [the random choices](theme-head.js) after reading the [hosting guide](../../worker/CLAUDE.md).

## Interaction and print

- [page.js](page.js) handles the theme switch, year, India time (`data-ist`), résumé prefetch and Formspree contact form with a mail fallback. Use `<!--portfolio-csp-->` to allow Formspree in both `connect-src` and `form-action`.
- Each `main.js` calls the shared scroll and count-up helpers. v1 and v2 also use the menu. Keep the active section and progress line on the sticky nav. Start counters once, just before they enter view, to avoid flashing the final value before zero.
- Avoid hero entrances, looping animations and pointer-driven effects. They delay the first render or keep the page repainting. Plain hover effects and the theme wipe are intentional. Switch instantly for reduced motion.
- The footer's Homepage menu sets an optional cookie read by [theme-head.js](theme-head.js) at the static root. Sunday is the default. Random reuses its draw for 24 hours. Both design menus preserve the current section. Preserve draft changes after a contact submission. On any failure, keep the draft and offer an explicit email link because delivery is uncertain. Keep primary navigation usable if modules fail.
- [theme-head.js](theme-head.js) restores `theme` before paint across designs. Set `data-light` and `data-dark` on the theme-colour meta tag. Name the switch for its action using the visible theme word and retain keyboard focus after activation.
- Print in light colours from either theme. Hide screen controls, forms and progress, avoid repeated headers and check readability with background printing disabled. v1 and v2 own their print rules. v3 and v4 share [paper.css](paper.css) for print, masthead, sections, form, footer and theme transitions.

## Images and fonts

- Keep the portrait and preload on the same `portrait-sources` and `portrait-sizes` markers. Update `portraitSizes` in [render.js](render.js) when a photo width changes. Derive 160, 256 and 400px WebPs at quality 83 from the 640px original. Keep the original in structured data and rename replacements for caching.
- v1 uses [shared fonts](../base/fonts.css) and adds italics. v2, v3 and v4 use Newsreader and IBM Plex Mono via [type.css](type.css). v3 and v4 add Inter Tight from the shared fonts.
- Generate each Newsreader `-core.woff2` from its sibling in `fonts/` with FontTools `pyftsubset`, the core Unicode range in [type.css](type.css), `--layout-features=*` and `--flavor=woff2`. Keep subsets disjoint. Check their union and advance widths against the source.
- When replacing or subsetting a font, remeasure the local fallback's width, ascent and descent and match its `unicode-range` to the new files. This prevents layout shifts on first load.
