import "./style.css";
import { colophon, countUp, mobileNav, scrollState } from "../../../shared/portfolio/page.js";

// The theme switch, footer, contact form and the rest every design has
// come from shared/portfolio/page.js; this is what Editorial adds: its
// menu, scroll state and counters.

mobileNav({ links: ".nav-links", query: "(max-width: 820px)" });
scrollState({ header: ".site-header", progress: ".scroll-progress span", links: ".nav-links", backToTopAfter: 300 });
countUp(".metric", { duration: 900 });

colophon("sourav", "backend engineer — thanks for peeking under the hood.", { bg: "#b8b1ff", fg: "#08090c" });
