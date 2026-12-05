if (import.meta.env.PROD && "serviceWorker" in navigator) {
  const scope = location.pathname.replace(/(?:\/index\.html|\/)$/, "");
  navigator.serviceWorker.register("/sw.js", { scope }).catch(() => {});
}
