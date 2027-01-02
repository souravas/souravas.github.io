// One game of an exercise, without the page around it: where it starts, what
// the computer answers, when it is over and what a wrong move lets happen.
import { Chess } from '../practice/chess.js'
import { advise, faceToFace, inSquare, way } from './coach.js'
import { NONE, box, file, inCheck, newQueen, probe, rank, read, resist, squareOf, value, write } from './endings.js'
import { distance, near } from './solver.js'

const NAME = { q: 'queen', r: 'rook', b: 'bishop', p: 'pawn', k: 'king', n: 'knight' }
const r = (from, to) => from + Math.floor(Math.random() * (to - from + 1))

// Black only makes something other than a queen for the knight that forks king and queen.
const sensible = m =>
  !m.promotion ||
  m.promotion === 'q' ||
  (m.promotion === 'n' &&
    m.san.includes('+') &&
    read(m.after).white.some(
      ([, s]) => Math.abs((file(s) - file(squareOf(m.to))) * (rank(s) - rank(squareOf(m.to)))) === 2,
    ))

// White only makes queens, but a rook beside a bishop where the queen would be stalemate.
function promotions(moves) {
  const same = (a, b) => a.from === b.from && a.to === b.to
  const stale = moves.filter(
    m => m.promotion === 'q' && m.color === 'w' && /B/.test(m.before.split(' ')[0]) && new Chess(m.after).isStalemate(),
  )
  return moves.filter(m => (stale.some(queen => same(queen, m)) ? m.promotion === 'r' : sensible(m)))
}

// The legal moves, each with the position after it and what that is worth. A
// move that reaches the goal counts as 0, not as the mate that would follow.
export const optionsOf = game =>
  promotions(game.moves({ verbose: true })).map(m => {
    const pos = read(m.after)
    const o = { m, from: squareOf(m.from), to: squareOf(m.to), type: m.piece, pos }
    if (m.promotion && pos.turn === 'b') return { ...o, n: newQueen(pos) ? 0 : NONE }
    const n = value(pos)
    const won = m.captured && pos.white[0]?.[0] === 'q' && !pos.black.length && n !== NONE
    return { ...o, n: won ? 0 : n }
  })
const after = o => new Chess(o.m.after)
const repliesTo = o => optionsOf(after(o))

/* ---------- Starting positions ---------- */
const onBoard = s => s >= 0 && s < 64
function legal(pos) {
  const squares = [pos.wk, pos.bk, ...pos.white.map(([, s]) => s), ...pos.black.map(([, s]) => s)]
  if (!squares.every(onBoard) || new Set(squares).size < squares.length || near(pos.wk, pos.bk)) return false
  return pos.turn === 'b' || !inCheck(pos)
}

// What the next position should be: the answer, for a quiz, and the pawn's file, where that matters
export function choose(line, want = r(0, (line.choices?.length ?? 2) - 1)) {
  const files = (want && line.draws) || line.files || [0]
  return { want, f: files[r(0, files.length - 1)] }
}
// A position like that
export function deal(line, { f, want }) {
  if (line.cards) {
    const fitting = line.cards.filter(card => card.answer === want)
    return fitting[r(0, fitting.length - 1)]
  }
  for (let tries = 0; tries < 100_000; tries++) {
    const pos = line.make(r, f)
    if (!legal(pos)) continue
    const n = value(pos)
    // Listing the moves takes longest, and a drill never starts from the wrong result.
    if (!line.quiz && (line.side === 'w') === (n === NONE)) continue
    const moves = () => optionsOf(new Chess(write(pos)))
    if (line.quiz) {
      const asked = line.ask(pos, n, line.ask.length > 2 ? moves() : null)
      if (asked && asked.answer === want) return { fen: write(pos), ...asked }
    } else if (line.fits(pos, n, line.fits.length > 2 ? moves() : null)) return { fen: write(pos) }
  }
  throw new Error('No position for ' + line.id)
}

/* ---------- The computer's move ---------- */
function respond(line, game, seen) {
  const options = optionsOf(game)
  if (line.side === 'w') return resist(options)
  const pushes = options.filter(o => o.type === 'p')
  if (line.runs && pushes.length) return pushes.at(-1)
  // After two tries with the king it pushes, if the pawn isn't just lost, so the game gets somewhere.
  const tries = game
    .history({ verbose: true })
    .filter(m => m.color === 'w')
    .slice(-2)
  const stuck = tries.length === 2 && tries.every(m => m.piece !== 'p')
  const safe = stuck ? pushes.filter(o => !repliesTo(o).some(x => x.m.captured)) : []
  return probe(safe.length ? safe : options, seen, repliesTo)
}

