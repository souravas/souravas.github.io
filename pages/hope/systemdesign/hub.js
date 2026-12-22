import "../../../shared/appearance/theme-dialog.js";
import { initProgressResets } from "../../../shared/reader/reading-progress.js";
import "./offline.js";

// Old bookmarks to sections of the original /systemdesign reader.
if (location.hash && !document.getElementById(location.hash.slice(1))) {
  location.replace(`/systemdesign/mastery/${location.hash}`);
}

initProgressResets();
