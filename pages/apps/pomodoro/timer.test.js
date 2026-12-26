import test from 'node:test'
import assert from 'node:assert/strict'
import { localDate } from '../../../shared/components/dates.js'
import { advanceTimer } from './timer.js'

const minute = 60_000
const midnight = new Date(2026, 0, 11).getTime()
const yesterday = localDate(new Date(midnight - 1))
const today = localDate(new Date(midnight))
const settings = { every: 4, autoBreak: true, autoFocus: false }

const timer = endsAt => ({
  mode: 'focus',
  focus: 25,
  break: 5,
  long: 15,
  total: 30 * minute,
  day: yesterday,
  done: 3,
  minutes: 75,
  round: 3,
  endsAt,
  left: null,
})

test('a paused timer cannot credit a session or trigger an alarm', () => {
  const state = { ...timer(null), left: minute }
  assert.equal(advanceTimer(state, settings, midnight), null)
  assert.equal(state.done, 3)
  assert.equal(state.left, minute)
})

test('reopening the next morning credits the extended focus to yesterday and leaves the long break idle', () => {
  const state = timer(midnight - minute)
  const now = midnight + 8 * 60 * minute
  assert.deepEqual(advanceTimer(state, settings, now), { mode: 'focus', end: midnight - minute, late: true })
  assert.equal(state.day, yesterday)
  assert.equal(state.done, 4)
  assert.equal(state.minutes, 105)
  assert.equal(state.round, 4)
  assert.equal(state.mode, 'long')
  assert.equal(state.endsAt, null)
  assert.equal(advanceTimer(state, settings, now), null)
  assert.equal(state.done, 4)
})

test('a focus ending at midnight starts a new day and anchors the break to the deadline', () => {
  const state = timer(midnight)
  assert.equal(advanceTimer(state, settings, midnight - 1), null)
  assert.deepEqual(advanceTimer(state, settings, midnight + 100), { mode: 'focus', end: midnight, late: false })
  assert.equal(state.day, today)
  assert.equal(state.done, 1)
  assert.equal(state.minutes, 30)
  assert.equal(state.round, 1)
  assert.equal(state.mode, 'break')
  assert.equal(state.endsAt, midnight + 5 * minute)
})

test('a delay across midnight can finish a one-minute break without moving the focus tally', () => {
  const state = timer(midnight - minute)
  state.long = 1
  assert.deepEqual(advanceTimer(state, settings, midnight), { mode: 'long', end: midnight, late: false })
  assert.equal(state.mode, 'focus')
  assert.equal(state.endsAt, null)
  assert.equal(state.round, 0)
  assert.equal(state.day, yesterday)
  assert.equal(state.done, 4)
})
