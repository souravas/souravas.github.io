// What the practice pages' build scripts share: Stockfish, its saved results, and counting material along a line.
import { spawn } from 'node:child_process'
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { createInterface } from 'node:readline'
import { Chess } from '../chess.js'

const DEPTH = 16
export const MATE = 10000
export const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }

export const play = (b, uci) => b.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
export const epd = b => b.fen().split(' ').slice(0, 4).join(' ')
// The chance to win, from 0 to 100
export const win = cp => 100 / (1 + 10 ** (-Math.max(-MATE, Math.min(MATE, cp)) / 400))

/* ── engine ──────────────────────────────────────────────── */

function startEngine(exe, depth, keep) {
  const child = spawn(exe),
    lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]()
  child.on('error', e => {
    console.error(`Can't run ${exe}: ${e.message}`)
    process.exit(1)
  })
  const send = s => child.stdin.write(s + '\n')
  const until = async (word, each) => {
    for (;;) {
      const { value, done } = await lines.next()
      if (done) throw new Error('Stockfish stopped unexpectedly')
      each?.(value)
      if (value.startsWith(word)) return
    }
  }
  return {
    async open() {
      send('uci')
      await until('uciok')
      send('setoption name Threads value 1')
      send('setoption name Hash value 128')
    },
    // -> { move: [score for the side to move, [the moves expected next]] }
    async rate(fen) {
      const out = {}
      send(`setoption name MultiPV value ${new Chess(fen).moves().length}`)
      send('ucinewgame')
      send(`position fen ${fen}`)
      send(`go depth ${depth}`)
      await until('bestmove', s => {
        const m = /^info depth \d+ .*?score (cp|mate) (-?\d+) (?!lowerbound|upperbound).*? pv (.+)/.exec(s)
        if (!m) return
        const n = +m[2],
          [first, ...rest] = m[3].trim().split(' ')
        out[first] = [m[1] === 'cp' ? n : n > 0 ? MATE - n : -MATE - n, rest.slice(0, keep)]
      })
      return out
    },
    close: () => send('quit'),
  }
}

export const readCache = file => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {})
// One line an entry, so new moves make a small diff.
export const lines = o =>
  `{\n${Object.entries(o)
    .map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`)
    .join(',\n')}\n}\n`

// Rates every legal move in `positions`, a map from epd to fen, and keeps the results in `file`. Only what isn't
// there yet is analysed.
export async function analyse(positions, file, exe, { depth = DEPTH, moves = 10 } = {}) {
  const cache = readCache(file)
  const todo = [...positions].filter(([key]) => !cache[key])
  console.log(`${positions.size} positions, ${todo.length} to analyse`)
  if (!todo.length) return cache
  if (!exe) {
    console.error('New positions need Stockfish. Add the path to stockfish.exe to the command.')
    process.exit(1)
  }
  const save = () => {
    writeFileSync(file + '.tmp', lines(cache))
    renameSync(file + '.tmp', file)
  }
  const total = todo.length
  let n = 0
  await Promise.all(
    Array.from({ length: Math.min(total, Math.max(1, availableParallelism() - 2)) }, async () => {
      const engine = startEngine(exe, depth, moves)
      await engine.open()
      for (let next; (next = todo.shift());) {
        cache[next[0]] = await engine.rate(next[1])
        // saved each time, so an interrupted run can pick up where it stopped
        try {
          save()
        } catch {
          // Something else has the file open for a moment. The next result saves this one too.
        }
        console.log(`  ${++n}/${total}`)
      }
      engine.close()
    }),
  )
  save()
  return cache
}

// Follows moves that are known to be legal and counts the material `me` has won or lost since the start.
// chess.js lists every legal move at each step, which is far slower.
export class Track {
  constructor(b, me) {
    Object.assign(this, {
      me,
      turn: b.turn(),
      net: 0,
      on: new Map(
        b
          .board()
          .flat()
          .filter(Boolean)
          .map(p => [p.square, p]),
      ),
    })
  }
  copy() {
    return Object.assign(Object.create(Track.prototype), this, { on: new Map(this.on) })
  }
  // -> the type of the captured piece, if any
  play(uci) {
    const { on } = this,
      from = uci.slice(0, 2),
      to = uci.slice(2, 4),
      piece = on.get(from)
    let at = to
    if (piece.type === 'p' && from[0] !== to[0] && !on.has(to)) at = to[0] + from[1] // en passant
    const taken = on.get(at)
    on.delete(at)
    on.delete(from)
    on.set(to, uci[4] ? { type: uci[4], color: piece.color } : piece)
    if (piece.type === 'k' && from[0] === 'e' && 'cg'.includes(to[0])) {
      // castling
      const [rook, next] = (to[0] === 'g' ? 'hf' : 'ad').split('').map(f => f + to[1])
      on.set(next, on.get(rook))
      on.delete(rook)
    }
    if (taken) this.net += VALUE[taken.type] * (taken.color === this.me ? -1 : 1)
    if (uci[4]) this.net += (VALUE[uci[4]] - 1) * (piece.color === this.me ? 1 : -1)
    this.turn = this.turn === 'w' ? 'b' : 'w'
    return taken?.type
  }
  inCheck() {
    const row = r =>
      [...'abcdefgh']
        .map(f => {
          const p = this.on.get(f + r)
          return p ? (p.color === 'w' ? p.type.toUpperCase() : p.type) : 1
        })
        .join('')
    return new Chess(`${[8, 7, 6, 5, 4, 3, 2, 1].map(row).join('/')} ${this.turn} - - 0 1`, {
      skipValidation: true,
    }).isCheck()
  }
}
