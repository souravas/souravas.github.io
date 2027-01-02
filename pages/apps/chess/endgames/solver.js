/* Works out the small endings completely, here in the browser, so any position
   can be played against an opponent that never goes wrong.

   It works backwards. Positions where White has reached the goal count as 0
   moves away. From those it finds the positions one move earlier, then the ones
   before them, until nothing new turns up. Whatever is left, White can't win.
   tools/verify.py compares all of it with the Syzygy tablebases.

   Squares are 0 to 63, from a1 = 0 and b1 = 1 to h8 = 63. White is always the
   side trying to win. There are millions of positions, so they are handled 64
   at a time: two 32-bit numbers hold a bit for each square one of White's
   pieces can stand on, and an entry of a table is where all the others are.
   The solvers are generators that pause often, so the page stays responsive.

   Each returns a function that says how many half-moves are left until the
   goal, or NONE when White can't force it. */
export const NONE = 255

/* ---------- The board ---------- */
const DIR = new Uint8Array(4096) // the way from one square to another, 1 to 9, or 0 if a queen can't go there
const DIST = new Uint8Array(4096) // in king moves
const NEAR = Array.from({ length: 64 }, () => []) // a king's moves
const RAYS = Array.from({ length: 64 }, () => []) // a queen's moves, line by line
for (let a = 0; a < 64; a++) {
  for (let b = 0; b < 64; b++) {
    const x = (b & 7) - (a & 7)
    const y = (b >> 3) - (a >> 3)
    DIST[a * 64 + b] = Math.max(Math.abs(x), Math.abs(y))
    if (a !== b && (!x || !y || Math.abs(x) === Math.abs(y)))
      DIR[a * 64 + b] = (Math.sign(y) + 1) * 3 + Math.sign(x) + 2
    if (DIST[a * 64 + b] === 1) NEAR[a].push(b)
  }
  for (let d = 1; d <= 9; d++) {
    const squares = []
    for (let b = 0; b < 64; b++) if (DIR[a * 64 + b] === d) squares.push(b)
    squares.sort((p, q) => DIST[a * 64 + p] - DIST[a * 64 + q])
    if (squares.length) RAYS[a].push({ straight: d % 2 === 0, squares })
  }
}
export const distance = (a, b) => DIST[a * 64 + b]
export const near = (a, b) => DIST[a * 64 + b] <= 1
export const neighbors = a => NEAR[a]

// Does a queen ('q'), rook ('r') or bishop ('b') on `from` attack `to`, with other pieces on a and b (-1 for none)?
export function sees(type, from, to, a = -1, b = -1) {
  const d = DIR[from * 64 + to]
  if (!d || (type === 'r' && d % 2) || (type === 'b' && d % 2 === 0)) return false
  const far = DIST[from * 64 + to]
  if (a >= 0 && DIR[from * 64 + a] === d && DIST[from * 64 + a] < far) return false
  return !(b >= 0 && DIR[from * 64 + b] === d && DIST[from * 64 + b] < far)
}

/* ---------- Sets of squares ---------- */
const high = s => (s > 31 ? 1 : 0)
const bitIn = (half, s) => (s >= 0 && s < 64 && high(s) === half ? 1 << s : 0)
const pairs = n => new Uint32Array(n * 2)
const LINE = { q: pairs(64), r: pairs(64) } // where a piece could go on an empty board
const BEYOND = pairs(64 * 65) // [a][b]: b and the squares behind it, seen from a. b = 64 stands for no piece.
const BETWEEN = pairs(64 * 65) // [a][b]: the squares between them
const AROUND = pairs(64) // a king's moves
const KNIGHT = pairs(64)
for (let a = 0; a < 64; a++) {
  for (const b of NEAR[a]) AROUND[a * 2 + high(b)] |= 1 << b
  for (let b = 0; b < 64; b++)
    if (Math.abs(((a & 7) - (b & 7)) * ((a >> 3) - (b >> 3))) === 2) KNIGHT[a * 2 + high(b)] |= 1 << b
  for (const { straight, squares } of RAYS[a]) {
    const all = [0, 0]
    for (const [i, b] of squares.entries()) {
      const at = (a * 65 + b) * 2
      BETWEEN[at] = all[0]
      BETWEEN[at + 1] = all[1]
      for (const c of squares.slice(i)) BEYOND[at + high(c)] |= 1 << c
      all[high(b)] |= 1 << b
    }
    for (const half of [0, 1]) {
      LINE.q[a * 2 + half] |= all[half]
      if (straight) LINE.r[a * 2 + half] |= all[half]
    }
  }
}
// The squares a piece on s reaches, with others on a, b and c
const view = (type, half, s, a, b, c = 64) =>
  LINE[type][s * 2 + half] &
  ~BEYOND[(s * 65 + a) * 2 + half] &
  ~BEYOND[(s * 65 + b) * 2 + half] &
  ~BEYOND[(s * 65 + c) * 2 + half]
