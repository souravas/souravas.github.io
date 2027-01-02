import '../../../../shared/appearance/theme-dialog.js'
import { registerOffline } from '../../../../shared/components/offline.js'
import { Board, FILES, PIECE, color, mini, thumb } from './board.js'
import { Chess } from './chess.js'
import * as progress from './progress.js'
import { byId, record, scoreOf } from './progress.js'
import { OPENINGS } from './repertoire.js'

registerOffline('/chess/openings')
const view = document.getElementById('view')
const intro = document.getElementById('intro')

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const isMine = (op, ply) => (ply % 2 === 0) === (op.side === 'w')
const num = (ply, san) => `${Math.floor(ply / 2) + 1}${ply % 2 ? '...' : '.'}${san}`
const mv = (ply, san) => `<span class="move">${esc(num(ply, san))}</span>`
const noteAt = (op, line, ply) => op.notes[line.san.slice(0, ply + 1).join(' ')] || ''
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
const scoreText = s => (s === 1 ? '1' : s === 0.5 ? '½' : s === 0 ? '0' : '')
const totalText = n => (n % 1 ? (n > 1 ? Math.floor(n) : '') + '½' : String(n))

function show(title, html) {
  document.title = title
  view.innerHTML = html
}

/* ---------- Explanations of wrong moves ----------
   Most of what the page downloads, so it comes after the rest, and the
   moves themselves don't wait for it. */
let answers
let loading
function loadAnswers() {
  loading ??= fetch(document.getElementById('answers').href, { signal: AbortSignal.timeout(20_000) })
    .then(response => (response.ok ? response.json() : Promise.reject(new Error(response.status))))
    .then(data => {
      answers = data
    })
    .catch(() => {
      loading = null
    })
  return loading
}

// -> [level, text, moves to show], or null without an explanation. tools/build.js describes the format.
function explain(op, line, ply, m) {
  const { at, pos } = answers?.[op.id] ?? {}
  const rows = pos?.[at[line.id]?.[ply >> 1]]
  if (!rows) return null
  const row = rows.find(r => r[3].split(' ').includes(m.lan))
  const [level, text, shown] = row ?? [0, 0, '']
  if (!text) {
    const later = line.san.some((san, i) => i > ply && isMine(op, i) && san === m.san)
    const why = later
      ? "Right idea, wrong moment. You'll play this soon, but something else comes first."
      : row
        ? "That's a good move. The engine even likes it a bit more. It just isn't the move this line is built on."
        : "That's playable. It just isn't the move this line is built on."
    return [0, why, []]
  }
  const pv = shown ? shown.split(' ') : []
  const reply = () => new Chess(m.after).move(fromUci(pv[0])).san
  return [level, answers.texts[text].replaceAll('@', reply), pv]
}
const fromUci = uci => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })

/* ---------- All openings ---------- */
function cell(op, line) {
  const s = scoreOf(op, line)
  const seen = record(op, line)?.seen
  const say = s === null ? (seen ? 'walked through' : 'not started') : scoreText(s)
  const state = s === 0 ? ' zero' : s === null && seen ? ' seen' : ''
  return `<span class="cell${state}" title="${esc(line.name)}: ${say}">${scoreText(s)}</span>`
}

function openingRow(op) {
  const total = op.lines.reduce((n, line) => n + (scoreOf(op, line) || 0), 0)
  const started = op.lines.some(line => record(op, line))
  return `<a class="opening-row" href="#/o/${op.id}">${thumb(op)}
    <div><h3>${esc(op.name)}</h3><p class="versus">${esc(op.vs)}${progress.inDrill(op) ? ' &nbsp;<span class="in-drill">✓ in your drill</span>' : ''}</p>
    <p class="tag">${esc(op.tag)}</p><div class="cells" aria-hidden="true">${op.lines.map(line => cell(op, line)).join('')}</div></div>
    <div class="total">${started ? `${totalText(total)} <small>of ${op.lines.length}</small>` : `<small>${plural(op.lines.length, 'line')}</small>`}</div></a>`
}

