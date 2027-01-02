// The puzzles of /chess/tactics and the answers built from them. Run with `npm test`.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { Chess } from '../practice/chess.js'
import { aroundKing } from './king.js'
import { progress } from './progress.js'
import { THEMES } from './puzzles.js'
import { build, check, readCache } from './tools/build.js'

const { missed, missList, nextIn, reset, scoreOf, solved, upNext, update } = progress

test('every puzzle is legal, explained and ends on your own move', () => {
  assert.deepEqual(check().problems, [])
})

test('answers.json matches the puzzles and the engine results', () => {
  const saved = readFileSync(new URL('answers.json', import.meta.url), 'utf8').replaceAll('\r\n', '\n')
  assert.ok(build(readCache()).answers === saved, 'Run node pages/apps/chess/tactics/tools/build.js')
})

test('twenty puzzles for each theme, easiest first, and every theme in the mixed set', () => {
  for (const op of THEMES) {
    const ratings = op.lines.map(line => line.rating)
    assert.deepEqual(
      ratings,
      ratings.toSorted((a, b) => a - b),
      op.id,
    )
    if (op.id !== 'mixed') assert.equal(op.lines.length, 20, op.id)
    new Chess(op.target, { skipValidation: true })
  }
  const mixed = new Set(THEMES.find(op => op.id === 'mixed').lines.map(line => line.kind))
  assert.deepEqual(
    [...mixed].sort(),
    THEMES.map(op => op.id)
      .filter(id => id !== 'mixed')
      .sort(),
  )
})

test('who counts as an attacker and as a defender', () => {
  const around = (fen, side) => {
    const { attackers, defenders } = aroundKing(fen, side)
    return [attackers.sort().join(' '), defenders.sort().join(' ')]
  }
  // Pawns and kings don't count, nor does a bishop that looks at nothing near.
  assert.deepEqual(around('5rk1/5ppp/8/6N1/8/3B4/2Q2PPP/2B3K1 w - - 0 1', 'b'), ['d3 g5', 'f8'])
  // The queen behind the bishop counts once the bishop has moved away.
  assert.deepEqual(around('5rk1/5ppp/8/4B1N1/8/8/2Q2PPP/6K1 w - - 0 1', 'b'), ['c2 e5 g5', 'f8'])
  assert.deepEqual(around('k7/8/8/8/8/8/5PPP/r4RK1 w - - 0 1', 'w'), ['a1', 'f1'])
})

test('puzzles come in order, then the missed ones again, until all have a full point', () => {
  reset()
  const { op, line } = upNext()
  assert.equal(line, op.lines[0])
  update(op, line, { tried: true, streak: 1 })
  assert.equal(nextIn(op, line), op.lines[1])
  for (const other of op.lines) update(op, other, { tried: true, streak: 2 })
  update(op, op.lines[4], { streak: 0 })
  assert.equal(scoreOf(op, op.lines[4]), 0)
  assert.equal(nextIn(op, line), op.lines[4])
  assert.notEqual(upNext().op, op)
  missed(op, op.lines[4])
  solved(op, op.lines[4])
  assert.deepEqual(missList(), [{ op, line: op.lines[4] }])
  solved(op, op.lines[4])
  assert.deepEqual(missList(), [])
  reset()
})