const between = (half, a, b) => BETWEEN[(a * 65 + b) * 2 + half]

// The half-moves at which a position was found: White's turn at odd numbers, Black's at even ones.
function lookup(white, black) {
  return (turn, i, s) => {
    const n = (turn === 'w' ? white : black).findIndex(set => (set[i * 2 + high(s)] >>> (s & 31)) & 1)
    return n < 0 ? NONE : turn === 'w' ? n * 2 + 1 : n * 2
  }
}

/* ---------- A queen or rook, with one more piece on the board ----------
   The goal is mate, or winning Black's last piece. Losing one of White's own
   counts as not winning.
     mine: White's other piece, 'q' or 'r'
     foe:  Black's piece, 'q' or 'p'. A pawn stands on the square `pawn`, and
           `next` is the ending after its next step, solved: the pawn one
           square on, or queen against queen.
     lone: the solved queen against king, needed with a foe */
const quarter = s => ((s & 7) > 3 ? 7 : 0) ^ (s >> 3 > 3 ? 56 : 0)
// Turn 32 squares round: left to right, or the rows upside down.
const mirror = x => {
  x = ((x >>> 1) & 0x55555555) | ((x & 0x55555555) << 1)
  x = ((x >>> 2) & 0x33333333) | ((x & 0x33333333) << 2)
  return ((x >>> 4) & 0x0f0f0f0f) | ((x & 0x0f0f0f0f) << 4)
}
const upend = x => (x << 24) | ((x & 0xff00) << 8) | ((x >>> 8) & 0xff00) | (x >>> 24)

