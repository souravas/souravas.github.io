/* The endings of /chess/endgames, based on chapters 4 and 13 of "How to Win at
Chess" (Levy Rozman). The page reads this file as it is.

Each lesson has a picture (`target`, with `marks` on it) and its `plan`, the
steps the coach counts on. `hold` has the steps for exercises that hold the draw.
Changed words need nothing else. An exercise under it
says which ending it is (see endings.js) and how to find a starting position:
  make     returns a position, from r(from, to) for random numbers and a file
  files    the pawn's files to choose from, counted from 0, if the ending is
           solved for one file at a time. The other half of the board is the
           same. `draws` are the files where a quiz can have a draw
  fits     says whether to keep it, given the position and its value: the
           half-moves White needs, or NONE when White can't win
  side     yours: 'w' tries to win, 'b' holds the draw
  rounds   how many positions in a row make one run
  runs     White only pushes the pawn
A `quiz` asks a question instead. `choices` are the buttons, and `told` says each
answer once it is out. `ask` turns a position into the answer's number with the
explanation and the squares to color, or null to try another one. It may add
`shown`, moves that the page can play on the board afterwards. With `cards` the
quiz takes its positions from a list instead of making them.

After changing make or fits, run npm test. It plays every exercise. */
import { NONE, box, file, rank, value } from './endings.js'
import { faceToFace, inSquare, shoulders } from './coach.js'
import { distance, near, neighbors } from './solver.js'
import { TRADES } from './trades.js'

export const LESSONS = []
const lesson = o => LESSONS.push({ marks: [], side: 'w', ...o, lines: [] })
const exercise = (id, name, when, o) => LESSONS.at(-1).lines.push({ id, name, when, side: 'w', rounds: 1, ...o })

const at = (f, r) => r * 8 + f
const wins = n => n !== NONE
const onEdge = s => file(s) % 7 === 0 || rank(s) % 7 === 0
// Kings anywhere, with these pieces
const anywhere =
  (...types) =>
  r => ({
    turn: 'w',
    wk: r(0, 63),
    bk: r(0, 63),
    white: types.map(type => [type, r(0, 63)]),
    black: [],
  })

// ───────────────────────── Basic checkmates ─────────────────────────

lesson({
  id: 'ladder',
  group: 'mates',
  name: 'Ladder mate',
  tag: 'Two heavy pieces take turns and push the king off the board.',
  target: '3k2R1/7R/8/8/8/8/8/4K3 b - - 0 1',
  marks: ['g8', 'h7'],
  target_note: 'How every ladder ends: one piece checks along the edge, the other guards the row next to it.',
  plan: [
    "One piece guards the line right behind the king, so it can't come back.",
    "The other one checks on the king's own line. It has to step back.",
    'Take turns until the king runs out of board.',
    "King next to your rook? Slide the rook to the far end of its line. Queens side by side on a diagonal protect each other, rooks don't.",
  ],
})
exercise('qq', 'Two queens', 'The easiest one. Just avoid stalemate', {
  ending: 'qq',
  core: true,
  make: anywhere('q', 'q'),
  fits: (pos, n) => wins(n) && n >= 5,
})
exercise('rr', 'Two rooks', 'The king can attack them, so keep them far away', {
  ending: 'rr',
  core: true,
  make: anywhere('r', 'r'),
  fits: (pos, n) => wins(n) && n >= 7,
})
exercise('qr', 'Queen and rook', 'The same ladder with one of each', {
  ending: 'qr',
  make: anywhere('q', 'r'),
  fits: (pos, n) => wins(n) && n >= 5,
})

lesson({
  id: 'queen',
  group: 'mates',
  name: 'King and queen',
  tag: 'Copy the king until it is stuck in the corner, then bring your own king.',
  target: '7k/8/8/6Q1/8/8/3K4/8 b - - 0 1',
  marks: ['h8', 'h7'],
  target_note: 'Time to stop copying. The king has two squares left, and your own king can walk over.',
  plan: [
    "Put the queen a knight's jump away from the king.",
    'Copy each step the king takes. Its box keeps shrinking.',
    'Stop when the king has two squares left. One step more is stalemate.',
    'Leave the queen there and walk your king over.',
    'Mate right next to the king, with your own king protecting the queen.',
  ],
})
exercise('corner', 'Finish it off', 'The king is stuck in the corner already. Mind the stalemate', {
  ending: 'queen',
  core: true,
  make: anywhere('q'),
  fits: (pos, n) => wins(n) && box(pos).length === 2 && distance(pos.wk, pos.bk) >= 4,
})
exercise('full', 'From anywhere', 'The whole mate, from a random position', {
  ending: 'queen',
  core: true,
  make: anywhere('q'),
  fits: (pos, n) => wins(n) && n >= 13 && box(pos).length > 8,
})

