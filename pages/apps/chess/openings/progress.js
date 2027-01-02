// What has been practised, kept in this browser, and what to play next.
import { readJSON, writeJSON } from '../../../../shared/components/storage.js'
import { OPENINGS } from './repertoire.js'

export const byId = Object.fromEntries(OPENINGS.map(op => [op.id, op]))
const KEY = 'chess-openings'
// picks: the opening played against 1.e4, the one against the rest, and White's first move
const fresh = () => ({ lines: {}, misses: {}, picks: { e4: 'caro', d4: 'qgd', w: 'e4' } })
export let store = { ...fresh(), ...readJSON(KEY) }
export const save = () => writeJSON(KEY, store)

export function reset() {
  store = { ...fresh(), picks: store.picks }
  save()
}

export const record = (op, line) => store.lines[`${op.id}/${line.id}`]
export function update(op, line, change) {
  store.lines[`${op.id}/${line.id}`] = { seen: false, tried: false, streak: 0, ...record(op, line), ...change }
  save()
}
// 1 = two clean runs in a row, ½ = one, 0 = mistakes last time, null = not tested yet
export function scoreOf(op, line) {
  const r = record(op, line)
  return r?.tried ? Math.min(r.streak, 2) / 2 : null
}

/* ---------- Missed moves ---------- */
const missKey = (op, line, ply) => `${op.id}|${line.san.slice(0, ply).join(' ')}`
export function missed(op, line, ply) {
  const key = missKey(op, line, ply)
  const miss = store.misses[key] ?? { op: op.id, line: line.id, ply, n: 0 }
  store.misses[key] = { ...miss, n: miss.n + 1, ok: 0 }
  save()
}
export function solved(op, line, ply) {
  const key = missKey(op, line, ply)
  const miss = store.misses[key]
  if (!miss) return
  if (++miss.ok >= 2) delete store.misses[key]
  save()
}
export const missList = () =>
  Object.values(store.misses)
    .map(miss => ({ ...miss, op: byId[miss.op], line: byId[miss.op]?.lines.find(line => line.id === miss.line) }))
    .filter(miss => miss.line && miss.ply < miss.line.san.length)
    .sort((a, b) => b.n - a.n)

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
  const black = repertoire('b')
  const white = repertoire('w')
  const order = [true, false].flatMap(core => [...black, ...white].filter(({ line }) => line.core === core))
  const find = test => order.find(({ op, line }) => test(record(op, line), scoreOf(op, line)))
  const steps = [
    [(r, score) => r?.seen && score === null, 'test', "You've walked through this one. Now play it from memory."],
    [r => !r?.seen, 'learn', ''],
    [(r, score) => score !== 1, 'test', 'Not a full point yet. Play it again from memory.'],
  ]
  for (const [test, mode, why] of steps) {
    const found = find(test)
    if (found) return { ...found, mode, why }
  }
}

// The next line in the same opening that isn't a full point yet, else whatever the front page suggests.
export function after(op, line) {
  const i = op.lines.indexOf(line)
  const next = [...op.lines.slice(i + 1), ...op.lines.slice(0, i)].find(other => scoreOf(op, other) !== 1)
  return next ? { op, line: next, mode: record(op, next)?.seen ? 'test' : 'learn' } : upNext()
}

// A line for the mixed drill. The ones not known yet come up most.
export function draw(side, not) {
  const all = repertoire(side)
  const known = all.filter(x => record(x.op, x.line)?.seen)
  // Until a few lines have been walked through, fall back on the ones to learn first.
  const pool = (known.length >= 3 ? known : all.filter(x => x.line.core || record(x.op, x.line)?.seen)).filter(
    (x, _, list) => x.line !== not || list.length === 1,
  )
  const weight = { 1: 1, 0.5: 2 }
  const hat = pool.flatMap(x => Array.from({ length: weight[scoreOf(x.op, x.line)] ?? 4 }, () => x))
  return hat[Math.floor(Math.random() * hat.length)]
}
