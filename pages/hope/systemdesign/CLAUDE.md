# /systemdesign

## Hub and courses

- [render.js](render.js) defines `HIGH_LEVEL` and `LOW_LEVEL` for the two columns. Continue numbering across columns. Keep Mastery and the three site homepages in collapsed `OTHERS`. `COURSES` independently maps reader routes to their Markdown files, including Mastery. Forward old hub fragments to `/systemdesign/mastery/`.
- Use `HELLO_INTERVIEW` for local network links. Keep direct links to the system design course and low-level section. Use `description` only for reader metadata.
- Only local courses show time, progress and Start, Continue or Read again. Narrow cards use arrows. Keep Reset progress outside the link. Follow [reader reset semantics](../../../shared/reader/CLAUDE.md).
- [Vite](../../../build/documents.js) fills [reader.html](reader.html) and offers the complete original Markdown download, including YAML. Keep separate offline scopes for the hub and each reader via [offline.js](offline.js).

## Writing a course

Keep each course in its Markdown file. Use `#` for modules, `##` for topics and deeper headings within topics. Use full `https://souravas.com/…` URLs across courses because fragments resolve inside one note.

Make the note self-contained. Give inputs and assumptions, trace the example and explain the takeaway. Use local diagrams for packets, message flows and failures. Present company-inspired designs and sizing as interview scenarios. The build sets apart a paragraph that opens with Example, For example, Scenario or Walkthrough.

## Mermaid

- Fences render to inline SVG with an Expand button above and the source below. Match theme variables in [render.js](render.js) and [style.css](style.css). Unmapped properties or remaining style attributes fail the build because of CSP. Include rendered height in section estimates.
- Check SVG `width` against the 838px column. For long chains prefer `flowchart TB`. Keep participant labels and diamond questions short. Subgraphs sit side by side and cannot wrap chains.
- For beautiful-mermaid class diagrams use `+Type name`. `+name: Type` reverses the text. Omit `*` and `$` method markers, `note for` and sequence `rect` colours, which print literally. Class diagrams ignore `direction`. To split wide sibling rows, reverse some arrow declarations while preserving meaning (`Knight --|> Piece`, `Lockable --o Door`). Preserve diamond re-anchoring outside owners.
- Index only visible labels as one result per diagram. Accessible names include diagram kind, heading and parent section for repeated subheadings.
- Check edge-to-edge mobile overflow and the scroll hint. [main.js](main.js) moves the original SVG into the expansion dialog to preserve unique marker IDs. Restore natural dimensions on close. Keep focused keyboard panning and +, − and 0 for zoom and fit.
