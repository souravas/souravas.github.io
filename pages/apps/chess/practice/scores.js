// What has been practised on one page, kept in this browser. Each page has
// groups (an opening, an ending, a theme) with lines in them, both with an id.
import { readJSON, writeJSON } from '../../../../shared/components/storage.js'

// key: where it is kept. extra: what else the page keeps there, with its first values.
export function keepScores(key, groups, extra = {}) {
  const byId = Object.fromEntries(groups.map(group => [group.id, group]))
  const store = { lines: {}, misses: {}, ...extra, ...readJSON(key) }
  const save = () => writeJSON(key, store)

  function reset() {
    Object.assign(store, { lines: {}, misses: {} })
    save()
  }

  const record = (group, line) => store.lines[`${group.id}/${line.id}`]
  function update(group, line, change) {
    const before = { seen: false, tried: false, streak: 0, ...record(group, line) }
    store.lines[`${group.id}/${line.id}`] = { ...before, ...change }
    save()
  }
  // 1 = two clean runs in a row, ½ = one, 0 = mistakes last time, null = not tested yet
  function scoreOf(group, line) {
    const r = record(group, line)
    return r?.tried ? Math.min(r.streak, 2) / 2 : null
  }

  /* ---------- Missed moves ----------
     `id` names the position, `what` is all the page needs to set it up again. */
  function missed(id, what) {
    const miss = store.misses[id] ?? { ...what, n: 0 }
    store.misses[id] = { ...miss, n: miss.n + 1, ok: 0 }
    save()
  }
  function solved(id) {
    const miss = store.misses[id]
    if (!miss) return
    if (++miss.ok >= 2) delete store.misses[id]
    save()
  }
  const misses = () => Object.values(store.misses).sort((a, b) => b.n - a.n)

  /* ---------- What to play next ----------
     Lists hold { op, line }, the group and the line. */
  // The first thing to do in a list that is already in order, or undefined when all of it is known
  function suggest(list) {
    const steps = [
      [(r, score) => r?.seen && score === null, 'test', "You've walked through this one. Now play it from memory."],
      [r => !r?.seen, 'learn', ''],
      [(r, score) => score !== 1, 'test', 'Not a full point yet. Play it again from memory.'],
    ]
    for (const [wanted, mode, why] of steps) {
      const found = list.find(({ op, line }) => wanted(record(op, line), scoreOf(op, line)))
      if (found) return { ...found, mode, why }
    }
  }
  // The next line in the same group that isn't a full point yet
  function after(op, line) {
    const i = op.lines.indexOf(line)
    const next = [...op.lines.slice(i + 1), ...op.lines.slice(0, i)].find(other => scoreOf(op, other) !== 1)
    return next && { op, line: next, mode: record(op, next)?.seen ? 'test' : 'learn' }
  }
  // One for a mixed drill. The ones not known yet come up most.
  function draw(list, not) {
    const known = list.filter(x => record(x.op, x.line)?.seen)
    // Until a few lines have been walked through, fall back on the ones to learn first.
    const pool = (known.length >= 3 ? known : list.filter(x => x.line.core || record(x.op, x.line)?.seen)).filter(
      (x, _, all) => x.line !== not || all.length === 1,
    )
    const weight = { 1: 1, 0.5: 2 }
    const hat = pool.flatMap(x => Array.from({ length: weight[scoreOf(x.op, x.line)] ?? 4 }, () => x))
    return hat[Math.floor(Math.random() * hat.length)]
  }

  return { byId, store, save, reset, record, update, scoreOf, missed, solved, misses, suggest, after, draw }
}

// The same for a page with sets of numbered puzzles, which are solved one by one and have no lesson first
export function keepPuzzles(key, sets) {
  const scores = keepScores(key, sets)
  const { byId, scoreOf } = scores
  const missKey = (op, line) => `${op.id}/${line.id}`
  return {
    ...scores,
    missed: (op, line) => scores.missed(missKey(op, line), { op: op.id, line: line.id }),
    solved: (op, line) => scores.solved(missKey(op, line)),
    missList: () =>
      scores
        .misses()
        .map(miss => ({ op: byId[miss.op], line: byId[miss.op]?.lines.find(line => line.id === miss.line) }))
        .filter(miss => miss.line),
    // In one set: the first puzzle after this one that hasn't been tried, then any that isn't a full point yet
    nextIn(op, line) {
      const from = op.lines.indexOf(line) + 1
      const order = [...op.lines.slice(from), ...op.lines.slice(0, from)].filter(other => other !== line)
      return order.find(other => scoreOf(op, other) === null) ?? order.find(other => scoreOf(op, other) !== 1)
    },
    // On the front page: the first set with puzzles left to try, then the first without all its points
    upNext() {
      for (const left of [score => score === null, score => score !== 1])
        for (const op of sets) {
          const line = op.lines.find(other => left(scoreOf(op, other)))
          if (line) return { op, line }
        }
    },
  }
}
