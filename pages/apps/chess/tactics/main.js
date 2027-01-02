import '../../../../shared/appearance/theme-dialog.js'
import { registerOffline } from '../../../../shared/components/offline.js'
import { PIECE, color, mini } from '../practice/board.js'
import { Chess } from '../practice/chess.js'
import * as ui from '../practice/ui.js'
import { BLUE, RED, acts, button, esc, plural, show, tool, view } from '../practice/ui.js'
import * as progress from './progress.js'
import { byId, record, scoreOf } from './progress.js'
import { THEMES } from './puzzles.js'

registerOffline('/chess/tactics')
const intro = document.getElementById('intro')
// What the page says about wrong moves. tools/build.js describes the format.
const answers = ui.lateFile('answers')
const fromUci = uci => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
const shown = op => op.arrows.map(([from, to]) => ({ from, to, color: BLUE }))
const thumb = op => mini(op.target, 'w', op.marks, '-s')
const link = (op, line) => `#/t/${op.id}/${line.id}`

/* ---------- All themes ---------- */
function home() {
  const next = progress.upNext()
  const misses = progress.missList().length
  const started = Object.keys(progress.store.lines).length > 0
  const group = (id, title, about) =>
    `<section class="sheet"><div class="side-head"><h2 class="heading">${title}</h2><p>${about}</p></div>
      ${THEMES.filter(op => op.group === id)
        .map(op => ui.groupRow(progress, op, { art: thumb(op), words: ['puzzle', 'puzzles'] }))
        .join('')}</section>`
  show(
    'Chess tactics',
    `${
      next
        ? ui.upNext({
            art: thumb(next.op),
            small: `${next.line.name} of ${next.op.lines.length}`,
            name: next.op.name,
            why: next.op.tag,
            href: link(next.op, next.line),
            action: started ? 'Continue' : 'Start here',
          })
        : ''
    }
    <nav class="drills" aria-label="Drills">
      ${misses ? `<a class="tool" href="#/misses">Fix ${plural(misses, 'missed puzzle')}</a>` : ''}
      <a class="tool" href="#/o/mixed">Mixed set</a>
    </nav>
    <div class="sides">
      <div>${group('mates', 'Checkmates', 'Patterns that end the game at once.')}
        ${group('next', 'Next level', 'You give something up, or do the unexpected move first.')}</div>
      <div>${group('basic', 'Basic tactics', 'The ways most pieces get lost.')}
        ${group('mixed', 'Mixed', 'The real test, because in a game nobody tells you either.')}</div>
    </div>
    ${ui.legend(started, false)}`,
  )
  ui.onReset(progress, home)
}

/* ---------- One theme ---------- */
const STATE = { 1: 'full', 0.5: 'half', 0: 'zero' }
const SAY = { 1: 'solved twice in a row', 0.5: 'solved once', 0: 'missed last time' }
// Every puzzle as a numbered box, coloured by its score
const boxes = (op, now) =>
  `<div class="puzzles">${op.lines
    .map((line, i) => {
      const s = scoreOf(op, line)
      const label = `Puzzle ${i + 1}, rated ${line.rating}${s === null ? '' : ', ' + SAY[s]}`
      return `<a class="box ${STATE[s] ?? ''}" href="${link(op, line)}" aria-label="${label}" title="${label}"${line === now ? ' aria-current="true"' : ''}>${i + 1}</a>`
    })
    .join('')}</div>`

function theme(op) {
  const next = op.lines.find(line => scoreOf(op, line) === null) ?? op.lines.find(line => scoreOf(op, line) !== 1)
  const tried = op.lines.filter(line => record(op, line)).length
  const ratings = op.lines.map(line => line.rating)
  show(
    op.name,
    `<a class="back-link" href="#/">← All themes</a>
    <h1>${esc(op.name)}</h1><p class="about-opening">${esc(op.tag)}</p>
    <div class="opening-columns"><section class="about sheet" aria-labelledby="look">${mini(op.target, 'w', op.marks, '', shown(op))}
      <h2 class="heading" id="look">What to look for</h2><p>${esc(op.look)}</p></section>
    <section class="sheet" aria-labelledby="lines"><div class="lines-head"><h2 class="heading" id="lines">Puzzles</h2><span>rated ${Math.min(...ratings)} to ${Math.max(...ratings)}</span></div>
      <div class="puzzle-list">${boxes(op)}
      <div class="acts"><a class="tool primary" href="${link(op, next ?? op.lines[0])}">${next ? (tried ? 'Continue' : 'Start') : 'Play them again'}</a></div>
      <p>Solve one cleanly for half a point, and again another time for the full one.</p></div></section></div>`,
  )
}

