# /fit

- [index.html](index.html) holds the daily checklist. The warm-up label and play icon link to YouTube in a new tab, and its checkbox records completion separately. **Clear all** removes the saved checks for the workout.
- [main.js](main.js) saves each checked item's local calendar date in `localStorage`, using its checkbox name after `fit-workout-`. Keep names stable so today's checks survive edits to the labels. Checks reset at local midnight and refresh when returning to the page.
- A closed `<details>` holds the reference videos. [style.css](style.css) shows them two across on phones and four across from 760px. The references open in the same tab and their thumbnails load lazily. Match the video ID in the link and thumbnail URL at `i.ytimg.com/vi_webp/<id>/sddefault.webp`. Keep a Short's `/shorts/` URL and preserve any intentional timestamp, such as the jump-rope reference.
- Fit has no service worker. The videos and thumbnails are hosted by YouTube.

`fit-sets` holds today's individual sets alongside the original exercise checks. `fit-history` stores local calendar dates and completed exercise counts. Direct demo links match the video’s `data-exercise` to the checkbox name so rearranging references keeps them correct. Clear has a same-day undo.

Set tracking expands one exercise by default. The arrow opens a particular set row and Show all sets persists the circuit layout under fit-options. Keep that preference separate from the daily checks.

`--pad` and `--gap` on `.checklist` place every row's checkbox and name, the warm-up's included. Change them there so the rows stay in line.
