import '../../../../shared/appearance/theme-dialog.js'
import { registerOffline } from '../../../../shared/components/offline.js'
import { Chess } from '../practice/chess.js'
import { PuzzlePage } from '../practice/puzzles.js'
import * as ui from '../practice/ui.js'
import { BLUE, RED, esc, tool } from '../practice/ui.js'
import { SETS } from './positions.js'
import { progress } from './progress.js'
import { breaks, chasers, guardsOf, inFront, pushes } from './structure.js'
import { KINDS, whose } from './words.js'

registerOffline('/chess/pawns')

const COUNTS = [1, 2, 3, 4, 5]
const capital = text => text[0].toUpperCase() + text.slice(1)

/* A question is answered with a tap on the board, a number, or a pawn push. Nothing is stored about the
   answers: structure.js works them out from the position. */
class Pawns extends PuzzlePage {
  constructor(options) {
    super(options)
    Object.assign(this.actions, { reveal: () => this.reveal() })
    for (const n of COUNTS) this.actions[`count${n}`] = () => this.answer(n)
  }
  sideOf(line) {
    return line.fen.split(' ')[1]
  }
  start() {
    super.start()
    const { T } = this
    const { fen, side, yours } = T.line
    const topic = KINDS[T.op.id]
    const x = { fen, side, yours, you: T.side }
    Object.assign(T, { topic, x, state: 'ask', shown: false, wrong: null, found: topic.find(x) })
    this.render()
  }

  /* ---------- Answering ---------- */
  onTap(square) {
    const { T } = this
    if (T.state !== 'ask' || T.topic.count) return
    // A pawn break may also be tapped where it goes to.
    if (T.topic.moves) {
      if (pushes(T.line.fen).some(({ m }) => m.to === square)) this.answer(square)
      return
    }
    if (T.op.id !== 'outpost') {
      const piece = new Chess(T.line.fen).get(square)
      if (piece?.type !== 'p' || piece.color !== T.line.side) {
        // Not an answer, only a slip of the finger
        T.wrong = { text: `Tap one of ${whose(T.line)} pawns.` }
        this.render()
        return
      }
    }
    this.answer(square)
  }
  onMove(m) {
    this.answer(m.to)
  }
  answer(given) {
    const { T } = this
    if (T.state !== 'ask') return
    if (T.topic.count ? given === T.found.length : T.found.includes(given)) {
      this.finish()
      return
    }
    T.errors++
    T.wrong = { square: T.topic.count ? null : given, text: T.topic.wrong(T.x, given), miss: true }
    this.render()
  }
  reveal() {
    Object.assign(this.T, { helped: true, shown: true, wrong: null })
    this.render()
  }

  /* ---------- Drawing it ---------- */
  task() {
    return capital(this.T.topic.ask(whose(this.T.line), this.T.line))
  }
  // The answer on the board, and for a wrong square what speaks against it
  drawBoard() {
    const { T } = this
    const { board, line, op, topic, state, shown, wrong, found } = T
    const { fen, side } = line
    const classes = {}
    const arrows = []
    const last = [] // colored like a last move, for every other island
    if (state === 'done' || shown) {
      classes.zone = topic.count ? found.filter((_, i) => i % 2 === 0).flat() : found
      if (topic.count) last.push(...found.filter((_, i) => i % 2).flat())
      if (op.id === 'outpost') for (const from of guardsOf(fen, side, found[0])) arrows.push({ from, to: found[0] })
      if (op.id === 'backward') arrows.push({ from: found[0], to: inFront(side, found[0]) })
      if (op.id === 'break') {
        const [{ m, hits }] = breaks(fen)
        arrows.push({ from: m.from, to: m.to }, { from: m.to, to: hits[0], color: RED })
      }
    } else if (wrong?.square) {
      classes.bad = [wrong.square]
      if (op.id === 'outpost') {
        const ahead = inFront(side, wrong.square)
        // The enemy pawn steps beside the square in front, and from there it attacks.
        for (const p of chasers(fen, side, wrong.square))
          arrows.push({ from: p, to: p[1] === ahead[1] ? wrong.square : p[0] + ahead[1], color: RED })
      }
    }
    const asking = state === 'ask'
    board.set({
      fen,
      last,
      classes,
      arrows: arrows.map(a => ({ color: BLUE, ...a })),
      legal: asking && topic.moves ? pushes(fen).map(({ m }) => m) : [],
      taps: asking && !topic.count,
    })
  }
  coach() {
    const { topic, state, wrong, shown, found, x } = this.T
    if (state === 'done') {
      const { clean, errors } = this.T
      const title = clean ? 'Right.' : errors ? 'Right, with corrections.' : 'Right, with help.'
      return this.ending(title, `${esc(topic.why(found, x))} <b>${esc(topic.advice(x, found))}</b>`)
    }
    const how = topic.count
      ? `<div class="acts">${COUNTS.map(n => `<button class="tool count" type="button" data-do="count${n}">${n}</button>`).join('')}</div>`
      : ''
    const note = wrong ? ui.note(wrong.miss ? 'red' : 'blue', wrong.miss ? 'Not that one' : 'Almost', wrong.text) : ''
    const ask = shown ? 'The answer is marked.' : wrong ? 'Have another go.' : this.how()
    return `${note}<p class="ask">${ask}</p>${how}`
  }
  how() {
    const { topic, op } = this.T
    if (topic.count) return 'Count the groups.'
    if (topic.moves) return 'One pawn push offers a trade. Play it on the board.'
    return op.id === 'outpost' ? 'One empty square in their half is safe from every pawn.' : 'Tap it on the board.'
  }
  tools() {
    const { state, shown } = this.T
    return state === 'done' ? '' : tool('reveal', 'Show me', shown)
  }
}

new Pawns({
  title: 'Chess pawns',
  all: 'All sets',
  one: 'position',
  sets: SETS,
  scores: progress,
  columns: [
    [['weak', 'Weak pawns', 'Find them first. Then decide whether anybody can attack them.']],
    [['strong', 'What to use', 'A pawn that runs, a square nobody can take from you, and how to open lines.']],
  ],
}).open()
