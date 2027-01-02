// The lessons of /chess/endgames, played out. Run with `npm test`.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { Chess } from '../practice/chess.js'
import { NONE, fileFor, read, squareOf, value } from './endings.js'
import { SolvedGame, choose, deal, optionsOf } from './game.js'
import { LESSONS } from './lessons.js'
import { PhilidorGame } from './philidor.js'
import { missed, missList, reset, solved, update, upNext } from './progress.js'
import { distance } from './solver.js'
import { fingerprint, solveAll, tradesPrint } from './tools/tables.js'

const json = file => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'))
const philidor = json('philidor.json')
const exercises = LESSONS.flatMap(op => op.lines.map(line => ({ op, line, id: `${op.id}/${line.id}` })))
const names = solveAll()
const start = (line, want) => deal(line, choose(line, want))
const begin = line =>
  line.ending === 'philidor' ? new PhilidorGame(line, philidor) : new SolvedGame(line, start(line).fen)

test('the solver still finds what was compared with Syzygy', () => {
  const { tables } = json('tools/checked.json')
  for (const name of names)
    assert.equal(fingerprint(name), tables[name]?.table, `Run tools/verify.py again, ${name} has changed`)
  assert.equal(tradesPrint(), tables.trades?.table, 'Run tools/verify.py again, trades.js has changed')
})

test('the results the book leaves out', () => {
  const wins = fen => value(read(fen)) !== NONE
  for (const file of 'bcdefg')
    for (const turn of 'wb') {
      const king = 'abcdefgh'.indexOf(file)
      const row = piece => `${king}${piece}${7 - king}`
      assert.ok(wins(`${row('k')}/8/${row('K')}/${row('P')}/8/8/8/8 ${turn} - - 0 1`), file + turn)
    }
  assert.ok(wins('8/1K1k4/8/P7/8/8/8/8 b - - 0 1'), 'an edge pawn with the corner under control')
  assert.ok(wins('8/8/8/2K5/4Q3/8/pk6/8 w - - 0 1'), 'an a-pawn with the king near')
  assert.ok(!wins('7K/8/8/8/4Q3/8/pk6/8 w - - 0 1'), 'an a-pawn with the king far away')
})

test('every lesson has a picture, a plan and something to learn first', () => {
  assert.equal(new Set(exercises.map(x => x.id)).size, exercises.length)
  for (const op of LESSONS) {
    new Chess(op.target, { skipValidation: true })
    assert.ok(op.marks.every(s => squareOf(s) >= 0 && squareOf(s) < 64) && op.plan.length > 2, op.id)
    assert.ok(op.lines.some(line => line.core) && ['mates', 'theory'].includes(op.group), op.id)
  }
})

test('the coach wins or holds every exercise, and never gives a move it would call wrong', () => {
  for (const { line, id } of exercises.filter(x => !x.line.quiz))
    for (let i = 0; i < 6; i++) {
      const game = begin(line)
      const plan = LESSONS.find(op => op.lines.includes(line))
      const steps = ((line.side === 'b' && plan.hold) || plan.plan).length
      for (let end = null, moves = 0; !end;) {
        if (!game.mine) {
          end = game.play(game.respond()).end
          continue
        }
        const { o, step, text } = game.advise()
        const { bad, also } = game.judge(o)
        assert.ok(!bad && !also && text && step <= steps, `${id} ${game.fen} ${o.m.san}`)
        end = game.play(o).end
        assert.ok(++moves <= 30, `${id} takes too long from ${game.fen}`)
      }
    }
})

test('a wrong move says what it causes, with moves that can be shown', () => {
  const titles = new Set()
  for (const { line, id } of exercises.filter(x => !x.line.quiz))
    for (let i = 0; i < 4; i++) {
      const game = begin(line)
      if (!game.mine) game.play(game.respond())
      for (const o of game.options()) {
        const { bad, title, text, shown, slow } = game.judge(o)
        if (slow) titles.add(slow.title)
        if (!bad) continue
        titles.add(title)
        assert.ok(title && text, `${id} ${game.fen} ${o.m.san}`)
        const after = new Chess(o.m.after)
        for (const uci of shown) after.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
      }
    }
  for (const title of ['That lets the win go', 'That loses your rook', 'That loses your queen', 'That loses the draw'])
    assert.ok(titles.has(title), title)
  const corner = new SolvedGame(exercises.find(x => x.id === 'queen/corner').line, '7k/8/8/6Q1/8/8/3K4/8 w - - 0 1')
  const judge = to => corner.judge(corner.options().find(o => o.m.to === to && o.m.piece === 'q'))
  assert.equal(judge('g6').title, 'Stalemate')
  assert.match(judge('d5').slow.title, /king gets out/)
})

