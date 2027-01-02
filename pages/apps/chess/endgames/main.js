import '../../../../shared/appearance/theme-dialog.js'
import { registerOffline } from '../../../../shared/components/offline.js'
import { PIECE, color, mini } from '../practice/board.js'
import { Chess } from '../practice/chess.js'
import * as ui from '../practice/ui.js'
import { BLUE, RED, acts, button, esc, plural, show, tool } from '../practice/ui.js'
import { fileFor, nameOf, prepare, read, table, tableFor, value } from './endings.js'
import { SolvedGame, choose, deal } from './game.js'
import { LESSONS } from './lessons.js'
import { PhilidorGame } from './philidor.js'
import * as progress from './progress.js'
import { byId, record, scoreOf } from './progress.js'

registerOffline('/chess/endgames')
const intro = document.getElementById('intro')
const OWN = 'On your own'
const thumb = op => mini(op.target, op.side, op.marks, '-s')
let T = null // the exercise being played
const fromUci = uci => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })

/* ---------- Getting an ending ready ----------
   The browser solves what it needs the first time, in slices. The Philidor
   positions are a file. */
const loading = {}
const philidor = ui.lateFile('philidor')
const pause = () => globalThis.scheduler?.yield?.() ?? new Promise(resolve => setTimeout(resolve))
async function solve(name) {
  const work = prepare(name)
  for (;;) {
    // Short slices keep the page smooth. While someone waits for it, longer ones get it done sooner.
    const until = performance.now() + (T?.state === 'load' ? 50 : 10)
    while (performance.now() < until) if (work.next().done) return
    await pause()
  }
}
async function fetchPhilidor() {
  await philidor.load()
  if (!philidor.data) throw new Error('No Philidor positions')
}
// The rook trades are in a file of their own and need nothing worked out.
const isReady = name => name === 'trade' || (name === 'philidor' ? !!philidor.data : !!table(name))
// One at a time, so two lessons never do the same work
let queue = Promise.resolve()
function load(name) {
  if (!loading[name]) {
    const work = () => (name === 'philidor' ? fetchPhilidor() : solve(name))
    loading[name] = queue.then(work)
    queue = loading[name].catch(() => {
      loading[name] = null // so it can be tried again
    })
  }
  return loading[name]
}
// Ahead of time, for an exercise that is likely to come next
const warmUp = ({ ending, files = [0] }) => {
  for (const f of files) if (!isReady(tableFor(ending, f))) load(tableFor(ending, f)).catch(() => {})
}

/* ---------- All endgames ---------- */
const sides = ({ lines }) => {
  const played = new Set(lines.filter(line => !line.quiz).map(line => line.side))
  if (!played.size) return 'you judge it'
  return played.size > 1 ? 'you play both sides' : played.has('w') ? 'you win it' : 'you hold the draw'
}
const lessonRow = op =>
  ui.groupRow(progress, op, {
    art: thumb(op),
    note: sides(op),
    words: ['exercise', 'exercises'],
  })

