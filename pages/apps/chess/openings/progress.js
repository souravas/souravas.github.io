// What has been practised, and what to play next.
import { keepScores } from '../practice/scores.js'
import { OPENINGS } from './repertoire.js'

// picks: the opening played against 1.e4, the one against the rest, and White's first move
const scores = keepScores('chess-openings', OPENINGS, { picks: { e4: 'caro', d4: 'qgd', w: 'e4' } })
export const { byId, store, save, reset, record, update, scoreOf } = scores

/* ---------- Missed moves ---------- */
const missKey = (op, line, ply) => `${op.id}|${line.san.slice(0, ply).join(' ')}`
export const missed = (op, line, ply) => scores.missed(missKey(op, line, ply), { op: op.id, line: line.id, ply })
export const solved = (op, line, ply) => scores.solved(missKey(op, line, ply))
export const missList = () =>
  scores
    .misses()
    .map(miss => ({ ...miss, op: byId[miss.op], line: byId[miss.op]?.lines.find(line => line.id === miss.line) }))
    .filter(miss => miss.line && miss.ply < miss.line.san.length)

/* ---------- Which lines are in play ---------- */
export const inDrill = op =>
  op.side === 'w' ? op.group === store.picks.w : op.id === store.picks.e4 || op.id === store.picks.d4

function repertoire(side) {
  const all = (op, keep = () => true) => op.lines.filter(keep).map(line => ({ op, line }))
  if (side === 'w') return OPENINGS.filter(op => op.side === 'w' && inDrill(op)).flatMap(op => all(op))
  return [
    ...all(byId[store.picks.e4], line => line.san[0] === 'e4'),
    ...all(byId[store.picks.d4], line => line.san[0] !== 'e4'),
  ]
}

export function upNext() {
  const lines = [...repertoire('b'), ...repertoire('w')]
  return scores.suggest([true, false].flatMap(core => lines.filter(({ line }) => line.core === core)))
}

// The next line in the same opening that isn't a full point yet, else whatever the front page suggests.
export const after = (op, line) => scores.after(op, line) ?? upNext()

// A line for the mixed drill
export const draw = (side, not) => scores.draw(repertoire(side), not)
