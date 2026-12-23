import assert from 'node:assert/strict'
import { test } from 'node:test'
import { modifiedDate } from './metadata.js'

test('only a portfolio edit or an experience anniversary advances the modified date', () => {
  const edit = new Date('2026-01-15T18:57:02Z')
  assert.equal(modifiedDate(edit, new Date('2026-05-15'), 6), edit.toISOString())
  assert.equal(modifiedDate(edit, new Date('2026-06-01'), 6), '2026-06-01T00:00:00.000Z')
  assert.equal(modifiedDate(edit, new Date('2027-02-01'), 6), '2026-06-01T00:00:00.000Z')
})