function home() {
  const next = progress.upNext()
  const misses = progress.missList().length
  const started = Object.keys(progress.store.lines).length > 0
  const group = (name, title, about) =>
    `<section class="sheet"><div class="side-head"><h2 class="heading">${title}</h2><p>${about}</p></div>
      ${LESSONS.filter(op => op.group === name)
        .map(lessonRow)
        .join('')}</section>`
  show(
    'Chess endgames',
    `${
      next
        ? ui.upNext({
            art: thumb(next.op),
            small: next.op.name,
            name: next.line.name,
            why: next.why || next.line.when + '.',
            href: `#/t/${next.op.id}/${next.line.id}/${next.line.quiz ? 'test' : next.mode}`,
            action: started ? 'Continue' : 'Start here',
          })
        : ''
    }
    <nav class="drills" aria-label="Drills">
      ${misses ? `<a class="tool" href="#/misses">Fix ${plural(misses, 'missed position')}</a>` : ''}
      <a class="tool" href="#/drill">Mixed drill</a>
    </nav>
    <div class="sides">
      ${group('mates', 'Basic checkmates', 'Start from a random position and mate a king that runs as long as it can.')}
      ${group('theory', 'Theoretical endgames', 'The result is known. Learn the method, then play either side.')}
    </div>
    ${ui.legend(started)}`,
  )
  ui.onReset(progress, home)
  if (next) warmUp(next.line)
}

/* ---------- One lesson ---------- */
function lesson(op) {
  show(
    op.name,
    `<a class="back-link" href="#/">← All endgames</a>
    <h1>${esc(op.name)}</h1><p class="about-opening">${esc(op.tag)}</p>
    <div class="opening-columns"><section class="about sheet" aria-labelledby="plan">${mini(op.target, op.side, op.marks)}<p class="caption">${esc(op.target_note)}</p>
      <h2 class="heading" id="plan">The method</h2><ol class="plan">${op.plan.map(step => `<li>${esc(step)}</li>`).join('')}</ol></section>
    ${ui.lineList(progress, op, { title: 'Exercises', heads: ['Learn these first', 'Then these'], test: OWN })}</div>`,
  )
  warmUp(op.lines[0])
}

/* ---------- Playing an exercise ---------- */
function stop() {
  clearTimeout(T?.timer)
  T = null
}

// kind: 'line' | 'drill' | 'misses'
function trainer(kind, title, options) {
  T = { kind, timer: 0, ...options }
  const [back, where] = kind === 'line' ? [`#/o/${T.op.id}`, T.op.name] : ['#/', 'All endgames']
  T.ui = ui.trainer(title, {
    back,
    where,
    lower:
      '<div class="method" tabindex="0" role="group" aria-label="The method"><ol class="plan" data-method></ol></div>',
  })
  start()
}

// A new run of T.line in T.mode
function start() {
  const walk = T.mode === 'learn' || T.kind !== 'line'
  Object.assign(T, { round: 0, rounds: walk ? 1 : T.line.rounds, errors: 0, helped: false })
  setUp()
}

// Put up a position, from the list of missed ones or a new one.
async function setUp() {
  clearTimeout(T.timer)
  const mine = T
  const { line } = T
  Object.assign(T, {
    game: null,
    state: 'load',
    failed: false,
    wrong: null,
    soft: null,
    quiz: null,
    view: null,
    said: null,
    good: null,
  })
  Object.assign(T, { tries: 0, hint: 0, history: [] })
  if (T.side !== line.side) {
    T.board = ui.mountBoard(T.ui, line.side, onMove)
    T.side = line.side
  }
  const given = T.kind === 'misses' ? T.queue[T.i].fen : null
  const wanted = choose(line)
  const name = tableFor(line.ending, given ? fileFor(line.ending, read(given)) : wanted.f)
  if (!isReady(name)) {
    render()
    try {
      await load(name)
    } catch {
      if (T !== mine) return
      T.failed = true
      render()
      return
    }
    if (T !== mine || T.line !== line) return // left meanwhile
  }
  if (line.quiz) {
    T.quiz = { at: 0, ...(given ? { fen: given, ...askAgain(line, given) } : deal(line, wanted)) }
    T.game = { game: new Chess(T.quiz.fen), box: () => [] }
    T.state = 'ask'
  } else {
    T.game =
      line.ending === 'philidor'
        ? new PhilidorGame(line, philidor.data)
        : new SolvedGame(line, given ?? deal(line, wanted).fen)
    T.state = T.game.mine ? 'you' : 'opp'
  }
  T.history = [{ fen: T.game.game.fen(), last: [], said: 'The starting position.' }]
  render()
  if (!given) warmUp(line) // the other files, for the next position
  if (T.state === 'opp') T.timer = setTimeout(theirs, 700)
}
function askAgain(line, fen) {
  if (line.cards) return line.cards.find(card => card.fen === fen)
  const pos = read(fen)
  return line.ask(pos, value(pos), line.ask.length > 2 ? new SolvedGame(line, fen).options() : null)
}

