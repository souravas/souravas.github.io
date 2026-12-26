// Browser storage is optional. Callers that keep a temporary copy need to
// know when saving failed, for example when storage is full or blocked.
export function readJSON(key, fallback = {}) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

// Some records have several writers, such as the timer and theme picker.
export function mergeSettings(key, changes) {
  return writeJSON(key, { ...readJSON(key), ...changes })
}