lesson({
  id: 'rook',
  group: 'mates',
  name: 'King and rook',
  tag: 'The rook cuts the king off, and your own king pushes it back.',
  target: '4k2R/8/4K3/8/8/8/8/8 b - - 0 1',
  marks: ['e8', 'e6', 'h8'],
  target_note: 'The mate to aim for: kings face to face, and the rook checks along the edge.',
  plan: [
    "Cut the king off with the rook, on a line it can't cross.",
    "Bring your king over, a knight's jump away from the other king.",
    'Kings face to face with one square between? Check, and the king has to go back a line.',
    'Would your king spoil it? Make a waiting move: slide the rook along its line.',
    'Rook attacked? Slide it to the far end of the same line.',
  ],
})
exercise('edge', 'The last steps', 'The king is on the edge. Mate in four moves or fewer', {
  ending: 'rook',
  core: true,
  rounds: 2,
  make: anywhere('r'),
  fits: (pos, n) => wins(n) && n >= 5 && n <= 7,
})
exercise('half', 'Push it back', 'The king is cut off. Now drive it to the edge', {
  ending: 'rook',
  core: true,
  make: anywhere('r'),
  fits: (pos, n) => wins(n) && n >= 13 && n <= 21 && box(pos).length <= 30 && !onEdge(pos.bk),
})
exercise('full', 'From anywhere', 'The whole mate, from a random position', {
  ending: 'rook',
  make: anywhere('r'),
  fits: (pos, n) => wins(n) && n >= 23,
})

// ─────────────────────── Theoretical endgames ───────────────────────

// The corner of the square is on the king's side of the pawn. A pawn that hasn't moved counts from one step up.
function square({ bk }, pawn) {
  const from = rank(pawn) === 1 ? pawn + 8 : pawn
  const side = file(bk) < file(pawn) ? -1 : 1
  const list = []
  for (let r = rank(from); r < 8; r++)
    for (let i = 0; i <= 7 - rank(from); i++) {
      const f = file(from) + i * side
      if (f >= 0 && f < 8) list.push(at(f, r))
    }
  return list
}
const white = o => ({ black: [], ...o })
const pawnAt = pos => pos.white[0][1]
// Black to move, a draw, and at least one way to lose it
const tricky = (pos, n, moves) => !wins(n) && moves.some(o => wins(o.n)) && moves.some(o => !wins(o.n))

lesson({
  id: 'square',
  group: 'theory',
  side: 'b',
  name: 'The square',
  tag: 'See at a glance whether the king can catch the pawn.',
  target: '8/8/8/1k6/6P1/8/8/K7 b - - 0 1',
  marks: ['g4', 'f4', 'e4', 'd4', 'c4', 'g5', 'g6', 'g7', 'g8', 'c5', 'c6', 'c7', 'c8', 'd8', 'e8', 'f8'],
  target_note:
    'The square reaches from the pawn to the last row, and just as far to the side. Black steps in and catches it.',
  plan: [
    'Draw a square from the pawn to its last row, as wide as it is tall. A king inside it catches the pawn.',
    'On its own turn, the king may be one step outside. It steps in.',
    "A pawn that hasn't moved can jump two squares, so start the square one row further.",
  ],
  hold: [
    'Step into the square, or stay inside it, on the way to the corner the pawn is heading for.',
    'In front of the pawn? Stay there.',
    "Face White's king if it comes to help.",
    'Take the pawn.',
  ],
})
exercise('judge', 'Can the king catch it?', 'Eight positions, answer yes or no', {
  ending: 'pawn',
  core: true,
  quiz: true,
  rounds: 8,
  question: pos => `${pos.turn === 'w' ? 'White' : 'Black'} to move. Can the black king catch the pawn?`,
  choices: ['Yes, it catches it', 'No, the pawn queens'],
  told: ['The king catches it.', 'The pawn queens.'],
  make: r => white({ turn: 'wb'[r(0, 1)], wk: r(0, 15), bk: r(0, 63), white: [['p', at(r(0, 7), r(1, 5))]] }),
  ask(pos, n) {
    const pawn = pawnAt(pos)
    const inside = inSquare(pos, pawn)
    const steps = 7 - rank(pawn) - (rank(pawn) === 1 ? 1 : 0)
    const spare = distance(pos.bk, at(file(pawn), 7)) - steps
    // Close calls only, with White's king too far away to matter
    if (inside === wins(n) || spare < -1 || spare > 2 || distance(pos.wk, pawn) < 3 || near(pos.bk, pawn)) return null
    if (rank(pos.wk) >= rank(pawn) || file(pos.wk) === file(pawn)) return null
    const first = rank(pawn) === 1 ? ' The pawn can jump two squares first, so the square starts a row further.' : ''
    const stepsIn = pos.turn === 'b' && spare === 1
    return {
      answer: inside ? 0 : 1,
      zone: square(pos, pawn),
      text:
        (inside
          ? stepsIn
            ? "The king is just outside the square, but it's Black's turn. It steps in and catches the pawn."
            : 'The king is inside the square, so it catches the pawn.'
          : pos.turn === 'w' && spare === 1
            ? "The king is one step outside and it's White's turn. The pawn runs, and the king never gets in."
            : "The king is outside the square and can't step in. The pawn queens.") + first,
    }
  },
})
exercise('catch', 'Catch the pawn', "You're the lone king. Step into the square and stop it", {
  ending: 'pawn',
  side: 'b',
  rounds: 4,
  runs: true,
  make: r => white({ turn: 'b', wk: r(0, 15), bk: r(0, 63), white: [['p', at(r(0, 7), r(2, 4))]] }),
  fits: (pos, n, moves) =>
    tricky(pos, n, moves) &&
    distance(pos.bk, at(file(pawnAt(pos)), 7)) === 8 - rank(pawnAt(pos)) &&
    distance(pos.wk, pawnAt(pos)) >= 3 &&
    rank(pos.wk) < rank(pawnAt(pos)) &&
    distance(pos.bk, pawnAt(pos)) >= 3,
})

