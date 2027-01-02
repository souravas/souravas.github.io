/* What a position is worth and how the computer plays. A position is
   { turn, wk, bk, white, black }: the kings' squares, and the other pieces as
   [type, square]. Squares are numbers, as in solver.js. */
import { NONE, near, neighbors, sees, solveHeavy, solvePawns } from './solver.js'

export { NONE }
export const file = s => s & 7
export const rank = s => s >> 3
export const nameOf = s => 'abcdefgh'[file(s)] + (rank(s) + 1)
export const squareOf = name => 'abcdefgh'.indexOf(name[0]) + (name[1] - 1) * 8

export function read(fen) {
  const [board, turn] = fen.split(' ')
  const pos = { turn, white: [], black: [] }
  let s = 56
  for (const c of board) {
    if (c === '/') s -= 16
    else if (c <= '8') s += +c
    else {
      const type = c.toLowerCase()
      const white = c !== type
      if (type === 'k') pos[white ? 'wk' : 'bk'] = s
      else pos[white ? 'white' : 'black'].push([type, s])
      s++
    }
  }
  return pos
}

export function write({ turn, wk, bk, white, black }) {
  const at = new Map([[wk, 'K'], [bk, 'k'], ...black.map(([t, s]) => [s, t])])
  for (const [t, s] of white) at.set(s, t.toUpperCase())
  const rows = [7, 6, 5, 4, 3, 2, 1, 0].map(r => {
    let row = ''
    for (let f = 0; f < 8; f++) row += at.get(r * 8 + f) ?? '1'
    return row.replace(/1+/g, ones => ones.length)
  })
  return `${rows.join('/')} ${turn} - - 0 1`
}

/* ---------- Solved endings ----------
   Each is solved the first time a lesson needs it, and kept. The names are White's
   pieces, then Black's: qp0 is a queen against a pawn on the a-file one step
   from promoting, qp0far with two steps to go, decoy4 the outside pawn with
   the blocked pawns on the e-file, and bp a bishop with an a-pawn. */
const solved = {}
const mirrored = s => s ^ 7
const PAWNS = Array.from({ length: 48 }, (_, i) => [[i + 8], []])

// The outside pawn can be anywhere on its file or gone, and the blocked pair can lose either pawn.
const PAIR = 3 // the row of White's blocked pawn, counted from 0
function decoyPawns(f) {
  const at = r => r * 8 + f
  const pairs = [
    [[at(PAIR)], [at(PAIR + 1)]],
    [[], []],
  ]
  for (let r = PAIR; r < 7; r++) pairs.push([[at(r)], []])
  for (let r = PAIR + 1; r > 0; r--) pairs.push([[], [at(r)]])
  return [[], ...[1, 2, 3, 4, 5, 6].map(r => [r * 8])].flatMap(a => pairs.map(([w, b]) => [[...a, ...w], b]))
}
// An a-pawn with the bishop anywhere, or after the bishop is lost
const BISHOP = [1, 2, 3, 4, 5, 6].flatMap(r => {
  const squares = Array.from({ length: 64 }, (_, s) => s).filter(s => s !== r * 8)
  return [[[r * 8], []], ...squares.map(s => [[r * 8], [], s])]
})
// Can Black's king neither stay nor move, without being in check, against a bishop and a piece on q?
function stalemated(type, bk, wk, q, bishop) {
  const hit = t => sees(type, q, t, wk, bishop) || sees('b', bishop, t, wk, q)
  return !hit(bk) && neighbors(bk).every(t => near(t, wk) || hit(t))
}
// Does a new queen win against what Black has left? With a bishop, a rook will do where the queen is stalemate.
function queenWins(bk, wk, q, [mine, theirs, bishop = -1]) {
  if (bishop >= 0) return ['q', 'r'].some(type => !stalemated(type, bk, wk, q, bishop))
  if (!mine.length && !theirs.length) return solved.q('b', bk, wk, q) !== NONE
  if (mine.length || rank(theirs[0]) > 2) return true
  return value({ turn: 'b', bk, wk, white: [['q', q]], black: [['p', theirs[0]]] }) !== NONE
}
// Black made a queen on t first. Can White take it, or make one too and win?
function rivalLoses(bk, wk, t, mine) {
  const takes = near(wk, t) && !near(bk, t)
  if (takes && value({ turn: 'b', bk, wk: t, white: mine.map(s => ['p', s]), black: [] }) !== NONE) return true
  const q = mine.find(s => rank(s) === 6) + 8
  if (!q || [bk, wk, t].includes(q)) return false
  return value({ turn: 'b', bk, wk, white: [['q', q]], black: [['q', t]] }) !== NONE
}

