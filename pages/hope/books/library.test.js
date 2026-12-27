import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalize } from '../../../shared/components/search-text.js'
import { durationLabel, matches, progress, searchTerms, sortBooks } from './library.js'

test('a full author name stays together, other keywords can match across fields', () => {
  const books = [{ author: 'james clear' }, { author: 'david allen' }]
  const terms = searchTerms('James Clear', books)
  assert.ok(!matches({ text: 'james fallows ideas clear' }, { terms }))
  assert.ok(matches({ text: 'atomic habits james clear' }, { terms }))
  assert.deepEqual(searchTerms('habits clear', books), ['habits', 'clear'])
})

test('search matches across title, author and topic, and combines with the filters', () => {
  const book = {
    text: normalize("Man's Search for Meaning Viktor E. Frankl The will to meaning"),
    category: 'psychology',
    minutes: 120,
    status: 'reading',
  }
  const filters = {
    terms: normalize('Frankl man’s Will').split(' '),
    category: 'psychology',
    duration: 'short',
    status: 'reading',
  }
  assert.ok(matches(book, filters))
  for (const mismatch of [{ category: 'health' }, { status: 'unread' }, { terms: ['talk'] }, { duration: 'medium' }]) {
    assert.ok(!matches(book, { ...filters, ...mismatch }))
  }
  for (const [minutes, duration] of [
    [120, 'short'],
    [150, 'medium'],
    [180, 'medium'],
    [210, 'long'],
  ]) {
    assert.ok(matches({ ...book, minutes }, { terms: [], duration }))
  }
})

test('continue and statistics only use saved progress for current books', () => {
  const books = ['a', 'b', 'c', 'd'].map(slug => ({ path: `/books/${slug}/`, minutes: 150 }))
  const stats = progress(books, {
    '/books/a/': { percent: 10, at: 2 },
    '/books/b/': { percent: 100, at: 6 },
    '/books/c/': { percent: 50, at: 4 },
    '/books/d/': { percent: '10' },
    '/systemdesign/mastery/': { percent: 22, at: 8 },
    '/books/old/': { percent: 100 },
  })
  assert.equal(stats.completed, 1)
  assert.equal(durationLabel(stats.minutes), '4h')
  assert.equal(durationLabel(63), '1h 3m')
  assert.deepEqual(
    stats.reading.map(({ book }) => book.path),
    ['/books/c/', '/books/a/'],
  )
  assert.deepEqual(
    books.map(book => book.status),
    ['reading', 'completed', 'reading', 'unread'],
  )
  assert.deepEqual(progress(books, null), { completed: 0, minutes: 0, reading: [] })
  assert.ok(books.every(book => !book.label && book.status === 'unread'))
})

test('each sort keeps title order for ties and leaves the original index intact', () => {
  const a = { author: 'bob', minutes: 60, percent: 45, rank: 1 }
  const b = { author: 'amy', minutes: 30, percent: 20, rank: 2 }
  const c = { author: 'amy', minutes: 45, percent: 100, rank: 0 }
  const books = Object.freeze([a, b, c])
  assert.deepEqual(sortBooks(books, 'author'), [b, c, a])
  assert.deepEqual(sortBooks(books, 'minutes'), [b, c, a])
  assert.deepEqual(sortBooks(books, 'progress'), [c, a, b])
  assert.deepEqual(sortBooks(books, 'recent'), [c, a, b])
  assert.deepEqual(sortBooks(books, 'title'), [a, b, c])
})
