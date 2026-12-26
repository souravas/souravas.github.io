// The reference moved from /code/ to /code/python/. The new record can
// contain just visit counts. Keep both sets of marks and never discard
// the old copy on a read, parse or write failure.
const from = 'reader:/code'
const to = 'reader:/code/python'

function migrate() {
  const original = localStorage.getItem(from)
  if (original === null) return
  const old = JSON.parse(original)
  const current = JSON.parse(localStorage.getItem(to)) ?? {}
  const marks = new Map()
  for (const record of [current, old]) {
    if (!record || typeof record !== 'object' || Array.isArray(record)) return
    if (record.marks != null && !Array.isArray(record.marks)) return
    for (const mark of record.marks ?? []) {
      const key = JSON.stringify([mark.id, mark.start, mark.end, mark.quote])
      if (!marks.has(key)) marks.set(key, mark)
    }
  }
  const visited = { ...current.visited }
  for (const [id, count] of Object.entries(old.visited ?? {})) {
    // A previous attempt may have saved the merge before removal failed.
    visited[id] = Math.max(Number(visited[id]) || 0, Number(count) || 0)
  }
  const merged = JSON.stringify({ ...old, ...current, visited, marks: [...marks.values()] })
  localStorage.setItem(to, merged)
  if (localStorage.getItem(to) !== merged) return
  // Vite can load the shared reader chunk before this page's entry.
  dispatchEvent(new StorageEvent('storage', { key: to }))
  if (localStorage.getItem(from) === original) localStorage.removeItem(from)
}
try {
  migrate()
} catch {
  // Retry on the next visit.
}
