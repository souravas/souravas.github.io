import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createSearch, directory, hues } from './browse.js'
import { renderQuotes } from './render.js'

test('each section is listed once and opens all its quotes in note order', () => {
  const { sections, quotes } = renderQuotes(readFileSync(new URL('./note.md', import.meta.url), 'utf8'))
  const groups = directory(sections)
  assert.ok(!groups.some(([title]) => title === 'More categories'))
  assert.deepEqual(
    groups.map(([title]) => title),
    Object.keys(hues),
  )
  const names = groups.flatMap(([, names]) => names)
  assert.deepEqual(names.toSorted(), sections.toSorted())
  const find = createSearch(sections, quotes)
  for (const name of names) {
    const s = sections.indexOf(name)
    assert.deepEqual(
      find('', s),
      quotes.filter(quote => quote[2] === s),
    )
  }
})

test('new headings are reachable even before a group is chosen', () => {
  assert.deepEqual(directory(['New', 'Mantras']), [
    ['Courage & resilience', ['Mantras']],
    ['More categories', ['New']],
  ])
})

const quotes = [
  ['Don’t wait.', 'René', 0],
  ['Make time.', 'Someone else', 0],
  ['Wait for me.', 'René', 1],
]
const find = createSearch(['On Time', 'From Books'], quotes)

test('search combines terms across text, author and category despite punctuation and accents', () => {
  assert.deepEqual(find("  RENE   don't "), [quotes[0]])
  assert.deepEqual(find('time'), quotes.slice(0, 2))
  assert.deepEqual(find('books wait'), [quotes[2]])
  assert.deepEqual(find('not here'), [])
  assert.deepEqual(find('???'), [])
})

test('inside a category only the words and attribution match, and clearing restores its quotes', () => {
  assert.deepEqual(find('rene', 0), [quotes[0]])
  assert.deepEqual(find('time', 0), [quotes[1]])
  assert.deepEqual(find('wait', 1), [quotes[2]])
  assert.deepEqual(find('  ', 0), quotes.slice(0, 2))
})
