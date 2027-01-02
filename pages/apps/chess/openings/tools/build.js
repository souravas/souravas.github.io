/* Builds ../answers.json: what the page says about every move that isn't the line's own.

  node pages/apps/chess/openings/tools/build.js                          after editing mistakes.js
  node pages/apps/chess/openings/tools/build.js path/to/stockfish.exe    after adding new moves

Checks every line, asks Stockfish to rate every legal move in every position where it is your turn,
and turns the refutations into short explanations. Engine results are kept in analysis.json, so only
new positions are analysed. */
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { Chess } from '../../practice/chess.js'
import { MATE, Track, VALUE, analyse, epd, lines, play, readCache as read, win } from '../../practice/tools/engine.js'
import { OPENINGS } from '../repertoire.js'
import MISTAKES from './mistakes.js'

const CACHE = resolve(import.meta.dirname, 'analysis.json')
export const readCache = () => read(CACHE)
const OUT = resolve(import.meta.dirname, '../answers.json')
const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }

/* ── checking the repertoire ─────────────────────────────── */

// -> { problems, positions: epd -> fen for each position where it's your turn }
export function check() {
  const problems = [],
    positions = new Map()
  for (const op of OPENINGS) {
    const answers = new Map(),
      first = op.side === 'w' ? 0 : 1
    for (const key of op.clashes) problems.push(`${op.id}: two different notes for ${key}`)
    for (const ln of op.lines) {
      const b = new Chess(),
        id = `${op.id}/${ln.id}`
      for (const [i, san] of ln.san.entries()) {
        const after = ln.san.slice(0, i).join(' '),
          key = epd(b),
          fen = b.fen()
        let m
        try {
          m = b.move(san)
        } catch {
          problems.push(`${id}: illegal ${san} after ${after}`)
          break
        }
        if (m.san !== san) problems.push(`${id}: write ${m.san} instead of ${san}`)
        if (i % 2 !== first) continue
        if ((answers.get(key) ?? san) !== san) problems.push(`${id}: ${san} vs ${answers.get(key)} after ${after}`)
        if (!answers.has(key)) answers.set(key, san)
        if (!positions.has(key)) positions.set(key, fen)
        const path = ln.san.slice(0, i + 1).join(' ')
        if (!op.notes[path]) problems.push(`${id}: no note for ${path}`)
      }
      if (ln.san.length % 2 === first) problems.push(`${id}: should end on your own move`)
    }
    for (const [path, moves] of Object.entries(MISTAKES[op.id] ?? {})) {
      const b = new Chess()
      try {
        for (const s of path.split(' ')) b.move(s)
        for (const [s, text] of Object.entries(moves)) ownMistake(b, s, text)
      } catch (e) {
        problems.push(`${op.id}: bad mistake entry ${path}: ${e.message}`)
        continue
      }
      if (!answers.has(epd(b))) problems.push(`${op.id}: mistake entry for a position no line reaches: ${path}`)
      else if (answers.get(epd(b)) in moves) problems.push(`${op.id}: mistake entry for the correct move: ${path}`)
    }
    try {
      new Chess(op.target, { skipValidation: true })
    } catch (e) {
      problems.push(`${op.id}: bad target: ${e.message}`)
    }
  }
  return { problems, positions }
}

// A hand-written entry -> its move, its text and the moves to show on the board.
function ownMistake(before, san, entry) {
  const b = new Chess(before.fen()),
    uci = b.move(san).lan,
    [text, shown = ''] = entry.split(' => ')
  return {
    uci,
    text,
    shown: shown
      .split(' ')
      .filter(Boolean)
      .map(s => b.move(s).lan),
  }
}

/* ── explanations ────────────────────────────────────────── */

const lostText = n =>
  ({
    1: 'a pawn',
    2: 'the equivalent of two pawns',
    3: 'a piece',
    4: 'a piece and a pawn',
    5: 'a rook',
    6: 'a rook and a pawn',
  })[n] ?? (n >= 7 && n <= 10 ? 'a whole queen' : 'a decisive amount of material')
const victimText = type => ({ p: 'a pawn', r: 'a rook', q: 'your queen' })[type] ?? 'a piece'

