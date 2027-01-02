/* Picks positions for ../positions.js from the Lichess puzzle database.

  node pages/apps/chess/pawns/tools/pick.js <lichess_db_puzzle.csv.zst> <stockfish.exe> <output.js>

The database is at https://database.lichess.org/#puzzles, free to reuse under CC0. Keep it out of the repository. Only the
positions are used, from real games. ../structure.js decides which ones have exactly one answer, and Stockfish leaves out
the pawn breaks that are bad moves. It writes more than the page needs, to choose from. */
import { createReadStream, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { createZstdDecompress } from 'node:zlib'
import { Chess } from '../../practice/chess.js'
import { analyse, epd, win } from '../../practice/tools/engine.js'
import {
  almostBackward,
  backward,
  breaks,
  chasers,
  doubled,
  guardsOf,
  isolated,
  islands,
  other,
  outposts,
  passed,
  pawns,
  pushes,
  row,
} from '../structure.js'

const ENOUGH = 1500 // of each kind, to choose from
const SPARE = 24
const TRIED = 1200 // pawn breaks to ask Stockfish about, because few of them are good moves
const file = s => s[0]

// The same random numbers every time
let seed = 7
const random = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648
  return seed / 2147483648
}
const shuffled = list =>
  list
    .map(x => [random(), x])
    .sort((a, b) => a[0] - b[0])
    .map(([, x]) => x)

/* ---------- What makes a good question ----------
   -> what to tell apart when choosing, or null when the position doesn't fit. side: whose pawns it is about */
const only = list => (list.length === 1 ? list[0] : null)
const KINDS = {
  isolated(fen, side) {
    const p = only(isolated(fen, side))
    return p && !passed(fen, side).includes(p) ? file(p) : null
  },
  backward(fen, side) {
    const p = only(backward(fen, side))
    if (!p || almostBackward(fen, side).length) return null
    // A target: nothing of theirs stands in front of it on the file.
    const open = !pawns(fen)[other(side)].some(q => file(q) === file(p) && row(side, q) > row(side, p))
    return open ? file(p) : null
  },
  doubled(fen, side) {
    const pair = doubled(fen, side)
    if (pair.length !== 2 || pair.some(p => passed(fen, side).includes(p))) return null
    return isolated(fen, side).includes(pair[0]) ? 'alone' : 'in a group'
  },
  islands(fen, side) {
    const [mine, theirs] = [islands(fen, side).length, islands(fen, other(side)).length]
    return mine !== theirs && pawns(fen)[side].length > 3 ? mine : null
  },
  passed(fen, side) {
    const p = only(passed(fen, side))
    return p && row(side, p) >= 4 && row(side, p) <= 6 ? row(side, p) : null
  },
  outpost(fen, side) {
    if (side !== fen.split(' ')[1]) return null
    const s = only(outposts(fen, side))
    const b = new Chess(fen)
    if (!s || 'ah'.includes(file(s)) || b.get(s) || !b.findPiece({ type: 'n', color: side }).length) return null
    // Another square looks like one, but a pawn can still come and attack it.
    const rows = side === 'w' ? '56' : '43'
    const almost = [...'abcdefgh']
      .flatMap(f => [...rows].map(r => f + r))
      .some(t => !b.get(t) && guardsOf(fen, side, t).length && chasers(fen, side, t).length)
    return almost ? file(s) : null
  },
  break(fen, side) {
    if (side !== fen.split(' ')[1]) return null
    const found = only(breaks(fen))
    if (!found || pushes(fen).length < 6 || found.hits.length > 1) return null
    // Two steps beside an enemy pawn let it take in passing, which is a trade too.
    const passing = pushes(fen).some(
      ({ m }) =>
        Math.abs(m.from[1] - m.to[1]) === 2 &&
        pawns(fen)[other(side)].some(q => q[1] === m.to[1] && Math.abs(q.charCodeAt(0) - m.to.charCodeAt(0)) === 1),
    )
    return passing ? null : file(found.m.to)
  },
}

async function candidates(source) {
  const found = Object.fromEntries(Object.keys(KINDS).flatMap(kind => ['w', 'b'].map(side => [`${kind} ${side}`, []])))
  const lines = createInterface({ input: createReadStream(source).pipe(createZstdDecompress()) })
  for await (const line of lines) {
    const [id, fen] = line.split(',')
    if (id === 'PuzzleId' || random() > 0.1) continue
    const text = fen.split(' ')[0]
    const pieces = text.replace(/[^qrbn]/gi, '').length
    const count = text.replace(/[^p]/gi, '').length
    if (pieces < 5 || pieces > 13 || count < 9 || new Chess(fen).isCheck()) continue
    for (const [kind, fits] of Object.entries(KINDS))
      for (const side of ['w', 'b']) {
        const list = found[`${kind} ${side}`]
        if (list.length >= ENOUGH) continue
        const group = fits(fen, side)
        if (group !== null) list.push({ id, fen, side, group, men: pieces + count })
      }
    if (Object.values(found).every(list => list.length >= ENOUGH)) break
  }
  return found
}

// Half of them about your pawns and half about theirs, for either color, and as different as possible
const yours = ({ side, fen }) => side === fen.split(' ')[1]
const SORTS = [
  [x => x.group, 3],
  [yours, 1],
  [x => x.side, 1],
  [x => Math.round(x.men / 5), 1],
]
function choose(list, count) {
  const picked = []
  const left = shuffled(list).slice(0, 400)
  const repeats = x => SORTS.reduce((n, [key, weight]) => n + weight * picked.filter(y => key(y) === key(x)).length, 0)
  while (picked.length < count && left.length) {
    left.sort((x, y) => repeats(x) - repeats(y))
    picked.push(left.shift())
  }
  return picked.toSorted((x, y) => x.men - y.men)
}

if (import.meta.main) {
  const [source, exe, target] = process.argv.slice(2)
  const found = await candidates(source)
  const used = new Set()
  let out = ''
  for (const kind of Object.keys(KINDS)) {
    let list = [...found[`${kind} w`], ...found[`${kind} b`]].filter(x => !used.has(x.id))
    console.log(kind, list.length)
    if (kind === 'break') {
      // A break is only worth finding when it is a good move as well.
      const some = shuffled(list).slice(0, TRIED)
      const cache = await analyse(new Map(some.map(x => [epd(new Chess(x.fen)), x.fen])), target + '.json', exe, {
        depth: 11,
        moves: 2,
      })
      list = some.filter(({ fen }) => {
        const rated = cache[epd(new Chess(fen))]
        const own = rated[breaks(fen)[0].m.lan][0]
        return own > -120 && win(Math.max(...Object.values(rated).map(([cp]) => cp))) - win(own) < 4
      })
      console.log('good moves', list.length)
    }
    out += `\n// ${kind}\n`
    for (const { id, fen, side, group, men } of choose(list, SPARE)) {
      used.add(id)
      out += `position('${id}', '${fen}', '${yours({ side, fen }) ? 'yours' : 'theirs'}') // ${group} ${men}\n`
    }
  }
  writeFileSync(target, out)
}
