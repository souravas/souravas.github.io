// Browser storage is optional. Callers that keep a temporary copy need to
// know when saving failed, for example when storage is full or blocked.
import { storageWarning } from './notice.js'

export function readJSON(key, fallback = {}) {
  try {
    const value = JSON.parse(localStorage.getItem(key))
    if (
      value == null ||
      (fallback !== null && (typeof value !== typeof fallback || Array.isArray(value) !== Array.isArray(fallback)))
    )
      return fallback
    return value
  } catch {
    return fallback
  }
}

// Quiet is for what a page records by itself, such as the place reached. The
// warning is for a change the reader made.
export function writeJSON(key, value, { quiet = false } = {}) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    if (!quiet) storageWarning()
    return false
  }
}

// Some records have several writers, such as the timer and theme picker.
export function mergeSettings(key, changes, options) {
  return writeJSON(key, { ...readJSON(key), ...changes }, options)
}