function play(o) {
  const { said, end } = T.game.play(o)
  T.history.push({ fen: T.game.game.fen(), last: [o.m.from, o.m.to], said })
  return { said, end }
}

function theirs() {
  const { said, end } = play(T.game.respond())
  T.said = said
  if (end) finish(end)
  else {
    Object.assign(T, { state: 'you', tries: 0, hint: 0, wrong: null })
    render()
  }
}

const fen = () => T.game.game.fen()
const options = () => (T.quiz ? [] : T.game.options())

function onMove(m) {
  if (T.state !== 'you') return
  const { op, line, game } = T
  const o = options().find(x => x.m.lan === m.lan)
  const verdict = game.judge(o)
  T.view = null
  if (verdict.also) {
    Object.assign(T, {
      state: 'wait',
      show: { fen: m.after, last: [m.from, m.to] },
      soft: { title: 'That holds too', text: verdict.text },
    })
    render()
    T.timer = setTimeout(() => {
      T.state = 'you'
      render()
    }, 900)
    return
  }
  if (verdict.bad) {
    T.tries++
    T.errors++
    if (T.mode === 'test' && T.tries === 1 && !T.hint) progress.missed(op, line, fen())
    Object.assign(T, {
      state: 'wrong',
      soft: null,
      wrong: {
        title: verdict.title,
        text: verdict.text,
        shown: verdict.shown,
        fen: m.after,
        last: [m.from, m.to],
        at: 0,
      },
    })
    render()
    return
  }
  if (T.mode === 'test' && !T.tries && !T.hint) progress.solved(op, line, fen())
  const { o: wanted, text } = game.advise()
  T.good = {
    title: o === wanted ? 'Right.' : T.mode === 'learn' ? 'That works too.' : 'Good.',
    text: o === wanted ? text : '',
  }
  const { end } = play(o)
  T.soft = verdict.slow
  T.said = null
  if (end) finish(end)
  else if (T.kind === 'misses') finish('')
  else {
    T.state = 'opp'
    render()
    T.timer = setTimeout(theirs, 600)
  }
}

// A quiz question, answered
function answer(i) {
  const { op, line, quiz } = T
  const right = i === quiz.answer
  quiz.given = i
  if (right) progress.solved(op, line, quiz.fen)
  else {
    T.errors++
    progress.missed(op, line, quiz.fen)
  }
  T.state = 'told'
  render()
}

function finish(end) {
  clearTimeout(T.timer)
  const { op, line } = T
  T.end = end
  if (T.round + 1 < T.rounds) T.state = 'next'
  else {
    T.state = 'done'
    T.cleanRun = !T.errors && !T.helped
    if (T.kind === 'misses') {
      if (T.cleanRun) T.clean++
    } else if (T.mode === 'learn') progress.update(op, line, { seen: true })
    else {
      const streak = T.cleanRun ? (record(op, line)?.streak || 0) + 1 : 0
      progress.update(op, line, { seen: true, tried: true, streak })
      if (T.kind === 'drill') {
        T.done++
        if (T.cleanRun) T.clean++
      }
    }
  }
  render()
}

function takeBack() {
  clearTimeout(T.timer)
  T.state = 'you'
  render()
  T.ui.board.focus({ preventScroll: true })
}

// Show on the board what a wrong move leads to, or how a quiz position goes on.
function playOut() {
  clearTimeout(T.timer)
  const show = T.quiz ?? T.wrong
  Object.assign(show, { at: 0, running: true })
  render()
  const step = () => {
    show.at++
    show.running = show.at < show.shown.length
    render()
    if (show.running) T.timer = setTimeout(step, 900)
  }
  T.timer = setTimeout(step, 450)
}
// The position after the first `at` of some moves
function position({ fen: from, last = [], shown, at }) {
  const game = new Chess(from)
  const moves = shown.slice(0, at).map(uci => game.move(fromUci(uci)))
  const m = moves.at(-1)
  return { fen: game.fen(), last: m ? [m.from, m.to] : last }
}