lesson({
  id: 'pawn',
  group: 'theory',
  name: 'King and pawn against king',
  tag: 'Lead with the king. Hold by standing in front and facing the other king.',
  target: '4k3/8/4K3/4P3/8/8/8/8 b - - 0 1',
  marks: ['e6', 'e5', 'e8'],
  target_note: 'King on the sixth row, pawn right behind it. On every file from b to g this wins, whoever is to move.',
  plan: [
    'Winning: your king goes first, in front of the pawn.',
    'Kings face to face with one square between: the side that has to move must give way.',
    'Get your king next to the queening square, then push.',
    'Holding: stay in front of the pawn. When you have to go back, go straight back, so you can face the king again.',
  ],
  hold: [
    'Stay in front of the pawn.',
    'When you have to go back, go straight back.',
    "Face White's king as soon as it comes forward, one square between you.",
    'Take the pawn if it comes loose.',
  ],
})
const NEAR_PAWN = (r, turn, ranks) => {
  const pawn = at(r(1, 6), r(...ranks))
  return white({ turn, wk: pawn + r(-2, 2) + 8 * r(-1, 2), bk: pawn + r(-3, 3) + 8 * r(1, 4), white: [['p', pawn]] })
}
exercise('sixth', 'King on the sixth row', 'Always a win. Find it', {
  ending: 'pawn',
  core: true,
  rounds: 3,
  make(r) {
    const wk = at(r(1, 6), 5)
    return white({ turn: 'wb'[r(0, 1)], wk, bk: at(file(wk) + r(-1, 1), 7), white: [['p', wk - 8]] })
  },
  fits: (pos, n) => wins(n),
})
exercise('lead', 'Lead with the king', 'Win from further back, without letting Black face your king', {
  ending: 'pawn',
  core: true,
  rounds: 2,
  make: r => NEAR_PAWN(r, 'w', [1, 3]),
  fits: (pos, n, moves) =>
    wins(n) && n >= 13 && inSquare(pos, pawnAt(pos)) && moves.filter(o => !wins(o.n)).length >= moves.length / 2,
})
exercise('hold', 'Hold the draw', 'You have only a king. Stop the pawn', {
  ending: 'pawn',
  core: true,
  side: 'b',
  rounds: 2,
  make: r => NEAR_PAWN(r, 'b', [3, 5]),
  fits: (pos, n, moves) =>
    tricky(pos, n, moves) &&
    distance(pos.wk, pawnAt(pos)) === 1 &&
    rank(pos.bk) > rank(pawnAt(pos)) &&
    Math.abs(file(pos.bk) - file(pawnAt(pos))) <= 1 &&
    !moves.some(o => o.to === pawnAt(pos)),
})
exercise('judge', 'Win or draw?', 'Look at the kings, and at whose turn it is', {
  ending: 'pawn',
  quiz: true,
  rounds: 8,
  question: pos => `${pos.turn === 'w' ? 'White' : 'Black'} to move. Does White win?`,
  choices: ['White wins', 'Draw'],
  told: ['White wins.', "It's a draw."],
  make(r) {
    const f = r(1, 6)
    const turn = 'wb'[r(0, 1)]
    const [p, k, b] = [
      [4, 5, 7], // king on the sixth, pawn right behind
      [r(1, 3), 1, 3], // king in front of the pawn, kings face to face
      [r(1, 2), 2, 4], // the same with a spare pawn step
      [r(2, 4), 0, 1], // pawn in front of its king
    ][r(0, 3)]
    if (p === 4 && k === 5) return white({ turn, wk: at(f, 5), bk: at(f + r(-1, 1), 7), white: [['p', at(f, 4)]] })
    const wk = k ? at(f, p + k) : at(f + r(-1, 1), p - 1)
    return white({ turn, wk, bk: at(f, p + b), white: [['p', at(f, p)]] })
  },
  ask(pos, n) {
    const pawn = pawnAt(pos)
    const ahead = pos.wk - pawn
    const answer = wins(n) ? 0 : 1
    const say = (right, text) => (right === answer ? { answer, text, zone: [pos.wk, pos.bk] } : null)
    if (rank(pos.wk) === 5 && ahead === 8)
      return say(0, 'The king is on the sixth row with its pawn right behind it. That wins, whoever is to move.')
    if (ahead === 16 && faceToFace(pos))
      return say(
        0,
        pos.turn === 'w'
          ? 'The kings are face to face, and White has a spare pawn step. That hands the move to Black, who has to give way.'
          : 'The kings are face to face and Black has to move. Its king steps aside, and White walks through.',
      )
    if (ahead === 8 && faceToFace(pos))
      return pos.turn === 'w'
        ? say(
            1,
            'The kings are face to face and White has to move. Black keeps facing the king, and White never gets through.',
          )
        : say(0, 'The kings are face to face and Black has to move. Its king steps aside, and White walks through.')
    if (rank(pos.wk) < rank(pawn) && pos.bk === pawn + 8)
      return say(
        1,
        'The pawn ran ahead of its king, and Black stands right in front of it. White can only push it into stalemate.',
      )
    return null
  },
})

