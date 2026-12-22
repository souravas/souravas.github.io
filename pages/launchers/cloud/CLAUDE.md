# /cloud

The first of the four opener pages, and where their shared behaviour is written down: [/invest](../invest/CLAUDE.md), [/ipo](../ipo/CLAUDE.md) and [/downloads](../downloads/CLAUDE.md) are the same page for other sites, and their notes hold only what differs.

- Typing `souravas.com/cloud` opens the cloud drives (Google Drive and Photos, Koofr, Drime, Proton Drive): [../../../shared/openers/opener.js](../../../shared/openers/opener.js), which its [main.js](main.js) imports, opens all but the first in new tabs, in order, then sends this tab to the first with `location.replace`, so Back from it skips /cloud.
- **The sites are the `ol.sites` in [index.html](index.html)**, each a link with `target="_blank"` named by its host; add, remove or reorder them there. The page opens only those addresses, fixed in the page, never one from its URL, so no souravas.com link can send a visitor elsewhere.
- **Pop-ups**: browsers block tabs a page opens on its own until the site is allowed pop-ups, so allow them for souravas.com once (Chrome, Brave: the blocked pop-up icon at the end of the address bar, then *Always allow*). Until then nothing leaves this tab: the page stays up, says the tabs were blocked, and its *Open the rest* button opens one more per click, since a click lets one pop-up through. Each site that opened is marked; this tab moves to the first once the others are all open. Both paths were checked in headless Brave, with the popup blocker on and off.
- A page Chrome prerenders while the address is still being typed waits for `prerenderingchange`, so the tabs open only once the page is really opened.
- Laid out as /fit is, with the "‹ Start" link in a 120px gutter on wider screens. The list is all that shows when the tabs open, and only for a moment.
- No service worker: offline there is nothing to open. It loads the analytics beacon like every built page.
- **Shared**: the script and styles are [../../../shared/openers/opener.js](../../../shared/openers/opener.js) and [../../../shared/openers/opener.css](../../../shared/openers/opener.css), which each opener page's `main.js` and `style.css` only import (/downloads fills its list first and adds its editor), so a change there shows on all of them.
- **Another such page** needs only its own `index.html` with its `ol.sites`, those two one-line files, its route and source directory in vite.config.js's `PAGES`, and its `CLAUDE.md` and row in the root's Pages table (steps 2 to 4 of the root's *Adding a page*, and step 5 if it gets a key on /start). A link on /start lets the prompt find the page by the sites it opens.

The shared appearance dialog supports a site theme or a local override. Blocked launches show the remaining count and each host’s status.
Opening a waiting link directly with a plain click also removes that tab from retries. Opener icons are local, with a hostname initial for unknown sites.

Blocked launches show the number of new tabs opened. The site that will replace the current tab is excluded from both numbers.
