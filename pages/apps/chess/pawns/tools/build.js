/* Checks ../positions.js: every question has exactly one answer, and every pawn break is a good move.

  node pages/apps/chess/pawns/tools/build.js path/to/stockfish.exe    after adding or changing positions

Stockfish's results for the breaks are kept in analysis.json, so only new positions are analysed. There is nothing else to
build, because the page works the answers out itself. */
import { resolve } from 'node:path'
import { Chess } from '../../practice/chess.js'
import { analyse, epd, readCache as read, win } from '../../practice/tools/engine.js'
import { SETS } from '../positions.js'
import { almostBackward, breaks } from '../structure.js'
import { KINDS } from '../words.js'

const CACHE = resolve(import.meta.dirname, 'analysis.json')
export const readCache = () => read(CACHE)

export function check() {
  const problems = []
  const ids = new Set()
  for (const { id: set, look, lines } of SETS) {
    if (!look) problems.push(`${set}: nothing to look for`)
    for (const { id, fen, side, yours } of lines) {
      const say = text => problems.push(`${set} ${id}: ${text}`)
      if (ids.has(id)) say('used twice')
      ids.add(id)
      new Chess(fen)
      if (fen.split(' ')[0].replace(/[^nbrq]/gi, '').length < 4) say('has hardly any pieces')
      const found = KINDS[set].find({ fen, side })
      const wanted = { doubled: [2], islands: [1, 2, 3, 4, 5] }[set] ?? [1]
      if (!wanted.includes(found.length)) say(`has ${found.length} answers`)
      if (set === 'doubled' && found[0][0] !== found[1]?.[0]) say('has pawns on two files')
      if (set === 'backward' && almostBackward(fen, side).length) say('has another pawn that is nearly backward')
      if (['outpost', 'break'].includes(set) && !yours) say('should be about your own side')
    }
  }
  return problems
}

const breakLines = () => SETS.find(op => op.id === 'break').lines
// A break has to be about as good as the best move.
export const doubts = cache =>
  breakLines().flatMap(({ id, fen }) => {
    const rated = cache[epd(new Chess(fen))]
    const own = rated[breaks(fen)[0].m.lan][0]
    const best = Math.max(...Object.values(rated).map(([cp]) => cp))
    return win(best) - win(own) > 6 ? [`${id}: the break is ${own} against ${best}`] : []
  })

if (import.meta.main) {
  const problems = check()
  for (const p of problems) console.error('PROBLEM', p)
  if (problems.length) process.exit(1)
  const positions = new Map(breakLines().map(({ fen }) => [epd(new Chess(fen)), fen]))
  for (const text of doubts(await analyse(positions, CACHE, process.argv[2], { depth: 14, moves: 2 })))
    console.log('WEAK', text)
}
