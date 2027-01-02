// What has been solved, and what comes next.
import { keepScores } from '../practice/scores.js'
import { THEMES } from './puzzles.js'

const scores = keepScores('chess-tactics', THEMES)
export const { byId, store, save, reset, record, update, scoreOf } = scores

/* ---------- Missed puzzles ---------- */
const missKey = (op, line) => `${op.id}/${line.id}`
export const missed = (op, line) => scores.missed(missKey(op, line), { op: op.id, line: line.id })
export const solved = (op, line) => scores.solved(missKey(op, line))
export const missList = () =>
  scores
    .misses()
    .map(miss => ({ op: byId[miss.op], line: byId[miss.op]?.lines.find(line => line.id === miss.line) }))
    .filter(miss => miss.line)

/* ---------- What to play next ---------- */
// In one theme: the first puzzle after this one that hasn't been tried, then any that isn't a full point yet
export function nextIn(op, line) {
  const from = op.lines.indexOf(line) + 1
  const order = [...op.lines.slice(from), ...op.lines.slice(0, from)].filter(other => other !== line)
  return order.find(other => scoreOf(op, other) === null) ?? order.find(other => scoreOf(op, other) !== 1)
}
// On the front page: the first theme with puzzles left to try, then the first without all its points
export function upNext() {
  for (const left of [line => line === null, line => line !== 1])
    for (const op of THEMES) {
      const line = op.lines.find(line => left(scoreOf(op, line)))
      if (line) return { op, line }
    }
}
