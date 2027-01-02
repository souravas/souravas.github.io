/* The coach: picks the move to teach in a position, says why in plain words,
   and explains what a wrong move lets happen. The methods are the book's. Each
   move it picks keeps the result, and endgames.test.js plays them out.

   An option is a legal move: { m, from, to, type, pos, n }, with the position
   after it and what that is worth (see endings.js). */
import { NONE, box, file, inCheck, rank } from './endings.js'
import { distance, near, neighbors, sees } from './solver.js'

const NAME = { q: 'queen', r: 'rook', p: 'pawn', k: 'king' }
const jump = (a, b) => Math.abs((file(a) - file(b)) * (rank(a) - rank(b))) === 2
const least = (list, score) => list.reduce((a, b) => (score(b) < score(a) ? b : a))
const winning = options => options.filter(o => o.n !== NONE)
const fastest = options => {
  const n = Math.min(...options.map(o => o.n))
  return options.filter(o => o.n === n)
}
// Two kings with one square between them, in a row or a column
export const faceToFace = ({ wk, bk }) => distance(wk, bk) === 2 && (file(wk) === file(bk) || rank(wk) === rank(bk))

// Which way a step goes, as the player sees the board
export function way(from, to, side = 'w') {
  const turn = side === 'w' ? 1 : -1
  const up = Math.sign(rank(to) - rank(from)) * turn
  const right = Math.sign(file(to) - file(from)) * turn
  return [up > 0 ? 'up' : up < 0 ? 'down' : '', right > 0 ? 'right' : right < 0 ? 'left' : '']
    .filter(Boolean)
    .join(' and ')
}

/* ---------- Ladder mate ---------- */
// The four ways to push a king, as the number of its line counted towards the edge
const WAYS = [
  { line: rank, edge: 'up', lines: 'row' },
  { line: s => 7 - rank(s), edge: 'down', lines: 'row' },
  { line: s => 7 - file(s), edge: 'left', lines: 'column' },
  { line: file, edge: 'right', lines: 'column' },
]

function ladder(pos, options, memory) {
  const others = o => pos.white.find(([, s]) => s !== o.from)[1]
  const found = ({ line }) => {
    const k = line(pos.bk)
    return winning(options)
      .filter(o => o.type !== 'k')
      .map(o => {
        const other = line(others(o))
        const from = line(o.from)
        const to = line(o.to)
        const far = Math.min(distance(o.to, pos.bk), 4)
        const check = inCheck(o.pos)
        if (check && to === k && other === k - 1) return { o, kind: 'rung', score: 400 + far }
        if (from === k - 1 && to === k - 1 && near(o.from, pos.bk)) return { o, kind: 'slide', score: 300 + far * 2 }
        if (other === k - 1 && from !== k - 1 && to < k - 1 && !check)
          return { o, kind: 'ready', score: 200 + far + (to === k - 2 ? 3 : 0) }
        if (to === k - 1 && from !== k - 1 && other !== k - 1 && !check) return { o, kind: 'guard', score: 100 + far }
      })
      .filter(Boolean)
  }
  const mate = options.find(o => o.n === 0)
  if (mate) return { o: mate, step: 3, text: 'Checkmate. One piece gives check, the other guards the way back.' }

  // Keep pushing the same way all game: towards the edge that needs the fewest moves.
  const togo = w => 7 - w.line(pos.bk) + (pos.white.some(([, s]) => w.line(s) === w.line(pos.bk) - 1) ? 0 : 1.5)
  memory.way ??= least(WAYS, togo)
  const list = memory.lost ? [] : found(memory.way)
  if (list.length) {
    const { o, kind } = least(list, x => -x.score * 100 + x.o.n)
    const { edge, lines } = memory.way
    const piece = NAME[o.type]
    const second = NAME[pos.white.find(([, s]) => s !== o.from)[0]]
    const words = {
      rung: [
        2,
        `Check on the king's own ${lines}. Your ${second} guards the ${lines} behind it, so it has to step ${edge}.`,
      ],
      guard: [
        1,
        `Put the ${piece} on the ${lines} right behind the king. Now it can't come back. You're pushing it ${edge}.`,
      ],
      slide: [
        4,
        `The king is next to your ${piece}. Slide it to the far end of the same ${lines}, and it keeps guarding.`,
      ],
      ready: [
        1,
        `Bring the ${piece === second ? 'other ' : ''}${piece} up behind, away from the king. It gives the next check.`,
      ],
    }
    return { o, step: words[kind][0], text: words[kind][1] }
  }
  const o = least(fastest(winning(options)), x => (inCheck(x.pos) ? 0 : 1))
  if (o.type === 'k') return { o, step: 3, text: 'Your king helps too: it takes more squares away.' }
  if (inCheck(o.pos)) return { o, step: 2, text: 'A check here drives the king the way you want.' }
  return { o, step: 1, text: `Close off more squares with the ${NAME[o.type]}.` }
}

