import assert from 'node:assert/strict'
import test from 'node:test'
import { localDate } from '../../../shared/components/dates.js'
import { collect, groups, parseBackup, restore, serialize } from './data.js'

function store(initial = {}) {
  const values = new Map(Object.entries(initial))
  return {
    get length() {
      return values.size
    },
    key: i => [...values.keys()][i],
    getItem: k => values.get(k) ?? null,
    setItem: (k, v) => values.set(k, v),
    removeItem: k => values.delete(k),
  }
}

test('local backups round-trip selected data without private addresses, caches or live timers', () => {
  const source = store({
    'downloads:sites': 'private',
    chess: 'cached ratings',
    theme: 'dark',
    'look:code/python': '{"theme":"graphite","paint":{"--text":"#ffffff"}}',
    'learn-reading': JSON.stringify({
      '/books/example/': { place: 'one', child: 1, offset: 0, percent: 30, at: 1, section: 'Chapter 1', title: 'Book' },
    }),
    'reader:/books/example': '{"marks":[{"id":"one","start":0,"end":4,"quote":"word"}]}',
    'library-layout': 'shelf',
    'favorite-quotes': '["First"]',
    keypad: '{"Daily":["Hope","Fit"],"dense":true}',
    kannada: '{"v":1,"cards":{"abcdef0123":[2,12]},"lesson":5}',
    'fit-workout-warmup': 'Mon Dec 21 2026',
    'fit-sets': '{"day":"2026-12-21","sets":{"squats":[true,false]}}',
    'fit-history': '{"2026-12-21":1}',
    pomodoro: '{"focus":40,"break":10,"long":20,"endsAt":1234,"asked":true}',
    'pomodoro-history': '{"2026-12-21":{"sessions":3,"minutes":120}}',
  })
  const snapshot = serialize(collect(source))
  assert.doesNotMatch(snapshot, /private|downloads:sites|chess|endsAt|asked/)
  const copy = parseBackup(snapshot)
  assert.equal(groups(copy.data).size, 7)
  const dest = store({ pomodoro: '{"endsAt":888,"total":3000}', 'downloads:sites': 'untouched' })
  restore(dest, copy.data)
  assert.deepEqual(collect(dest), collect(source))
  assert.equal(dest.getItem('downloads:sites'), 'untouched')
  assert.equal(JSON.parse(dest.getItem('pomodoro')).endsAt, 888)
})

test('a bad file or an unexpected key is rejected before any write', () => {
  const storage = store({ theme: 'light' })
  const file = JSON.parse(serialize({ theme: 'dark' }))
  for (const bad of [
    { 'downloads:sites': [] },
    { 'reader:/books/one': { marks: [null] } },
    { kannada: { v: 3 } },
    { pomodoro: { endsAt: 20 } },
    { 'fit-history': { '2026-11-17': 'bad' } },
    { 'favorite-quotes': [{}] },
    { 'learn-reading': { '/books/one/': null } },
    { 'personal-look': { paint: { '--bg': 'invalid' } } },
  ]) {
    const data = { ...file.data, ...bad }
    assert.throws(() => parseBackup(JSON.stringify({ ...file, data })))
    assert.throws(() => restore(storage, data))
    assert.equal(storage.getItem('theme'), 'light')
  }
  assert.throws(() => parseBackup(JSON.stringify({ ...file, version: 2 })))
  assert.throws(() => parseBackup('{'))
})

test('a damaged record leaves other categories available with a warning', () => {
  const storage = store({ theme: 'light', keypad: '{' })
  let warnings = 0
  assert.deepEqual(
    collect(storage, () => {
      warnings++
    }),
    { theme: 'light' },
  )
  assert.equal(warnings, 1)
})

test('restoring history keeps other days and preserves the active deadline', () => {
  const storage = store({ pomodoro: '{"endsAt":3000,"done":1}', 'fit-history': '{"2020-01-02":2}' })
  const day = localDate()
  restore(storage, { 'fit-history': { '2020-01-01': 1 }, 'pomodoro-history': { [day]: { sessions: 3, minutes: 80 } } })
  assert.deepEqual(JSON.parse(storage.getItem('fit-history')), { '2020-01-01': 1, '2020-01-02': 2 })
  assert.deepEqual(JSON.parse(storage.getItem('pomodoro')), { endsAt: 3000, done: 3, minutes: 80, day })
})

test('a failed restore rolls back updates and new keys', () => {
  const storage = store({ theme: 'light' })
  const write = storage.setItem
  storage.setItem = (key, value) => {
    if (key === 'favorite-quotes') throw new Error('full')
    write(key, value)
  }
  assert.throws(
    () => restore(storage, { theme: 'dark', 'library-layout': 'index', 'favorite-quotes': ['longer quote'] }),
    /full/,
  )
  assert.equal(storage.getItem('theme'), 'light')
  assert.equal(storage.getItem('library-layout'), null)
})
