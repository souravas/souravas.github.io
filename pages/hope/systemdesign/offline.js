import { registerOffline } from "../../../shared/components/offline.js";

const scope = location.pathname.replace(/(?:\/index\.html|\/)$/, "");
registerOffline(scope);
