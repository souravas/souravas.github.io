/* Turns the engine's results into what a page with puzzles says about wrong moves.

Its answers.json holds { good, texts, id: [rows, ...] }, with an entry for each puzzle and the rows for each move to
find in turn. A row is [text number, the moves to show, the wrong moves it is about]. Texts before `good` are about moves
that are fine, only not the best. A legal move that isn't listed just misses the chance. */
import { Chess } from '../chess.js'
import { MATE, Track, VALUE, epd, lines, play, win } from './engine.js'

export const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }
export const SIDE = { w: 'White', b: 'Black' }
const lost = n =>
  ({ 1: 'a pawn', 2: 'two pawns', 3: 'a piece', 4: 'a piece and a pawn', 5: 'a rook', 6: 'a rook and a pawn' })[n] ??
  (n <= 10 ? 'a queen' : 'far too much')

// -> [text, how many moves of the answer to show], or null for a move that only misses the chance
function explain(b, m, [cp, pv], best, yours) {
  if (new Chess(m.after).isStalemate())
    return ["That's stalemate. The king has no move left and isn't in check, so it's a draw.", 0]
  if (best > MATE - 50 && cp > MATE - 50) return ['That mates too, only not as fast.', 0]
  if (cp >= 300 && win(best) - win(cp) < 3)
    return [
      best > MATE - 50 ? 'Good, but there is a checkmate here.' : "That's good too, but there is something stronger.",
      0,
    ]
  const me = b.turn()
  const foe = SIDE[me === 'w' ? 'b' : 'w']
  const [my, soon] = yours ? ['your', "you're"] : [`${SIDE[me]}'s`, `${SIDE[me]} is`]
  const after = new Chess(m.after)
  const reply = pv.length ? play(after, pv[0]) : null
  if (!reply) return null
  const answer = NAME[reply.piece]
  if (cp < -MATE + 50)
    return after.isCheckmate()
      ? [`${foe}'s ${answer} gives mate at once.`, 1]
      : ['This runs into a forced mate.', Math.min(pv.length, 5)]

  // Follow the answer until things are quiet, and count what is gone.
  const t = new Track(b, me)
  t.play(m.lan)
  for (let i = 0; i < pv.length; i++) {
    t.play(pv[i])
    if (t.turn !== me || t.net >= 0 || t.inCheck()) continue
    const next = t.copy()
    if (i + 1 < pv.length && next.play(pv[i + 1])) continue
    const n = -t.net
    if (!reply.captured || i)
      return n < 2 ? null : [`${foe} answers with the ${answer}, and soon ${soon} down ${lost(n)}.`, i + 1]
    const victim = NAME[reply.captured]
    if (reply.to === m.to) return [`${foe}'s ${answer} simply takes ${my} ${victim}.`, 1]
    return n >= VALUE[reply.captured] && reply.captured !== 'p'
      ? [`${foe}'s ${answer} takes ${my} ${victim}, and the chance is gone.`, 1]
      : null
  }
  return null
}

/* puzzles: [{ id, fen, moves }], where you find every second move, or only the first `find` of them.
   yours: whether those are your own pieces
   -> { answers, weak }, the file and the solutions that the engine rates below another move */
export function buildAnswers(puzzles, cache, { find = Infinity, yours = true } = {}) {
  const fine = new Set()
  const bad = new Set()
  const found = {}
  const weak = []
  for (const { id, fen, moves } of puzzles) {
    const b = new Chess(fen)
    found[id] = []
    for (const [i, uci] of moves.entries()) {
      if (i % 2 && i < find * 2) {
        const rated = cache[epd(b)]
        const [own] = rated[uci]
        const best = Math.max(...Object.values(rated).map(([cp]) => cp))
        if (win(best) - win(own) > 2) weak.push(`${id} ${uci} ${own}, best ${best}`)
        const rows = new Map()
        for (const m of b.moves({ verbose: true })) {
          if (m.lan === uci || (m.promotion && m.promotion !== 'q') || m.san.endsWith('#')) continue
          const why = explain(new Chess(b.fen()), m, rated[m.lan], own, yours)
          if (!why) continue
          const [text, n] = why
          const good = /^(That mates|Good|That's good)/.test(text)
          ;(good ? fine : bad).add(text)
          const key = `${text}|${rated[m.lan][1].slice(0, n).join(' ')}`
          rows.set(key, [...(rows.get(key) ?? []), m.lan])
        }
        found[id].push(rows)
      }
      play(b, uci)
    }
  }
  const texts = [...[...fine].sort(), ...[...bad].sort()]
  const pack = rows =>
    [...rows].map(([key, list]) => [texts.indexOf(key.split('|')[0]), key.split('|')[1], list.join(' ')])
  for (const id of Object.keys(found)) found[id] = found[id].map(pack)
  return { answers: lines({ good: fine.size, texts, ...found }), weak }
}
