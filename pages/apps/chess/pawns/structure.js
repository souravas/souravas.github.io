/* What the pawns on a board are, with every term defined exactly. The page, its tests and
   the script that picks positions all ask here, so nobody writes an answer down.

   Squares are names like e4. A side is 'w' or 'b'. Rows count from a side's own edge, so a
   pawn starts on row 2 and queens on row 8, whichever side it is. */
import { Chess } from '../practice/chess.js'

const FILES = 'abcdefgh'
const file = s => FILES.indexOf(s[0])
export const row = (side, s) => (side === 'w' ? +s[1] : 9 - s[1])
// The square on a file and a row, or undefined beyond the edge
const at = (side, f, r) => (FILES[f] && r >= 1 && r <= 8 ? FILES[f] + (side === 'w' ? r : 9 - r) : undefined)
export const other = side => (side === 'w' ? 'b' : 'w')
export const inFront = (side, s) => at(side, file(s), row(side, s) + 1)
const beside = (a, b) => Math.abs(file(a) - file(b)) === 1

// -> { w: squares, b: squares }
export function pawns(fen) {
  const found = { w: [], b: [] }
  for (const [r, text] of fen.split(' ')[0].split('/').entries()) {
    let f = 0
    for (const c of text) {
      if (c >= '1' && c <= '8') f += +c
      else {
        if (c === 'P') found.w.push(FILES[f] + (8 - r))
        if (c === 'p') found.b.push(FILES[f] + (8 - r))
        f++
      }
    }
  }
  return found
}

// Isolated: no pawn of its own side on either file beside it.
export const isolated = (fen, side) => {
  const own = pawns(fen)[side]
  return own.filter(p => !own.some(q => beside(p, q)))
}

// Doubled: another pawn of its own side stands on the same file.
export const doubled = (fen, side) => {
  const own = pawns(fen)[side]
  return own.filter(p => own.some(q => q !== p && file(q) === file(p)))
}

// Passed: no enemy pawn ahead of it, on its own file or a file beside it, and no pawn of its own in its way.
export const passed = (fen, side) => {
  const { [side]: own, [other(side)]: foes } = pawns(fen)
  const ahead = (p, q) => row(side, q) > row(side, p)
  return own.filter(
    p =>
      !foes.some(q => ahead(p, q) && Math.abs(file(p) - file(q)) <= 1) &&
      !own.some(q => ahead(p, q) && file(p) === file(q)),
  )
}

/* Backward: it has neighbors, but all of them stand ahead of it, so none can guard it any more. And an enemy
   pawn guards the square in front, so it can't catch up with them. */
export const backward = (fen, side) => {
  const { [side]: own, [other(side)]: foes } = pawns(fen)
  return own.filter(p => {
    const neighbors = own.filter(q => beside(p, q))
    return (
      neighbors.length > 0 &&
      neighbors.every(q => row(side, q) > row(side, p)) &&
      foes.some(q => beside(p, q) && row(side, q) === row(side, p) + 2)
    )
  })
}
// The same pawns, but with only pieces or nothing at all guarding the square in front: it is a matter of opinion.
export const almostBackward = (fen, side) => {
  const own = pawns(fen)[side]
  const sure = backward(fen, side)
  return own.filter(p => {
    const neighbors = own.filter(q => beside(p, q))
    return neighbors.length > 0 && neighbors.every(q => row(side, q) > row(side, p)) && !sure.includes(p)
  })
}

// Islands: the groups of pawns on files that lie next to each other. An empty file separates them.
export const islands = (fen, side) => {
  const groups = []
  for (const p of pawns(fen)[side].toSorted((a, b) => file(a) - file(b))) {
    const last = groups.at(-1)
    if (last && file(p) - file(last.at(-1)) <= 1) last.push(p)
    else groups.push([p])
  }
  return groups
}

/* Outpost: a square in the enemy half without a pawn on it, which a pawn of yours guards and no enemy pawn can ever
   attack. That means none of theirs is still ahead of the square on a file beside it. Only steps forward
   count: a pawn could still get to another file by taking something. */
export const guardsOf = (fen, side, s) =>
  pawns(fen)[side].filter(p => beside(p, s) && row(side, p) === row(side, s) - 1)
export const chasers = (fen, side, s) =>
  pawns(fen)[other(side)].filter(p => beside(p, s) && row(side, p) > row(side, s))
export const outposts = (fen, side) => {
  const all = pawns(fen)
  const taken = [...all.w, ...all.b]
  const squares = [5, 6, 7, 8].flatMap(r => [...FILES].map((_, f) => at(side, f, r)))
  return squares.filter(
    s => !taken.includes(s) && guardsOf(fen, side, s).length > 0 && chasers(fen, side, s).length === 0,
  )
}

/* Break: a step forward after which the pawn and an enemy pawn attack each other, so that one of them can be traded.
   -> every pawn push of the side to move, as { m, hits }, with the move and the enemy pawns it then attacks */
export const pushes = fen => {
  const side = fen.split(' ')[1]
  const foes = pawns(fen)[other(side)]
  return new Chess(fen)
    .moves({ verbose: true })
    .filter(m => m.piece === 'p' && !m.captured && (!m.promotion || m.promotion === 'q'))
    .map(m => ({ m, hits: foes.filter(q => beside(q, m.to) && row(side, q) === row(side, m.to) + 1) }))
}
export const breaks = fen => pushes(fen).filter(({ hits }) => hits.length)