/* ---------- Solving a puzzle ---------- */
let T = null // the puzzle being solved
function stop() {
  clearTimeout(T?.timer)
  T = null
}

// kind: 'theme' | 'misses'
function trainer(kind, options) {
  answers.load() // tried again at the first wrong move
  T = { kind, timer: 0, ...options }
  const [back, where] = kind === 'theme' ? [`#/o/${T.op.id}`, T.op.name] : ['#/', 'All themes']
  T.ui = ui.trainer('Chess tactics', {
    back,
    where,
    lower: '<div class="method" tabindex="0" role="group" aria-label="Help and puzzles" data-lower></div>',
  })
  start()
}

// Put up T.line, one move early, so you see what the other side just played.
function start() {
  clearTimeout(T.timer)
  const game = new Chess(T.line.fen)
  const side = game.turn() === 'w' ? 'b' : 'w'
  if (T.side !== side) {
    T.board = ui.mountBoard(T.ui, side, onMove)
    T.side = side
  }
  document.title = `${T.op.name}: ${T.line.name}`
  Object.assign(T, { game, ply: 0, state: 'opp', view: null, legal: null, tries: 0, hint: 0, errors: 0, helped: false })
  Object.assign(T, {
    soft: null,
    wrong: null,
    right: false,
    history: [{ fen: game.fen(), last: [], said: 'Before the last move.' }],
  })
  render()
  T.timer = setTimeout(theirs, 800)
}

const foe = () => color(T.side === 'w' ? 'b' : 'w')
function play(move) {
  const mine = T.game.turn() === T.side
  const m = T.game.move(move)
  const who = mine ? 'You' : foe()
  const said = m.promotion
    ? `${who} made a new queen.`
    : m.captured
      ? `${who} took the ${PIECE[m.captured]} with the ${PIECE[m.piece]}.`
      : `${who} moved the ${PIECE[m.piece]}.`
  T.history.push({ fen: T.game.fen(), last: [m.from, m.to], said })
  Object.assign(T, { ply: T.ply + 1, legal: null })
}
function theirs() {
  play(fromUci(T.line.moves[T.ply]))
  Object.assign(T, { state: 'you', tries: 0, hint: 0, wrong: null, soft: null })
  render()
}

const legal = () => (T.legal ??= T.game.moves({ verbose: true }).filter(m => !m.promotion || m.promotion === 'q'))
const answer = () => legal().find(m => m.lan === T.line.moves[T.ply])

// -> { good, text, shown } for a move that isn't the answer
function explain(lan) {
  if (!answers.data) return { good: false, text: "The explanation for it didn't load.", shown: [] }
  const row = answers.data[T.line.id][T.ply >> 1].find(([, , moves]) => moves.split(' ').includes(lan))
  if (!row) return { good: false, text: 'There is something much stronger here, and this lets it go.', shown: [] }
  const [text, moves] = row
  return { good: text < answers.data.good, text: answers.data.texts[text], shown: moves ? moves.split(' ') : [] }
}

async function onMove(m) {
  if (T.state !== 'you') return
  const { game } = T
  T.view = null
  // Any checkmate will do.
  if (m.lan === answer().lan || m.san.endsWith('#')) {
    play(m)
    T.right = true
    if (m.san.endsWith('#') || T.ply >= T.line.moves.length) finish()
    else {
      T.state = 'opp'
      render()
      T.timer = setTimeout(theirs, 600)
    }
    return
  }
  const position = { fen: m.after, last: [m.from, m.to] }
  Object.assign(T, { soft: null, state: 'wait', show: position })
  if (!answers.data) {
    render()
    await answers.load()
    if (T?.game !== game) return // left or restarted meanwhile
  }
  const { good, text, shown: moves } = explain(m.lan)
  if (good) {
    T.soft = text
    render()
    T.timer = setTimeout(() => {
      T.state = 'you'
      render()
    }, 900)
    return
  }
  T.tries++
  T.errors++
  Object.assign(T, { state: 'wrong', wrong: { ...position, text, shown: moves, at: 0 } })
  render()
}

