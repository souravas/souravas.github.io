# /fit

- Edit [the checklist](index.html). Keep checkbox names stable for `fit-workout-<name>` and match each demo's `data-exercise`. The warm-up opens YouTube in a new tab independently of its checkbox.
- [main.js](main.js) records checks by local calendar date, individual sets in `fit-sets` and daily completion counts in `fit-history`. Reset at local midnight and refresh on return. Keep same-day undo for Clear all.
- Expand one exercise by default. The arrow selects its set row. Save Show all sets separately in `fit-options`. Align every row, including warm-up, through `--pad` and `--gap` on `.checklist`.
- Keep reference videos collapsed and lazy-loaded, two across on phones and four from 760px. Open in this tab. Match link and `i.ytimg.com/vi_webp/<id>/sddefault.webp` IDs, preserving Shorts URLs and timestamps. Keep the `fit` head variant for thumbnails. The checklist registers its own offline worker. Video thumbnails still need the network.