function hint() {
  if (T.state !== 'you') return
  if (T.mode === 'test') {
    if (!T.hint && !T.tries) progress.missed(T.op, T.line, fen())
    T.helped = true
  }
  Object.assign(T, { hint: Math.min(2, T.hint + 1), soft: null, view: null })
  render()
}

/* ---------- Drawing it ---------- */
const revealed = () => T.mode === 'learn' || T.hint >= 2 || T.tries >= 2

function render() {
  const { op, line, ui: parts } = T
  renderBoard()
  const you = `you play ${color(line.side)}`
  const [small, big] =
    T.kind === 'misses'
      ? [`Missed positions, ${T.i + 1} of ${T.queue.length}`, op.name]
      : T.kind === 'drill' && T.state !== 'done'
        ? [`Mixed drill, ${you}`, 'What do you do here?']
        : [line.quiz ? op.name : `${op.name}, ${you}`, line.name]
  const modes = T.kind === 'line' && !line.quiz ? ui.modeSwitch(T.mode, OWN) : ''
  parts.head.innerHTML = ui.head(small, big, modes)
  parts.tally.textContent =
    T.kind === 'drill' && T.done
      ? `${T.clean} of ${T.done} clean`
      : T.rounds > 1
        ? `Position ${T.round + 1} of ${T.rounds}`
        : ''
  parts.coach.innerHTML = coach()
  parts.coach.scrollTop = 0
  renderTools()
  renderMethod()
  for (const el of parts.coach.querySelectorAll('[data-answer]')) el.onclick = () => answer(+el.dataset.answer)
  ui.connect(parts, ACTIONS, { onMode: setMode, focus: !T.wrong?.running && !T.quiz?.running })
}

function setMode(mode) {
  T.mode = mode
  history.replaceState(null, '', `#/t/${T.op.id}/${T.line.id}/${mode}`)
  start()
}

const names = squares => squares.map(nameOf)
function renderBoard() {
  const { board, state, quiz } = T
  // A new position has nothing to do with the last one, so its pieces don't slide into place.
  board.root.classList.toggle('still', T.history.length < 2)
  if (!T.game) board.set({ fen: '8/8/8/8/8/8/8/8 w - - 0 1' })
  else if (T.view !== null) board.set(T.history[T.view])
  else if (state === 'wait') board.set(T.show)
  else if (quiz) {
    const { fen, last } = quiz.at ? position(quiz) : quiz
    const arrows =
      quiz.at || !(T.line.cards || state === 'told') || !quiz.shown ? [] : [{ ...fromUci(quiz.shown[0]), color: BLUE }]
    board.set({ fen, last, arrows, classes: state === 'told' && !quiz.at ? { zone: names(quiz.zone) } : {} })
  } else if (state === 'wrong') {
    const { running, shown, last: bad, at } = T.wrong
    const now = position(T.wrong)
    const arrows = !running && !at && shown.length ? [{ ...fromUci(shown[0]), color: RED }] : []
    board.set({ fen: now.fen, last: at ? now.last : [], classes: at ? {} : { bad }, arrows })
  } else if (state === 'you') {
    const classes = {}
    const arrows = []
    if (revealed()) {
      const { from, to } = T.game.advise().o.m
      arrows.push({ from, to, color: BLUE })
    } else if (T.hint === 1) classes.hint = [T.game.advise().o.m.from]
    if (revealed() || T.soft) classes.zone = names(T.game.box())
    board.set({ fen: fen(), last: T.history.at(-1).last, legal: options().map(o => o.m), classes, arrows })
  } else board.set({ fen: fen(), last: T.history.at(-1).last })
}

