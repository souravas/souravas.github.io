import { registerOffline } from "../../../shared/components/offline.js";
import "../../../shared/appearance/theme-dialog.js";

// The reference was this page until December 2026: an old link to one of
// its headings goes on to the same heading at its new address.
if (location.hash && !document.getElementById(location.hash.slice(1))) {
  location.replace(`/code/python/${location.hash}`);
}

registerOffline("/code");
