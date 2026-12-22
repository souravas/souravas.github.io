# /invest

- Typing `souravas.com/invest` opens Kite, Coin, Kite beta and the Cashflow sheet. /start’s Invest key (alias `i`) sits beside [/ipo](../ipo/CLAUDE.md) in Misc. IPO opens the three trackers separately.
- **The page is /cloud's, with other sites.** Its [main.js](main.js) and [style.css](style.css) only import [../../../shared/openers/opener.js](../../../shared/openers/opener.js) and [../../../shared/openers/opener.css](../../../shared/openers/opener.css), which the opener pages share; /cloud's notes cover how it behaves (blocked pop-ups, prerendering, layout) and hold for this page too.
- **The sites are the `ol.sites` in [index.html](index.html)**, each a link with `target="_blank"` named by its host; change them there. The build copies their hosts onto /start's Invest key (`opener-sites` in vite.config.js), so its prompt finds the page by them ("kite", "docs").
- No service worker; it loads the analytics beacon like every built page.

The shared appearance dialog supports a site theme or a local override. Blocked launches show the remaining count and each host’s status.