/* ---------- King and queen ---------- */
function queen(pos, options, memory) {
  const good = winning(options)
  const mate = good.find(o => o.n === 0)
  if (mate)
    return {
      o: mate,
      step: 5,
      text: near(mate.to, pos.bk)
        ? 'Checkmate. The queen lands next to the king, and your own king protects her.'
        : 'Checkmate along the edge. Your king covers the way out.',
    }
  const now = box(pos).length
  const size = new Map(good.map(o => [o, box(o.pos).length]))
  const kings = good.filter(o => o.type === 'k')
  const walk = list => ({
    o: least(fastest(list), o => distance(o.to, pos.bk)),
    step: now <= 2 ? 4 : 0,
    text:
      now > 2
        ? 'Bring your own king closer. The queen holds the box by herself.'
        : distance(pos.wk, pos.bk) > 4
          ? 'The king can only shuffle now, so leave the queen where she is. Walk your own king over.'
          : 'Keep walking. The queen stays where she is.',
  })
  if (!memory.lost && now === 2 && kings.length) return walk(kings)
  const jumps = good.filter(o => o.type === 'q' && jump(o.to, pos.bk) && size.get(o) < now && size.get(o) > 1)
  if (!memory.lost && jumps.length) {
    const o = least(jumps, x => size.get(x) * 100 + x.n)
    const copied =
      memory.step && file(o.to) - file(o.from) === memory.step[0] && rank(o.to) - rank(o.from) === memory.step[1]
    const left = size.get(o)
    return {
      o,
      step: left === 2 ? 3 : copied ? 2 : 1,
      text:
        left === 2
          ? "A knight's jump away, and the king has just two squares left. From here on, leave the queen alone."
          : copied
            ? `The king went ${way(o.from, o.to)}, so the queen goes ${way(o.from, o.to)}. The box shrinks to ${left} squares.`
            : `Put the queen a knight's jump from the king. That leaves it a box of ${left} squares.`,
    }
  }
  if (now < 2) {
    const o = least(fastest(good), x => -size.get(x))
    return { o, step: 3, text: 'The king needs a square to go to, or it is stalemate. Give it some room.' }
  }
  // No knight's jump in reach yet: come closer with the queen, or else with the king.
  const closer = good.filter(o => o.type === 'q' && size.get(o) < now && size.get(o) > 1)
  if (!memory.lost && now > 8 && closer.length) {
    const o = least(closer, x => size.get(x) * 100 + x.n)
    return { o, step: 1, text: `Bring the queen closer first. This leaves the king a box of ${size.get(o)} squares.` }
  }
  const quick = fastest(good)
  const walkers = quick.filter(o => o.type === 'k')
  if (walkers.length) return walk(walkers)
  const o = least(quick, x => size.get(x))
  return {
    o,
    step: 1,
    text:
      size.get(o) < now
        ? `This makes the box smaller: ${size.get(o)} squares are left.`
        : 'Reposition the queen, keeping the king shut in.',
  }
}

