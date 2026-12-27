# /start — Keypad

[Bookmarks](index.html) are the source of truth for links, aliases and default order. Keep Daily first and Invest beside IPO in Misc. Each group needs six visible keys for the rectangular layout. Put prompt-only destinations in the hidden `ul.links` after the groups. [Tests](layout.test.js) check group sizes and tab counts.

## Adding a key

- Keep `section.group`, its `group-*` class, `h2` and `ul.links`. Each visible link needs `.name` and `.icon`. Use a 24×24 `currentColor` symbol in the sprite (`si-*`, `logo-*` or `mdi-*`). Hidden links need only the name. Keep the screen-reader `h1`.
- `data-alias` lists space-separated shortcuts. Use `data-search` with `%s` for queries like `y lofi` and `data-search-<alias>` for an override.
- `data-also` lists extra URLs separated by spaces. Set `data-tabs` to their count plus one for the main link. CSS displays both legends with empty alt text.
- [Vite](../../../build/routes.js) derives `data-opens` from linked openers' `ol.sites` for host matching. Its presence, even empty, marks an opener that must wait for activation. Count fixed destinations in group totals and use a plus for the unknown local list. [Downloads](../downloads/CLAUDE.md) stays browser-only.
- `keypad` stores order by group title and key name, plus compact sizing and icon colours. Inline scripts in index.html put all three in before paint and note each key's own place for [layout.js](layout.js), which edits them and must load before the prompt reads the links. Check saved orders when renaming.

## Prompt and navigation

Keep `.prompt`, `#q` and `#hint`, which shows from 760px. See [prompt.js](prompt.js) for ranking. Mirror ranked candidates, including hidden keys, in the listbox. During composition leave arrows, Enter and Escape to the input method. [launch.js](launch.js) validates addresses. Leave invalid input editable and ↓ available for Google.

The browser search engine URL is `https://souravas.com/start/?q=%s`. **Arbitrary addresses and multi-tab launches always wait for user activation.** Only known bookmarks, their searches and Google may automatically replace the page. Normal links use this tab.

Only the dedicated heading button launches a group. Count extra destinations. On blocked pop-ups, **Open remaining** or activating the same group or key retries only the latest blocked set. After success the next launch opens everything again.

## Colours

Start keeps to the theme's one accent over its greys, unlike the other personal pages, because the full palette was too much on a grid of keys. Icons are grey and group headings neutral. Color icons, off by default, gives each icon its hue class from the HTML.

## Layout and offline

Keep row counts and gap ratios aligned with `--key` in [style.css](style.css). Check stacked 3×4, side-by-side 6×2 (including landscape phones) and ultrawide 12×1. Check compact mode, two-line “YouTube Music” and fit without scrolling from 760px. Test near 760px and the 4:1 breakpoint.

The gear opens [Settings](../../../shared/appearance/CLAUDE.md). [Offline behaviour](../../../CLAUDE.md#shared-conventions) means a deploy appears on the second open. A 304 keeps cached fonts. Old `/start/vN` workers may need manual removal via browser site settings.