function picker(key, label, options) {
  const list = options.map(
    ([value, name]) =>
      `<option value="${value}"${value === progress.store.picks[key] ? ' selected' : ''}>${esc(name)}</option>`,
  )
  return `<label>${label}<select class="tool" data-pick="${key}">${list.join('')}</select></label>`
}

function home() {
  const next = progress.upNext()
  const misses = progress.missList().length
  const started = Object.keys(progress.store.lines).length > 0
  const blacks = OPENINGS.filter(op => op.side === 'b')
  const whites = OPENINGS.filter(op => op.side === 'w')
  const named = ops => ops.map(op => [op.id, op.name])
  show(
    'Chess openings',
    `${
      next
        ? `<section class="up-next sheet" aria-labelledby="next-line">${thumb(next.op)}
        <div><p>${esc(next.op.name)}, you play ${color(next.op.side)}</p><h2 id="next-line">${esc(next.line.name)}</h2><p>${next.why || esc(next.line.when) + '.'}</p></div>
        <a class="tool primary" href="#/t/${next.op.id}/${next.line.id}/${next.mode}">${started ? 'Continue' : 'Start here'}</a></section>`
        : ''
    }
    <nav class="drills" aria-label="Drills">
      ${misses ? `<a class="tool" href="#/misses">Fix ${plural(misses, 'missed move')}</a>` : ''}
      <a class="tool" href="#/drill/b">Mixed drill as Black</a>
      <a class="tool" href="#/drill/w">Mixed drill as White</a>
    </nav>
    <div class="sides">
      <section class="sheet"><div class="side-head"><h2 class="heading">Playing Black</h2>
        <p>Pick one answer to 1.e4 and one to everything else, then stick with them.</p>
        <div class="pick">${picker('e4', 'Against 1.e4 I play', named(blacks.filter(op => op.group !== 'd4')))}
          ${picker('d4', 'Against the rest I play', named(blacks.filter(op => op.group !== 'e4')))}</div></div>
        ${blacks.map(openingRow).join('')}</section>
      <section class="sheet"><div class="side-head"><h2 class="heading">Playing White</h2>
        <p>1.d4 needs one setup. 1.e4 needs an answer to each of Black's replies.</p>
        <div class="pick">${picker('w', 'I open with', [
          ['e4', '1.e4 (Vienna and friends)'],
          ['d4', '1.d4 (London System)'],
        ])}</div></div>
        ${whites.map(openingRow).join('')}</section>
    </div>
    <div class="legend"><span><span class="cell">1</span>clean from memory twice in a row</span><span><span class="cell">½</span>clean once</span>
      <span><span class="cell zero">0</span>mistakes last time</span><span><span class="cell seen"></span>walked through</span>
      ${started ? '<button class="tool" type="button" id="reset">Reset my progress</button>' : ''}</div>`,
  )
  for (const select of view.querySelectorAll('[data-pick]'))
    select.onchange = () => {
      progress.store.picks[select.dataset.pick] = select.value
      progress.save()
      home()
      view.querySelector(`[data-pick=${select.dataset.pick}]`).focus()
    }
  const reset = document.getElementById('reset')
  if (reset)
    reset.onclick = () => {
      if (!confirm('Erase all scores and missed moves?')) return
      progress.reset()
      home()
    }
}

/* ---------- One opening ---------- */
function opening(op) {
  const core = op.lines.filter(line => line.core)
  const rest = op.lines.filter(line => !line.core)
  // Only the next line to work on gets a filled button.
  const now = [...core, ...rest].find(line => scoreOf(op, line) !== 1)
  const row = line => {
    const seen = record(op, line)?.seen
    const url = `#/t/${op.id}/${line.id}`
    return `<li>${cell(op, line)}<div><h3>${esc(line.name)}</h3><p>${esc(line.when)}</p></div>
      <div class="do"><a class="tool${line === now && !seen ? ' primary' : ''}" href="${url}/learn" aria-label="Walk through ${esc(line.name)}">Walk through</a>
      <a class="tool${line === now && seen ? ' primary' : ''}" href="${url}/test" aria-label="Play ${esc(line.name)} from memory">From memory</a></div></li>`
  }
  show(
    op.name,
    `<a class="back-link" href="#/">← All openings</a>
    <h1>${esc(op.name)}</h1><p class="about-opening">You play ${color(op.side)}, ${esc(op.vs)}. ${esc(op.tag)}</p>
    <div class="opening-columns"><section class="about sheet" aria-labelledby="plan">${mini(op.target, op.side, op.marks)}<p class="caption">${esc(op.target_note)}</p>
      <h2 class="heading" id="plan">The plan</h2><ol class="plan">${op.plan.map(step => `<li>${esc(step)}</li>`).join('')}</ol></section>
    <section class="sheet" aria-labelledby="lines"><div class="lines-head"><h2 class="heading" id="lines">Lines</h2><span>${op.lines.length} in total</span></div>
      <ul class="lines"><li class="group">Learn these first</li>${core.map(row).join('')}
      ${rest.length ? `<li class="group">When they play something else</li>${rest.map(row).join('')}` : ''}</ul></section></div>`,
  )
}

