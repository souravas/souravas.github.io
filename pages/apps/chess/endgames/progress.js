// What has been practised, and what to play next.
import { keepScores } from '../practice/scores.js'
import { LESSONS } from './lessons.js'

const scores = keepScores('chess-endgames', LESSONS)
export const { byId, store, save, reset, record, update, scoreOf } = scores

/* ---------- Missed positions ----------
   Kept as the position itself. The Philidor games come from a file with their
   own numbering, so only the exercise's score remembers those. */
const missKey = (op, line, fen) => `${op.id}/${line.id}|${fen.split(' ').slice(0, 2).join(' ')}`
export const missed = (op, line, fen) =>
  line.ending !== 'philidor' && scores.missed(missKey(op, line, fen), { op: op.id, line: line.id, fen })
export const solved = (op, line, fen) => scores.solved(missKey(op, line, fen))
export const missList = () =>
  scores
    .misses()
    .map(miss => ({ ...miss, op: byId[miss.op], line: byId[miss.op]?.lines.find(line => line.id === miss.line) }))
    .filter(miss => miss.line)

const all = LESSONS.flatMap(op => op.lines.map(line => ({ op, line })))
// The first lesson's core exercises, then the next one's, and the others after them
export const upNext = () =>
  scores.suggest([true, false].flatMap(core => all.filter(({ line }) => (line.core ?? false) === core)))
export const after = (op, line) => scores.after(op, line) ?? upNext()
export const draw = not =>
  scores.draw(
    all.filter(({ line }) => !line.quiz),
    not,
  )