export function* solveHeavy(type, { mine, foe, pawn, next, lone } = {}) {
  // An entry: Black's king, White's king and the third piece (64 when there is none).
  // Without pawns the board looks the same turned round, so the king is kept in the a1 quarter.
  const fixed = foe === 'p'
  const turnOf = fixed ? () => 0 : quarter
  const kings = fixed ? [...NEAR.keys()] : [0, 1, 2, 3, 8, 9, 10, 11, 16, 17, 18, 19, 24, 25, 26, 27]
  const row = new Map(kings.map((s, i) => [s, i]))
  const third = fixed ? [pawn] : mine || foe ? [...NEAR.keys()] : [64]
  const spots = third.length
  const entry = (k, wk, p) => (k * 64 + wk) * spots + (spots > 1 ? p : 0)
  const total = kings.length * 64 * spots
  const covered = pairs(total * 8) // for each step of Black's king, where the piece stops it
  const legal = pairs(total) // White to move
  const open = pairs(total) // Black to move, and not known to be lost or safe
  const checked = pairs(total)
  const won = pairs(total)
  const prize = pairs(total) // White takes the last piece
  const white = []
  const black = []
  const places = []
  for (const [k, bk] of kings.entries())
    for (let wk = 0; wk < 64; wk++)
      if (!near(wk, bk)) for (const p of third) if (p !== bk && p !== wk) places.push([entry(k, wk, p), bk, wk, p])

  let work = 0
  for (const [e, bk, wk, p] of places) {
    for (let half = 0; half < 2; half++) {
      const at = e * 2 + half
      const all = ~(bitIn(half, bk) | bitIn(half, wk) | bitIn(half, p))
      let escapes = 0
      for (const [n, t] of NEAR[bk].entries()) {
        let cover = -1
        if (t === p && mine) {
          if (!near(t, wk)) escapes |= ~(cover = view(type, half, t, wk, 64))
        } else if (t !== p && !near(t, wk)) {
          cover = view(type, half, t, wk, p)
          if (mine && sees(mine, p, t, wk)) cover |= ~between(half, p, t)
          else escapes |= bitIn(half, t)
        }
        covered[(e * 8 + n) * 2 + half] = cover
      }
      const check = view(type, half, bk, wk, p) | (mine && sees(mine, p, bk, wk) ? ~between(half, p, bk) : 0)
      let stands = all // White's king isn't left in check
      if (foe === 'q') {
        escapes |= view('q', half, p, wk, bk)
        if (sees('q', p, wk, bk)) stands &= between(half, p, wk)
      } else if (fixed) {
        for (const t of [p - 9, p - 7]) {
          if (!near(t, p)) continue // the edge of the board
          escapes |= bitIn(half, t)
          if (t === wk) stands = 0
        }
        // A new knight that forks king and queen
        const fork = half => KNIGHT[(p - 8) * 2 + half]
        if (p < 16 && fork(high(wk)) & (1 << wk) && p - 8 !== bk)
          escapes |= fork(half) & ~next.after(bk, wk, p - 8, half, 0)
      }
      checked[at] = check
      legal[at] = all & ~check
      open[at] = stands & ~escapes
      if (foe) {
        if (lone('b', bk, wk, p) !== NONE) prize[at] = view(type, half, p, wk, bk)
        if (near(wk, p) && !near(bk, p))
          for (let q = half * 32; q < half * 32 + 32; q++) if (lone('b', bk, p, q) !== NONE) prize[at] |= 1 << q
        prize[at] &= legal[at]
      }
    }
    if (++work % 512 === 0) yield
  }

  // Leaves in open[e] the positions whose every move leads to a won one, and returns them.
  function cornered(e, bk, wk, p, half, level) {
    let set = open[e * 2 + half]
    for (let n = 0; n < NEAR[bk].length && set; n++) {
      const turn = turnOf(NEAR[bk][n])
      const i = entry(row.get(NEAR[bk][n] ^ turn), wk ^ turn, p ^ turn) * 2
      let wins = won[i + (turn & 56 ? 1 - half : half)]
      if (turn & 56) wins = upend(wins)
      if (turn & 7) wins = mirror(wins)
      set &= wins | covered[(e * 8 + n) * 2 + half]
    }
    if (foe === 'q')
      for (const { squares } of RAYS[p])
        for (const t of squares) {
          if (!set || t === wk || t === bk) break
          const i = entry(e >> 12, wk, t) * 2 + half
          set &= won[i] | ~legal[i] | between(half, p, t) | bitIn(half, t)
        }
    const t = pawn - 8
    if (fixed && set && t !== wk && t !== bk) set &= next.after(bk, wk, t, half, level) | bitIn(half, t)
    return set
  }

  let lost = pairs(total)
  for (const [e, bk, wk, p] of places) {
    for (let half = 0; half < 2; half++) {
      const at = e * 2 + half
      const stuck = cornered(e, bk, wk, p, half, 0)
      lost[at] = stuck & checked[at] // mate, and the rest is stalemate
      open[at] &= ~stuck
    }
    if (++work % 512 === 0) yield
  }
  black.push(lost)

  for (let found = true; found || (fixed && white.length < next.levels);) {
    const wins = pairs(total)
    for (const [e, bk, wk, p] of places) {
      const at = e * 2
      let lo = white.length ? 0 : prize[at]
      let hi = white.length ? 0 : prize[at + 1]
      for (const to of NEAR[wk]) {
        const i = (e + (to - wk) * spots) * 2
        lo |= lost[i]
        hi |= lost[i + 1]
      }
      if (mine)
        for (const { straight, squares } of RAYS[p]) {
          if (mine === 'r' && !straight) continue
          for (const to of squares) {
            if (to === wk || to === bk) break
            const i = (e + to - p) * 2
            lo |= lost[i] & ~between(0, p, to)
            hi |= lost[i + 1] & ~between(1, p, to)
          }
        }
      for (let half = 0; half < 2; half++)
        for (let set = lost[at + half]; set; set &= set - 1) {
          const to = half * 32 + 31 - Math.clz32(set & -set)
          lo |= view(type, 0, to, wk, p, bk)
          hi |= view(type, 1, to, wk, p, bk)
        }
      won[at] |= wins[at] = lo & legal[at] & ~won[at]
      won[at + 1] |= wins[at + 1] = hi & legal[at + 1] & ~won[at + 1]
      if (++work % 1024 === 0) yield
    }
    white.push(wins)
    lost = pairs(total)
    found = false
    for (const [e, bk, wk, p] of places) {
      for (let half = 0; half < 2; half++) {
        const set = cornered(e, bk, wk, p, half, white.length)
        if (!set) continue
        found = true
        lost[e * 2 + half] = set
        open[e * 2 + half] &= ~set
      }
      if (++work % 1024 === 0) yield
    }
    black.push(lost)
  }

  const find = lookup(white, black)
  // q: the square of `type`, p: the third piece
  const probe = (turn, bk, wk, q, p = 64) => {
    const round = turnOf(bk)
    return find(turn, entry(row.get(bk ^ round), wk ^ round, p ^ round), q ^ round)
  }
  // For a pawn that has just stepped here: the positions won within `level` moves, or illegal
  const upTo = []
  for (const set of foe ? white : []) upTo.push(set.map((x, i) => x | (upTo.at(-1)?.[i] ?? 0)))
  probe.levels = upTo.length
  probe.sets = [white, black]
  probe.after = (bk, wk, p, half, level) => {
    const round = turnOf(bk)
    const i = entry(row.get(bk ^ round), wk ^ round, p ^ round) * 2 + (round & 56 ? 1 - half : half)
    let set = ~legal[i] | (level ? upTo[Math.min(level, upTo.length) - 1][i] : 0)
    if (round & 56) set = upend(set)
    return round & 7 ? mirror(set) : set
  }
  return probe
}

