# Personal page appearance

## Adding Settings

Follow [Fit](../../pages/apps/fit/index.html). Set `data-appearance` on `<html>` to the page name, or `learn` throughout `pages/hope/`. Add `<!--theme-head-->` before the stylesheet and use the [shared head](../../CLAUDE.md#build).

- The [breadcrumb](../components/page-nav.js) supplies `#open-settings`. Start supplies its own button. Include `<!--settings-->` for the dialog (reader templates supply it) and import [theme-dialog.js](theme-dialog.js) in the page entry. Pomodoro embeds [theme-picker.js](theme-picker.js) in its timer settings.
- Import [appearance.css](appearance.css) after the base styles if the shared stylesheet doesn't already include it. The app frame, hubs, readers and openers include it.
- On Learn pages, apply `zoom: var(--text-size)` to reading content. Keep bars, rails and breakpoints independent of zoom. See `.page` in [reader.css](../reader/reader.css).

- [Navigation](../components/navigation.js) supplies the shared page search and shortcut sheet. Only known local paths can appear in the recent list. Show text size first on Learn pages, then active and favorite themes, with extra families collapsed and searchable. Work out that first group when Settings opens, and clear the last search then. Moving a theme when it is chosen traps the arrow keys between two.

## Saved choices

[theme-head.js](theme-head.js) restores colours before first paint. Keep it in sync with the picker. One choice covers every personal page. The *Only this page* override went on 26 December 2026, and its old `look:<route>` records are left unread.

| Priority | Storage key | Purpose |
|---|---|---|
| 1 | `personal-look` | Shared personal page palette |
| 2 | `<page>-settings` | Legacy colours when no newer choice exists |

The picker saves a record's colours again on load when its theme has changed since. Keep that to page load, because tabs on two versions of the site would otherwise answer each other's storage events forever.

Keep `learn-settings.textSize` independent of the palette. Timer preferences stay in `pomodoro-settings`. Favourites use `favorite-themes`. A theme is the whole choice of colour: custom accents and tinted backgrounds went on 26 December 2026, because they clashed with full palettes. Records from before may still hold them, and nothing reads them.

## Using the colours

- Use `--deep` for code, outlines and reader bars, `--face` for cards and `--bg` for the page. In readers `h2` takes `--accent` and `h3` takes `--second`. Elsewhere section headings take `--second`, because the accent marks what can be pressed. [Start](../../pages/launchers/start/CLAUDE.md) uses the accent alone.
- Give an icon or a page's mark its colour with a hue class from [base.css](../base/base.css) (`red`, `orange`, `yellow`, `green`, `cyan`, `blue`, `purple`, `pink`), the same on its key, card and page. Notes set `--hue` and tint themselves 9% with it. Use `--green` and `--red` for right and wrong. Keep running text in `--body`.
- `--break` is for Pomodoro's breaks. Its Focus takes the accent.
- The `--code-*` colours colour Python only, by the token classes in [markdown.js](../reader/markdown.js).
- To add a colour, return it from `themePaint`, allow its name in theme-head.js and add its default to base.css. Print colours for readers are in [reader.css](../reader/reader.css).

## Palette changes

- Edit [themes.js](themes.js) for palettes and [appearance.js](appearance.js) for colour calculations and `TEXT_SIZES`. `DEFAULT_THEME` is Tokyo Night. System follows Paper in light mode and the default in dark mode. After changing the default or its colours, copy its paint into [base.css](../base/base.css). The test fails until they match.
- Keep editor themes in their published colours. `themePaint` lifts any too faint to read, so never lighten them in themes.js. Add each theme to a heading in `FAMILIES`. The picker shows System, the default, Paper and favourites first.
- Set `scheme: 'light'` on light palettes.
- Map retired palette IDs to their replacements in `MERGED` so saved choices and favourites survive. Check text and accent contrast on selected and tinted surfaces with [appearance.test.js](appearance.test.js).