// The pieces of `me` that the piece landing with `reply` attacks and that are worth more than it or undefended.
function attackedBy(c, reply, me) {
  const foe = reply.color,
    hit = new Set()
  for (const p of c.board().flat()) {
    if (p?.color !== me || p.type === 'p' || !c.attackers(p.square, foe).includes(reply.to)) continue
    if (p.type === 'k' || VALUE[p.type] > VALUE[reply.piece] || !c.attackers(p.square, me).length) hit.add(p.type)
  }
  const rank = t => (t === 'k' ? 10 : VALUE[t])
  return [...hit].sort((x, y) => rank(y) - rank(x) || (x < y ? -1 : 1)).map(t => NAME[t])
}

// b: the position. mv: the move to explain, with its score and the play expected after it. book: the line's move and its score.
// -> [level, text, how many moves of the refutation are worth showing]. Level 0 means the move is fine.
// '@' in the text stands for the first move of the refutation.
function explain(b, mv, cp, pv, book, bestCp, recapture) {
  const drop = win(book.cp) - win(cp)
  let level = drop < 4.5 ? 0 : drop < 10 ? 1 : drop < 20 ? 2 : 3
  // Some book moves (1...d5, 1...f5) aren't the engine's favorite. An idle move that scores the same isn't "fine".
  if (!level && cp < book.cp + 10 && win(bestCp) - win(cp) >= 5.5) level = 1
  if (book.mates) return [Math.max(level, 1), "There's a checkmate on the board right now, and this isn't it.", 0]
  if (!level) return [0, '', 0]
  if (!pv.length) return [level, '', 0]

  const me = b.turn(),
    foe = me === 'w' ? 'b' : 'w',
    Foe = foe === 'b' ? 'Black' : 'White',
    { piece } = mv
  const a = new Chess(mv.after),
    c = new Chess(mv.after),
    reply = play(c, pv[0])

  // forced mate
  if (cp <= -MATE + 40) {
    if (c.isCheckmate()) return [3, `${Foe} has @, and that's checkmate.`, 1]
    const n = MATE + cp,
      mates = n ? Math.floor((n + 1) / 2) : 1
    return [3, `This runs into a forced checkmate, starting with @.`, Math.min(pv.length, 2 * mates - 1)]
  }

  // walk the refutation and find the first quiet point where material is really gone
  const t = new Track(b, me)
  t.play(mv.lan)
  let settled = null
  for (let i = 0; i < pv.length; i++) {
    t.play(pv[i])
    let { net } = t
    if (t.turn !== me || net >= 0) continue
    const e = t.copy()
    if (i + 1 < pv.length && e.play(pv[i + 1])) continue // not quiet yet
    if (t.inCheck()) continue
    // must still be gone at the end of the line we know
    for (const u of pv.slice(i + 2)) e.play(u)
    if (e.net > net && !e.inCheck()) net = e.net
    if (net < 0) {
      settled = { i, lost: -net }
      break
    }
  }

  const takesBack = book.captured && !mv.captured
  if (settled && book.cp - cp >= 60 * Math.min(settled.lost, 5)) {
    const { i, lost } = settled,
      victim = reply.captured ?? 'p'
    let loss = lostText(lost)
    // a clean win of a piece: taken, and our best reply is not to take back on that square
    const clean = reply.captured && (i === 0 || pv[1].slice(2, 4) !== reply.to)
    if (clean && VALUE[victim] - 2 <= lost && lost <= VALUE[victim] + 1) {
      loss = victimText(victim)
      if (reply.to === mv.to)
        return [
          level,
          mv.captured
            ? `You can take there, but @ takes back and you've lost ${loss}.`
            : `@ simply takes your ${NAME[victim]} and you get nothing for it.`,
          1,
        ]
      return [
        level,
        victim !== 'p' && b.attackers(reply.to, foe).length
          ? `Your ${NAME[victim]} on ${reply.to} was under attack and this doesn't save it. @ costs you ${loss}.`
          : `This leaves your ${NAME[victim]} on ${reply.to} without enough protection. @ costs you ${loss}.`,
        1,
      ]
    }
    if (reply.captured && i && !clean) {
      const back = c.get(reply.to).type
      if (VALUE[victim] > VALUE[back] && VALUE[back] > 0)
        return [level, `@ takes your ${NAME[victim]}. You can take back, but you only get a ${NAME[back]} for it.`, 2]
    }
    if (clean && VALUE[victim] >= 3)
      return [level, `@ takes your ${NAME[victim]}, and when the dust settles you're down ${loss}.`, i + 1]
    if (reply.captured) return [level, `${Foe} starts with @, and when the dust settles you're down ${loss}.`, i + 1]
    const [x, y] = attackedBy(c, reply, me)
    if (y) return [level, `@ attacks your ${x} and your ${y} at the same time. You'll lose ${loss}.`, i + 1]
    return [level, `${Foe} plays @, and a few moves later you're down ${loss}.`, i + 1]
  }

  if (takesBack && book.to === recapture)
    return [level, `${Foe} just took something on ${recapture}. Take back first, everything else can wait.`, 1]
  if (level === 3 && reply.captured && reply.captured !== 'p')
    return [
      3,
      `This ignores what ${Foe} is threatening. @ takes your ${NAME[reply.captured]} and you're in real trouble.`,
      1,
    ]
  if (takesBack)
    return [
      level,
      `There's a ${NAME[b.get(book.to)?.type ?? 'p']} on ${book.to} you could have taken. ${Foe} answers @ and the chance is gone.`,
      1,
    ]

  // no material lost, so explain the idea instead
  const hit = c.attackers(mv.to, foe),
    before = a.attackers(mv.to, foe)
  const light = hit.some(s => c.get(s).type !== 'k' && VALUE[c.get(s).type] < VALUE[piece])
  const fresh = hit.includes(reply.to) || hit.some(s => !before.includes(s))
  const home = me === 'w' ? '1' : '8',
    file = mv.from[0]
  const undeveloped = b
    .board()
    .flat()
    .filter(p => p?.color === me && p.square[1] === home && 'nb'.includes(p.type)).length
  const canCastle = x => Object.values(x.getCastlingRights(me)).some(Boolean)
  const castling = canCastle(b),
    castles = mv.san.startsWith('O-O'),
    awayFromHome = mv.from[1] !== home

  if (piece === 'r' && castling && !canCastle(a))
    return [level, `Moving this rook gives up castling for good. ${Foe} continues with @.`, 1]
  if (piece === 'r' && castling && (mv.from === 'h1' || mv.from === 'h8'))
    return [
      level,
      `Once this rook moves you can't castle kingside, which is the safest home for your king. ${Foe} continues with @.`,
      1,
    ]
  if (piece === 'k' && castling && !castles)
    return [
      level,
      `Moving the king gives up castling for good. ${Foe} continues with @ and your king stays exposed.`,
      1,
    ]
  if (piece !== 'p' && light && fresh)
    return [level, `@ attacks your ${NAME[piece]} right away. You have to move it again while ${Foe} gains time.`, 1]
  if (piece === 'q' && b.moveNumber() <= 7)
    return [level, `The queen comes out without a target. ${Foe} answers @ and gets ahead in development.`, 1]
  if (piece === 'p' && 'ah'.includes(file))
    return [level, `An edge pawn doesn't help you develop or fight for the center. ${Foe} uses the free move for @.`, 1]
  if (piece === 'p' && file === 'g')
    return [level, `This weakens the squares around your king and doesn't help your center. ${Foe} plays @.`, 1]
  if (piece === 'p' && file === 'f')
    return [level, `Moving the f-pawn here opens lines toward your own king. ${Foe} plays @.`, 1]
  if (piece === 'n' && 'ah'.includes(mv.to[0]))
    return [
      level,
      `On the edge this knight controls half as many squares. ${Foe} plays @ and is happier in the center.`,
      1,
    ]
  if (piece !== 'p' && awayFromHome && mv.to[1] === home)
    return [level, `Going backwards gives ${Foe} a free move, and @ uses it.`, 1]
  if (piece !== 'p' && awayFromHome && undeveloped >= 2)
    return [
      level,
      `You're moving the same ${NAME[piece]} again while other pieces still sit at home. ${Foe} plays @.`,
      1,
    ]
  if (c.isCheck() && !c.isCheckmate())
    return [level, `${Foe} gets @ with check, and you have to respond instead of following your plan.`, 1]
  if (level === 1) return [1, `It won't lose the game, but it's slow. ${Foe} uses the time for @.`, 1]
  if (level === 2) return [2, `This misses the point of the position. ${Foe} plays @ and takes over.`, 1]
  return [3, `There was something urgent to do here. ${Foe} plays @ and you're in real trouble.`, 1]
}