/* ---------- Playing a line ---------- */
const BLUE = '#1f6fd0'
const RED = '#d92f26'
let T = null // the line being played
function stopTrainer() {
  clearTimeout(T?.timer)
  T = null
}

// kind: 'line' | 'drill' | 'misses'
function trainer(kind, title, options) {
  loadAnswers() // tried again at the first wrong move
  T = { kind, timer: 0, ...options }
  const [back, where] = kind === 'line' ? [`#/o/${T.op.id}`, T.op.name] : ['#/', 'All openings']
  show(
    title,
    `<div class="trainer"><div class="bar"><a class="back-link" href="${back}">← ${esc(where)}</a><span data-tally></span></div>
    <div class="board-box"><div class="ranks" data-ranks aria-hidden="true"></div><div data-board></div><div class="files" data-files aria-hidden="true"></div></div>
    <section class="panel sheet" aria-label="Coach"><header data-head></header><div class="coach" tabindex="0" role="group" aria-label="Explanation" aria-live="polite" data-coach></div>
      <div class="tools" data-tools></div>
      <div class="moves" tabindex="0" role="group" aria-label="Moves so far"><table><colgroup><col><col><col></colgroup><thead><tr><th><span class="hidden-text">Move</span></th><th>White</th><th>Black</th></tr></thead><tbody data-moves></tbody></table></div></section></div>`,
  )
  T.ui = {}
  for (const name of ['ranks', 'files', 'board', 'head', 'coach', 'tools', 'moves', 'tally'])
    T.ui[name] = view.querySelector(`[data-${name}]`)
  if (kind === 'misses') loadMiss()
  else start()
}

// (Re)start T.op / T.line in T.mode. `from` skips ahead to just before that ply.
function start(from = 0) {
  clearTimeout(T.timer)
  Object.assign(T, {
    game: new Chess(),
    ply: 0,
    last: [],
    legal: null,
    view: null,
    errors: [],
    helped: false,
    tries: 0,
    hint: 0,
    soft: null,
    wrong: null,
    state: 'opp',
    good: null,
  })
  while (T.ply < from) playNext()
  if (!T.board || T.side !== T.op.side) {
    const flip = T.op.side === 'b'
    const spans = names => (flip ? names.toReversed() : names).map(name => `<span>${name}</span>`).join('')
    T.ui.board.innerHTML = ''
    T.board = new Board(T.ui.board, flip, onMove)
    T.side = T.op.side
    T.ui.ranks.innerHTML = spans([8, 7, 6, 5, 4, 3, 2, 1])
    T.ui.files.innerHTML = spans([...FILES])
  }
  advance(from ? 500 : 650)
}

function playNext() {
  const m = T.game.move(T.line.san[T.ply])
  T.ply++
  T.last = [m.from, m.to]
  T.legal = null
}

// Let the opponent move if it's their turn, otherwise wait for the user.
function advance(delay = 600) {
  if (T.ply >= T.line.san.length) {
    finish()
    return
  }
  Object.assign(T, { tries: 0, hint: 0, soft: null, wrong: null, state: isMine(T.op, T.ply) ? 'you' : 'opp' })
  render()
  if (T.state === 'you') return
  T.timer = setTimeout(() => {
    playNext()
    T.state = 'you'
    render()
  }, delay)
}

