// The definitions of /chess/pawns, on small boards where the answer is plain. Run with `npm test`.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SETS } from './positions.js'
import {
  almostBackward,
  backward,
  breaks,
  chasers,
  doubled,
  inFront,
  isolated,
  islands,
  outposts,
  passed,
  pawns,
  pushes,
} from './structure.js'
import { check, doubts, readCache } from './tools/build.js'
import { KINDS, whose } from './words.js'

// A board with these pawns and a king each. Capitals are White's, as in "Pd4 pe6".
function board(text, turn = 'w') {
  const at = { a1: 'K', h8: 'k' }
  for (const word of text.split(' ')) at[word.slice(1)] = word[0]
  const line = r => [...'abcdefgh'].map(f => at[f + r] ?? '1').join('')
  const rows = [8, 7, 6, 5, 4, 3, 2, 1].map(r => line(r).replace(/1+/g, ones => ones.length))
  return `${rows.join('/')} ${turn} - - 0 1`
}
const same = (found, expected) => assert.deepEqual(found.toSorted(), expected.split(' ').filter(Boolean).toSorted())
// The same position for the other side, top to bottom
const turned = text =>
  text
    .split(' ')
    .map(([c, f, r]) => (c === 'P' ? 'p' : c === 'p' ? 'P' : c) + f + (9 - r))
    .join(' ')
const flip = squares =>
  squares
    .split(' ')
    .map(s => s && s[0] + (9 - s[1]))
    .join(' ')
// Every definition has to hold for both sides.
function both(what, text, expected) {
  same(what(board(text), 'w'), expected)
  same(what(board(turned(text), 'b'), 'b'), flip(expected))
}

test('reading the pawns', () => {
  const found = pawns(board('Pa2 Ph4 pa7 pd5'))
  same(found.w, 'a2 h4')
  same(found.b, 'a7 d5')
  assert.equal(inFront('w', 'e4'), 'e5')
  assert.equal(inFront('b', 'e4'), 'e3')
})

test('an isolated pawn has no pawn of its own on the files beside it', () => {
  both(isolated, 'Pa2 Pb3 Pd4 Pf2 Pg2', 'd4')
  both(isolated, 'Pd4 Pe2 pc5', '')
  both(isolated, 'Pd4 pc5 pe5', 'd4') // enemy pawns are no neighbors
  both(isolated, 'Pd4 Pd5', 'd4 d5')
  both(isolated, 'Pa2 Ph2', 'a2 h2')
})

test('doubled pawns share a file', () => {
  both(doubled, 'Pc2 Pc3 Pd4', 'c2 c3')
  both(doubled, 'Pc2 Pd4 pc5', '')
  both(doubled, 'Pf2 Pf3 Pf4', 'f2 f3 f4')
})

test('a passed pawn has no enemy pawn ahead on three files', () => {
  both(passed, 'Pe5 pa7', 'e5')
  both(passed, 'Pe5 pe6', '')
  both(passed, 'Pe5 pd7', '')
  both(passed, 'Pe5 pf7', '')
  both(passed, 'Pe5 pd5', 'e5') // beside it is too late
  both(passed, 'Pe5 pe4', 'e5')
  both(passed, 'Pe5 pg7', 'e5')
  both(passed, 'Pe4 Pe5', 'e5') // the one behind is blocked by its own
})

test('a backward pawn is behind all its neighbors and an enemy pawn guards the square in front', () => {
  both(backward, 'Pd3 Pc4 Pe4 pe5 pc5', 'd3')
  both(backward, 'Pd3 Pc4 Pe4', '') // it can just step up
  both(backward, 'Pd3 Pc4 Pe2 pe5', '') // e2 can still guard it
  both(backward, 'Pd3 Pc3 pe5', '') // side by side
  both(backward, 'Pd3 pe5', '') // no neighbor: isolated
  both(backward, 'Pd3 Pc4 pc5', 'd3')
  both(backward, 'Pd3 Pc4 pe6', '') // e6 doesn't guard d4 yet
  both(almostBackward, 'Pd3 Pc4 Pe4', 'd3')
  both(almostBackward, 'Pd3 Pc4 Pe4 pe5 pc5', '')
})

