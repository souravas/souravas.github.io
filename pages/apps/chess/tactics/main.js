import '../../../../shared/appearance/theme-dialog.js'
import { registerOffline } from '../../../../shared/components/offline.js'
import { color } from '../practice/board.js'
import { SolvePage, fromUci, said } from '../practice/puzzles.js'
import { RED, button, esc, plural } from '../practice/ui.js'
import { aroundKing } from './king.js'
import { progress } from './progress.js'
import { THEMES } from './puzzles.js'

registerOffline('/chess/tactics')

const GOALS = {
  mateIn1: 'Mate in one',
  mateIn2: 'Mate in two',
  backRankMate: 'Find the mate',
  smotheredMate: 'Find the mate',
}

class Tactics extends SolvePage {
  constructor(options) {
    super(options)
    Object.assign(this.actions, {
      count: () => {
        this.T.counting = !this.T.counting
        this.render()
      },
      threat: () => this.look(1),
    })
  }
  // Each puzzle starts one move early, so you see what the other side just played.
  sideOf(line) {
    return line.fen.split(' ')[1] === 'w' ? 'b' : 'w'
  }
  start() {
    super.start()
    this.T.counting = false
    this.later(() => this.theirs(), 800)
  }
  finish() {
    const { line, history } = this.T
    if (line.threat)
      Object.assign(history[1], {
        arrows: [{ ...fromUci(line.threat), color: RED }],
        said: 'This is what they threatened.',
      })
    super.finish()
  }

  /* ---------- Attacks on the king ---------- */
  // Who is around the king, before your first move of an attack
  get around() {
    const { op, ply, game, side } = this.T
    if (this.secret || op.id !== 'kingsideAttack' || ply !== 1) return null
    return aroundKing(game.fen(), side === 'w' ? 'b' : 'w')
  }
  aside() {
    const { around } = this
    if (!around) return ''
    const { attackers, defenders } = around
    const king = `${color(this.T.side === 'w' ? 'b' : 'w')}'s king`
    return said(
      `Near ${king}: <b>${plural(attackers.length, 'attacker')}</b> of yours, <b>${plural(defenders.length, 'defender')}</b>.${this.T.counting ? ' Yours are blue, theirs red.' : ''}`,
    )
  }
  marks() {
    const { around } = this
    return around && this.T.counting ? { zone: around.attackers, bad: around.defenders } : {}
  }
  tools() {
    const show = this.T.state === 'you' && this.T.view === null && this.around
    return `${show ? button('count', this.T.counting ? 'Hide them' : 'Show who counts') : ''}${super.tools()}`
  }

  // A threat is only told once you have answered it.
  done() {
    const { line } = this.T
    const more = line.threat ? [button('threat', 'Show the threat')] : []
    return this.ending(this.solvedTitle(), `${this.kind()}${esc(line.why)}`, ...more)
  }
  detail(line) {
    return `, rated ${line.rating}`
  }
  range(op) {
    return `rated ${op.lines[0].rating} to ${op.lines.at(-1).rating}`
  }
  task() {
    return (!this.secret && GOALS[this.T.op.id]) || 'Find the best move'
  }
}

new Tactics({
  title: 'Chess tactics',
  all: 'All themes',
  one: 'puzzle',
  sets: THEMES,
  scores: progress,
  columns: [
    [
      ['mates', 'Checkmates', 'Patterns that end the game at once.'],
      ['next', 'Next level', 'You give something up, or do the unexpected move first.'],
    ],
    [
      ['basic', 'Basic tactics', 'The ways most pieces get lost.'],
      ['attack', 'Attack and defense', 'Count the attackers, see what they threaten, and prepare your own move.'],
      ['mixed', 'Mixed', 'The real test, because in a game nobody tells you either.'],
    ],
  ],
}).open()