lesson({
  id: 'edge',
  group: 'theory',
  name: 'Edge pawns',
  tag: 'A draw if the king reaches the corner, a win if yours controls it.',
  target: '8/1K1k4/8/P7/8/8/8/8 b - - 0 1',
  marks: ['a8', 'a7', 'b8'],
  target_note:
    'One that wins. Your king already controls the corner, so the black king is shut out and the pawn walks.',
  plan: [
    'Winning: bring your king up ahead of the pawn, toward the corner where it queens.',
    "Face the black king, so it can't slip past you into the corner.",
    'Get your king next to the corner. Now the black king is shut out.',
    'Then push the pawn all the way.',
    'If the black king reaches the corner first, it is a draw. Nobody can drive it out.',
  ],
  hold: [
    'Head for the corner in front of the pawn.',
    'Once there, step in and out of it. Nobody can drive you away.',
    "Too late for the corner? Keep White's king locked in front of its own pawn.",
    'Take the pawn if it comes loose.',
  ],
})
const edgePawn = (r, turn, ranks) => {
  const f = r(0, 1) * 7
  const pawn = at(f, r(...ranks))
  return white({ turn, wk: r(0, 63), bk: r(0, 63), white: [['p', pawn]] })
}
const corner = pos => at(file(pawnAt(pos)), 7)
exercise('hold', 'Reach the corner', "You're the lone king. Get there in time", {
  ending: 'pawn',
  core: true,
  side: 'b',
  rounds: 3,
  make: r => edgePawn(r, 'b', [2, 5]),
  fits: (pos, n, moves) =>
    tricky(pos, n, moves) &&
    rank(pos.bk) > 3 &&
    distance(pos.bk, corner(pos)) >= 2 &&
    distance(pos.wk, pawnAt(pos)) <= 3 &&
    distance(pos.bk, pawnAt(pos)) >= 2 &&
    !moves.some(o => o.to === pawnAt(pos)),
})
exercise('win', 'When it does win', 'Your king gets to the corner first', {
  ending: 'pawn',
  core: true,
  rounds: 3,
  make: r => edgePawn(r, 'w', [1, 4]),
  fits: (pos, n, moves) =>
    wins(n) &&
    n >= 7 &&
    inSquare(pos, pawnAt(pos)) &&
    rank(pos.wk) > rank(pawnAt(pos)) &&
    moves.filter(o => !wins(o.n)).length >= moves.length / 2,
})
exercise('judge', 'Win or draw?', 'Who gets to the corner first?', {
  ending: 'pawn',
  quiz: true,
  rounds: 8,
  question: pos => `${pos.turn === 'w' ? 'White' : 'Black'} to move. Does White win?`,
  choices: ['White wins', 'Draw'],
  told: ['White wins.', "It's a draw."],
  make: r => edgePawn(r, 'wb'[r(0, 1)], [2, 5]),
  ask(pos, n) {
    const pawn = pawnAt(pos)
    const q = corner(pos)
    if (rank(pos.bk) < 4 || rank(pos.wk) < 4 || near(pos.bk, pawn) || !inSquare(pos, pawn)) return null
    const [mine, theirs] = [distance(pos.wk, q), distance(pos.bk, q)]
    if (!wins(n) && theirs <= 1)
      return {
        answer: 1,
        zone: [q],
        text: 'The black king is at the corner already, and nobody can drive it out. White can only push into stalemate.',
      }
    if (!wins(n) && theirs - (pos.turn === 'b' ? 1 : 0) <= 1 && mine > 1)
      return { answer: 1, zone: [q], text: 'The black king gets to the corner in time, and nobody can drive it out.' }
    if (wins(n) && mine === 1)
      return {
        answer: 0,
        zone: [q],
        text: 'The white king controls the corner already, so the black king is shut out and the pawn walks.',
      }
    return null
  },
})