/* ---------- The end ----------
   After any move: what was reached, or null while the game goes on.
   `moves` counts yours. */
const ENOUGH = 10 // moves of holding on that settle a draw
const SETTLED = 3 // moves in the corner that settle it against a bishop that can't guard it
function reached(line, o, moves, game) {
  const { pos } = o
  if (line.side === 'w') {
    if (pos.turn === 'w' || o.n === NONE) return null
    if (o.m.san.endsWith('#')) return 'Checkmate.'
    if (o.m.promotion)
      return pos.black.some(([t]) => t === 'q')
        ? 'Both sides have a new queen, but yours wins by force.'
        : o.m.promotion === 'r'
          ? 'A new rook, because a queen would have been stalemate. King and rook win too.'
          : near(pos.bk, o.to) && !near(pos.wk, o.to)
            ? 'The king has to take your new queen, and the other pawn wins for you.'
            : `A new queen. ${['decoy', 'bishop'].includes(line.ending) ? 'The rest is easy.' : 'The rest is king and queen against king.'}`
    if (o.m.captured)
      return line.ending === 'decoy'
        ? 'The decoy did its work. You have the pawn, and the last one walks home with your king beside it.'
        : 'The pawn is gone. The rest is king and queen against king.'
    return null
  }
  if (!pos.white.length) return 'The pawn is gone. Two bare kings are a draw.'
  if (!pos.white.some(([t]) => t === 'p'))
    return "The pawn is gone. A king and a bishop can't give mate, so it's a draw."
  if (!repliesTo(o).length)
    return pos.turn === 'b'
      ? "Stalemate. You have no move left and you're not in check, so the game is a draw."
      : "White's king is locked in and has no move left. Stalemate, so a draw."
  if (line.ending === 'bishop') {
    const corner = 56 + file(pos.white.find(([t]) => t === 'p')[1])
    const last = game
      .history({ verbose: true })
      .filter(m => m.color === 'b')
      .slice(-SETTLED)
    if (last.length === SETTLED && last.every(m => near(squareOf(m.to), corner)))
      return "You're in the corner, and the bishop can't attack it. Nobody can drive you out, so it's a draw."
  }
  return moves >= ENOUGH ? "White can't get through. That's a draw." : null
}

/* ---------- Wrong and slow moves ---------- */
const QUEENS = ['pawn', 'decoy', 'shoulder', 'bishop'] // endings where the goal is a new queen
const holds = (line, o) => (line.side === 'w') === (o.n !== NONE)

// The game goes on from a move that gave the result away. -> moves to show on the board
function carryOn(line, o, first, length) {
  const game = after(o)
  const method = line.ending === 'bishop' ? 'bishop' : 'pawn'
  const shown = []
  const seen = new Map()
  for (let next = first; next;) {
    shown.push(next.m.lan)
    game.move(next.m.san)
    if (shown.length >= length || next.m.promotion || game.isGameOver()) break
    const options = optionsOf(game)
    const pos = read(game.fen())
    if (line.side === 'b') next = pos.turn === 'w' ? advise(method, 'w', pos, options, {}).o : resist(options)
    else next = pos.turn === 'b' ? advise(method, 'b', pos, options, {}).o : probe(options, seen, repliesTo)
    if (next) seen.set(write(next.pos), (seen.get(write(next.pos)) ?? 0) + 1)
  }
  return shown
}

