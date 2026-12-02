// The quote collection, quotes/note.md, as the data /quotes reads. The
// quotes-note plugin in vite.config.js runs it in dev and in the build.
//
// The note is a run of sections, each a top-level heading over its
// quotes ("# The Stoics"), and every quote is the same three lines: its
// words, a bare ">", and who said it, in italics. Blank lines separate
// them:
//
//   > Waste no more time arguing what a good man should be. Be one.
//   >
//   > *Marcus Aurelius*
//
// Words and names are plain text: no Markdown inside them is read.
// Anything else (a deeper heading, a quote without its attribution, a
// line outside any quote, an empty section, a quote already in the
// collection) goes to `warn`, which fails the build, so a slip in the
// note never reaches the page as a broken quote.

const escapeHtml = (text) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

// Two quotes are the same if their words are, whatever the case and
// punctuation.
const sameWords = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

export function renderQuotes(source, { warn = () => {} } = {}) {
  const sections = []
  // [words, who, section], in the note's order.
  const quotes = []
  const seen = new Map()
  const lines = source.replace(/\r\n?/g, '\n').split('\n').map((line) => line.trimEnd())

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const where = `quotes/note.md:${i + 1}`
    if (line === '') continue

    const heading = /^# (\S.*)$/.exec(line)
    if (heading) {
      const name = heading[1].trim()
      if (sections.includes(name)) warn(`${where}: a second section named "${name}"`)
      sections.push(name)
      continue
    }

    if (line.startsWith('>')) {
      const block = []
      while (i < lines.length && lines[i].startsWith('>')) block.push(lines[i++])
      i--
      const words = /^> (\S.*)$/.exec(block[0])?.[1]
      const who = /^> \*([^*]+)\*$/.exec(block[2] ?? '')?.[1]?.trim()
      if (block.length !== 3 || block[1] !== '>' || !words || !who) {
        warn(`${where}: a quote is three lines, its words, a bare ">", then *who said it*`)
      } else if (!sections.length) {
        warn(`${where}: a quote before the first section`)
      } else if (seen.has(sameWords(words))) {
        warn(`${where}: "${words}" is already the quote at line ${seen.get(sameWords(words))}`)
      } else {
        seen.set(sameWords(words), i + 2 - block.length)
        quotes.push([words, who, sections.length - 1])
      }
      continue
    }

    warn(`${where}: "${line.slice(0, 48)}" is neither a section heading nor a quote`)
  }

  const counts = sections.map((_, s) => quotes.filter((quote) => quote[2] === s).length)
  sections.forEach((name, s) => {
    if (!counts[s]) warn(`quotes/note.md: section "${name}" has no quotes`)
  })

  return {
    sections,
    quotes,
    // The data block the page reads. "<" is escaped so no quote can
    // close the <script> that holds it.
    json: JSON.stringify({ sections, quotes }).replaceAll('<', '\\u003c'),
    // The section picker's choices, after its "All quotes" option.
    options: sections.map((name, s) => `<option value="${s}">${escapeHtml(name)} (${counts[s]})</option>`).join(''),
  }
}
