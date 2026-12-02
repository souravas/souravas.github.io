import { colophon, countUp, mobileNav, scrollState } from "../shared/portfolio/page.js";

// The theme switch, footer, contact form, the console bar's India time and
// the rest every design has come from shared/portfolio/page.js; this is
// what Control Room adds.

mobileNav({ links: ".nav", query: "(max-width: 920px)" });
scrollState({ header: ".console-bar", progress: ".progress span", links: ".nav", backToTopAfter: 480 });
countUp(".count, .d-bullets .m", { duration: 1100, delay: 200 });

/* ---------- Uptime: the career so far, to the month (since June 2019) ---------- */
const uptime = (() => {
  const el = document.getElementById("uptime");
  if (!el) return "";
  const now = new Date();
  const months = (now.getFullYear() - 2019) * 12 + now.getMonth() - 5;
  if (months < 0) return el.textContent;
  const y = Math.floor(months / 12);
  const m = months % 12;
  el.textContent = m === 0 ? `${y}y` : `${y}y ${m}m`;
  return el.textContent;
})();

colophon("SOURAV.SYS — CONTROL ROOM", `all systems operational · uptime ${uptime} · 0 rollbacks`, { bg: "#46e08e", fg: "#04130b" });
