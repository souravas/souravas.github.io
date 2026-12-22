import { registerOffline } from "../../../shared/components/offline.js";
/* /start's script: its prompt, theme settings, and the copy kept for
   offline, which /sw.js serves at once, so the page opens instantly
   and without a network. Production only: in dev it would serve
   stale copies over HMR. */
import "../../../shared/appearance/theme-dialog.js";
import "./layout.js";
import "./prompt.js";

registerOffline("/start");
