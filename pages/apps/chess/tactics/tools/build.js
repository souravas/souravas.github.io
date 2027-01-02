/* Checks ../puzzles.js and builds ../answers.json: what the page says about wrong moves.

  node pages/apps/chess/tactics/tools/build.js                          after changing the texts in practice/tools/answers.js
  node pages/apps/chess/tactics/tools/build.js path/to/stockfish.exe    after adding or changing puzzles

Stockfish rates every legal move in every position where it is your turn. Its results are kept in
analysis.json, so only new positions are analysed. */
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { Chess } from '../../practice/chess.js'
import { buildAnswers } from '../../practice/tools/answers.js'
import { analyse, epd, play, readCache as read } from '../../practice/tools/engine.js'
import { aroundKing } from '../king.js'
import { THEMES } from '../puzzles.js'

const CACHE = resolve(import.meta.dirname, 'analysis.json')
const OUT = resolve(import.meta.dirname, '../answers.json')
export const readCache = () => read(CACHE)

/* ---------- Checking the puzzles ---------- */
// -> { problems, positions: epd -> fen for each position where it's your turn }
export function check() {
  const problems = []
  const positions = new Map()
  const ids = new Set()
  for (const { id: theme, look, lines: puzzles } of THEMES) {
    if (!look) problems.push(`${theme}: nothing to look for`)
    for (const { id, rating, fen, moves, why, kind, threat } of puzzles) {
      const say = text => problems.push(`${theme} ${id}: ${text}`)
      if (ids.has(id)) say('used twice')
      ids.add(id)
      if (!(rating >= 550 && rating <= 1450)) say(`rated ${rating}`)
      if (!why || !/[.]$/.test(why)) say('no sentence on why it works')
      if (theme === 'mixed' && !THEMES.some(other => other.id === kind)) say(`no theme called ${kind}`)
      if (moves.length % 2) say('should end on your own move')
      const b = new Chess(fen)
      const about = kind ?? theme
      if ((about === 'defensiveMove') !== !!threat) say('only a defensive move has a threat')
      try {
        const first = new Chess(play(new Chess(fen), moves[0]).after)
        if (about === 'kingsideAttack') {
          const { attackers, defenders } = aroundKing(first.fen(), first.turn() === 'w' ? 'b' : 'w')
          if (attackers.length < defenders.length + 2) say(`${attackers.length} against ${defenders.length}`)
        }
        // What they threatened has to be possible if you did nothing.
        if (threat)
          play(
            new Chess(first.fen().replace(/ ([wb]) .*/, (_, turn) => ` ${turn === 'w' ? 'b' : 'w'} - - 0 1`)),
            threat,
          )
        for (const [i, uci] of moves.entries()) {
          if (i % 2) positions.set(epd(b), b.fen())
          const m = play(b, uci)
          if (i % 2 && m.promotion && m.promotion !== 'q') say('the page only makes queens')
        }
      } catch (e) {
        say(e.message)
      }
      if (/mate/i.test(theme) && !b.isCheckmate()) say('does not end in mate')
    }
  }
  return { problems, positions }
}

export const build = cache =>
  buildAnswers(
    THEMES.flatMap(({ lines }) => lines),
    cache,
  )

if (import.meta.main) {
  const { problems, positions } = check()
  for (const p of problems) console.error('PROBLEM', p)
  if (problems.length) process.exit(1)
  const { answers, weak } = build(await analyse(positions, CACHE, process.argv[2], { depth: 10, moves: 6 }))
  for (const text of weak) console.log('WEAK', text)
  writeFileSync(OUT, answers)
  console.log(`wrote answers.json, ${Math.round(answers.length / 1024)} KB`)
}
