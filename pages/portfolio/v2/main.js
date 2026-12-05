import { colophon, countUp, mobileNav, scrollState } from "../../../shared/portfolio/page.js";

// The theme switch, footer, contact form and the rest every design has
// come from shared/portfolio/page.js; this is what Systems Ledger adds.

mobileNav({ links: ".m-nav", query: "(max-width: 860px)" });
scrollState({ header: ".masthead", progress: ".progress span", links: ".m-nav" });
countUp(".count, .e-bullets .m", { duration: 1100, delay: 200 });

colophon("SOURAV — SYSTEMS LEDGER", "backend engineer · thanks for reading the fine print.", { bg: "#c23a16", fg: "#f3eee3" });