// What a move that gives the result away causes: { title, text, shown }, with the moves to show on the board
function explain(line, before, o) {
  const replies = repliesTo(o)
  const taken = replies.find(x => x.m.captured && x.m.captured !== 'p')
  const title =
    line.side === 'b'
      ? 'That loses the draw'
      : !replies.length
        ? 'Stalemate'
        : taken
          ? `That loses your ${NAME[taken.m.captured]}`
          : 'That lets the win go'
  return { title, ...cause(line, before, o, replies, taken) }
}
function cause(line, before, o, replies, taken) {
  const { pos } = o
  const pawn = pos.white.find(([t]) => t === 'p')?.[1]
  const queening = pawn === undefined ? 0 : 56 + file(pawn)
  const edge = file(queening) % 7 === 0

  if (line.ending === 'bishop' && replies.length) return wrongBishop(line, o, replies, taken, queening)
  if (line.side === 'b') {
    const { o: reply } = advise('pawn', 'w', pos, replies, {})
    const text = !inSquare(pos, pawn)
      ? "You're outside the square now. The pawn runs, and you can't catch it."
      : reply.type === 'k' && faceToFace(reply.pos) && rank(reply.to) > rank(pawn)
        ? "White's king faces yours with one square between, and you have to step aside. Then it walks through."
        : near(reply.pos.wk, queening)
          ? `White's king covers the ${edge ? 'corner' : 'queening square'} and shuts you out. The pawn walks in.`
          : reply.type === 'p'
            ? 'The pawn steps forward, and you have to give way.'
            : rank(reply.to) > rank(pawn)
              ? "White's king gets in front of its pawn and clears the way for it."
              : "White's king comes closer, and you have no good way to stop it."
    return { text, shown: carryOn(line, o, reply, 15) }
  }

  if (!replies.length)
    return {
      text: o.m.captured
        ? 'Taking it leaves the king without a move, and it is not in check. That makes the game a draw.'
        : "The king isn't in check, but it has no square left to go to. That makes the game a draw.",
      shown: [],
    }
  if (taken) {
    const piece = NAME[taken.m.captured]
    const left = before.white.length > 1
    return {
      text:
        taken.type === 'p'
          ? 'The pawn takes your queen and becomes one itself.'
          : line.ending === 'decoy'
            ? 'The king takes your new queen, and the win is gone.'
            : `The ${NAME[taken.type]} takes your ${piece}. ${left ? 'You could still win with the other piece, but it gets much harder.' : "You can't win with only a king."}`,
      shown: [taken.m.lan],
    }
  }
  const held = replies.filter(x => x.n === NONE)
  const queens = held.find(x => x.m.promotion === 'q')
  if (line.ending === 'queenpawn') {
    if (queens) return { text: 'Black gets a new queen, and the win is gone.', shown: [queens.m.lan] }
    const knight = held.find(x => x.m.promotion === 'n')
    if (knight) return { text: 'Black makes a knight with check, and it takes your queen next.', shown: [knight.m.lan] }
    return {
      text: "This gives Black the time it needs. The pawn is safe now, and you can't win it any more.",
      shown: [held[0].m.lan],
    }
  }
  if (line.ending === 'decoy') {
    const takes = held.find(x => x.m.captured)
    return takes
      ? { text: 'The king takes your pawn and gets back in time. The win is gone.', shown: [takes.m.lan] }
      : { text: 'Now the black king can handle both pawns, and the win is gone.', shown: [held[0].m.lan] }
  }
  const { o: reply } = advise('pawn', 'b', pos, replies, {})
  if (line.ending === 'shoulder' && !reply.m.captured)
    return {
      text:
        o.type === 'p'
          ? 'The pawn runs too early. The black king is inside its square, and nothing stands in the way, so it catches the pawn.'
          : 'That leaves the way open. The black king walks past yours and catches the pawn.',
      shown: carryOn(line, o, reply, 9),
    }
  const text = reply.m.captured
    ? 'The king takes your pawn. Two bare kings are a draw.'
    : faceToFace(reply.pos) && rank(reply.to) > rank(pos.wk) && !edge
      ? "Black's king faces yours with one square between, and now you have to give way. A draw."
      : edge && distance(reply.to, queening) <= 1
        ? 'The black king reaches the corner, and nobody can drive it out. A draw.'
        : reply.to === pawn + 8
          ? "Black stops right in front of the pawn, and your king can't drive it away any more. A draw."
          : distance(pos.wk, pawn) > 2
            ? 'The black king gets into the square and catches the pawn.'
            : file(reply.to) === file(pawn) && rank(reply.to) > rank(pawn)
              ? "Black's king gets back in front of the pawn in time. A draw."
              : "Black's king comes back in time, and you can't keep it out. A draw."
  return { text, shown: carryOn(line, o, reply, 9) }
}

function wrongBishop(line, o, replies, taken, corner) {
  if (line.side === 'b') {
    const { o: reply } = advise('bishop', 'w', o.pos, replies, {})
    const text = near(reply.pos.wk, corner)
      ? "White's king stands next to the corner and shuts you out. The pawn walks in."
      : reply.type === 'b'
        ? "White's bishop closes the way to the corner, and you can't get in any more."
        : reply.type === 'k'
          ? "White's king steps in your way, and you can't get to the corner any more."
          : 'The pawn runs, and you come too late for the corner.'
    return { text, shown: carryOn(line, o, reply, 15) }
  }
  if (taken) return { text: "The king takes your bishop, and the pawn alone can't win any more.", shown: [taken.m.lan] }
  const { o: reply } = advise('bishop', 'b', o.pos, replies, {})
  const text = reply.m.captured
    ? "The king takes your pawn. A king and a bishop can't give mate, so it's a draw."
    : near(reply.to, corner)
      ? "The black king gets to the corner, and your bishop can't drive it out. A draw."
      : 'Now the way to the corner is open. The black king gets there, and nobody can drive it out.'
  return { text, shown: carryOn(line, o, reply, 9) }
}

