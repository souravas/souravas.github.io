# Editorial

Follow the [portfolio guide](../../../shared/portfolio/CLAUDE.md). Keep the dark-first design plain, with hairline rules, numbered sections and italic accent words. Avoid boxed sections, gradients, glowing decorations and pointer effects. [Design options](../../../shared/portfolio/designs.js) control numbering, section containers, certification arrows and contact icons.

- Keep the headline in three `.line` spans. Measure Instrument Serif fallbacks against its first line. [Shared fonts](../../../shared/base/fonts.css) supply upright faces. [style.css](style.css) adds italics.
- At 820px and below the links fold into the menu. Keep `.nav-links + .nav-actions` for the phone margin override to match desktop specificity. Show the résumé label through 320px, then only the arrow.
- Print with light ink colours on white. Omit the header, progress, controls, form and design switcher.
