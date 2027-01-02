import '../../../../shared/appearance/theme-dialog.js'
import { registerOffline } from '../../../../shared/components/offline.js'
import { SolvePage } from '../practice/puzzles.js'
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
  // Each puzzle starts one move early, so you see what the other side just played.
  sideOf(line) {
    return line.fen.split(' ')[1] === 'w' ? 'b' : 'w'
  }
  start() {
    super.start()
    this.later(() => this.theirs(), 800)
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
      ['mixed', 'Mixed', 'The real test, because in a game nobody tells you either.'],
    ],
  ],
}).open()
