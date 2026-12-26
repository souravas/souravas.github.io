// The day's quote (today.js, inlined in the page). Run with `npm test`.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import vm from 'node:vm'

const SCRIPT = readFileSync(new URL('./today.js', import.meta.url), 'utf8')

// today.js in a page of its own: the collection in its data block, the
// stage and the section picker, and what localStorage holds (a function
// to make storage throw).
function load({ sections = ['Mantras', 'The Stoics'], quotes, saved = null } = {}) {
  quotes ??= Array.from({ length: 10 }, (_, i) => [`Quote ${i}`, `Author ${i}`, i < 6 ? 0 : 1])
  const elements = {
    'quotes-data': { textContent: JSON.stringify({ sections, quotes }) },
    'quote-text': {},
    'quote-who': {},
    'quote-meta': {},
    section: {},
  }
  const context = {
    self: {},
    document: { getElementById: id => elements[id] },
    localStorage: { getItem: () => (typeof saved === 'function' ? saved() : saved) },
  }
  vm.runInNewContext(SCRIPT, context)
  return { api: context.self.quotes, elements }
}

const range = n => Array.from({ length: n }, (_, i) => i)

test('every quote comes round once in as many days as there are quotes', () => {
  const { api } = load()
  for (const n of [1, 2, 3, 7, 35, 56, 796, 800, 1000]) {
    const indexes = range(n)
    const start = api.dayOf(new Date(2026, 11, 2))
    const days = new Set(range(n).map(d => api.ofDay(indexes, start + d)))
    assert.equal(days.size, n, `${n} quotes`)
  }
})

test('the next day’s quote is far from today’s in the note', () => {
  const { api } = load()
  for (const n of [35, 796, 800]) {
    const indexes = range(n)
    for (let day = 20_000; day < 20_000 + n; day++) {
      const gap = Math.abs(api.ofDay(indexes, day + 1) - api.ofDay(indexes, day))
      assert.ok(Math.min(gap, n - gap) >= n * 0.3, `${n} quotes, day ${day}`)
    }
  }
})

test('a day is a calendar date, whatever the time of day or a clock change', () => {
  const { api } = load()
  assert.equal(api.dayOf(new Date(2026, 11, 2, 0, 0)), api.dayOf(new Date(2026, 11, 2, 23, 59)))
  assert.equal(api.dayOf(new Date(2026, 11, 3)) - api.dayOf(new Date(2026, 11, 2)), 1)
  assert.equal(api.dayOf(new Date(2026, 2, 9)) - api.dayOf(new Date(2026, 2, 8)), 1)
  assert.equal(api.dayOf(new Date(1970, 0, 1)), 0)
})

test('opens on the day’s quote from every quote, labelled as today’s', () => {
  const { api, elements } = load()
  const index = api.ofDay(range(10), api.dayOf(new Date()))
  assert.equal(api.section, -1)
  assert.equal(api.shown, index)
  assert.equal(elements.section.value, '')
  assert.equal(elements['quote-text'].textContent, `Quote ${index}`)
  assert.equal(elements['quote-who'].textContent, `Author ${index}`)
  assert.equal(elements['quote-meta'].textContent, `${index < 6 ? 'Mantras' : 'The Stoics'} · Today`)
})

test('opens on the day’s quote from the section picked last time', () => {
  const { api, elements } = load({ saved: JSON.stringify({ section: 'The Stoics' }) })
  assert.equal(api.section, 1)
  assert.equal(elements.section.value, '1')
  // Copied out of the script's realm, whose arrays have their own prototype.
  assert.deepEqual(Array.from(api.pool(1)), [6, 7, 8, 9])
  assert.equal(api.shown, api.ofDay([6, 7, 8, 9], api.dayOf(new Date())))
  assert.equal(elements['quote-meta'].textContent, 'The Stoics · Today')
})

test('falls back to every quote when the saved section is gone or storage fails', () => {
  for (const saved of [
    JSON.stringify({ section: 'Renamed' }),
    'not json',
    () => {
      throw new Error('blocked')
    },
  ]) {
    const { api, elements } = load({ saved })
    assert.equal(api.section, -1)
    assert.equal(elements.section.value, '')
  }
})