// Your legal moves, listed once per turn because that is the slowest part of a redraw.
const legal = () => (T.legal ??= T.game.moves({ verbose: true }).filter(m => !m.promotion || m.promotion === 'q'))
const answer = () => legal().find(m => m.san === T.line.san[T.ply])

async function onMove(m) {
  if (T.state !== 'you') return
  const { op, line, ply, game } = T
  T.view = null
  if (m.san === line.san[ply]) {
    if (T.mode === 'test' && !T.tries && !T.hint) progress.solved(op, line, ply)
    T.good = ply
    playNext()
    if (T.kind === 'misses') finish()
    else advance()
    return
  }
  Object.assign(T, { soft: null, state: 'wait', show: { fen: m.after, last: [m.from, m.to] } })
  if (!answers) {
    render()
    await loadAnswers()
    if (T?.game !== game) return // left or restarted meanwhile
  }
  const found = explain(op, line, ply, m)
  const [level, text, pv] = found ?? [0, "The explanation for it didn't load.", []]
  if (!level) {
    T.soft = { head: `${m.san} isn't ${found ? 'wrong' : 'the move here'}`, msg: text }
    render()
    T.timer = setTimeout(() => {
      T.state = 'you'
      render()
    }, 750)
    return
  }
  T.tries++
  if (T.mode === 'test' && T.tries === 1 && !T.hint) progress.missed(op, line, ply)
  T.errors.push({ ply, san: m.san })
  T.wrong = { san: m.san, level, text, pv, fen: m.after, last: [m.from, m.to], shown: 0 }
  T.state = 'wrong'
  render()
}

function takeBack() {
  clearTimeout(T.timer)
  T.state = 'you'
  render()
  T.ui.board.focus({ preventScroll: true })
}

// Play the refutation on the board.
function playOut() {
  clearTimeout(T.timer)
  const { wrong } = T
  Object.assign(wrong, { shown: 0, running: true })
  render()
  const step = () => {
    wrong.shown++
    wrong.running = wrong.shown < wrong.pv.length
    render()
    if (wrong.running) T.timer = setTimeout(step, 1000)
  }
  T.timer = setTimeout(step, 450)
}
function wrongPosition() {
  const { fen, last, pv, shown } = T.wrong
  const game = new Chess(fen)
  const moves = pv.slice(0, shown).map(uci => game.move(fromUci(uci)))
  const m = moves.at(-1)
  return { fen: game.fen(), last: m ? [m.from, m.to] : last, sans: moves.map(move => move.san) }
}

function hint() {
  if (T.state !== 'you') return
  if (T.mode === 'test') {
    if (!T.hint && !T.tries) progress.missed(T.op, T.line, T.ply)
    T.helped = true
  }
  Object.assign(T, { hint: Math.min(2, T.hint + 1), soft: null, view: null })
  render()
}

function finish() {
  const { op, line } = T
  T.state = 'done'
  if (T.kind === 'misses') {
    if (!T.tries && !T.hint) T.clean++
  } else if (T.mode === 'learn') progress.update(op, line, { seen: true })
  else {
    T.cleanRun = !T.errors.length && !T.helped
    const streak = T.cleanRun ? (record(op, line)?.streak || 0) + 1 : 0
    progress.update(op, line, { seen: true, tried: true, streak })
    if (T.kind === 'drill') {
      T.done++
      if (T.cleanRun) T.clean++
    }
  }
  render()
}

/* ---------- Drawing it ---------- */
function render() {
  const { op, line, ui } = T
  renderBoard()
  const hidden = T.kind === 'drill' && T.state !== 'done'
  const [small, big] =
    T.kind === 'misses'
      ? [`Missed moves, ${T.i + 1} of ${T.queue.length}`, op.name]
      : hidden
        ? [`Mixed drill, you play ${color(op.side)}`, 'Which opening is this?']
        : [`${op.name}, you play ${color(op.side)}`, line.name]
  const mode = (name, label) =>
    `<button class="tool" type="button" data-mode="${name}" aria-pressed="${T.mode === name}">${label}</button>`
  ui.head.innerHTML = `<p>${esc(small)}</p><h1>${esc(big)}</h1>${
    T.kind === 'line'
      ? `<div class="switch" role="group" aria-label="Practice mode">${mode('learn', 'Walk through')}${mode('test', 'From memory')}</div>`
      : ''
  }`
  ui.tally.textContent = T.kind === 'drill' && T.done ? `${T.clean} of ${T.done} clean` : ''
  ui.coach.innerHTML = coach()
  ui.coach.scrollTop = 0
  renderTools()
  renderMoves()
  for (const button of view.querySelectorAll('[data-do]')) button.onclick = () => ACTIONS[button.dataset.do]()
  for (const button of ui.head.querySelectorAll('[data-mode]')) button.onclick = () => setMode(button.dataset.mode)
  const auto = ui.coach.querySelector('[data-auto]')
  if (auto && !T.wrong?.running) auto.focus({ preventScroll: true })
}