/* ── output ──────────────────────────────────────────────── */

/* answers.json holds { texts, id: { at, pos } } with an entry for each opening.
   at[line id][n] is the number of the position before your nth move in that line.
   pos[number] is a list of [level, text number, refutation, moves]: what to say about those moves.
   '@' in a text stands for the first move of the refutation. Text 0 is empty, for a level 0 move the engine prefers
   to the line's own. Any legal move that isn't listed is simply fine. */
export function build(cache) {
  const texts = new Map([['', 0]]),
    openings = {},
    weak = []
  for (const op of OPENINGS) {
    const at = {},
      pos = [],
      numbers = new Map(),
      own = new Map(),
      first = op.side === 'w' ? 0 : 1
    for (const [path, moves] of Object.entries(MISTAKES[op.id] ?? {})) {
      const b = new Chess()
      for (const s of path.split(' ')) b.move(s)
      for (const [s, entry] of Object.entries(moves)) {
        const o = ownMistake(b, s, entry)
        own.set(`${epd(b)} ${o.uci}`, o)
      }
    }
    for (const ln of op.lines) {
      const b = new Chess()
      let recapture = null
      at[ln.id] = []
      for (const [i, san] of ln.san.entries()) {
        const key = epd(b),
          before = b.fen(),
          m = b.move(san)
        if (i % 2 === first) {
          if (!numbers.has(key)) {
            numbers.set(key, pos.length)
            const best = Math.max(...Object.values(cache[key]).map(([cp]) => cp)),
              [cp] = cache[key][m.lan]
            if (win(best) - win(cp) > 5)
              weak.push([win(best) - win(cp), `${op.id} ${ln.san.slice(0, i + 1).join(' ')} ${cp} ${best}`])
            pos.push(
              rows(new Chess(before), cache[key], { ...m, cp, mates: b.isCheckmate() }, best, recapture, u =>
                own.get(`${key} ${u}`),
              ),
            )
          }
          at[ln.id].push(numbers.get(key))
        }
        recapture = m.captured ? m.to : null
      }
    }
    openings[op.id] = { at, pos }
  }
  weak.sort((x, y) => y[0] - x[0])
  return { answers: lines({ texts: [...texts.keys()], ...openings }), weak }

  function rows(b, rated, book, best, recapture, ownFor) {
    const grouped = new Map()
    for (const mv of b.moves({ verbose: true })) {
      if (mv.lan === book.lan) continue
      const [cp, pv] = rated[mv.lan],
        own = ownFor(mv.lan)
      let [level, text, n] = explain(b, mv, cp, pv, book, best, recapture),
        shown = pv.slice(0, n)
      if (own) {
        text = own.text
        shown = own.shown.length ? own.shown : pv.slice(0, Math.max(n, 3))
      } else if (!level && cp <= book.cp + 15) continue
      if (!texts.has(text)) texts.set(text, texts.size)
      const row = [level, texts.get(text), shown.join(' ')],
        key = row.join()
      if (grouped.has(key)) grouped.get(key)[3] += ' ' + mv.lan
      else grouped.set(key, [...row, mv.lan])
    }
    return [...grouped.values()]
  }
}

if (import.meta.main) {
  const { problems, positions } = check()
  for (const p of problems) console.error('PROBLEM', p)
  if (problems.length) process.exit(1)
  const { answers, weak } = build(await analyse(positions, CACHE, process.argv[2]))
  // The line's own moves that the engine rates well below its favourite.
  for (const [n, text] of weak) console.log('WEAK', n.toFixed(1), text)
  writeFileSync(OUT, answers)
  console.log(`wrote answers.json, ${Math.round(answers.length / 1024)} KB`)
}
