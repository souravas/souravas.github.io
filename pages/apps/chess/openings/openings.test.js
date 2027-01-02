// The lines of /chess/openings and the answers built from them. Run with `npm test`.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { draw, missed, missList, record, reset, scoreOf, solved, store, upNext, update } from './progress.js'
import { OPENINGS } from './repertoire.js'
import { build, check, readCache } from './tools/build.js'

test('every line is legal, explained and ends on your own move', () => {
  assert.deepEqual(check().problems, [])
})

test('answers.json matches the lines, the mistakes and the engine results', () => {
  const saved = readFileSync(new URL('answers.json', import.meta.url), 'utf8').replaceAll('\r\n', '\n')
  assert.ok(build(readCache()).answers === saved, 'Run node pages/apps/chess/openings/tools/build.js')
})

test('a line goes from new to walked through to a full point after two clean runs', () => {
  reset()
  const first = upNext()
  const { op, line } = first
  assert.deepEqual([first.mode, line.core, scoreOf(op, line)], ['learn', true, null])
  update(op, line, { seen: true })
  assert.equal(upNext().line, line)
  assert.equal(upNext().mode, 'test')
  for (const [streak, score] of [
    [0, 0],
    [1, 0.5],
    [2, 1],
    [3, 1],
  ]) {
    update(op, line, { tried: true, streak })
    assert.equal(scoreOf(op, line), score)
  }
  assert.ok(record(op, line).seen)
  assert.notEqual(upNext().line, line)
})

test('a missed move leaves the list after two right answers in a row', () => {
  reset()
  const op = OPENINGS[0]
  const line = op.lines[0]
  missed(op, line, 1)
  solved(op, line, 1)
  missed(op, line, 1)
  solved(op, line, 1)
  assert.deepEqual(
    missList().map(miss => [miss.op, miss.line, miss.n]),
    [[op, line, 2]],
  )
  solved(op, line, 1)
  assert.equal(missList().length, 0)
})

test('the mixed drill keeps to the openings picked and never repeats a line at once', () => {
  reset()
  Object.assign(store.picks, { e4: 'scandi', d4: 'kid', w: 'd4' })
  let last
  for (let i = 0; i < 200; i++) {
    const { op, line } = draw('b', last)
    assert.ok(op.id === 'scandi' || op.id === 'kid', op.id)
    assert.notEqual(line, last)
    last = line
    assert.equal(draw('w').op.group, 'd4')
  }
})