function setMode(mode) {
  T.mode = mode
  history.replaceState(null, '', `#/t/${T.op.id}/${T.line.id}/${mode}`)
  start()
}

function renderBoard() {
  const { board, line, last } = T
  if (T.view !== null) {
    const game = new Chess()
    let m
    for (const san of line.san.slice(0, T.view)) m = game.move(san)
    board.set({ fen: game.fen(), last: m ? [m.from, m.to] : [] })
  } else if (T.state === 'wait') board.set(T.show)
  else if (T.state === 'wrong') {
    const { running, shown, pv, last: bad } = T.wrong
    const now = wrongPosition()
    const arrows = !running && !shown && pv.length ? [{ ...fromUci(pv[0]), color: RED }] : []
    board.set({ fen: now.fen, last: shown ? now.last : [], classes: shown ? {} : { bad }, arrows })
  } else if (T.state === 'you') {
    const { from, to } = answer()
    const reveal = revealed()
    const classes = !reveal && T.hint === 1 ? { hint: [from] } : {}
    board.set({ fen: T.game.fen(), last, legal: legal(), classes, arrows: reveal ? [{ from, to, color: BLUE }] : [] })
  } else board.set({ fen: T.game.fen(), last })
}
const revealed = () => T.mode === 'learn' || T.hint >= 2 || T.tries >= 2

const LEVEL = { 1: 'is a small slip', 2: 'is a mistake', 3: 'is a blunder' }
const button = (act, label, main = false) =>
  `<button class="tool${main ? ' primary' : ''}" type="button" data-do="${act}"${main ? ' data-auto' : ''}>${label}</button>`

function why(ply) {
  const extra = ply >= T.line.book ? ' <span class="extra">(Not in the book, added and engine-checked.)</span>' : ''
  return esc(noteAt(T.op, T.line, ply)) + extra
}

function coach() {
  const { op, line, state } = T
  if (T.view !== null) {
    const ply = T.view - 1
    const text =
      ply < 0
        ? '<p class="ask">The starting position.</p>'
        : `<div class="ask">${mv(ply, line.san[ply])}<p>${isMine(op, ply) ? why(ply) : esc(noteAt(op, line, ply))}</p></div>`
    return `${text}<div class="acts"><button class="tool primary" type="button" data-do="live">Back to the current move</button></div>`
  }
  if (state === 'done') return done()
  const out = []
  if (state === 'wrong') {
    const { san, level, text, pv, shown } = T.wrong
    out.push(`<div class="note red"><h2>${esc(san)} ${LEVEL[level]}</h2><p>${esc(text)}</p></div>`)
    if (shown) {
      const played = wrongPosition().sans.map((s, i) => {
        const ply = T.ply + 1 + i
        return i && ply % 2 ? `<span class="move">${esc(s)}</span>` : mv(ply, s)
      })
      out.push(`<p class="said">${played.join(' ')}</p>`)
    }
    const more = pv.length > 1 || shown ? button('out', shown ? 'Show it again' : 'Show me on the board') : ''
    out.push(`<div class="acts">${button('back', 'Take it back', true)}${more}</div>`)
    return out.join('')
  }
  if (T.mode === 'test' && T.good !== null && T.good === T.ply - (state === 'opp' ? 1 : 2) && !T.tries && !T.soft)
    out.push(`<p class="said"><b>${mv(T.good, line.san[T.good])} is right.</b> ${why(T.good)}</p>`)
  if (state === 'opp') return out.join('') || '<p class="said">&nbsp;</p>'
  const prev = T.ply - 1
  if (prev >= 0)
    out.push(
      `<p class="said"><b>${color(op.side === 'w' ? 'b' : 'w')} played ${mv(prev, line.san[prev])}.</b> ${esc(noteAt(op, line, prev))}</p>`,
    )
  if (T.soft)
    out.push(
      `<div class="note blue"><h2>${esc(T.soft.head)}</h2><p>${esc(T.soft.msg)} ${state === 'you' ? 'Try another move.' : ''}</p></div>`,
    )
  else if (T.wrong && !revealed()) out.push(`<p class="ask">Not ${esc(T.wrong.san)}. Have another go.</p>`)
  if (revealed())
    out.push(`<div class="ask"><b class="play">Play ${esc(num(T.ply, line.san[T.ply]))}</b>${why(T.ply)}</div>`)
  else if (T.hint === 1) out.push(`<p class="ask">Move the ${PIECE[answer().piece]} on ${answer().from}.</p>`)
  else if (!T.soft && !T.wrong) out.push(`<p class="ask">${T.ply === 0 ? 'You start. ' : ''}Your move.</p>`)
  return out.join('')
}

