/* The Philidor Position, played from philidor.json because five pieces are too
   many to solve in the browser. tools/philidor.py writes that file:
     starts: for each exercise, [position, number of its node]
     nodes:  [on, also, bad] for a position where Black (you) is to move
       on    the moves of the method: { move: [[White's reply, next node], ...] }.
             No replies, or no next node, means the draw is settled.
       also  other moves that hold the draw
       bad   [[text number and White's moves, the moves it is about], ...] */
import { Chess } from '../practice/chess.js'
import { way } from './coach.js'
import { rank, read, squareOf } from './endings.js'
import { distance } from './solver.js'

const NAME = { r: 'rook', p: 'pawn', k: 'king', q: 'queen' }

const TEXTS = [
  'White simply takes your rook.',
  'This runs into checkmate.',
  "You let White's king onto the row in front of its pawn. Now it has shelter, and the pawn goes through.",
  'White gives a check first and takes your rook with the next move.',
  'The pawn runs on, and you have no check to stop it.',
  "White's king walks up beside its pawn and hides there. Your rook isn't far enough away to keep checking.",
  'White gets the king and pawn through from here.',
  'You get the pawn, but you lose the rook for it.',
]
const SETTLED = "White's king finds no shelter and no way forward. That's a draw."

// Half of the games are played the other way round, left for right.
const turned = uci => uci.replace(/[a-h]/g, f => 'hgfedcba'['abcdefgh'.indexOf(f)])
const turnedFen = name => {
  const [board, turn] = name.split(' ')
  return `${board
    .split('/')
    .map(row => [...row].reverse().join(''))
    .join('/')} ${turn}`
}

export class PhilidorGame {
  constructor(line, data) {
    const list = data.starts[line.id]
    const [name, node] = list[Math.floor(Math.random() * list.length)]
    const flip = Math.random() < 0.5
    const fen = `${flip ? turnedFen(name) : name} - - 0 1`
    Object.assign(this, { line, data, node, fen, game: new Chess(fen), view: flip ? turned : s => s })
  }
  get mine() {
    return this.game.turn() === 'b'
  }
  options() {
    return this.game
      .moves({ verbose: true })
      .map(m => ({ m, from: squareOf(m.from), to: squareOf(m.to), type: m.piece }))
  }
  judge(o) {
    const [on, also, bad] = this.data.nodes[this.node]
    const move = this.view(o.m.lan)
    if (on[move]) return { slow: null }
    if (also.split(' ').includes(move))
      return {
        also: true,
        text: "That holds too, but it isn't the method. Let the rook do the work, in the right place.",
      }
    const [about] = bad.find(([, moves]) => moves.split(' ').includes(move))
    const [text, ...shown] = about.split(' ')
    return { bad: true, title: 'That loses the draw', text: TEXTS[text], shown: shown.map(this.view) }
  }
  play(o) {
    if (this.mine) this.replies = this.data.nodes[this.node][0][this.view(o.m.lan)]
    this.game.move(o.m.san)
    const mover = this.mine ? "White's" : 'Your'
    const takes = o.m.captured ? ` and took the ${NAME[o.m.captured]}` : ''
    const end = this.mine ? this.node === null : !this.replies.length
    return {
      said: `${mover} ${NAME[o.type]} went ${way(o.from, o.to, 'b')}${takes}.`,
      end: end
        ? this.game.fen().split(' ')[0].includes('P')
          ? SETTLED
          : 'The pawn is gone, and the draw is safe.'
        : null,
    }
  }
  respond() {
    const [reply, next] = this.replies[Math.floor(Math.random() * this.replies.length)]
    this.node = next
    return this.options().find(o => o.m.lan === this.view(reply))
  }
  box() {
    return []
  }

  advise() {
    const pos = read(this.game.fen())
    const pawn = pos.white.find(([t]) => t === 'p')[1]
    const rook = pos.black.find(([t]) => t === 'r')[1]
    const good = this.options().filter(o => this.data.nodes[this.node][0][this.view(o.m.lan)])
    const takes = good.find(o => o.m.captured)
    if (takes) return { o: takes, step: 0, text: `Take the ${NAME[takes.m.captured]}. The draw is safe.` }
    const nearest = s => good.reduce((a, b) => (distance(b.to, s) < distance(a.to, s) ? b : a))
    const far = good.reduce((a, b) => (distance(b.to, pos.wk) > distance(a.to, pos.wk) ? b : a))
    if (this.game.isCheck())
      return {
        o: nearest(pawn + 8),
        step: 0,
        text: 'Step out of the check, and stay as near the front of the pawn as you can.',
      }
    if (rank(pawn) < 5)
      return rank(rook) === 5
        ? { o: far, step: 2, text: 'Just wait. Slide the rook along the row, well away from the white king.' }
        : { o: far, step: 1, text: "That's the third row from your side. White's king can't cross it." }
    if (rank(rook) > 2)
      return {
        o: far,
        step: 3,
        text: 'The pawn stepped onto your row, so its king has lost its shelter. Take the rook to the far end of the board.',
      }
    const check = good.find(o => o.m.san.includes('+'))
    return check
      ? { o: check, step: 4, text: 'Check from far away. The king has nowhere to hide.' }
      : { o: far, step: 4, text: 'Keep the rook far away, ready to check again.' }
  }
}
