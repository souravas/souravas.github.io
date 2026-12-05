import { colophon, countUp, scrollState } from "../../../shared/portfolio/page.js";

// The theme switch, footer, contact form and the rest every design has
// come from shared/portfolio/page.js; this is what Sunday adds: the nav
// that sticks once the masthead's name has scrolled away, with the
// section being read marked, the reading progress and the counters.

scrollState({ header: ".mast", keep: ".contents", progress: ".progress span", links: ".contents" });
countUp(".metric", { duration: 900 });

colophon("SOURAV — SUNDAY", "backend engineer — thanks for peeking under the hood.", { bg: "#9a362b", fg: "#fbf8f0" });