/* ---------- King and rook ---------- */
function rook(pos, options) {
  const quick = fastest(winning(options))
  const opposed = faceToFace(pos)
  if (quick[0].n === 0)
    return {
      o: quick[0],
      step: 3,
      text: opposed
        ? 'Checkmate. The kings stand face to face, and the rook checks along the edge.'
        : 'Checkmate in the corner. Your king covers the squares beside it.',
    }
  const now = box(pos).length
  const [[, at]] = pos.white
  const attacked = near(pos.bk, at) && !near(pos.wk, at)
  const kinds = [
    [
      o => o.type === 'r' && inCheck(o.pos) && opposed,
      3,
      'The kings are face to face. Check now, and the king has to go back a line.',
    ],
    [
      o => o.type === 'r' && attacked && !inCheck(o.pos) && (file(o.to) === file(at) || rank(o.to) === rank(at)),
      5,
      'The king attacks your rook. Slide it far away, where it still cuts the king off.',
    ],
    [o => o.type === 'k' && jump(o.to, pos.bk), 2, "Put your king a knight's jump from the other king."],
    [
      o => o.type === 'k' && distance(o.to, pos.bk) <= distance(pos.wk, pos.bk),
      2,
      'Bring your king closer. The rook can only mate with its help.',
    ],
    [
      o => o.type === 'r' && box(o.pos).length < now,
      1,
      "Cut the king off. It can't cross this line, and its box gets smaller.",
    ],
    [
      o => o.type === 'r' && box(o.pos).length === now && !inCheck(o.pos),
      4,
      'A waiting move. Everything is in place, and Black has to move.',
    ],
    [o => o.type === 'k', 2, 'Move your king. It keeps the other king shut in.'],
    [o => inCheck(o.pos), 3, 'Check, and the king has to give way.'],
    [() => true, 1, 'Bring the rook to a better line.'],
  ]
  for (const [fits, step, text] of kinds) {
    const list = quick.filter(fits)
    if (list.length) {
      const o = least(list, x => box(x.pos).length * 10 - (x.type === 'r' ? distance(x.to, pos.bk) : 0))
      return { o, step, text }
    }
  }
}

/* ---------- Pawns ---------- */
// Can Black's king, moving alone, catch a pawn that just runs?
export function inSquare({ turn, bk }, pawn) {
  const start = rank(pawn) === 1 ? pawn + 8 : pawn // its first move may be two squares
  const steps = 7 - rank(start)
  return distance(bk, 56 + file(pawn)) <= steps + (turn === 'b' ? 1 : 0)
}
const pawnOf = (pos, side = 'white') => pos[side].find(([t]) => t === 'p')?.[1]
const promotes = o => o.type === 'p' && (rank(o.to) === 7 || rank(o.to) === 0)

// With the pawn, trying to win
function push(pos, options) {
  const quick = fastest(winning(options))
  const pawn = pawnOf(pos)
  const queening = 56 + file(pawn)
  const kinds = [
    [promotes, 4, 'Make a queen. King and queen against king is a win.'],
    [o => o.type === 'p' && !inSquare(o.pos, o.to), 4, 'Run. The king is too far away to catch the pawn now.'],
    [
      o => o.type === 'k' && faceToFace(o.pos) && rank(o.to) > rank(pawn),
      2,
      'Face the king, one square between you. Black has to step aside and let you through.',
    ],
    [
      o => o.type === 'k' && near(o.to, queening) && !near(pos.wk, queening),
      3,
      'Your king covers the queening square. Now the pawn can walk in.',
    ],
    [
      o => o.type === 'k' && rank(o.to) > rank(pawn) && rank(o.to) >= rank(pos.wk),
      1,
      'Lead with the king. It clears the way, and the pawn follows.',
    ],
    [
      o => o.type === 'p' && faceToFace(pos),
      2,
      'A pawn step passes the move to Black, whose king now has to give way.',
    ],
    [o => o.type === 'p' && near(pos.wk, queening), 4, 'The way is safe. Push the pawn.'],
    [o => o.type === 'k', 1, 'Bring the king in front of the pawn, where it can clear the way.'],
    [() => true, 4, 'The pawn can step forward safely now.'],
  ]
  for (const [fits, step, text] of kinds) {
    const list = quick.filter(fits)
    if (list.length) return { o: least(list, x => distance(x.to, queening)), step, text }
  }
}

