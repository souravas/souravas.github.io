# /quotes

## Editing the collection

Edit [note.md](note.md) under top-level headings. Each quote is three lines of plain text with blank lines between quotes.

```md
> Words
>
> *Attribution*
```

[render.js](render.js) reports invalid formatting, empty sections and duplicates by line. Add new or renamed headings to [browse.js](browse.js) or they appear under More categories. Directory order does not affect rotation.

## Days and browsing

- Every date has its quote, and the page shows the date, the quote and the days before it. The user picked this over seven other designs on 26 December 2026. [Vite](../../../build/documents.js) fills `<!--quotes-->`, `<!--sections-->` and `<!--count-->`. Keep [today.js](today.js) inline after the JSON so all of it appears before paint. It exposes `self.quotes`, and [main.js](main.js) redraws with the same `paint`.
- Preserve deterministic daily order across devices, a full cycle before repeats and spacing within sections. The days before are worked out, not recorded, so adding a quote changes past days too. The list stops before a quote would repeat.
- Another day opens a past date, so the quote always belongs to the date beside it. Preserve midnight rollover, Space, arrows, touch and visit history in main.js.
- Save the section by name under `quotes` and favourites by words under `favorite-quotes` so reordering is safe. Explore’s section is temporary. Show ten results at a time. Search words and attributions, plus section names when searching the whole collection.
- Explore and Favorites stay hidden until main.js fills them. Keep hash navigation for Today, Explore and Favorites, section links on the day’s quote and in results, and an Explore link from empty Favorites. A new group in browse.js needs a hue there too.
- [today.js](today.js) counts a quote’s length in six steps and [style.css](style.css) sets the type by them, so most quotes take the same room and Another day stays put. When changing type sizes, measure `.said` over the whole collection and reset its `min-height`. The buttons stick to the foot of the window under a quote too long for a phone, which `check:browser` tests at a large text size.
- Keep Another day, Save and Copy visible, with Share and Fullscreen in the overflow menu, native sharing where available and in-page fullscreen fallback. Register offline for `/quotes`.
