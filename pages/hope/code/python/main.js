import "./moved.js";
import "../../../../shared/appearance/theme-dialog.js";
import "../../../../shared/reader/document-reader.js";

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js", { scope: "/code/python" }).catch(() => {});
}