// Against the pawn, holding the draw
function hold(pos, options) {
  const good = options.filter(o => o.n === NONE)
  const pawn = pawnOf(pos)
  const edge = file(pawn) % 7 === 0
  const takes = good.find(o => o.to === pawn)
  if (takes) return { o: takes, step: 4, text: 'Take the pawn. Two bare kings are a draw.' }
  const ahead = o => file(o.to) === file(pawn) && rank(o.to) > rank(pawn)
  const inside = inSquare(pos, pawn)
  const far = !near(pos.bk, pawn + 8) && distance(pos.bk, pawn) > 2
  const alone = distance(pos.wk, pawn) > 2
  const kinds = [
    [
      o => faceToFace(o.pos) && rank(o.to) > rank(pos.wk) && ahead(o) && !edge,
      3,
      "Face White's king, one square between you. It can't come forward.",
    ],
    [o => edge && o.to === 56 + file(pawn), 2, 'Into the corner. Nobody can drive you out of it.'],
    [o => o.to === pawn + 8, 1, 'Stand right in front of the pawn.'],
    [
      o => ahead(o) && file(pos.bk) === file(pawn),
      2,
      "Go straight back. From there you can face White's king whichever side it comes.",
    ],
    [o => ahead(o), 1, 'Get in front of the pawn.'],
    [o => faceToFace(o.pos), 3, "Face White's king, one square between you. It can't get past."],
    [
      o => edge && distance(o.to, 56 + file(pawn)) < distance(pos.bk, 56 + file(pawn)),
      1,
      'Head for the corner in front of the pawn.',
    ],
  ]
  if (far && alone && inside) {
    const queening = 56 + file(pawn)
    const o = least(good, x => distance(x.to, queening) * 10 + Math.abs(file(x.to) - file(pawn)))
    const outside = distance(pos.bk, queening) > 7 - rank(pawn)
    return {
      o,
      step: 1,
      text: outside
        ? 'Step into the square now. Next move it would be too late.'
        : 'Stay inside the square, and keep heading for the corner where the pawn wants to queen.',
    }
  }
  for (const [fits, step, text] of kinds) {
    const o = good.find(fits)
    if (o) return { o, step, text }
  }
  const o = least(good, x => distance(x.to, pawn + 8) * 10 + Math.abs(file(x.to) - file(pawn)))
  return {
    o,
    step: 1,
    text: alone ? 'Keep closing in on the pawn.' : 'Stay as close to the square in front of the pawn as you can.',
  }
}

/* ---------- Kings in the way ---------- */
// How many steps Black's king needs to a square `done` accepts, around everything White's pieces guard
export function steps({ bk, wk, white }, done) {
  const pawn = pawnOf({ white })
  const shut = t =>
    near(t, wk) ||
    white.some(([type, s]) =>
      type === 'p'
        ? near(s, t) && rank(t) === rank(s) + 1 && file(t) !== file(s)
        : s !== t && sees(type, s, t, wk, pawn),
    )
  const far = new Map([[bk, 0]])
  for (const [s, n] of far) {
    if (done(s)) return n
    for (const t of neighbors(s)) if (!far.has(t) && !shut(t)) far.set(t, n + 1)
  }
  return Infinity
}
// The way to the square where the pawn queens
const toQueening = pos => steps(pos, s => s === 56 + file(pawnOf(pos)))
// Does a step of White's king make that way longer?
export const shoulders = (pos, to) => toQueening({ ...pos, wk: to }) > toQueening(pos)