/* ---------- Kings and pawns, and a bishop ----------
   The goal is a new queen that can't be taken. Here the bits are the squares
   of White's king, and an entry is the pawns with Black's king.
     pawns:  every arrangement to solve, as [White's, Black's]. One that can be
             reached but isn't in the list counts as not winning. White may
             have a bishop too, whose square comes third. Then Black has no
             pawns, because the bishop never takes one here.
     queens: whether White's new queen wins, from Black's king, White's king,
             the queen's square and the rest of the arrangement
     rivals: the same after Black made a queen first, with White to move */
const keyOf = ([mine, theirs, bishop = '']) =>
  [mine, theirs].map(side => side.toSorted((a, b) => a - b).join()).join('/') + `/${bishop}`
const without = (list, s) => list.filter(t => t !== s)

export function* solvePawns(pawns, queens, rivals) {
  const numbers = new Map(pawns.map((p, i) => [keyOf(p), i]))
  const total = pawns.length * 64
  const legal = pairs(total)
  const open = pairs(total)
  const checked = pairs(total)
  const won = pairs(total)
  const prize = pairs(total)
  const white = []
  const black = []
  const places = [] // [entry, White's moves, Black's moves]
  for (const [n, [mine, theirs, bishop = -1]] of pawns.entries()) {
    const taken = new Set([...mine, ...theirs])
    // Where White's king leaves the bishop's line to a square open. Black's king doesn't block it: it moves along it.
    const clear = (half, t) =>
      bishop >= 0 && sees('b', bishop, t) && !mine.some(s => s !== t && !sees('b', bishop, t, s))
        ? ~between(half, bishop, t)
        : 0
    const guarded = new Set(mine.flatMap(s => [s + 7, s + 9].filter(t => near(t, s))))
    const hit = theirs.flatMap(s => [s - 9, s - 7].filter(t => near(t, s)))
    const number = (a, b, c = bishop < 0 ? undefined : bishop) => numbers.get(keyOf([a, b, c])) ?? -1
    if (bishop >= 0) taken.add(bishop)
    for (let bk = 0; bk < 64; bk++) {
      if (taken.has(bk)) continue
      const e = n * 64 + bk
      const empty = s => !taken.has(s) && s !== bk
      const ours = [] // pushes, captures and queens that get taken: the entry after it, and what it depends on
      const replies = [] // the entry after it or -1, and the squares where White's king prevents it
      const check = half => (guarded.has(bk) ? -1 : clear(half, bk))
      for (const s of mine) {
        if (!empty(s + 8)) continue
        if (s >= 48) {
          const rest = [without(mine, s), theirs, bishop]
          const exposed = near(bk, s + 8)
          const safe = wk => near(wk, s + 8) || (clear(high(wk), s + 8) >>> (wk & 31)) & 1
          for (let wk = 0; wk < 64; wk++)
            if (empty(wk) && wk !== s + 8 && !near(wk, bk) && (!exposed || safe(wk)) && queens(bk, wk, s + 8, rest))
              prize[e * 2 + high(wk)] |= 1 << wk
          // Giving the queen away can win too, when the king comes too late for the other pawn.
          const left = number(without(mine, s), theirs)
          if (exposed && left >= 0) ours.push({ e: left * 64 + s + 8, lures: s + 8 })
          continue
        }
        for (const t of s < 16 && empty(s + 16) ? [s + 8, s + 16] : [s + 8]) {
          const after = number([...without(mine, s), t], theirs)
          const path = half => bitIn(half, s + 8) | bitIn(half, t)
          if (after >= 0) ours.push({ e: after * 64 + bk, path: [path(0), path(1)] })
        }
      }
      for (const s of theirs) {
        const after = number(mine, without(theirs, s))
        if (after >= 0) ours.push({ e: after * 64 + bk, takes: s })
      }
      for (const { straight, squares } of bishop < 0 ? [] : RAYS[bishop]) {
        for (const t of straight ? [] : squares) {
          if (!empty(t)) break
          const path = half => between(half, bishop, t) | bitIn(half, t)
          ours.push({ e: number(mine, theirs, t) * 64 + bk, path: [path(0), path(1)] })
        }
      }
      for (const t of NEAR[bk]) {
        if (guarded.has(t) || theirs.includes(t)) continue
        const after = mine.includes(t) ? number(without(mine, t), theirs) : t === bishop ? number(mine, theirs, '') : n
        const stop = half => AROUND[t * 2 + half] | bitIn(half, t) | (t === bishop ? 0 : clear(half, t))
        replies.push({ e: after < 0 ? -1 : after * 64 + t, stop: [stop(0), stop(1)] })
      }
      for (const s of guarded.has(bk) ? [] : theirs) {
        if (!empty(s - 8)) continue
        for (const t of s >= 48 && empty(s - 16) ? [s - 8, s - 16] : [s - 8]) {
          const after = t < 8 ? -1 : number(mine, [...without(theirs, s), t])
          const stop = half => bitIn(half, s - 8) | bitIn(half, t)
          const late = [0, 0] // where White's king wins even so
          for (let wk = 0; t < 8 && wk < 64; wk++)
            if (empty(wk) && wk !== t && !near(wk, bk) && rivals(bk, wk, t, mine)) late[high(wk)] |= 1 << wk
          replies.push({ e: after < 0 ? -1 : after * 64 + bk, stop: [stop(0) | late[0], stop(1) | late[1]] })
        }
      }
      for (let half = 0; half < 2; half++) {
        let free = ~AROUND[bk * 2 + half] & ~bitIn(half, bk)
        for (const s of taken) free &= ~bitIn(half, s)
        legal[e * 2 + half] = free & ~check(half)
        for (const s of hit) free &= ~bitIn(half, s)
        open[e * 2 + half] = free
        checked[e * 2 + half] = check(half)
      }
      places.push({ e, ours, replies })
    }
    yield
  }

  const cornered = (place, half) => {
    let set = open[place.e * 2 + half]
    for (const { e, stop } of place.replies) set &= (e < 0 ? 0 : won[e * 2 + half]) | stop[half]
    return set
  }
  let lost = pairs(total)
  for (const place of places)
    for (let half = 0; half < 2; half++) {
      const at = place.e * 2 + half
      const stuck = cornered(place, half)
      lost[at] = stuck & checked[at]
      open[at] &= ~stuck
    }
  black.push(lost)
  let work = 0
  for (let found = true; found;) {
    const wins = pairs(total)
    for (const { e, ours } of places) {
      const set = white.length ? [0, 0] : [prize[e * 2], prize[e * 2 + 1]]
      for (let half = 0; half < 2; half++)
        for (let from = lost[e * 2 + half]; from; from &= from - 1) {
          const s = half * 32 + 31 - Math.clz32(from & -from)
          set[0] |= AROUND[s * 2]
          set[1] |= AROUND[s * 2 + 1]
        }
      for (const { e: to, path, takes: s, lures } of ours)
        for (let half = 0; half < 2; half++) {
          if (lures) set[half] |= won[to * 2 + half] & ~AROUND[lures * 2 + half]
          else if (path) set[half] |= lost[to * 2 + half] & ~path[half]
          else if ((lost[to * 2 + high(s)] >>> (s & 31)) & 1) set[half] |= AROUND[s * 2 + half]
        }
      for (let half = 0; half < 2; half++) {
        const at = e * 2 + half
        won[at] |= wins[at] = set[half] & legal[at] & ~won[at]
      }
      if (++work % 1024 === 0) yield
    }
    white.push(wins)
    lost = pairs(total)
    found = false
    for (const place of places)
      for (let half = 0; half < 2; half++) {
        const set = cornered(place, half)
        if (!set) continue
        found = true
        lost[place.e * 2 + half] = set
        open[place.e * 2 + half] &= ~set
      }
    black.push(lost)
  }

  const find = lookup(white, black)
  const probe = (turn, bk, wk, mine, theirs = [], bishop = undefined) => {
    const n = numbers.get(keyOf([mine, theirs, bishop]))
    return n === undefined ? NONE : find(turn, n * 64 + bk, wk)
  }
  Object.assign(probe, { pawns, sets: [white, black] })
  return probe
}
