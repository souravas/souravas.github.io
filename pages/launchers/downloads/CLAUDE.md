# /downloads

**Keep destinations on the user's machine.** Never add them to this repository, Start or these notes. Older Git history may contain private addresses. Never accept destinations from the URL or send addresses or imported files to a service.

- Keep `ol.sites` empty in [index.html](index.html). [main.js](main.js) populates it from `downloads:sites` (a JSON array in localStorage) before dynamically importing the [opener](../../../shared/openers/CLAUDE.md). The list belongs to this browser and device. Clearing site data removes it.
- Show the editor for an empty list or `#edit`. Accept HTTP(S) only, defaulting bare addresses to HTTPS. Parse Netscape bookmark exports locally with `DOMParser`, including subfolders of Downloads. Keep import help expandable.
- Validate and preview locally, numbering nonblank rows. Reordering changes only the textarea until Save. Save removes `#edit` so reload launches the sites.
- Keep Downloads last in Start’s Misc group, after IPO. [style.css](style.css) adds only editor styles.