// Whether White wins after making a queen, or a rook beside a bishop
export function newQueen({ bk, wk, white, black }) {
  const pawns = side => side.filter(([t]) => t === 'p')
  const [type, q] = white.find(([t]) => t === 'q' || t === 'r')
  const bishop = white.find(([t]) => t === 'b')?.[1]
  if (bishop !== undefined)
    return (!near(bk, q) || near(wk, q) || sees('b', bishop, q, wk)) && !stalemated(type, bk, wk, q, bishop)
  if (near(bk, q) && !near(wk, q)) return value({ turn: 'w', bk: q, wk, white: pawns(white), black }) !== NONE
  if (black.some(([t]) => t === 'q')) return value({ turn: 'b', bk, wk, white: [['q', q]], black }) !== NONE
  return queenWins(
    bk,
    wk,
    q,
    [pawns(white), pawns(black)].map(side => side.map(([, s]) => s)),
  )
}

const SOLVERS = {
  q: () => solveHeavy('q'),
  r: () => solveHeavy('r'),
  qq: () => solveHeavy('q', { mine: 'q' }),
  rr: () => solveHeavy('r', { mine: 'r' }),
  qr: () => solveHeavy('q', { mine: 'r' }),
  qvq: () => solveHeavy('q', { foe: 'q', lone: solved.q }),
  p: () => solvePawns(PAWNS, queenWins),
  bp: () => solvePawns(BISHOP, queenWins),
}
for (const f of [0, 1, 2, 3]) {
  SOLVERS[`qp${f}`] = () => solveHeavy('q', { foe: 'p', pawn: 8 + f, next: solved.qvq, lone: solved.q })
  SOLVERS[`qp${f}far`] = () => solveHeavy('q', { foe: 'p', pawn: 16 + f, next: solved[`qp${f}`], lone: solved.q })
}
for (const f of [4, 5, 6]) SOLVERS[`decoy${f}`] = () => solvePawns(decoyPawns(f), queenWins, rivalLoses)

// What each table is worked out from
const FROM = { qvq: ['q'], p: ['q'], bp: ['p'] }
for (const f of [0, 1, 2, 3]) Object.assign(FROM, { [`qp${f}`]: ['qvq'], [`qp${f}far`]: [`qp${f}`] })
for (const f of [4, 5, 6]) FROM[`decoy${f}`] = ['p', `qp${7 - f}far`]
export const TABLES = Object.keys(SOLVERS)
export const table = name => solved[name]

// The table an ending needs. With a pawn on its last step or a decoy, that depends on the pawn's file.
export const tableFor = (ending, f) =>
  ({ queen: 'q', rook: 'r', pawn: 'p', shoulder: 'p', bishop: 'bp', queenpawn: `qp${f}`, decoy: `decoy${f}` })[
    ending
  ] ?? ending
export function fileFor(ending, { black }) {
  const f = black.length ? file(black[0][1]) : 0
  return ending === 'decoy' ? Math.max(f, 7 - f) : Math.min(f, 7 - f)
}

// Solve a table and what it needs, a few milliseconds at a time.
export function* prepare(name) {
  if (solved[name]) return
  for (const other of FROM[name] ?? []) yield* prepare(other)
  solved[name] = yield* SOLVERS[name]()
}

