# /quotes

## Editing the collection

Edit [note.md](note.md) under top-level headings. Each quote is three lines of plain text with blank lines between quotes.

```md
> Words
>
> *Attribution*
```

[render.js](render.js) reports invalid formatting, empty sections and duplicates by line. Add new or renamed headings to [browse.js](browse.js) or they appear under More categories. Directory order does not affect rotation.

## Daily rotation and browsing

- [Vite](../../../build/documents.js) fills `<!--quotes-->`, `<!--sections-->` and `<!--count-->`. Keep [today.js](today.js) inline after the JSON so the saved section and daily quote appear before paint. It exposes `self.quotes`. Preserve deterministic daily order across devices, a full cycle before repeats and spacing within sections.
- Save the daily section by name under `quotes` and favourites by words under `favorite-quotes` so reordering is safe. Explore’s section is temporary. Show ten results at a time. Search words and attributions, plus section names when searching the whole collection.
- Explore and Favorites stay hidden until main.js fills them. Keep hash navigation for Today, Explore and Favorites, section links in results and an Explore link from empty Favorites. Preserve midnight rollover, Space, arrows, touch and visit history in [main.js](main.js).
- Keep Save and Another visible. Use the overflow menu for Copy, Share and Fullscreen, native sharing where available and in-page fullscreen fallback. Check long quotes on phones with Learn text sizing so Another stays put. Register offline for `/quotes`.
