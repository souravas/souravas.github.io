import '../../../../shared/appearance/theme-dialog.js'
import { registerOffline } from '../../../../shared/components/offline.js'
import { PIECE, color } from '../practice/board.js'
import { Chess } from '../practice/chess.js'
import { SolvePage, fromUci } from '../practice/puzzles.js'
import { BLUE, RED, acts, button, esc } from '../practice/ui.js'
import { SETS } from './positions.js'
import { progress } from './progress.js'

registerOffline('/chess/blunders')

// What a position of the mixed set was about. Castling speaks for itself.
const ABOUT = {
  guard: 'a piece with a job',
  backRank: 'the back row',
  pawn: 'a free pawn',
  fork: 'a fork',
  pin: 'a pin',
  discovered: 'a discovered attack',
}

// "the rook takes the pawn on a7"
function inWords(fen, uci) {
  const m = new Chess(fen).move(fromUci(uci))
  if (m.san.startsWith('O')) return `you castle on the ${m.san.startsWith('O-O-O') ? 'queen' : 'king'}'s side`
  const does = m.captured ? `takes the ${PIECE[m.captured]} on ${m.to}` : `goes to ${m.to}`
  return `the ${PIECE[m.piece]} ${does}${m.promotion ? ' and becomes a queen' : ''}`
}

/* First the question, then, after a mistake, the reply that punishes it. You play that one
   for the other side and the rest is shown. The moves of a safe position are the reply to
   be afraid of and your answer to it, to look at afterwards. */
class Blunders extends SolvePage {
  constructor(options) {
    super(options)
    Object.assign(this.actions, {
      safe: () => this.judge(true),
      mistake: () => this.judge(false),
      better: () => this.look(0),
      show: () => this.show(),
    })
  }
  sideOf(line) {
    return line.fen.split(' ')[1]
  }
  get foe() {
    return color(this.T.side === 'w' ? 'b' : 'w')
  }
  start() {
    super.start()
    this.T.state = 'ask'
    this.render()
  }
  judge(safe) {
    const { T } = this
    if (T.state !== 'ask') return
    const { line } = T
    T.saw = safe === line.safe
    if (!T.saw) T.errors++
    this.play(fromUci(line.moves[0]))
    if (line.safe) {
      this.finish()
      return
    }
    T.verdict = T.saw ? "<b>Right, it's a mistake.</b>" : "<b>No, it's a mistake.</b>"
    T.state = 'you'
    this.render()
  }
  found(over) {
    if (!over) {
      const { T } = this
      const next = () => {
        this.play(fromUci(T.line.moves[T.ply]))
        this.found(T.ply >= T.line.moves.length)
      }
      this.later(next, 900)
      return
    }
    this.finish()
  }
  finish() {
    const { line, history } = this.T
    const offered = { ...fromUci(line.moves[0]), color: RED }
    if (!line.safe)
      Object.assign(history[0], {
        arrows: [offered, { ...fromUci(line.better), color: BLUE }],
        said: `Better: ${inWords(line.fen, line.better)}.`,
      })
    super.finish()
  }
  // The reply you might have been afraid of, and your answer
  show() {
    const { T } = this
    const next = () => {
      this.play(fromUci(T.line.moves[T.ply]))
      const more = T.ply < T.line.moves.length
      if (more) T.timer = setTimeout(next, 1100)
      this.render()
    }
    next()
  }

  task() {
    return this.T.state === 'ask' || this.T.line.safe ? 'Is this move safe?' : `Find ${this.foe}'s best reply`
  }
  prompt() {
    return `What does ${this.foe} play now?`
  }
  waiting() {
    return ''
  }
  drawBoard() {
    const { T } = this
    const { line, state, board, history, view } = T
    if (state === 'ask') {
      board.set({ fen: line.fen, arrows: [{ ...fromUci(line.moves[0]), color: BLUE }] })
      return
    }
    super.drawBoard()
    if (state === 'done' && line.safe && view === null && T.ply === 1 && line.moves[1])
      board.set({ ...history.at(-1), arrows: [{ ...fromUci(line.moves[1]), color: RED }] })
  }
  coach() {
    const { state, line } = this.T
    if (state !== 'ask') return super.coach()
    return `<p class="ask">Your idea: ${inWords(line.fen, line.moves[0])}.</p>${acts(button('safe', 'Safe'), button('mistake', 'Mistake'))}`
  }
  done() {
    const { T } = this
    const { line } = T
    const about = ABOUT[line.kind] ? `This one was about ${ABOUT[line.kind]}. ` : ''
    const title = line.safe
      ? T.saw
        ? "Right, it's safe."
        : "No, it's safe."
      : T.clean
        ? 'You saw it and punished it.'
        : T.saw
          ? 'You saw the mistake, but needed help with the reply.'
          : 'It was a mistake.'
    const more = line.safe
      ? T.ply < line.moves.length && button('show', 'Show me on the board')
      : button('better', 'Show a better move')
    return this.ending(title, about + esc(line.why), ...(more ? [more] : []))
  }
}

new Blunders({
  title: 'Is this move safe?',
  all: 'All sets',
  one: 'position',
  sets: SETS,
  scores: progress,
  columns: [
    [
      [
        'leave',
        'What you leave behind',
        'The piece you move had something to do, or the pawn you take was there for a reason.',
      ],
    ],
    [
      ['allow', 'What you allow', 'Your move gives the other side a tactic.'],
      ['mixed', 'Mixed', 'As in a game, where nobody tells you what to look for. Castling comes up here too.'],
    ],
  ],
}).open()