function fixes() {
  const byPly = Object.groupBy(T.errors, e => e.ply)
  const items = Object.entries(byPly).map(([ply, errors]) => {
    const wrong = errors.map(e => `<s>${esc(e.san)}</s>`).join(' ')
    return `<li>${wrong} <b>${mv(+ply, T.line.san[ply])}</b> ${esc(noteAt(T.op, T.line, +ply))}</li>`
  })
  return `<ul class="fixes">${items.join('')}</ul>`
}

function done() {
  const { op, line, kind } = T
  const acts = (...buttons) => `<div class="acts">${buttons.join('')}</div>`
  if (kind === 'misses') {
    const last = T.i === T.queue.length - 1
    const ply = T.ply - 1
    const total = `<p class="said">That's all of them. You got ${T.clean} of ${T.queue.length} on the first try. A move leaves this list once you get it right twice.</p>`
    return `<div class="ask"><b class="play">${esc(num(ply, line.san[ply]))} is right</b>${why(ply)}</div>${last ? total : ''}${acts(last ? button('home', 'Done', true) : button('nextmiss', 'Next one', true))}`
  }
  const next = `<p class="said"><b>What to do from here:</b> ${esc(line.end)}</p>`
  if (T.mode === 'learn')
    return `<div class="result"><h2>That's the whole line.</h2></div>${next}${acts(button('test', 'Play it from memory', true), button('again', 'Walk through again'))}`
  const s = scoreOf(op, line)
  const [head, text] = T.cleanRun
    ? s === 1
      ? ['Clean again. Full point.', 'You know this line.']
      : ['Clean run.', 'Do it once more for the full point.']
    : [T.errors.length ? 'Finished, with corrections.' : 'Finished, with help.', 'Play it again without help to score.']
  const result = `<div class="result"><span class="mark${s ? '' : ' zero'}">${scoreText(s)}</span><div><h2>${head}</h2><p class="said">${text}</p></div></div>`
  const buttons =
    kind === 'drill'
      ? [button('nextdrill', 'Next game', true), button('again', 'Same one again')]
      : s === 1
        ? [button('nextline', 'Next line', true), button('again', 'Play it again')]
        : [button('again', 'Play it again', true), button('nextline', 'Next line')]
  return result + (T.errors.length ? fixes() : '') + next + acts(...buttons)
}

function renderTools() {
  const at = T.view ?? T.ply
  const off = T.state === 'wrong' || T.state === 'wait'
  const tool = (act, label, disabled, name) =>
    `<button class="tool" type="button" data-do="${act}"${name ? ` aria-label="${name}"` : ''}${disabled ? ' disabled' : ''}>${label}</button>`
  T.ui.tools.innerHTML = `${T.state === 'done' ? '' : tool('hint', T.hint ? 'Show the move' : 'Hint', T.state !== 'you' || revealed())}
    ${T.kind === 'line' && T.state !== 'done' ? tool('again', 'Start over') : ''}
    <div class="step">${tool('prev', '‹', off || at <= 0, 'Look at the previous move')}${tool('next', '›', off || T.view === null, 'Look at the next move')}</div>`
}