function finish() {
  const { op, line } = T
  T.state = 'done'
  T.clean = !T.errors && !T.helped
  progress.update(op, line, { seen: true, tried: true, streak: T.clean ? (record(op, line)?.streak || 0) + 1 : 0 })
  if (T.clean) progress.solved(op, line)
  else progress.missed(op, line)
  render()
}

function takeBack() {
  clearTimeout(T.timer)
  T.state = 'you'
  render()
  T.ui.board.focus({ preventScroll: true })
}

// Show on the board what a wrong move leads to.
function playOut() {
  clearTimeout(T.timer)
  const { wrong } = T
  Object.assign(wrong, { at: 0, running: true })
  render()
  const step = () => {
    wrong.at++
    wrong.running = wrong.at < wrong.shown.length
    render()
    if (wrong.running) T.timer = setTimeout(step, 1000)
  }
  T.timer = setTimeout(step, 450)
}
function wrongPosition() {
  const { fen, last, shown: moves, at } = T.wrong
  const game = new Chess(fen)
  const m = moves
    .slice(0, at)
    .map(uci => game.move(fromUci(uci)))
    .at(-1)
  return { fen: game.fen(), last: m ? [m.from, m.to] : last }
}

function hint() {
  if (T.state !== 'you') return
  Object.assign(T, { helped: true, hint: Math.min(2, T.hint + 1), soft: null, view: null })
  render()
}

/* ---------- Drawing it ---------- */
const revealed = () => T.hint >= 2 || T.tries >= 3
function render() {
  const { op, line, ui: parts } = T
  renderBoard()
  // The mixed set and the missed puzzles don't say what it is.
  const secret = op.id === 'mixed' || T.kind === 'misses'
  const small = T.kind === 'misses' ? `Missed puzzles, ${T.i + 1} of ${T.queue.length}` : op.name
  parts.head.innerHTML = ui.head(`${small}, you play ${color(T.side)}`, secret ? 'Find the best move' : goal())
  parts.tally.textContent = `${line.name} of ${op.lines.length}, rated ${line.rating}`
  parts.tally.hidden = T.kind === 'misses'
  parts.coach.innerHTML = coach()
  parts.coach.scrollTop = 0
  renderTools()
  parts.lower.innerHTML = `${secret ? '' : `<p class="look"><b>What to look for</b> ${esc(op.look)}</p>`}${T.kind === 'misses' ? '' : boxes(op, line)}`
  ui.connect(parts, ACTIONS, { focus: !T.wrong?.running })
}
const goal = () =>
  ({ mateIn1: 'Mate in one', mateIn2: 'Mate in two', backRankMate: 'Find the mate', smotheredMate: 'Find the mate' })[
    T.op.id
  ] ?? 'Find the best move'

function renderBoard() {
  const { board, state } = T
  // A new position has nothing to do with the last one, so its pieces don't slide into place.
  board.root.classList.toggle('still', T.history.length < 2)
  const { fen, last } = T.history[T.view ?? T.history.length - 1]
  if (T.view !== null) board.set({ fen, last })
  else if (state === 'wait') board.set(T.show)
  else if (state === 'wrong') {
    const { running, shown: moves, last: bad, at } = T.wrong
    const now = wrongPosition()
    const arrows = !running && !at && moves.length ? [{ ...fromUci(moves[0]), color: RED }] : []
    board.set({ fen: now.fen, last: at ? now.last : [], classes: at ? {} : { bad }, arrows })
  } else if (state === 'you') {
    const { from, to } = answer()
    const classes = !revealed() && T.hint === 1 ? { hint: [from] } : {}
    board.set({ fen, last, legal: legal(), classes, arrows: revealed() ? [{ from, to, color: BLUE }] : [] })
  } else board.set({ fen, last })
}

