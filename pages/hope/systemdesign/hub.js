import "../../../shared/theme-dialog.js";
import "./offline.js";

// Old bookmarks to sections of the original /systemdesign reader.
if (location.hash && !document.getElementById(location.hash.slice(1))) {
  location.replace(`/systemdesign/mastery/${location.hash}`);
}

import { readSettings } from "../../../shared/appearance.js";

function showProgress() {
  const places = readSettings("learn-reading");
  for (const target of document.querySelectorAll("[data-read]")) {
    const link = target.closest("a");
    const bar = link.querySelector("progress") || document.createElement("progress");
    bar.max = 100;
    bar.value = Number(places[target.dataset.read]?.percent) || 0;
    bar.setAttribute("aria-label", link.querySelector("h2, h3").textContent);
    target.classList.toggle("finished", bar.value === 100);
    link.append(bar);
  }
}
showProgress();
addEventListener("pageshow", showProgress);
addEventListener("storage", showProgress);