function renderMoves() {
  const { line, op } = T
  const bad = Object.groupBy(T.errors, e => e.ply)
  const td = i => {
    const crossed = (bad[i] ?? []).map(e => `<s>${esc(e.san)}</s>`).join('')
    if (i >= T.ply) return `<td>${crossed ? `<button type="button" disabled>${crossed}</button>` : ''}</td>`
    const state = `${isMine(op, i) ? 'mine' : ''}${(T.view ?? T.ply) === i + 1 ? ' at' : ''}`
    return `<td><button type="button" data-ply="${i + 1}" class="${state}">${crossed}${esc(line.san[i])}</button></td>`
  }
  const rows = []
  for (let i = 0; i < Math.max(T.ply + 1, 2) && i <= line.san.length; i += 2)
    rows.push(`<tr><td>${i / 2 + 1}</td>${td(i)}${td(i + 1)}</tr>`)
  // Blank rows keep the table still and hide how long the line is.
  for (let i = rows.length; i < 14; i++) rows.push(`<tr class="blank"><td>${i + 1}</td><td></td><td></td></tr>`)
  T.ui.moves.innerHTML = rows.join('')
  for (const button of T.ui.moves.querySelectorAll('[data-ply]')) button.onclick = () => look(+button.dataset.ply)
  const box = T.ui.moves.closest('.moves')
  const now = T.ui.moves.querySelector('.at')
  if (now) box.scrollTop = now.closest('tr').offsetTop - box.clientHeight / 2
}
function look(ply) {
  if (['wrong', 'wait', 'opp'].includes(T.state)) return
  T.view = ply >= T.ply ? null : Math.max(0, ply)
  render()
}

const ACTIONS = {
  hint,
  back: takeBack,
  out: playOut,
  live: () => look(T.ply),
  prev: () => look((T.view ?? T.ply) - 1),
  next: () => look((T.view ?? T.ply) + 1),
  again: () => start(),
  test: () => setMode('test'),
  home: () => {
    location.hash = '#/'
  },
  nextline: () => {
    const next = progress.after(T.op, T.line)
    location.hash = next ? `#/t/${next.op.id}/${next.line.id}/${next.mode}` : '#/'
  },
  nextdrill: () => {
    Object.assign(T, progress.draw(T.op.side, T.line))
    start()
  },
  nextmiss: () => {
    T.i++
    loadMiss()
  },
}

function loadMiss() {
  const { op, line, ply } = T.queue[T.i]
  Object.assign(T, { op, line })
  start(Math.max(0, ply - 1)) // one ply early, so you see what they just played
}

/* ---------- Addresses ----------
   #/o/<opening>, #/t/<opening>/<line>/<learn or test>, #/drill/<w or b>
   and #/misses. Anything else is the list. */
function route() {
  stopTrainer()
  const [, page, a, b, mode] = location.hash.split('/')
  const op = Object.hasOwn(byId, a) ? byId[a] : null
  const line = op?.lines.find(other => other.id === b)
  const queue = page === 'misses' ? progress.missList() : []
  intro.hidden = true
  scrollTo(0, 0)
  if (page === 'o' && op) opening(op)
  else if (page === 't' && line)
    trainer('line', `${op.name}: ${line.name}`, { op, line, mode: mode === 'test' ? 'test' : 'learn' })
  else if (page === 'drill') {
    const side = a === 'w' ? 'w' : 'b'
    trainer('drill', `Mixed drill as ${color(side)}`, { mode: 'test', done: 0, clean: 0, ...progress.draw(side) })
  } else if (queue.length) trainer('misses', 'Missed moves', { mode: 'test', queue, i: 0, clean: 0 })
  else {
    intro.hidden = false
    home()
  }
}
addEventListener('hashchange', route)
addEventListener('keydown', e => {
  if (!T || e.target.closest?.('.board, dialog, input, select')) return
  if (e.key === 'ArrowLeft') ACTIONS.prev()
  else if (e.key === 'ArrowRight' && T.view !== null) ACTIONS.next()
  else return
  e.preventDefault()
})
route()
