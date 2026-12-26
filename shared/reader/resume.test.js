// How far each book and course has been read, on the pages that list
// them. Run with `npm test`.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { resetReading } from './reading-progress.js'

const script = readFileSync(new URL('./resume.js', import.meta.url), 'utf8')

// Runs resume.js on a page with these cards, /hope's Continue if it has
// one, and this saved as learn-reading.
function run(saved, { cards = [], hub = false } = {}) {
  const slots = cards.map(path => {
    const parts = { progress: {}, '.progress-menu': {} }
    return {
      dataset: { read: path },
      textContent: '',
      parts,
      classList: { toggle() {} },
      closest: () => ({ querySelector: name => parts[name] }),
    }
  })
  const parts = { a: {}, h3: {}, p: {}, progress: {} }
  const activity = {}
  const books = { dataset: { progress: '/books/' } }
  const group = { hidden: true, querySelector: name => parts[name] }
  const listeners = {}
  runInNewContext(script, {
    addEventListener(name, callback) {
      listeners[name] = callback
    },
    document: {
      querySelectorAll: selector => (selector === '[data-read]' ? slots : [books]),
      getElementById: id => (id === 'activity' ? activity : hub ? group : null),
    },
    localStorage: { getItem: key => (key === 'learn-reading' ? saved : null) },
  })
  return {
    refresh(next) {
      saved = next
      listeners.readingreset()
    },
    slots,
    activity,
    books,
    group,
    parts,
    read: slots.map(({ textContent }) => textContent),
    hidden: group.hidden,
    progress: parts.progress.value,
    href: parts.a.href,
    title: parts.h3.textContent,
    text: parts.p.textContent,
  }
}

const place = fields => ({ title: 'Talk', section: '2 › Asking', percent: 39, at: 1, ...fields })

test('the dashboard counts recent and completed books from the same saved places as Continue', () => {
  const page = run(
    JSON.stringify({ '/books/current/': place({ at: Date.now() }), '/books/done/': place({ percent: 100 }) }),
    { hub: true },
  )
  assert.equal(page.activity.hidden, false)
  assert.match(page.activity.textContent, /1 title visited/)
  assert.equal(page.books.textContent, '1 in progress · 1 finished')
  page.refresh('{}')
  assert.equal(page.activity.hidden, true)
  assert.equal(page.books.textContent, '')
})

test('reset clears only the selected card and Continue falls back or disappears', t => {
  const course = '/systemdesign/beginners/'
  const book = '/books/talk/'
  const finished = '/systemdesign/mastery/'
  const initial = JSON.stringify({ [course]: place({ at: 2 }), [book]: place(), [finished]: place({ percent: 100 }) })
  let saved = initial
  let confirmed = false
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: () => saved,
      setItem(key, value) {
        assert.equal(key, 'learn-reading')
        saved = value
      },
    },
  })
  globalThis.confirm = () => confirmed
  t.after(() => {
    delete globalThis.localStorage
    delete globalThis.confirm
  })
  const page = run(saved, { cards: [course, finished], hub: true })
  assert.equal(page.href, course)
  assert.equal(resetReading(course, 'Beginners'), false)
  assert.equal(saved, initial)
  confirmed = true
  assert.equal(resetReading(course, 'Beginners'), true)
  page.refresh(saved)
  const [first, second] = page.slots
  assert.equal(first.textContent, '')
  assert.equal(first.parts.progress.value, 0)
  assert.equal(first.parts['.progress-menu'].hidden, true)
  assert.equal(second.textContent, ' · Finished')
  assert.equal(second.parts['.progress-menu'].hidden, false)
  assert.equal(page.parts.a.href, book)
  resetReading(book, 'Talk')
  page.refresh(saved)
  assert.equal(page.group.hidden, true)
  assert.deepEqual(JSON.parse(saved), { [finished]: place({ percent: 100 }) })
})

test('each card says how far it has been read', () => {
  const saved = JSON.stringify({
    '/books/talk/': place(),
    '/books/quiet/': place({ percent: 100 }),
    '/systemdesign/mastery/': place({ percent: 0 }),
  })
  const { read } = run(saved, { cards: ['/books/talk/', '/books/quiet/', '/systemdesign/mastery/', '/books/chatter/'] })
  assert.deepEqual(read, [' · 39% read', ' · Finished', ' · 1% read', ''])
})

test('/hope continues the one last left unfinished', () => {
  const saved = JSON.stringify({
    '/books/talk/': place({ at: 10 }),
    '/books/platonic/': place({ title: 'Platonic', section: '3 › Initiative', percent: 12, at: 20 }),
    '/books/quiet/': place({ title: 'Quiet', percent: 100, at: 30 }),
  })
  const { hidden, progress, href, title, text } = run(saved, { hub: true })
  assert.equal(hidden, false)
  assert.equal(progress, 12)
  assert.deepEqual([href, title, text], ['/books/platonic/', 'Platonic', '3 › Initiative · 12% read'])
})

test('/hope continues Kannada, whose address has one part', () => {
  const { href, text } = run(
    JSON.stringify({ '/kannada/': place({ title: 'Kannada', section: 'Beginner › Lesson 4' }) }),
    {
      hub: true,
    },
  )
  assert.deepEqual([href, text], ['/kannada/', 'Beginner › Lesson 4 · 39% read'])
})

test('nothing read, or nothing readable, shows nothing', () => {
  for (const saved of [
    null,
    '{}',
    'not json',
    '[]',
    JSON.stringify({ 'https://example.com/': place(), '/books/talk/': null, '/books/quiet/': { percent: 'x' } }),
  ]) {
    const { read, hidden } = run(saved, { cards: ['/books/talk/', '/books/quiet/'], hub: true })
    assert.deepEqual(read, ['', ''], saved)
    assert.equal(hidden, true, saved)
  }
})