// A winning move that takes much longer than the best one, or null
function slower(line, before, options, o) {
  const best = Math.min(...options.map(x => x.n))
  if (line.side === 'b' || o.n === NONE || o.n - best < 4) return null
  const goal = { queenpawn: 'Winning the pawn' }[line.ending] ?? (QUEENS.includes(line.ending) ? 'Queening' : 'Mate')
  const count = best
    ? `${goal} now takes ${o.n / 2} more moves instead of ${best / 2}.`
    : `${goal} was there in one move. Now it takes ${o.n / 2} more.`
  if (goal !== 'Mate') return { title: 'Still winning, just slower', text: count }
  const [was, now] = [box(before).length, box(o.pos).length]
  return now > was + 3
    ? { title: 'The king gets out', text: `Its box grew from ${was} squares to ${now}. You're still winning. ${count}` }
    : { title: 'Still winning, just slower', text: count }
}

// "Black's king went up and left."
function describe(o, side) {
  const mover = o.pos.turn === 'b' ? 'w' : 'b'
  const who = mover === side ? 'Your' : mover === 'w' ? "White's" : "Black's"
  if (o.m.promotion) return `${who} pawn becomes a ${NAME[o.m.promotion]}.`
  const takes = o.m.captured ? ` and took the ${NAME[o.m.captured]}` : ''
  return `${who} ${NAME[o.type]} went ${way(o.from, o.to, side)}${takes}.`
}

/* ---------- Playing it ----------
   philidor.js has a game with the same methods for positions from a file. */
export class SolvedGame {
  constructor(line, fen) {
    Object.assign(this, { line, fen, game: new Chess(fen), memory: {}, seen: new Map(), moves: 0 })
    this.count()
  }
  get position() {
    return read(this.game.fen())
  }
  get mine() {
    return this.game.turn() === this.line.side
  }
  count() {
    const key = write(this.position)
    const times = (this.seen.get(key) ?? 0) + 1
    this.seen.set(key, times)
    // The coach may be going in circles. From here on it plays the fastest win.
    if (times > 1) this.memory.lost = true
  }
  options() {
    return (this.list ??= optionsOf(this.game))
  }
  // The move to teach, its step in the plan and why
  advise() {
    return (this.advice ??= advise(this.line.ending, this.line.side, this.position, this.options(), this.memory))
  }
  // -> { bad, title, text, shown } for a move that gives the result away, or { slow }, which may be null
  judge(o) {
    if (!holds(this.line, o)) return { bad: true, ...explain(this.line, this.position, o) }
    if (this.line.side === 'w') {
      if (this.seen.get(write(o.pos)) >= 2)
        return {
          bad: true,
          title: 'A draw by repetition',
          text: 'That is the same position for the third time. Try another way.',
          shown: [],
        }
      if (this.game.fen().split(' ')[4] >= 99)
        return {
          bad: true,
          title: 'A draw',
          text: 'Fifty moves have passed without a capture or a pawn move. Start again with a new position.',
          shown: [],
        }
    }
    return { slow: slower(this.line, this.position, this.options(), o) }
  }
  // Plays a move. -> { said, end }, with what happened in words and how the game ended, if it did
  play(o) {
    if (this.mine) this.moves++
    else this.memory.step = [file(o.to) - file(o.from), rank(o.to) - rank(o.from)]
    this.game.move(o.m.san)
    this.list = this.advice = null
    this.count()
    const again = this.line.side === 'b' && this.seen.get(write(o.pos)) >= 3
    const end =
      reached(this.line, o, this.moves, this.game) ??
      (again ? 'The same position three times. That makes it a draw.' : null)
    return { said: describe(o, this.line.side), end }
  }
  respond() {
    return respond(this.line, this.game, this.seen)
  }
  // The squares Black's king is shut in, for the mates
  box() {
    return this.position.white.every(([t]) => t !== 'p') && !this.position.black.length ? box(this.position) : []
  }
}
