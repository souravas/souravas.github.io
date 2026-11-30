# /fit

- [index.html](index.html) holds one daily checklist, the full-body warm-up, and the remaining videos inside a closed `<details>` section. [style.css](style.css) places the checklist beside the warm-up from 760px and stacks them on narrower screens.
- [main.js](main.js) saves each checked item's local calendar date in `localStorage`, using its checkbox name after `fit-workout-`. Keep names stable so today's checks survive edits to the labels. Checks reset at local midnight and refresh when returning to the page.
- Videos link to YouTube in the same tab. Match the video ID in the link to its thumbnail at `i.ytimg.com/vi_webp/<id>/sddefault.webp`, which the CSP allows in `img-src`. Keep a Short's `/shorts/` URL and omit `&t=` so videos start at the beginning. Reference thumbnails load lazily.
- Fit has no service worker. The videos and thumbnails are hosted by YouTube.