const said = text => `<p class="said">${text}</p>`
function coach() {
  const { state, line, op } = T
  if (T.view !== null)
    return `<div class="ask"><p>${esc(T.history[T.view].said)}</p></div>${acts(button('live', 'Back to the current move', true))}`
  if (state === 'done') {
    const s = scoreOf(op, line)
    const title = T.clean
      ? s === 1
        ? 'Solved again. Full point.'
        : 'Solved.'
      : T.errors
        ? 'Solved, with corrections.'
        : 'Solved, with help.'
    const kind = line.kind ? `This one is called ${byId[line.kind].name.toLowerCase()}. ` : ''
    const last = T.kind === 'misses' && T.i === T.queue.length - 1
    const more = last ? button('home', 'Done', true) : button('following', 'Next puzzle', true)
    return `${ui.result(s, title, `${kind}${esc(line.why)}`)}${acts(more, button('again', 'Play it again'))}`
  }
  if (state === 'wrong') {
    const { text, shown: moves, at } = T.wrong
    const more = moves.length > 1 || at ? button('out', at ? 'Show it again' : 'Show me on the board') : ''
    return ui.note('red', 'Not that one', text) + acts(button('back', 'Take it back', true), more)
  }
  const out = []
  if (T.right) out.push(said('<b>Right.</b>'))
  if (T.soft) out.push(ui.note('blue', 'Not the best yet', T.soft))
  if (state !== 'you') return out.join('') || said(`Watch ${foe()}'s move.`)
  out.push(said(`<b>${esc(T.history.at(-1).said)}</b>`))
  const { piece, to } = answer()
  if (revealed())
    out.push(
      `<div class="ask"><b class="play">${PIECE[piece][0].toUpperCase()}${PIECE[piece].slice(1)} to ${to}</b></div>`,
    )
  else if (T.hint === 1) out.push(`<p class="ask">Move the marked ${PIECE[piece]}.</p>`)
  else out.push(`<p class="ask">${T.tries ? 'Have another go.' : T.ply > 1 ? 'And now?' : 'Your move.'}</p>`)
  return out.join('')
}

function renderTools() {
  const at = T.view ?? T.history.length - 1
  const free = ['you', 'done'].includes(T.state)
  T.ui.tools.innerHTML = `${T.state === 'done' ? '' : tool('hint', T.hint ? 'Show the move' : 'Hint', T.state !== 'you' || revealed())}
    ${ui.steps(free && at > 0, free && T.view !== null)}`
}
function look(i) {
  if (!['you', 'done'].includes(T.state)) return
  T.view = i >= T.history.length - 1 ? null : Math.max(0, i)
  render()
}

const ACTIONS = {
  hint,
  back: takeBack,
  out: playOut,
  live: () => look(Infinity),
  prev: () => look((T.view ?? T.history.length - 1) - 1),
  next: () => T.view !== null && look(T.view + 1),
  again: () => start(),
  home: () => {
    location.hash = '#/'
  },
  following: () => {
    if (T.kind === 'misses') {
      T.i++
      Object.assign(T, T.queue[T.i])
      start()
      return
    }
    const next = progress.nextIn(T.op, T.line)
    location.hash = next ? link(T.op, next) : `#/o/${T.op.id}`
  },
}

/* ---------- Addresses ----------
   #/o/<theme>, #/t/<theme>/<puzzle> and #/misses. Anything else is the list. */
function route() {
  const was = T
  stop()
  const [, page, a, b] = location.hash.split('/')
  const op = Object.hasOwn(byId, a) ? byId[a] : null
  const line = op?.lines.find(other => other.id === b)
  const queue = page === 'misses' ? progress.missList() : []
  intro.hidden = true
  // From one puzzle to the next, the page stays as it is.
  if (page === 't' && line && was?.op === op && was.kind === 'theme' && view.querySelector('.trainer')) {
    T = Object.assign(was, { line })
    start()
    return
  }
  scrollTo(0, 0)
  if (page === 'o' && op) theme(op)
  else if (page === 't' && line) trainer('theme', { op, line })
  else if (queue.length) trainer('misses', { queue, i: 0, ...queue[0] })
  else {
    intro.hidden = false
    home()
  }
}
addEventListener('hashchange', route)
ui.arrowKeys(ACTIONS, () => T)
route()
