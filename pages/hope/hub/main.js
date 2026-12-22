import "../../../shared/appearance/theme-dialog.js";
import { readSettings } from "../../../shared/appearance/appearance.js";
import { initProgressResets } from "../../../shared/reader/reading-progress.js";
import { LAST_LESSON } from "../kannada/lessons.js";

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js", { scope: "/hope" }).catch(() => {});
}

function dashboard() {
  const entries = Object.entries(readSettings("learn-reading")).filter(([, item]) => Number.isFinite(item?.percent));
  const language = readSettings("kannada");
  const lessons = Object.keys(language.done ?? {}).length;
  let inProgress = 0;
  for (const path of ["books", "systemdesign", "kannada"]) {
    const link = document.querySelector('.resources a[href="/' + path + '/"]');
    const meta = link.querySelector("small") || document.createElement("small");
    const places = entries.filter(([url]) => url.startsWith("/" + path + "/"));
    const done = places.filter(([, p]) => p.percent >= 100).length;
    inProgress += places.length - done;
    meta.textContent = path === "kannada" ? (lessons ? lessons + " of " + LAST_LESSON + " lessons complete" : "")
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
initProgressResets();
dashboard();
addEventListener("readingreset", dashboard);
addEventListener("storage", dashboard);
addEventListener("pageshow", dashboard);