lesson({
  id: 'bishop',
  group: 'theory',
  name: 'Edge pawn with the wrong bishop',
  tag: 'The bishop can never guard the corner. Everything depends on who gets there first.',
  target: '5k2/8/4B1K1/7P/8/8/8/8 b - - 0 1',
  marks: ['h8', 'g8', 'g7', 'h7'],
  target_note:
    'The bishop walks on light squares and the corner is dark. White still wins here, because king and bishop keep the black king away from the marked squares.',
  plan: [
    'Can your bishop ever attack the corner where the pawn queens? If it can, you win. If not, the corner is all that counts.',
    "Don't push yet. First look at the way the black king takes to the corner.",
    'Shut that way, with your king or with the bishop.',
    'Keep it shut and bring your own king next to the corner.',
    'Only then push the pawn all the way.',
  ],
  hold: [
    'Run for the corner at once, in front of the pawn. Leave everything else.',
    'In the corner or next to it, it is always a draw.',
    "Step in and out of it. The bishop can't attack the corner, so nobody can drive you away.",
    'Take the pawn if it comes loose.',
  ],
})
// A bishop on the color of the corner where the pawn queens, or the other one
const colorOf = s => (file(s) + rank(s)) % 2
const guardsCorner = pos => colorOf(pos.white[1][1]) === colorOf(corner(pos))
const bishopEnding = (r, turn, ranks, right = 0) => {
  const edge = r(0, 1) * 7
  const s = r(0, 63)
  const bishop = (colorOf(s) === colorOf(at(edge, 7))) === !!right ? s : s ^ 1
  const pawn = at(edge, r(...ranks))
  return {
    turn,
    wk: r(0, 63),
    bk: at(Math.abs(edge - r(0, 4)), r(3, 7)),
    white: [
      ['p', pawn],
      ['b', bishop],
    ],
    black: [],
  }
}
const toCorner = pos => distance(pos.bk, corner(pos))
exercise('hold', 'Run for the corner', "You're the lone king. Get there before they shut you out", {
  ending: 'bishop',
  core: true,
  side: 'b',
  rounds: 3,
  make: r => bishopEnding(r, 'b', [2, 5]),
  fits: (pos, n, moves) =>
    toCorner(pos) >= 2 &&
    tricky(pos, n, moves) &&
    !moves.some(o => o.m.captured) &&
    moves.filter(o => !wins(o.n)).length <= moves.length / 2,
})
exercise('win', 'Shut the king out', 'Block the way to the corner before you push', {
  ending: 'bishop',
  core: true,
  rounds: 3,
  make: r => bishopEnding(r, 'w', [1, 4]),
  fits: (pos, n, moves) =>
    wins(n) &&
    n >= 7 &&
    n <= 17 &&
    !moves.some(o => o.type === 'p' && wins(o.n)) &&
    moves.filter(o => wins(o.n)).length <= 4,
})
exercise('judge', 'Win or draw?', 'Look at the bishop first, then at the black king', {
  ending: 'bishop',
  quiz: true,
  rounds: 8,
  question: pos => `${pos.turn === 'w' ? 'White' : 'Black'} to move. Does White win?`,
  choices: ['White wins', 'Draw'],
  told: ['White wins.', "It's a draw."],
  make: r => bishopEnding(r, 'wb'[r(0, 1)], [2, 5], !r(0, 2)),
  ask(pos, n) {
    const q = corner(pos)
    const far = toCorner(pos)
    // Nothing may be lost on the next move, or it would be about that.
    if (pos.white.some(([, s]) => near(pos.bk, s))) return null
    const say = (answer, text) => ((answer === 0) === wins(n) ? { answer, text, zone: [q] } : null)
    if (guardsCorner(pos))
      return far <= 2
        ? say(0, 'This bishop can attack the corner, so the black king gets driven out of it. The pawn queens.')
        : null
    if (far <= 1)
      return say(
        1,
        'The bishop can never attack this corner, and the black king is there already. Nobody can drive it out.',
      )
    return wins(n)
      ? say(0, "The bishop can't guard this corner, but the black king gets shut out before it arrives.")
      : say(1, "The bishop can't guard this corner, and the black king gets there in time.")
  },
})