// Half-moves until White gets there with best play, or NONE. Losing a piece counts as not getting there.
export function value({ turn, wk, bk, white, black }) {
  const key = white.map(([t]) => t).join('') + (black.length ? 'v' + black.map(([t]) => t).join('') : '')
  const at = [...white, ...black].map(([, s]) => s)
  // A pawn that becomes a rook needs a table its lesson doesn't load. Nobody plays it there.
  if (key === 'q' || key === 'r') return solved[key]?.(turn, bk, wk, at[0]) ?? NONE
  if (key === 'qq' || key === 'rr') return solved[key](turn, bk, wk, at[0], at[1])
  if (key === 'qr') return solved.qr(turn, bk, wk, at[0], at[1])
  if (key === 'rq') return solved.qr(turn, bk, wk, at[1], at[0])
  if (key === 'p') return solved.p(turn, bk, wk, [at[0]])
  if (key === 'qvq') return solved.qvq(turn, bk, wk, at[0], at[1])
  if (key === 'qvp' && rank(at[1]) < 3) {
    const m = file(at[1]) > 3 ? mirrored : s => s
    const name = `qp${file(m(at[1]))}${rank(at[1]) === 2 ? 'far' : ''}`
    return solved[name](turn, m(bk), m(wk), m(at[0]), m(at[1]))
  }
  if (key === 'bp' || key === 'pb') {
    const [bishop, pawn] = key === 'bp' ? at : [at[1], at[0]]
    const m = file(pawn) ? mirrored : s => s
    return solved.bp(turn, m(bk), m(wk), [m(pawn)], [], m(bishop))
  }
  if (key === 'pvq' && turn === 'w') return rivalLoses(bk, wk, at[1], [at[0]]) ? 1 : NONE
  if (/^p*(vp)?$/.test(key)) {
    const mine = white.map(([, s]) => s)
    const theirs = black.map(([, s]) => s)
    // The tables have the outside pawn on the a-file and the others on e, f or g.
    const other = [...mine, ...theirs].find(s => file(s) % 7)
    const m = other !== undefined && file(other) < 4 ? mirrored : s => s
    if (other !== undefined)
      return solved[`decoy${file(m(other))}`]?.(turn, m(bk), m(wk), mine.map(m), theirs.map(m)) ?? NONE
  }
  return NONE
}

/* ---------- Around a king ---------- */
export const inCheck = ({ bk, wk, white, black }) =>
  white.some(([t, s]) => {
    if (t === 'p') return near(s, bk) && rank(bk) === rank(s) + 1 && file(bk) !== file(s)
    const others = [...white, ...black].map(([, x]) => x).filter(x => x !== s)
    return sees(t, s, bk, wk, others[0] ?? -1)
  })

// Every square Black's king could walk to if White stood still: the box it is in
export function box({ bk, wk, white }) {
  const covers = t =>
    white.some(
      ([type, s], i) => s !== t && sees(type, s, t, wk, white[1 - i] && white[1 - i][1] !== t ? white[1 - i][1] : -1),
    )
  const found = [bk]
  for (const s of found)
    for (const t of neighbors(s)) {
      if (found.includes(t) || near(t, wk) || covers(t)) continue
      found.push(t)
    }
  return found
}

/* ---------- The computer's moves ----------
   Options are the legal moves, each with the position after it (`pos`) and
   what that is worth (`n`). */
const any = list => list[Math.floor(Math.random() * list.length)]
const best = (options, score) => {
  const scores = options.map(score)
  const top = Math.max(...scores)
  return options.filter((_, i) => scores[i] === top)
}

// Black against White's attack: hold the draw if there is one, otherwise last as long as possible.
export const resist = options => any(best(options, o => o.n))

/* White against a defence that holds: the move after which the fewest replies
   still hold. `seen` counts the positions so far, so it tries something new.
   `replies` lists the options Black has after a move. */
export function probe(options, seen, replies) {
  const score = o => {
    const answers = replies(o)
    if (!answers.length) return -50 // stalemate
    const holding = answers.filter(a => a.n === NONE)
    const loses = holding.some(a => a.pos.white.length < o.pos.white.length) ? 20 : 0 // the pawn goes
    const forward = rank(o.to) > rank(o.from) ? 0.3 : 0
    return forward - holding.length / answers.length - (seen.get(write(o.pos)) ?? 0) * 2 - loses
  }
  return any(best(options, score))
}
