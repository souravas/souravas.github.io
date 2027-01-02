// The positions of /chess/blunders and the answers built from them. Run with `npm test`.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { Chess } from '../practice/chess.js'
import { SETS } from './positions.js'
import { build, check, doubts, readCache } from './tools/build.js'

test('every position is legal and explained, and about half are safe', () => {
  assert.deepEqual(check().problems, [])
})

test('Stockfish agrees: mistakes cost something, safe moves are as good as the best', () => {
  assert.deepEqual(doubts(readCache()), [])
})

test('answers.json matches the positions and the engine results', () => {
  const saved = readFileSync(new URL('answers.json', import.meta.url), 'utf8').replaceAll('\r\n', '\n')
  assert.ok(build(readCache()).answers === saved, 'Run node pages/apps/chess/blunders/tools/build.js')
})

test('the sets are easiest first, and the mixed one has every kind, safe and not', () => {
  for (const op of SETS) {
    const ratings = op.lines.map(line => line.rating)
    assert.deepEqual(
      ratings,
      ratings.toSorted((a, b) => a - b),
      op.id,
    )
    new Chess(op.target, { skipValidation: true })
  }
  const mixed = SETS.find(op => op.id === 'mixed').lines
  for (const kind of [...SETS.map(op => op.id).filter(id => id !== 'mixed'), 'castling'])
    for (const safe of [true, false])
      assert.ok(
        mixed.some(line => line.kind === kind && line.safe === safe),
        kind,
      )
})

// A rule of thumb must not give the answers away.
test('the same answer never comes more than four times in a row, and captures are as often safe as not', () => {
  for (const { id, lines } of SETS) {
    const answers = lines.map(line => (line.safe ? 's' : 'm')).join('')
    assert.doesNotMatch(answers, /(.)\1{4}/, id)
  }
  const takes = SETS.flatMap(op => op.lines).filter(line => {
    const [from, to] = [line.moves[0].slice(0, 2), line.moves[0].slice(2, 4)]
    return new Chess(line.fen).move({ from, to }).captured
  })
  const safe = takes.filter(line => line.safe).length / takes.length
  assert.ok(safe > 0.35 && safe < 0.65, `${Math.round(safe * 100)}% of the captures are safe`)
})
