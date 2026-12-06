# /habits

- Edit [note.md](note.md) for the study content. Keep it a practical summary of James Clear’s *Atomic Habits*, with original examples and one reusable worksheet. The course notes contribute the cue log and the fallback plan.
- The summary was deleted on 6 December 2026 for Sourav to rewrite: `note.md` is empty until then, and the page renders with no sections. Leave it empty rather than writing a summary unasked.
- The `habits-docs` plugin in [vite.config.js](../../../../vite.config.js) renders it with the [shared Markdown renderer](../../code/render.js). Each `#` heading starts a major section and each `##` heading adds a topic to the Sections sheet and desktop rail. Dev reloads when the note changes. Broken in-page links fail the build.
- [main.js](main.js) and [style.css](style.css) use the shared document reader and appearance dialog. Appearance is saved under `learn-settings`, which every Learn page shares. In production the shared service worker keeps the visited note available offline.
- The [Learn hub](../../hub/index.html) links to `/habits/`.