lesson({
  id: 'shoulder',
  group: 'theory',
  name: 'Shouldering',
  tag: "Stand in the other king's way, so that your pawn gets through.",
  target: '4k3/6K1/8/8/7P/8/8/8 b - - 0 1',
  marks: ['f8', 'f7', 'f6'],
  target_note:
    "Kings can't stand next to each other, so the marked squares are closed. The black king can't get to the pawn any more.",
  plan: [
    'Can the black king catch the pawn? Look at the square. If it is outside, just run.',
    'If it is inside, find the way it has to take to the pawn.',
    "Step into that way with your own king. Kings can't stand next to each other, so yours is a wall.",
    'Stay beside the black king, between it and the pawn.',
    'Run once it has no way around in time.',
  ],
})
// Exactly one move wins: a step of the king into the other king's way
const onlyStep = (pos, n, moves) => {
  if (!wins(n) || !inSquare(pos, pawnAt(pos)) || rank(pos.wk) < rank(pawnAt(pos))) return null
  if (Math.abs(file(pos.bk) - file(pawnAt(pos))) < 2) return null
  const good = moves().filter(o => wins(o.n))
  return good.length === 1 && good[0].type === 'k' && shoulders(pos, good[0].to) ? good[0] : null
}
const shoulderAt = (r, ranks) => {
  const bk = r(0, 63)
  return white({ turn: 'w', wk: bk + r(-3, 3) + 8 * r(-3, 3), bk, white: [['p', at(r(0, 7), r(...ranks))]] })
}
exercise('step', 'The only step', 'One king step wins, and every other move draws', {
  ending: 'shoulder',
  core: true,
  rounds: 3,
  make: r => shoulderAt(r, [1, 4]),
  fits: (pos, n, moves) => n <= 11 && !!onlyStep(pos, n, () => moves),
})
exercise('far', 'A longer way', 'The same wall, and then a few more careful steps', {
  ending: 'shoulder',
  rounds: 2,
  make: r => shoulderAt(r, [1, 2]),
  fits: (pos, n, moves) => n >= 13 && !!onlyStep(pos, n, () => moves),
})
exercise('judge', 'Run, or block first?', 'Look at the square before you touch the pawn', {
  ending: 'shoulder',
  quiz: true,
  rounds: 8,
  question: () => 'White to move. What wins?',
  choices: ['Push the pawn', 'Block with the king'],
  told: ['The pawn just runs.', 'The king has to block first.'],
  make: r => shoulderAt(r, [1, 4]),
  ask(pos, n, moves) {
    const pawn = pawnAt(pos)
    if (!wins(n) || near(pos.bk, pawn) || rank(pos.bk) <= rank(pawn)) return null
    const step = onlyStep(pos, n, () => moves)
    if (step)
      return {
        answer: 1,
        zone: neighbors(step.to).filter(s => s !== pos.wk),
        shown: [step.m.lan],
        text: "The black king is inside the pawn's square and would catch it. This step closes the marked squares, and it has to go around.",
      }
    const runs = moves.filter(o => wins(o.n))
    const close = distance(pos.bk, at(file(pawn), 7)) - (7 - rank(pawn))
    if (inSquare(pos, pawn) || close > 3 || runs.some(o => o.type === 'k')) return null
    return {
      answer: 0,
      zone: square(pos, pawn),
      text: "The black king is outside the pawn's square. The pawn has to run now, before it gets in.",
    }
  },
})

