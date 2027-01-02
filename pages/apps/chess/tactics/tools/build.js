/* Checks ../puzzles.js and builds ../answers.json: what the page says about wrong moves.

  node pages/apps/chess/tactics/tools/build.js                          after changing the texts below
  node pages/apps/chess/tactics/tools/build.js path/to/stockfish.exe    after adding or changing puzzles

Stockfish rates every legal move in every position where it is your turn. Its results are kept in
analysis.json, so only new positions are analysed. */
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { Chess } from '../../practice/chess.js'
import { MATE, Track, VALUE, analyse, epd, lines, play, readCache as read, win } from '../../practice/tools/engine.js'
import { THEMES } from '../puzzles.js'

const CACHE = resolve(import.meta.dirname, 'analysis.json')
const OUT = resolve(import.meta.dirname, '../answers.json')
export const readCache = () => read(CACHE)
const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }

/* ---------- Checking the puzzles ---------- */
// -> { problems, positions: epd -> fen for each position where it's your turn }
export function check() {
  const problems = []
  const positions = new Map()
  const ids = new Set()
  for (const { id: theme, look, lines: puzzles } of THEMES) {
    if (!look) problems.push(`${theme}: nothing to look for`)
    for (const { id, rating, fen, moves, why, kind } of puzzles) {
      const say = text => problems.push(`${theme} ${id}: ${text}`)
      if (ids.has(id)) say('used twice')
      ids.add(id)
      if (!(rating >= 550 && rating <= 1450)) say(`rated ${rating}`)
      if (!why || !/[.]$/.test(why)) say('no sentence on why it works')
      if (theme === 'mixed' && !THEMES.some(other => other.id === kind)) say(`no theme called ${kind}`)
      if (moves.length % 2) say('should end on your own move')
      const b = new Chess(fen)
      try {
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

/* ---------- Wrong moves ---------- */
const lost = n =>
  ({ 1: 'a pawn', 2: 'two pawns', 3: 'a piece', 4: 'a piece and a pawn', 5: 'a rook', 6: 'a rook and a pawn' })[n] ??
  (n <= 10 ? 'a queen' : 'far too much')

// -> [text, how many moves of the answer to show], or null for a move that only misses the chance
function explain(b, m, [cp, pv], best) {
  if (new Chess(m.after).isStalemate())
    return ["That's stalemate. The king has no move left and isn't in check, so it's a draw.", 0]
  if (best > MATE - 50 && cp > MATE - 50) return ['That mates too, only not as fast.', 0]
  if (cp >= 300 && win(best) - win(cp) < 3)
    return [
      best > MATE - 50 ? 'Good, but there is a checkmate here.' : "That's good too, but there is something stronger.",
      0,
    ]
  const me = b.turn()
  const foe = me === 'w' ? 'Black' : 'White'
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
      return n < 2 ? null : [`${foe} answers with the ${answer}, and soon you're down ${lost(n)}.`, i + 1]
    const victim = NAME[reply.captured]
    if (reply.to === m.to) return [`${foe}'s ${answer} simply takes your ${victim}.`, 1]
    return n >= VALUE[reply.captured] && reply.captured !== 'p'
      ? [`${foe}'s ${answer} takes your ${victim}, and the chance is gone.`, 1]
      : null
  }
  return null
}

/* answers.json holds { good, texts, id: [rows, ...] }, with an entry for each puzzle and the rows for each of your moves
   in turn. A row is [text number, the moves to show, the wrong moves it is about]. Texts before `good` are about moves that
   are fine, only not the best. A legal move that isn't listed just misses the chance. */
export function build(cache) {
  const fine = new Set()
  const bad = new Set()
  const puzzles = {}
  const weak = []
  for (const { id: theme, lines: list } of THEMES)
    for (const { id, fen, moves } of list) {
      const b = new Chess(fen)
      puzzles[id] = []
      for (const [i, uci] of moves.entries()) {
        if (i % 2) {
          const rated = cache[epd(b)]
          const [own] = rated[uci]
          const best = Math.max(...Object.values(rated).map(([cp]) => cp))
          if (win(best) - win(own) > 2) weak.push(`${theme} ${id} ${uci} ${own}, best ${best}`)
          const rows = new Map()
          for (const m of b.moves({ verbose: true })) {
            if (m.lan === uci || (m.promotion && m.promotion !== 'q') || m.san.endsWith('#')) continue
            const found = explain(new Chess(b.fen()), m, rated[m.lan], own)
            if (!found) continue
            const [text, n] = found
            const good = /^(That mates|Good|That's good)/.test(text)
            ;(good ? fine : bad).add(text)
            const key = `${text}|${rated[m.lan][1].slice(0, n).join(' ')}`
            rows.set(key, [...(rows.get(key) ?? []), m.lan])
          }
          puzzles[id].push(rows)
        }
        play(b, uci)
      }
    }
  const texts = [...[...fine].sort(), ...[...bad].sort()]
  const pack = rows =>
    [...rows].map(([key, list]) => [texts.indexOf(key.split('|')[0]), key.split('|')[1], list.join(' ')])
  for (const id of Object.keys(puzzles)) puzzles[id] = puzzles[id].map(pack)
  return { answers: lines({ good: fine.size, texts, ...puzzles }), weak }
}

if (import.meta.main) {
  const { problems, positions } = check()
  for (const p of problems) console.error('PROBLEM', p)
  if (problems.length) process.exit(1)
  const { answers, weak } = build(await analyse(positions, CACHE, process.argv[2], { depth: 10, moves: 6 }))
  for (const text of weak) console.log('WEAK', text)
  writeFileSync(OUT, answers)
  console.log(`wrote answers.json, ${Math.round(answers.length / 1024)} KB`)
}