const said = text => `<p class="said">${text}</p>`
function coach() {
  const { state, quiz, line } = T
  if (state === 'load')
    return T.failed
      ? ui.note('red', "This lesson didn't load", 'Check the connection and try again.') +
          acts(button('retry', 'Try again', true))
      : said('Working out the ending…')
  if (T.view !== null)
    return `<div class="ask"><p>${esc(T.history[T.view].said)}</p></div>${acts(button('live', 'Back to the current move', true))}`
  if (state === 'ask')
    return `<p class="ask">${esc(line.question(read(quiz.fen)))}</p><div class="acts">${line.choices
      .map((choice, i) => `<button class="tool" type="button" data-answer="${i}">${esc(choice)}</button>`)
      .join('')}</div>`
  if (state === 'told') {
    const right = quiz.given === quiz.answer
    const verdict = ui.note(right ? 'green' : 'red', `${right ? 'Right.' : 'No.'} ${line.told[quiz.answer]}`, quiz.text)
    const more = quiz.shown?.length > 1 ? button('out', quiz.at ? 'Show it again' : 'Show me on the board') : ''
    return verdict + acts(button('next', T.round + 1 < T.rounds ? 'Next position' : 'Finish', true), more)
  }
  if (state === 'done') return done()
  if (state === 'next')
    return `${good()}<div class="result"><h2>${esc(T.end)}</h2></div>${acts(button('next', 'Next position', true))}`
  if (state === 'wrong') {
    const { title, text, shown, at } = T.wrong
    const more = shown.length > 1 || at ? button('out', at ? 'Show it again' : 'Show me on the board') : ''
    return ui.note('red', title, text) + acts(button('back', 'Take it back', true), more)
  }
  const out = [good()]
  if (T.soft) out.push(ui.note('blue', T.soft.title, T.soft.text))
  if (state !== 'you') return out.join('') || said('&nbsp;')
  if (T.said) out.push(said(`<b>${esc(T.said)}</b>`))
  if (revealed()) out.push(`<div class="ask"><b class="play">${playThis()}</b>${esc(T.game.advise().text)}</div>`)
  else if (T.hint === 1) out.push(`<p class="ask">Move the marked ${PIECE[T.game.advise().o.m.piece]}.</p>`)
  else if (T.wrong) out.push('<p class="ask">Have another go.</p>')
  else out.push(`<p class="ask">${T.history.length === 1 ? goal() : 'Your move.'}</p>`)
  return out.join('')
}
const good = () => (T.good && !T.wrong ? said(`<b>${T.good.title}</b> ${esc(T.good.text)}`) : '')
const goal = () => `Your move. ${T.line.side === 'w' ? 'Win this.' : 'Hold the draw.'}`
function playThis() {
  const { m } = T.game.advise().o
  return `${PIECE[m.piece][0].toUpperCase() + PIECE[m.piece].slice(1)} to ${m.to}`
}

function done() {
  const { op, line, kind } = T
  const end = T.end ? said(`<b>${esc(T.end)}</b>`) : ''
  if (kind === 'misses') {
    const last = T.i === T.queue.length - 1
    const total = said(
      `That's all of them. You got ${T.clean} of ${T.queue.length} on the first try. A position leaves this list once you get it right twice.`,
    )
    return `${good()}${end}${last ? total : ''}${acts(last ? button('home', 'Done', true) : button('nextmiss', 'Next one', true))}`
  }
  if (T.mode === 'learn')
    return `<div class="result"><h2>${esc(T.end)}</h2></div>${said('That is the whole method. Now try it from a new position, without the arrows.')}${acts(button('test', `Play it ${OWN.toLowerCase()}`, true), button('again', 'Walk through another'))}`
  const s = scoreOf(op, line)
  const mistakes =
    line.quiz && T.errors ? [`${T.rounds - T.errors} of ${T.rounds} right.`, 'Get them all right to score.'] : null
  const result = ui.result(s, ...(mistakes ?? ui.verdict(T.cleanRun, s, T.errors)))
  const buttons =
    kind === 'drill'
      ? [button('nextdrill', 'Next game', true)]
      : s === 1
        ? [button('nextline', 'Next exercise', true), button('again', 'Play another')]
        : [button('again', 'Play another', true), button('nextline', 'Next exercise')]
  return result + end + acts(...buttons)
}