function shoulder(pos, options) {
  const quick = fastest(winning(options))
  const blocks = quick.filter(o => o.type === 'k' && shoulders(pos, o.to))
  if (blocks.length)
    return {
      o: blocks[0],
      step: 3,
      text: "Step into its way. Kings can't stand next to each other, so the black king has to go around yours.",
    }
  const runs = quick.find(o => o.type === 'p' && rank(o.to) < 7)
  if (runs)
    return {
      o: runs,
      step: 5,
      text: inSquare(runs.pos, runs.to)
        ? 'Now run. The black king would be near enough, but your king stands in its way.'
        : 'Run. The black king is too far away to catch the pawn now.',
    }
  const walks = quick.find(o => o.type === 'k')
  return walks
    ? { o: walks, step: 4, text: 'Stay beside the black king, between it and the pawn.' }
    : push(pos, options)
}

/* ---------- Edge pawn with a bishop that can't guard the corner ---------- */
const cornerOf = pos => 56 + file(pawnOf(pos))
// Black's king holds the draw in the corner and on the squares next to it.
const toCorner = pos => steps(pos, s => near(s, cornerOf(pos)))

// With the bishop and the pawn: shut the king out, and only then push
function bishop(pos, options) {
  if (!pos.white.some(([t]) => t === 'b')) return push(pos, options)
  const quick = fastest(winning(options))
  const q = cornerOf(pos)
  const now = toCorner(pos)
  const kinds = [
    [o => o.m.promotion === 'r', 5, 'A queen would be stalemate here, so make a rook. That is enough to win.'],
    [promotes, 5, 'Make a queen. The rest is easy.'],
    [
      o => o.type === 'k' && near(o.to, q) && !near(pos.wk, q),
      4,
      "Your king is next to the corner. Now Black's can't get in.",
    ],
    [o => o.type === 'p' && near(pos.wk, q), 5, 'Your king guards the corner, so the pawn can walk home.'],
    [o => o.type === 'b' && toCorner(o.pos) > now, 3, 'The bishop takes away squares on the way to the corner.'],
    [
      o => o.type === 'k' && toCorner(o.pos) > now,
      3,
      "Put your king in the way. Black's can't walk past it to the corner.",
    ],
    [o => o.type === 'p', 5, 'Run. The black king comes too late for the corner.'],
    [
      o => o.type === 'k' && toCorner(o.pos) === Infinity,
      4,
      'Walk to the corner yourself. The way stays shut behind you.',
    ],
    [o => o.type === 'k', 4, 'Head for the corner with your king, ahead of the black one.'],
    [() => true, 3, 'The bishop keeps the way to the corner shut.'],
  ]
  for (const [fits, step, text] of kinds) {
    const list = quick.filter(fits)
    if (list.length) return { o: least(list, x => distance(x.pos.wk, q)), step, text }
  }
}

// Alone against them: into the corner
function hide(pos, options) {
  if (!pos.white.some(([t]) => t === 'b')) return hold(pos, options)
  const good = options.filter(o => o.n === NONE)
  const q = cornerOf(pos)
  const takes = good.find(o => o.m.captured === 'p')
  if (takes) return { o: takes, step: 4, text: "Take the pawn. A king and a bishop can't give mate." }
  const o = least(good, x => toCorner(x.pos) * 100 + distance(x.to, q) * 10 + (x.m.captured ? 0 : 1))
  if (near(pos.bk, q))
    return {
      o,
      step: 3,
      text:
        o.to === q
          ? "Into the corner. The bishop can't attack this square, so nobody can drive you out."
          : 'Step out and back in again. In the corner or next to it, it is always a draw.',
    }
  return {
    o,
    step: near(o.to, q) ? 2 : 1,
    text: near(o.to, q)
      ? 'Next to the corner. From here on it is a draw.'
      : distance(o.to, q) < distance(pos.bk, q)
        ? 'Run for the corner in front of the pawn.'
        : 'The short way is shut, so walk around.',
  }
}

