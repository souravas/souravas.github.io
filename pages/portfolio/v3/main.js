import { colophon, countUp, scrollState } from "../../../shared/portfolio/page.js";

// The theme switch, footer, contact form and the rest every design has
// come from shared/portfolio/page.js; this is what Postmark adds: the
// masthead that sticks (on phones only its nav, the name scrolls away)
// with the section being read marked, the reading progress and the
// counters.

scrollState({ header: ".mast", keep: ".contents", progress: ".progress span", links: ".contents" });
countUp(".metric", { duration: 900 });

colophon("SOURAV — POSTMARK", "backend engineer — thanks for peeking under the hood.", { bg: "#22499c", fg: "#fffdf4" });