function renderTools() {
  const { state, line } = T
  const playing = T.game && !T.quiz
  const at = T.view ?? T.history.length - 1
  const free = playing && !['wrong', 'wait', 'opp'].includes(state)
  const help = playing && !['done', 'next'].includes(state)
  T.ui.tools.innerHTML = `${help ? tool('hint', T.hint ? 'Show the move' : 'Hint', state !== 'you' || revealed()) : ''}
    ${T.kind === 'line' && !line.quiz && state !== 'done' ? tool('again', 'New position') : ''}
    ${T.quiz ? '' : ui.steps(free && at > 0, free && T.view !== null)}`
  T.ui.tools.hidden = !!T.quiz
}

function renderMethod() {
  const { op, line, state } = T
  const plan = (line.side === 'b' && op.hold) || op.plan
  const now = state === 'you' && T.view === null && (revealed() || T.hint) ? T.game.advise().step : 0
  // A drill and a quiz don't give the method away.
  const hidden = (T.kind === 'drill' || line.quiz) && !['done', 'told'].includes(state)
  T.ui.method.innerHTML = hidden
    ? ''
    : plan.map((step, i) => `<li${i + 1 === now ? ' class="now"' : ''}>${esc(step)}</li>`).join('')
  const box = T.ui.method.parentElement
  const li = T.ui.method.querySelector('.now')
  if (li) box.scrollTop = li.offsetTop - box.clientHeight / 2 + li.offsetHeight / 2
}
function look(i) {
  if (!T.game || T.quiz || ['wrong', 'wait', 'opp'].includes(T.state)) return
  T.view = i >= T.history.length - 1 ? null : Math.max(0, i)
  render()
}

const ACTIONS = {
  hint,
  back: takeBack,
  out: playOut,
  retry: () => setUp(),
  live: () => look(Infinity),
  prev: () => look((T.view ?? T.history.length - 1) - 1),
  next: () => {
    if (T.state === 'told' && T.kind === 'misses') finish('')
    else if (T.state === 'told' && T.round + 1 >= T.rounds) finish('')
    else if (['told', 'next'].includes(T.state)) {
      T.round++
      setUp()
    } else if (T.view !== null) look(T.view + 1)
  },
  again: () => start(),
  test: () => setMode('test'),
  home: () => {
    location.hash = '#/'
  },
  nextline: () => {
    const next = progress.after(T.op, T.line)
    location.hash = next ? `#/t/${next.op.id}/${next.line.id}/${next.line.quiz ? 'test' : next.mode}` : '#/'
  },
  nextdrill: () => {
    Object.assign(T, progress.draw(T.line))
    start()
  },
  nextmiss: () => {
    T.i++
    Object.assign(T, { op: T.queue[T.i].op, line: T.queue[T.i].line })
    start()
  },
}

/* ---------- Addresses ----------
   #/o/<lesson>, #/t/<lesson>/<exercise>/<learn or test>, #/drill and
   #/misses. Anything else is the list. */
function route() {
  stop()
  const [, page, a, b, mode] = location.hash.split('/')
  const op = Object.hasOwn(byId, a) ? byId[a] : null
  const line = op?.lines.find(other => other.id === b)
  const queued = page === 'misses' ? progress.missList() : []
  intro.hidden = true
  scrollTo(0, 0)
  if (page === 'o' && op) lesson(op)
  else if (page === 't' && line)
    trainer('line', `${op.name}: ${line.name}`, { op, line, mode: mode === 'test' || line.quiz ? 'test' : 'learn' })
  else if (page === 'drill') trainer('drill', 'Mixed drill', { mode: 'test', done: 0, clean: 0, ...progress.draw() })
  else if (queued.length) {
    const { op, line } = queued[0]
    trainer('misses', 'Missed positions', { mode: 'test', queue: queued, i: 0, clean: 0, op, line })
  } else {
    intro.hidden = false
    home()
  }
}
addEventListener('hashchange', route)
ui.arrowKeys(ACTIONS, () => T && !['told', 'next'].includes(T.state))
route()
