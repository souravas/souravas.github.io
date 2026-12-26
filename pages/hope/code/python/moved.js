// The reference was /code/ until December 2026, when /code became its
// hub. Its pins and highlights were saved under that path (reading-tools.js
// keys them by it), so carry them over once. The reader may already have
// looked for them, so tell it, as another tab's change would.
const from = 'reader:/code'
const to = 'reader:/code/python'
try {
  const saved = localStorage.getItem(from)
  localStorage.removeItem(from)
  if (saved !== null && localStorage.getItem(to) === null) {
    localStorage.setItem(to, saved)
    dispatchEvent(new StorageEvent('storage', { key: to }))
  }
} catch {}
