/* Writes out what the solver found, for verify.py to compare with Syzygy.

  node pages/apps/chess/endgames/tools/tables.js <empty folder>

<name>.bin      a queen or rook ending: for White and then Black to move, each
                square of Black's king, White's king, the first piece and the
                third piece, the half-moves left
<name>.jsonl    a pawn ending: the same for the two kings, one line for each
                arrangement of the pawns and the bishop, if there is one
decoy.jsonl     every position the decoy exercises can lead to, with what the
                page says about it
trades.json     the rook endings of trades.js, with their answers and moves */
import { createHash } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { Chess } from '../../practice/chess.js'
import { NONE, TABLES, inCheck, prepare, read, table, value, write } from '../endings.js'
import { optionsOf } from '../game.js'
import { LESSONS } from '../lessons.js'
import { near } from '../solver.js'
import { TRADES } from '../trades.js'

const squares = Array.from({ length: 64 }, (_, i) => i)

// A short name for everything in a table, to notice when it changes
export function fingerprint(name) {
  const hash = createHash('sha256')
  for (const side of table(name).sets) for (const set of side) hash.update(set)
  return hash.digest('hex').slice(0, 16)
}
// The same for trades.js
export const tradesPrint = () =>
  createHash('sha256')
    .update(JSON.stringify(TRADES.map(({ fen, answer, shown }) => [fen, answer, shown])))
    .digest('hex')
    .slice(0, 16)
export function solveAll() {
  for (const name of TABLES) for (const _ of prepare(name));
  return TABLES
}

// Where White's decoy games can go: from every start, all of White's winning moves and every answer the page may give
function decoyGames() {
  const starts = LESSONS.find(op => op.id === 'decoy').lines
  const found = new Map() // positions after a move of White's -> does the page call it won
  const seen = new Set()
  const todo = []
  for (const f of [4, 5, 6])
    for (const r of [1, 2, 3, 4])
      for (const wk of squares)
        for (const bk of squares) {
          const pos = {
            turn: 'w',
            wk,
            bk,
            white: [
              ['p', r * 8],
              ['p', 24 + f],
            ],
            black: [['p', 32 + f]],
          }
          if (new Set([wk, bk, r * 8, 24 + f, 32 + f]).size < 5 || near(wk, bk) || inCheck(pos)) continue
          const n = value(pos)
          const moves = () => optionsOf(new Chess(write(pos)))
          if (starts.some(line => line.fits(pos, n, line.fits.length > 2 ? moves() : null))) todo.push(write(pos))
        }
  const count = todo.length
  for (let fen; (fen = todo.pop());) {
    if (seen.has(fen)) continue
    seen.add(fen)
    for (const o of optionsOf(new Chess(fen))) {
      found.set(o.m.after, o.n !== NONE)
      if (o.n === NONE || o.m.promotion || o.m.captured) continue
      const replies = optionsOf(new Chess(o.m.after))
      const longest = Math.max(...replies.map(reply => reply.n))
      for (const reply of replies) if (reply.n === longest) todo.push(write(read(reply.m.after)))
    }
  }
  return { count, found }
}

if (import.meta.main) {
  const folder = resolve(process.argv[2])
  const names = solveAll()
  for (const name of names) {
    const probe = table(name)
    if (probe.pawns) {
      const lines = probe.pawns.map(([white, black, bishop]) => {
        const all = Buffer.alloc(2 * 4096)
        let i = 0
        for (const turn of 'wb')
          for (const bk of squares)
            for (const wk of squares) all[i++] = near(bk, wk) ? NONE : probe(turn, bk, wk, white, black, bishop)
        return JSON.stringify({ white, black, bishop, n: all.toString('base64') })
      })
      writeFileSync(resolve(folder, `${name}.jsonl`), lines.join('\n') + '\n')
      continue
    }
    const thirds = name.startsWith('qp')
      ? [(name.endsWith('far') ? 16 : 8) + +name[2]]
      : name.length > 1
        ? squares
        : [64]
    const all = new Uint8Array(2 * 64 ** 3 * thirds.length)
    let i = 0
    for (const turn of 'wb')
      for (const bk of squares)
        for (const wk of squares)
          for (const q of squares) for (const p of thirds) all[i++] = near(bk, wk) ? NONE : probe(turn, bk, wk, q, p)
    writeFileSync(resolve(folder, `${name}.bin`), all)
  }
  const { count, found } = decoyGames()
  writeFileSync(resolve(folder, 'decoy.jsonl'), [...found].map(x => JSON.stringify(x)).join('\n') + '\n')
  writeFileSync(
    resolve(folder, 'tables.json'),
    JSON.stringify({ starts: count, fingerprints: Object.fromEntries(names.map(n => [n, fingerprint(n)])) }),
  )
  writeFileSync(resolve(folder, 'trades.json'), JSON.stringify({ print: tradesPrint(), trades: TRADES }))
}
