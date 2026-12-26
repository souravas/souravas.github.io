// Group the note's headings for browsing without changing their order in
// the daily rotation. New headings stay reachable until grouped here.
const groups = {
  'Habits & growth': [
    'On Discipline',
    'On Focus and Attention',
    'On Learning and Mastery',
    'On Making Things',
    'On Thinking Clearly',
    'On Rest and Stillness',
  ],
  'Courage & resilience': [
    'Mantras',
    'On Doing and Daring',
    'On Perseverance',
    'On Fear and Courage',
    'On Failure',
    'On Change and Uncertainty',
  ],
  'Everyday life': [
    'On Time',
    'On Money',
    'On Simplicity and Enough',
    'On the Body',
    'On Other People',
    'On Character',
    'On Happiness',
    'On Mortality',
  ],
  'Words & philosophy': ['The Stoics', 'Zen and the Tao', 'Latin', 'Words from Other Languages', 'Short and Sharp'],
  'Books & screen': [
    'From Books',
    'From Movies and Shows',
    'From Comedy Shows',
    'From Anime',
    'From Dwight Schrute',
    'From Michael Scott',
  ],
  'People & places': [
    'From Scientists',
    'From Founders and Makers',
    'From Engineers',
    'From Athletes and Fighters',
    'From India',
  ],
}

// Each group's colour in the directory, from the hue classes in base.css.
export const hues = {
  'Habits & growth': 'green',
  'Courage & resilience': 'orange',
  'Everyday life': 'cyan',
  'Words & philosophy': 'purple',
  'Books & screen': 'pink',
  'People & places': 'yellow',
}

export function directory(sections) {
  const remaining = new Set(sections)
  const entries = Object.entries(groups).map(([title, names]) => [title, names.filter(name => remaining.delete(name))])
  if (remaining.size) entries.push(['More categories', [...remaining]])
  return entries.filter(([, names]) => names.length)
}

// Let "don't" match “don’t” or "dont", and "Seneca time" find either
// order across the words, attribution and section heading.
const normalize = text =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\p{M}'’]/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()

export function createSearch(sections, quotes) {
  const names = sections.map(normalize)
  const index = quotes.map(([words, who]) => normalize(`${words} ${who}`))
  return (query, section = -1) => {
    const text = normalize(query)
    if (!text && query.trim()) return []
    const terms = text.split(' ')
    return quotes.filter(([, , s], i) => {
      if (section !== -1 && section !== s) return false
      return terms.every(term => index[i].includes(term) || (section === -1 && names[s].includes(term)))
    })
  }
}

// A non-positional fragment survives additions and sorting.
export function quoteId([words]) {
  let id = 0
  for (const char of words) id = (Math.imul(31, id) + char.codePointAt(0)) >>> 0
  return 'quote-' + id.toString(36)
}
