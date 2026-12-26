// Search plain words across the catalog, including chapter titles.
export function normalize(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/['’]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

// A name like "James Clear" should not also match "James" in a foreword
// and "clear" in a different chapter.
export function searchTerms(query, books) {
  const phrase = normalize(query)
  if (phrase.includes(' ') && books.some(book => book.author.includes(phrase))) return [phrase]
  return phrase.split(' ').filter(Boolean)
}

export function matches(book, { terms, category, status, duration }) {
  return (
    (!category || book.category === category) &&
    (!status || book.status === status) &&
    (!duration || duration === (book.minutes <= 120 ? 'short' : book.minutes <= 180 ? 'medium' : 'long')) &&
    terms.every(term => book.text.includes(term))
  )
}

// Only books still in the catalog contribute, even when the reader has
// saved places for courses or for earlier titles on another route.
export function progress(books, saved) {
  let completed = 0
  let minutes = 0
  const reading = []
  for (const book of books) {
    const place = saved?.[book.path]
    const percent = place?.percent
    if (!Number.isFinite(percent) || percent < 0) {
      book.status = 'unread'
      book.label = ''
      continue
    }
    minutes += (book.minutes * Math.min(100, percent)) / 100
    if (percent >= 100) {
      completed++
      book.status = 'completed'
      book.label = 'Completed'
    } else {
      book.status = 'reading'
      book.label = `${Math.max(1, percent)}% read`
      reading.push({ book, place })
    }
  }
  reading.sort((a, b) => (b.place.at || 0) - (a.place.at || 0))
  return { completed, minutes: Math.round(minutes), reading }
}

export function durationLabel(minutes) {
  return (
    [minutes >= 60 && `${Math.floor(minutes / 60)}h`, minutes % 60 && `${minutes % 60}m`].filter(Boolean).join(' ') ||
    '0m'
  )
}

// The renderer already orders the source by title. Preserve that order
// for ties and for switching back to the default.
export function sortBooks(books, order) {
  return [...books].sort((a, b) => {
    switch (order) {
      case 'author':
        return a.author.localeCompare(b.author)
      case 'minutes':
        return a.minutes - b.minutes
      case 'progress':
        return b.percent - a.percent
      case 'recent':
        return a.rank - b.rank
      default:
        return 0
    }
  })
}