test('the same position a third time is a draw, not a slower win', () => {
  const game = new SolvedGame(exercises.find(x => x.id === 'rook/full').line, '8/8/8/3k4/8/8/8/R3K3 w - - 0 1')
  const play = (from, to) => {
    const o = game.options().find(x => x.m.from === from && x.m.to === to)
    const verdict = game.mine ? game.judge(o) : {}
    game.play(o)
    return verdict
  }
  const round = () => [play('a1', 'b1'), play('d5', 'd4'), play('b1', 'a1'), play('d4', 'd5')]
  round()
  assert.ok(!round().some(x => x.bad && x.title === 'A draw by repetition'))
  assert.equal(play('a1', 'b1').title, 'A draw by repetition')
})

// What the solver says the answer is. verify.py checks the trades, which need bigger tables.
const ANSWERS = {
  'square/judge': wins => (wins ? 1 : 0),
  // Does a pawn move win?
  'shoulder/judge': (wins, fen) => (optionsOf(new Chess(fen)).some(o => o.type === 'p' && o.n !== NONE) ? 0 : 1),
}
test('a quiz asks for every answer, and the solver agrees with each', () => {
  for (const { line, id } of exercises.filter(x => x.line.quiz)) {
    assert.equal(line.told.length, line.choices.length)
    for (const want of line.choices.keys())
      for (let i = 0; i < 40; i++) {
        const { fen, answer, text, zone, shown = [] } = start(line, want)
        assert.ok(text && Array.isArray(zone) && line.question(read(fen)))
        assert.equal(answer, want)
        const game = new Chess(fen)
        for (const uci of shown) game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
        if (line.cards) continue
        if (line.files) assert.ok(line.files.includes(fileFor(line.ending, read(fen))))
        const wins = value(read(fen)) !== NONE
        assert.equal(answer, ANSWERS[id]?.(wins, fen) ?? (wins ? 0 : 1), `${id} ${fen}`)
      }
  }
})

test('the wrong bishop never wins against a king in the corner or next to it', () => {
  const squares = Array.from({ length: 64 }, (_, s) => s)
  const dark = squares.filter(s => (s + (s >> 3)) % 2 === 0) // and the corner, a8, is light
  for (const pawn of squares.filter(s => s % 8 === 0 && s > 7 && s < 56))
    for (const bishop of dark)
      for (const bk of [56, 57, 48, 49])
        for (const wk of squares) {
          if (new Set([pawn, bishop, bk, wk]).size < 4 || distance(bk, wk) < 2) continue
          const white = [
            ['b', bishop],
            ['p', pawn],
          ]
          for (const turn of 'wb') assert.equal(value({ turn, wk, bk, white, black: [] }), NONE)
        }
  const wins = fen => value(read(fen)) !== NONE
  for (const turn of 'wb') assert.ok(wins(`5k2/8/4B1K1/7P/8/8/8/8 ${turn} - - 0 1`), 'shut out from close by')
})

test('beside a bishop White makes a rook where a queen would be stalemate', () => {
  const options = optionsOf(new Chess('8/P7/1k6/8/2K5/8/7B/8 w - - 0 1'))
  assert.deepEqual(
    options.filter(o => o.m.promotion).map(o => [o.m.promotion, o.n]),
    [['r', 0]],
  )
})

test('shouldering: in the known example only the step to g7 wins', () => {
  // The same position as White king e1, black king g3, black pawn h5, turned round
  const good = optionsOf(new Chess('4k3/8/6K1/8/7P/8/8/8 w - - 0 1')).filter(o => o.n !== NONE)
  assert.deepEqual(
    good.map(o => o.m.san),
    ['Kg7'],
  )
})

test('every legal move in the Philidor file has an answer', () => {
  const seen = new Set()
  const look = (fen, node) => {
    if (seen.has(node)) return
    seen.add(node)
    const [on, also, bad] = philidor.nodes[node]
    const known = [...Object.keys(on), ...also.split(' '), ...bad.flatMap(([, moves]) => moves.split(' '))].filter(
      Boolean,
    )
    const legal = new Chess(fen).moves({ verbose: true })
    assert.deepEqual(known.toSorted(), legal.map(m => m.lan).toSorted(), fen)
    for (const [uci, replies] of Object.entries(on)) {
      const after = legal.find(m => m.lan === uci).after
      for (const [reply, next] of replies) {
        const m = new Chess(after).move({ from: reply.slice(0, 2), to: reply.slice(2, 4) })
        if (next !== null) look(m.after, next)
      }
    }
  }
  for (const starts of Object.values(philidor.starts)) for (const [name, node] of starts) look(`${name} - - 0 1`, node)
  assert.equal(seen.size, philidor.nodes.length)
})

test('missed positions and what to do next', () => {
  reset()
  const { op, line } = upNext()
  assert.ok(line.core)
  missed(op, line, '8/8/8/8/8/8/8/8 w - - 0 1')
  solved(op, line, '8/8/8/8/8/8/8/8 w - - 5 9')
  assert.equal(missList().length, 1)
  solved(op, line, '8/8/8/8/8/8/8/8 w - - 0 1')
  assert.equal(missList().length, 0)
  for (const x of exercises) update(x.op, x.line, { seen: true, tried: true, streak: 2 })
  assert.equal(upNext(), undefined)
  reset()
})