test('islands are groups of files side by side', () => {
  const count = (text, side = 'w') => islands(board(text), side).length
  assert.equal(count('Pa2 Pb2 Pc2 Pd2 Pe2 Pf2 Pg2 Ph2'), 1)
  assert.equal(count('Pa2 Pc2 Pd3 Ph2'), 3)
  assert.equal(count('Pc2 Pc3 Pd5'), 1)
  assert.equal(count('pa7 pc7 pe7 pg7', 'b'), 4)
  assert.deepEqual(islands(board('Ph2 Pa2 Pb4 Pg3'), 'w'), [
    ['a2', 'b4'],
    ['g3', 'h2'],
  ])
})

test('an outpost is guarded by a pawn and no enemy pawn can ever attack it', () => {
  both(outposts, 'Pe4 pa7', 'd5 f5')
  both(outposts, 'Pe4 pa7 pg7', 'd5') // g7 can come to g6 and attack f5
  both(outposts, 'Pe4 pa7 pg6', 'd5')
  both(outposts, 'Pe4 pa7 pg5', 'd5 f5') // g5 is past it: pawns don't go back
  both(outposts, 'Pe4 pc7 pg7', '')
  both(outposts, 'Pe4 pa7 pd5', 'f5') // a pawn stands on it
  both(outposts, 'Pe3 pa7', '') // d4 and f4 are in your own half
  same(chasers(board('Pe4 pc7 pe6 pg7'), 'w', 'd5'), 'c7 e6')
})

test('a break is a push after which two pawns attack each other', () => {
  const found = (text, turn) => breaks(board(text, turn)).map(({ m, hits }) => `${m.to}:${hits}`)
  same(found('Pc3 pd5'), 'c4:d5')
  same(found('Pc2 pd5'), 'c4:d5') // two steps at once
  same(found('Pc2 pd4'), 'c3:d4')
  same(found('Pc4 pd5'), '') // they attack each other already
  same(found('Pf3 pe5 pg5'), 'f4:e5,g5')
  same(found('Pc3 pc4 pd5'), '') // blocked
  same(found('pf6 Pe4', 'b'), 'f5:e4')
  // A pinned pawn can't push.
  assert.equal(pushes('7k/8/8/2p5/8/1P5b/8/K6r w - - 0 1').length, 0)
})

test('every position has one answer, and the breaks are good moves', () => {
  assert.deepEqual(check(), [])
  assert.deepEqual(doubts(readCache()), [])
})

test('the sets ask about both sides, and always have something to say', () => {
  for (const op of SETS) {
    const kind = KINDS[op.id]
    assert.ok(op.lines.length >= 10, op.id)
    // The picture in front of each set is an example of it as well.
    const shown = ['w', 'b'].flatMap(side => kind.find({ fen: op.target, side })).flat()
    assert.ok(op.id === 'break' ? shown.length : op.marks.some(s => shown.includes(s)), op.id)
    if (!['outpost', 'break'].includes(op.id)) {
      const yours = op.lines.filter(line => line.yours).length / op.lines.length
      assert.ok(yours >= 0.35 && yours <= 0.65, `${op.id}: ${yours}`)
    }
    for (const { fen, side, yours } of op.lines) {
      const x = { fen, side, yours, you: fen.split(' ')[1] }
      const found = kind.find(x)
      for (const text of [kind.ask(whose(x), x), kind.why(found, x), kind.advice(x, found)])
        assert.ok(text && !/undefined|null/.test(text), `${op.id} ${fen}: ${text}`)
      // Every wrong tap gets a reason.
      const wrong = kind.moves
        ? pushes(fen).map(({ m }) => m.to)
        : op.id === 'outpost'
          ? [...'abcdefgh'].flatMap(f => [3, 4, 5, 6].map(r => f + r))
          : kind.count
            ? []
            : pawns(fen)[side]
      for (const s of wrong.filter(s => !found.includes(s)))
        assert.doesNotMatch(kind.wrong(x, s), /undefined|null/, `${op.id} ${fen} ${s}`)
    }
  }
})
