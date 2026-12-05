import "../../../shared/theme-dialog.js";

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js", { scope: "/learn" }).catch(() => {});
}
