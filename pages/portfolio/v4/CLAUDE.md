# Sunday

`/v4/` presents the portfolio as a Sunday supplement (it was `/v5/` until 3 December 2026): a centered masthead, a serif headline and a monochrome portrait. Light is newsprint cream; dark is the evening edition, warm charcoal with the rust accent lifted to read on it. On phones the masthead keeps the name, with the location on one line under it, and the portrait becomes a small byline beneath the introduction.

The résumé comes from `shared/portfolio/resume.js`, and the sections from `shared/portfolio/editorial.js`. `index.html` has the masthead, cover and footer; `style.css` has the newspaper layout and both themes' colours (`--mount` is the photo's). `main.js` calls the shared scroll state (`keep: '.contents'`) and count-up: once the name has scrolled away, the nav between its double and single rules stays at the top of the window, at every width. See the [portfolio guide](../../../shared/portfolio/CLAUDE.md) for shared styles, fonts and behaviour.
