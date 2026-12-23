# Personal page appearance

## Adding Settings

Follow [Fit](../../pages/apps/fit/index.html). Set `data-appearance` on `<html>` to the page name, or `learn` throughout `pages/hope/`. Add `<!--theme-head-->` before the stylesheet and use the [shared head](../../CLAUDE.md#build).

- The [breadcrumb](../components/page-nav.js) supplies `#open-settings`. Start supplies its own button. Include `<!--settings-->` for the dialog (reader templates supply it) and import [theme-dialog.js](theme-dialog.js) in the page entry. Pomodoro embeds [theme-picker.js](theme-picker.js) in its timer settings.
- Import [appearance.css](appearance.css) after the base styles if the shared stylesheet doesn't already include it. The app frame, hubs, readers and openers include it.
- On Learn pages, apply `zoom: var(--text-size)` to reading content. Keep bars, rails and breakpoints independent of zoom. See `.page` in [reader.css](../reader/reader.css).

The shared picker links to [Backup and restore](../../pages/apps/backup/CLAUDE.md). When adding a saved preference, check whether it belongs in the backup and extend its validation and tests.

## Saved choices

[theme-head.js](theme-head.js) restores colours before first paint. Keep it in sync with the picker. A route override uses the full path without leading or trailing slashes, even when several pages share `data-appearance="learn"`.

| Priority | Storage key | Purpose |
|---|---|---|
| 1 | `look:<route>` | Only this page, e.g. `look:code/python` |
| 2 | `personal-look` | Shared personal page palette |
| 3 | `<page>-settings` | Legacy colours when no newer choice exists |

Keep `learn-settings.textSize` independent of palette scope. Timer preferences stay in `pomodoro-settings`. Colour records have `paint` and `timerPaint` so Pomodoro can use distinct focus and break colours. Favourites use `favorite-themes`.

## Palette changes

- Edit [themes.js](themes.js) for palettes and [appearance.js](appearance.js) for colour calculations and `TEXT_SIZES`. Graphite is the default. System follows Paper in light mode and Graphite in dark mode.
- Set `scheme: 'light'` on light palettes. Keep System, Graphite, Paper and favourites first, then group the rest by scheme.
- Map retired palette IDs to their replacements in `MERGED` so saved choices and favourites survive. Check text and accent contrast on selected and tinted surfaces with [appearance.test.js](appearance.test.js).
