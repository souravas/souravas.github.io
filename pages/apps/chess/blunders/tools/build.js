/* Checks ../positions.js and builds ../answers.json: what the page says about replies that don't punish a mistake.

  node pages/apps/chess/blunders/tools/build.js                          after changing the texts in practice/tools/answers.js
  node pages/apps/chess/blunders/tools/build.js path/to/stockfish.exe    after adding or changing positions

Stockfish rates every move where you choose, and every reply to a mistake. Its results are kept in analysis.json,
so only new positions are analysed. */
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { Chess } from '../../practice/chess.js'
import { buildAnswers } from '../../practice/tools/answers.js'
import { analyse, epd, play, readCache as read, win } from '../../practice/tools/engine.js'
import { SETS } from '../positions.js'

const CACHE = resolve(import.meta.dirname, 'analysis.json')
const OUT = resolve(import.meta.dirname, '../answers.json')
export const readCache = () => read(CACHE)
const all = SETS.flatMap(({ id, lines }) => lines.map(line => ({ set: id, ...line })))

/* ---------- What the moves must be ---------- */
// -> { problems, positions: epd -> fen for each position the engine has to rate }
export function check() {
  const problems = []
  const positions = new Map()
  const ids = new Set()
  for (const { id: set, look, lines } of SETS) {
    if (!look) problems.push(`${set}: nothing to look for`)
    const safe = lines.filter(line => line.safe).length / lines.length
    if (safe < 0.4 || safe > 0.6)
      problems.push(`${set}: ${Math.round(safe * 100)}% is safe, which gives the answer away`)
  }
  for (const { set, id, rating, fen, moves, better, why, kind, safe } of all) {
    const say = text => problems.push(`${set} ${id}: ${text}`)
    if (ids.has(id)) say('used twice')
    ids.add(id)
    if (!(rating >= 550 && rating <= 1450)) say(`rated ${rating}`)
    if (!why || !/[.]$/.test(why)) say('no sentence on why')
    if ((set === 'mixed') !== !!kind) say('only the mixed set names the kind')
    if (safe ? moves.length === 2 : moves.length % 2) say('ends on the wrong side')
    const b = new Chess(fen)
    positions.set(epd(b), b.fen())
    try {
      if (!safe) play(new Chess(fen), better)
      for (const [i, uci] of moves.entries()) {
        if (i === 1 && !safe) positions.set(epd(b), b.fen())
        if (play(b, uci).promotion) say('has a promotion')
      }
    } catch (e) {
      say(e.message)
    }
  }
  return { problems, positions }
}

// A mistake has to cost something real that another move keeps, and a safe move must be about as good as the best.
export function doubts(cache) {
  const found = []
  for (const { set, id, fen, moves, better, safe } of all) {
    const say = text => found.push(`${set} ${id}: ${text}`)
    const rated = cache[epd(new Chess(fen))]
    const own = rated[moves[0]][0]
    const best = Math.max(...Object.values(rated).map(([cp]) => cp))
    if (safe) {
      if (win(best) - win(own) > 5 || own < -100) say(`safe, but ${own} against ${best}`)
      continue
    }
    if (own > -100 || best - own < 250 || win(best) - win(own) < 25 || best < -110)
      say(`a mistake, but ${own} against ${best}`)
    if (win(best) - win(rated[better][0]) > 5) say(`the better move is ${rated[better][0]} against ${best}`)
  }
  return found
}

export const build = cache =>
  buildAnswers(
    all.filter(line => !line.safe),
    cache,
    { find: 1, yours: false },
  )

if (import.meta.main) {
  const { problems, positions } = check()
  for (const p of problems) console.error('PROBLEM', p)
  if (problems.length) process.exit(1)
  const cache = await analyse(positions, CACHE, process.argv[2], { depth: 15, moves: 6 })
  const { answers, weak } = build(cache)
  for (const text of [...weak, ...doubts(cache)]) console.log('WEAK', text)
  writeFileSync(OUT, answers)
  console.log(`wrote answers.json, ${Math.round(answers.length / 1024)} KB`)
}
