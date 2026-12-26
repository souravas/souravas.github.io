import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mergeSettings, readJSON, writeJSON } from './storage.js'

test('merging preserves other writers, replacing drops absent fields and failures are reported', t => {
  const records = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: key => records.get(key) ?? null,
      setItem: (key, value) => records.set(key, value),
    },
  })
  t.after(() => delete globalThis.localStorage)
  assert.equal(writeJSON('prefs', { theme: 'paper', alarm: false }), true)
  assert.equal(mergeSettings('prefs', { alarm: true }), true)
  assert.deepEqual(readJSON('prefs'), { theme: 'paper', alarm: true })
  writeJSON('prefs', { theme: 'dark' })
  assert.deepEqual(readJSON('prefs'), { theme: 'dark' })
  records.set('bad', '[]')
  assert.deepEqual(readJSON('bad'), {})
  records.set('bad', '{"x":true}')
  assert.deepEqual(readJSON('bad', []), [])
  records.set('bad', 'true')
  assert.deepEqual(readJSON('bad'), {})
  records.set('bad', 'not JSON')
  assert.deepEqual(readJSON('bad'), {})
  localStorage.setItem = () => {
    throw new Error('Storage full')
  }
  assert.equal(mergeSettings('prefs', { alarm: false }), false)
  assert.deepEqual(readJSON('prefs'), { theme: 'dark' })
  localStorage.getItem = () => {
    throw new Error('Storage blocked')
  }
  assert.equal(readJSON('prefs', null), null)
})