lesson({
  id: 'decoy',
  group: 'theory',
  name: 'Outside pawn as a decoy',
  tag: 'One pawn drags the king away, and yours eats the other.',
  target: '8/8/8/P2kp3/4P3/4K3/8/8 b - - 0 1',
  marks: ['a5', 'e5'],
  target_note: "The black king can't watch both pawns. When it goes after the a-pawn, yours takes the e-pawn.",
  plan: [
    'Push the outside pawn. The black king has to go after it.',
    'Once it has left, walk your own king to the other pawn.',
    'Take it. Giving up the decoy for it is a good trade.',
    'If the king ignores the decoy, run and queen.',
  ],
})
const decoyAt = (r, column, ranks) => {
  const edge = r(0, 1) * 7
  const f = edge ? 7 - column : column
  return {
    turn: 'w',
    wk: at(f + r(-2, 2), 3 + r(-2, 2)),
    bk: at(f + r(-2, 2), 4 + r(-2, 2)),
    white: [
      ['p', at(edge, r(...ranks))],
      ['p', at(f, 3)],
    ],
    black: [['p', at(f, 4)]],
  }
}
// Black's king is close enough to guard its pawn and to chase the decoy.
const contested = (pos, n) => wins(n) && !near(pos.wk, pos.black[0][1]) && inSquare(pos, pos.white[0][1])
exercise('close', 'The decoy is far up', 'The black king has to run at once', {
  ending: 'decoy',
  core: true,
  rounds: 2,
  files: [4, 5, 6],
  make: (r, f) => decoyAt(r, f, [3, 4]),
  fits: (pos, n) => contested(pos, n) && n >= 9,
})
exercise('far', 'The decoy starts at home', 'More time for both kings, so go carefully', {
  ending: 'decoy',
  rounds: 2,
  files: [4, 5, 6],
  make: (r, f) => decoyAt(r, f, [1, 2]),
  fits: (pos, n, moves) => contested(pos, n) && moves.some(o => !wins(o.n)),
})

lesson({
  id: 'philidor',
  group: 'theory',
  side: 'b',
  name: 'Philidor Position',
  tag: 'Hold the draw with a rook against a rook and a pawn.',
  target: '4k3/7R/1r6/3KP3/8/8/8/8 w - - 0 1',
  marks: ['a6', 'b6', 'c6', 'd6', 'e6', 'f6', 'g6', 'h6'],
  target_note:
    "Your king stands in front of the pawn and your rook guards the marked row. White's king can't come forward.",
  plan: [
    "King in front of the pawn, rook on the third row from your side. White's king can't cross it.",
    'Then just wait. Slide the rook along that row.',
    'When the pawn steps onto the row, take the rook to the far end of the board.',
    'Give check after check from there. The king has lost its shelter.',
  ],
})
// These positions come from philidor.json, so they have no `make`.
exercise('row', 'Hold the row', 'Get the rook to the right row and wait there', {
  ending: 'philidor',
  core: true,
  side: 'b',
})
exercise('behind', 'The pawn steps forward', 'Time to change the plan and check from behind', {
  ending: 'philidor',
  core: true,
  side: 'b',
})
exercise('full', 'The whole defense', 'Both parts, one after the other', { ending: 'philidor', side: 'b' })

lesson({
  id: 'trade',
  group: 'theory',
  name: 'Trade the rooks or not?',
  tag: 'Work out the pawn ending before you take.',
  target: '8/8/8/6P1/6k1/8/1p6/1R2r1K1 w - - 0 1',
  marks: ['g5', 'b2'],
  target_note:
    'Taking the rook is check, but the black pawn takes back and queens. Before you trade, picture the board without the rooks.',
  plan: [
    'Picture the board after the trade, with the king or the pawn that takes back on its new square.',
    'Whose pawn needs fewer steps to queen? After an even trade it is your move.',
    "Can a king still catch the other side's pawn? Think of its square.",
    'If nobody can just run, see whose king reaches the pawns first.',
    'Won? Trade at once. Lost? Keep the rooks on, because a rook can still fight.',
  ],
})
// These positions come from trades.js, so they have no `make`.
exercise('judge', 'What is left?', 'Win, draw or loss once the rooks are gone', {
  ending: 'trade',
  core: true,
  quiz: true,
  rounds: 6,
  cards: TRADES,
  question: () => 'You could trade the rooks now. What is the pawn ending after that?',
  choices: ['I win it', 'A draw', 'I lose it'],
  told: ['It is won, so trade.', "It's a draw.", 'It is lost, so keep the rooks on.'],
})

