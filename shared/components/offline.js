// The slashless scope covers both /page and /page/. Keep dev free of cached HTML.
export async function registerOffline(scope, onReady) {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  try {
    await navigator.serviceWorker.register('/sw.js', { scope })
    if (onReady) await onReady(await navigator.serviceWorker.ready)
  } catch {
    // The page still works online when storage or registration is unavailable.
  }
}