/* ---------- Queen against a pawn about to promote ---------- */
function stopPawn(pos, options) {
  const quick = fastest(winning(options))
  const [[foe, pawn]] = pos.black
  const queening = file(pawn)
  const mate = quick.find(o => o.m.san.endsWith('#'))
  if (mate) return { o: mate, step: 4, text: 'Checkmate.' }
  const blocked = pos.bk === queening
  const kinds = [
    [
      o => o.to === pawn,
      4,
      foe === 'q' ? 'Take the new queen.' : 'Take the pawn. King and queen against king is a win.',
    ],
    [o => foe === 'q' && inCheck(o.pos), 4, 'Keep checking. Your king is close enough to help.'],
    [() => foe === 'q', 4, 'Black has a new queen, but your king is close, and there is no good way to stop the mate.'],
    [
      o => o.type === 'k' && blocked,
      3,
      'The king blocks its own pawn. That gives you a free move, so bring your king closer.',
    ],
    [o => o.type === 'q' && o.to === queening, 1, 'Stand on the queening square. The pawn is stuck.'],
    [o => inCheck(o.pos), 1, 'Check. The aim is to get the king in front of its own pawn.'],
    [o => o.type === 'k', 3, 'Bring your king closer.'],
    [o => sees('q', o.to, pawn, pos.wk, pos.bk), 2, 'Attack the pawn, so the king has to stay and guard it.'],
    [() => true, 2, 'Bring the queen closer, ready to check again.'],
  ]
  for (const [fits, step, text] of kinds) {
    const list = quick.filter(fits)
    if (list.length) return { o: least(list, x => distance(x.to, pos.bk)), step, text }
  }
}

/* ---------- The outside pawn as a decoy ---------- */
function decoy(pos, options) {
  const quick = fastest(winning(options))
  const target = pawnOf(pos, 'black')
  const outside = pos.white.find(([, s]) => file(s) % 7 === 0)?.[1]
  const kinds = [
    [promotes, 4, 'Make a queen.'],
    [o => o.to === target, 3, 'Take the pawn. Your last pawn now has a free road, and your king is beside it.'],
    [o => o.from === outside && !inSquare(o.pos, o.to), 4, 'Run. The king is too far away to catch this pawn.'],
    [o => o.from === outside, 1, 'Push the outside pawn. The king has to go after it, or it queens.'],
    [
      o => o.type === 'k' && distance(o.to, target) < distance(pos.wk, target),
      2,
      "Head for the black pawn. Its king can't guard it and watch your runner too.",
    ],
    [o => o.type === 'k', 2, "A waiting step. Black has to move, and its king can't watch both pawns."],
    [() => true, 4, 'Push the pawn.'],
  ]
  for (const [fits, step, text] of kinds) {
    const list = quick.filter(fits)
    if (list.length) return { o: least(list, x => (target === undefined ? 0 : distance(x.pos.wk, target))), step, text }
  }
}

const COACHES = {
  queen,
  rook,
  rr: ladder,
  qq: ladder,
  qr: ladder,
  pawn: push,
  queenpawn: stopPawn,
  decoy,
  shoulder,
  bishop,
}

/* The move to teach: { o, step, text }. `memory` lasts a whole game. In it are
   the last step of the other king, and whether a position came up twice. Then
   the coach drops its own ideas for the fastest win, so it can't go in circles. */
export function advise(ending, side, pos, options, memory) {
  if (side === 'b') return ending === 'bishop' ? hide(pos, options) : hold(pos, options)
  return COACHES[ending](pos, options, memory)
}