lesson({
  id: 'queenpawn',
  group: 'theory',
  name: 'Queen against a pawn on its last step',
  tag: 'The file of the pawn and your own king decide it.',
  target: '8/8/8/8/8/4Q3/3p4/3k2K1 w - - 0 1',
  marks: ['d1', 'd2'],
  target_note: 'What you want: the king has to block its own pawn. That gives you one free move for your king.',
  plan: [
    'Check, and come closer, until the king steps in front of its own pawn.',
    "Attack the pawn from a square where it can't promote.",
    'Each time the king blocks the pawn, use the free move to bring your own king one step closer.',
    'Repeat until king and queen win the pawn together. Files b, d, e and g always work. On a, c, f and h your king has to be close.',
  ],
})
const lastStep = (r, column) => {
  const f = r(0, 1) ? 7 - column : column
  return {
    turn: 'w',
    wk: r(0, 63),
    bk: at(f + r(-1, 1), r(0, 2)),
    white: [['q', r(0, 63)]],
    black: [['p', at(f, 1)]],
  }
}
// The black king protects its pawn, and the queen can't stop it at once
const guarded = (pos, moves) => {
  const pawn = pos.black[0][1]
  return pos.bk !== pawn - 8 && !moves.some(o => o.to === pawn || o.to === pawn - 8)
}
const farAway = pos => distance(pos.wk, pos.black[0][1]) >= 4
exercise('center', 'The d and e pawns', 'Your king is far away, and it still wins', {
  ending: 'queenpawn',
  core: true,
  files: [3],
  make: lastStep,
  fits: (pos, n, moves) => wins(n) && n >= 13 && n <= 27 && farAway(pos) && guarded(pos, moves),
})
exercise('knight', 'The b and g pawns', 'The same method, closer to the corner', {
  ending: 'queenpawn',
  core: true,
  files: [1],
  make: lastStep,
  fits: (pos, n, moves) => wins(n) && n >= 13 && n <= 27 && farAway(pos) && guarded(pos, moves),
})
exercise('rook', 'The a and h pawns', 'Won only because your king is near', {
  ending: 'queenpawn',
  files: [0],
  make: lastStep,
  fits: (pos, n, moves) => wins(n) && n >= 5 && n <= 13 && guarded(pos, moves),
})
exercise('bishop', 'The c and f pawns', 'Won only because your king is near', {
  ending: 'queenpawn',
  files: [2],
  make: lastStep,
  fits: (pos, n, moves) => wins(n) && n >= 7 && n <= 15 && guarded(pos, moves),
})
exercise('judge', 'Win or draw?', 'Look at the file, and at where your king is', {
  ending: 'queenpawn',
  core: true,
  quiz: true,
  rounds: 8,
  question: () => 'White to move. Does White win?',
  choices: ['White wins', 'Draw'],
  told: ['White wins.', "It's a draw."],
  files: [0, 1, 2, 3],
  draws: [0, 2],
  make: lastStep,
  ask(pos, n, moves) {
    if (!guarded(pos, moves) || distance(pos.wk, pos.black[0][1]) < 2) return null
    const f = file(pos.black[0][1])
    const name = 'abcdefgh'[f]
    const a = 'aefh'.includes(name) ? 'an' : 'a'
    // Everywhere White's king could stand and win
    const zone = []
    for (let s = 0; s < 64; s++)
      if (!near(s, pos.bk) && s !== pos.white[0][1] && s !== pos.black[0][1] && wins(value({ ...pos, wk: s })))
        zone.push(s)
    if (f === 1 || f === 3 || f === 4 || f === 6)
      return wins(n) && farAway(pos)
        ? {
            answer: 0,
            zone: [],
            text: `${a === 'a' ? 'A' : 'An'} ${name}-pawn gives Black no trick. Check until the king blocks its own pawn, then bring your king, however far away it is.`,
          }
        : null
    if (zone.length > 40 || zone.length < 4) return null
    const trick =
      f % 7 === 0
        ? 'the king hides in the corner, where a queen that guards the pawn leaves it stalemated'
        : 'the king slips into the corner and lets you take the pawn, which is stalemate'
    return wins(n)
      ? {
          answer: 0,
          zone,
          text: `With ${a} ${name}-pawn your king has to be close, and here it is. The marked squares are where it wins.`,
        }
      : {
          answer: 1,
          zone,
          text: `With ${a} ${name}-pawn ${trick}. Your king would have to stand on a marked square to win.`,
        }
  },
})
