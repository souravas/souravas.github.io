# /ipo

- The IPO key beside Invest on [/start](../start/CLAUDE.md) opens this page. The prompt also matches the hosts from the ordered list in [index.html](index.html).
- Keep the three trackers in `ol.sites`. InvestorGain and IPO Watch open in new tabs, then Chittorgarh replaces the current tab.
- [main.js](main.js) and [style.css](style.css) import the shared opener. See [/cloud](../cloud/CLAUDE.md) for pop-up retries, prerendering and layout. This page has no service worker.

The shared appearance dialog supports a site theme or a local override. Blocked launches show the remaining count and each host’s status.
