# Multi-site openers

[Cloud](../../pages/launchers/cloud/CLAUDE.md), [Invest](../../pages/launchers/invest/CLAUDE.md) and [IPO](../../pages/launchers/ipo/CLAUDE.md) store links in `ol.sites` in each `index.html`. Use `target="_blank"` and the host as the label. [Downloads](../../pages/launchers/downloads/CLAUDE.md) populates its list from browser storage before dynamically importing [opener.js](opener.js), which reads the list at load time.

- Never take destinations from the page URL. Keep icons local, using a hostname initial for unknown sites, so a favicon service never sees private addresses.
- Wait for `prerenderingchange` during prerendering. Open all but the first link in new tabs, in order. Only after all succeed, use `location.replace` for the first so Back skips the opener.
- If the browser blocks pop-ups, stay on the page. Show each host's status and the opened and remaining counts for **new tabs only**. Retry blocked links only. A plain click on a waiting link removes it from retries when it opens. Check with pop-ups both allowed and blocked.
- For a new fixed list, copy [Cloud's HTML](../../pages/launchers/cloud/index.html), which loads the shared [styles](opener.css) and scripts itself. Keep `<!--personal-head:opener-->`, `<!--blocked-->` (the pop-up message, in [page-html.js](../components/page-html.js)) and `<!--settings-->`. Openers have no offline worker.
- Register the route and guide as described in [Adding a page](../../CLAUDE.md#adding-a-page). For a linked [Start key](../../pages/launchers/start/CLAUDE.md), [opener-sites](../../build/routes.js) generates `data-opens` from the HTML hosts so the prompt can match them. `openerTabs` beside it counts each fixed list for the page finder.

- Respect the local launch-v1 confirmation preference before opening any destinations. Keep the preview and blocked-tab retry inside the user gesture. One site opened from the preview leaves the rest to its button. Fixed launchers use one cacheable stylesheet.
