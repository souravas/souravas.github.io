import "../../../shared/theme-dialog.js";

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js", { scope: "/hope" }).catch(() => {});
}

import { readSettings } from "../../../shared/appearance.js";

const toggle = document.getElementById("descriptions");
toggle.setAttribute("aria-controls", "resources");
toggle.hidden = false;
toggle.onclick = () => {
  const show = toggle.getAttribute("aria-pressed") === "false";
  toggle.setAttribute("aria-pressed", String(show));
  toggle.textContent = show ? "Hide descriptions" : "Show descriptions";
};

function dashboard() {
  const entries = Object.entries(readSettings("learn-reading")).filter(([, item]) => Number.isFinite(item?.percent));
  const language = readSettings("kannada");
  let inProgress = 0;
  for (const path of ["books", "systemdesign", "kannada"]) {
    const link = document.querySelector('.resources a[href="/' + path + '/"] div');
    const meta = link.querySelector("small") || document.createElement("small");
    const places = entries.filter(([url]) => url.startsWith("/" + path + "/"));
    const done = places.filter(([, p]) => p.percent >= 100).length;
    inProgress += places.length - done;
    meta.textContent = path === "kannada" ? Object.keys(language.done ?? {}).length + " of 89 lessons complete"
      : places.length ? (places.length - done) + " in progress · " + done + " finished" : "";
    link.append(meta);
  }
  // Reading records only keep the latest visit. Count recent titles, not study days.
  const week = entries.filter(([,p]) => Date.now() - p.at < 7 * 86400000).length;
  const today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  const days = Array.isArray(language.active) ? language.active.filter(day => day > today - 7 && day <= today).length : 0;
  const activity = document.getElementById("activity");
  activity.hidden = !(inProgress || week || days);
  activity.textContent = "Last 7 days · " + week + (week === 1 ? " title" : " titles") + " visited · Kannada on " + days + (days === 1 ? " day" : " days");
}
dashboard();
addEventListener("storage", dashboard);
addEventListener("pageshow", dashboard);
