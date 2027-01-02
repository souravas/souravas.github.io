// The pages with sets of numbered puzzles. PuzzlePage has the list of sets, one
// set and the addresses. SolvePage adds playing a puzzle's moves. Each page
// extends one of them with what is its own.
import { PIECE, color, mini } from './board.js'
import { Chess } from './chess.js'
import * as ui from './ui.js'
import { BLUE, RED, acts, button, esc, plural, tool, view } from './ui.js'

const STATE = { 1: 'full', 0.5: 'half', 0: 'zero' }
const SAY = { 1: 'solved twice in a row', 0.5: 'solved once', 0: 'missed last time' }
const capital = text => text[0].toUpperCase() + text.slice(1)

export const fromUci = uci => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
export const said = text => `<p class="said">${text}</p>`

/* Made with { title, all, one, sets, scores, columns }: the page's title, what the list
   and one puzzle are called, the sets, their scores from keepPuzzles, and the groups
   of sets in the two columns of the list, as [group, heading, what it is about]. */
export class PuzzlePage {
  T = null // the puzzle being played
  constructor(options) {
    Object.assign(this, options)
    this.actions = {
      again: () => this.start(),
      home: () => {
        location.hash = '#/'
      },
      following: () => this.following(),
    }
  }
  open() {
    addEventListener('hashchange', () => this.route())
    this.route()
  }
  link(op, line) {
    return `#/t/${op.id}/${line.id}`
  }
  picture(op, size = '', arrows = []) {
    return mini(op.target, op.side ?? 'w', op.marks, size, arrows)
  }

  /* ---------- All sets ---------- */
  home() {
    const { scores, sets, one } = this
    const next = scores.upNext()
    const misses = scores.missList().length
    const started = Object.keys(scores.store.lines).length > 0
    const group = ([id, title, about]) =>
      `<section class="sheet"><div class="side-head"><h2 class="heading">${title}</h2><p>${about}</p></div>
        ${sets
          .filter(op => op.group === id)
          .map(op => ui.groupRow(scores, op, { art: this.picture(op, '-s'), words: [one, `${one}s`] }))
          .join('')}</section>`
    ui.show(
      this.title,
      `${
        next
          ? ui.upNext({
              art: this.picture(next.op, '-s'),
              small: `${next.line.name} of ${next.op.lines.length}`,
              name: next.op.name,
              why: next.op.tag,
              href: this.link(next.op, next.line),
              action: started ? 'Continue' : 'Start here',
            })
          : ''
      }
      <nav class="drills" aria-label="Drills">
        ${misses ? `<a class="tool" href="#/misses">Fix ${plural(misses, `missed ${one}`)}</a>` : ''}
        ${scores.byId.mixed ? '<a class="tool" href="#/o/mixed">Mixed set</a>' : ''}
      </nav>
      <div class="sides">${this.columns.map(column => `<div>${column.map(group).join('')}</div>`).join('')}</div>
      ${ui.legend(started, false)}`,
    )
    ui.onReset(scores, () => this.home())
  }

  /* ---------- One set ---------- */
  // Every puzzle as a numbered box, coloured by its score
  boxes(op, now) {
    return `<div class="puzzles">${op.lines
      .map((line, i) => {
        const s = this.scores.scoreOf(op, line)
        const label = `${line.name}${this.detail(line)}${s === null ? '' : ', ' + SAY[s]}`
        return `<a class="box ${STATE[s] ?? ''}" href="${this.link(op, line)}" aria-label="${label}" title="${label}"${line === now ? ' aria-current="true"' : ''}>${i + 1}</a>`
      })
      .join('')}</div>`
  }
  // What the label of a puzzle adds to its name, and what the list of them says
  detail() {
    return ''
  }
  range() {
    return 'easiest first'
  }
  set(op) {
    const { scores, one } = this
    const score = line => scores.scoreOf(op, line)
    const next = op.lines.find(line => score(line) === null) ?? op.lines.find(line => score(line) !== 1)
    const tried = op.lines.some(line => scores.record(op, line))
    const arrows = (op.arrows ?? []).map(([from, to]) => ({ from, to, color: BLUE }))
    ui.show(
      op.name,
      `<a class="back-link" href="#/">← ${this.all}</a>
      <h1>${esc(op.name)}</h1><p class="about-opening">${esc(op.tag)}</p>
      <div class="opening-columns"><section class="about sheet" aria-labelledby="look">${this.picture(op, '', arrows)}
        <h2 class="heading" id="look">What to look for</h2><p>${esc(op.look)}</p></section>
      <section class="sheet" aria-labelledby="lines"><div class="lines-head"><h2 class="heading" id="lines">${capital(one)}s</h2><span>${this.range(op)}</span></div>
        <div class="puzzle-list">${this.boxes(op)}
        <div class="acts"><a class="tool primary" href="${this.link(op, next ?? op.lines[0])}">${next ? (tried ? 'Continue' : 'Start') : 'Play them again'}</a></div>
        <p>Solve one cleanly for half a point, and again another time for the full one.</p></div></section></div>`,
    )
  }

  /* ---------- Playing one ---------- */
  stop() {
    clearTimeout(this.T?.timer)
    this.T = null
  }
  // kind: 'set' | 'misses'
  trainer(kind, options) {
    const T = (this.T = { kind, timer: 0, ...options })
    const [back, where] = kind === 'set' ? [`#/o/${T.op.id}`, T.op.name] : ['#/', this.all]
    T.ui = ui.trainer(this.title, {
      back,
      where,
      lower: `<div class="method" tabindex="0" role="group" aria-label="Help and ${this.one}s" data-lower></div>`,
    })
    this.start()
  }
  // Set up T.line. A page's own start() calls this first.
  start() {
    const { T } = this
    clearTimeout(T.timer)
    const side = this.sideOf(T.line)
    if (T.side !== side) {
      T.board = ui.mountBoard(
        T.ui,
        side,
        move => this.onMove(move),
        square => this.onTap(square),
      )
      T.side = side
    }
    document.title = `${T.op.name}: ${T.line.name}`
    Object.assign(T, { errors: 0, helped: false, fresh: true })
  }
  // The mixed set and the missed ones don't say what it is about.
  get secret() {
    return this.T.op.id === 'mixed' || this.T.kind === 'misses'
  }
  finish() {
    const { T, scores } = this
    const { op, line } = T
    T.state = 'done'
    T.clean = !T.errors && !T.helped
    const streak = T.clean ? (scores.record(op, line)?.streak || 0) + 1 : 0
    scores.update(op, line, { seen: true, tried: true, streak })
    if (T.clean) scores.solved(op, line)
    else scores.missed(op, line)
    this.render()
  }
  // The coach at the end: the score, a title and why. more: other buttons
  ending(title, why, ...more) {
    const { T, scores } = this
    const s = scores.scoreOf(T.op, T.line)
    const last = T.kind === 'misses' && T.i === T.queue.length - 1
    const next = last ? button('home', 'Done', true) : button('following', `Next ${this.one}`, true)
    return (
      ui.result(s, T.clean && s === 1 ? `${title} Full point.` : title, why) +
      acts(next, ...more, button('again', 'Play it again'))
    )
  }
  following() {
    const { T } = this
    if (T.kind === 'misses') {
      T.i++
      Object.assign(T, T.queue[T.i])
      this.start()
      return
    }
    const next = this.scores.nextIn(T.op, T.line)
    location.hash = next ? this.link(T.op, next) : `#/o/${T.op.id}`
  }

  /* A page says what to draw: drawBoard(), task() for the title, coach() and tools(). */
  render() {
    const { T } = this
    const { op, line, ui: parts } = T
    // A new position has nothing to do with the last one, so its pieces don't slide into place.
    T.board.root.classList.toggle('still', T.fresh)
    this.drawBoard()
    T.fresh = false
    const small = T.kind === 'misses' ? `Missed ${this.one}s, ${T.i + 1} of ${T.queue.length}` : op.name
    parts.head.innerHTML = ui.head(`${small}, you play ${color(T.side)}`, this.task())
    parts.tally.textContent = `${line.name} of ${op.lines.length}${this.detail(line)}`
    parts.tally.hidden = T.kind === 'misses'
    parts.coach.innerHTML = this.coach()
    parts.coach.scrollTop = 0
    parts.tools.innerHTML = this.tools()
    parts.tools.hidden = !parts.tools.childElementCount
    parts.lower.innerHTML = `${this.secret ? '' : `<p class="look"><b>What to look for</b> ${esc(op.look)}</p>`}${T.kind === 'misses' ? '' : this.boxes(op, line)}`
    ui.connect(parts, this.actions, { focus: this.focus })
  }
  get focus() {
    return true
  }

  /* ---------- Addresses ----------
     #/o/<set>, #/t/<set>/<puzzle> and #/misses. Anything else is the list. */
  route() {
    const was = this.T
    this.stop()
    const { byId, missList } = this.scores
    const [, page, a, b] = location.hash.split('/')
    const op = Object.hasOwn(byId, a) ? byId[a] : null
    const line = op?.lines.find(other => other.id === b)
    const queue = page === 'misses' ? missList() : []
    const intro = document.getElementById('intro')
    intro.hidden = true
    // From one puzzle to the next, the page stays as it is.
    if (page === 't' && line && was?.op === op && was.kind === 'set' && view.querySelector('.trainer')) {
      this.T = Object.assign(was, { line })
      this.start()
      return
    }
    scrollTo(0, 0)
    if (page === 'o' && op) this.set(op)
    else if (page === 't' && line) this.trainer('set', { op, line })
    else if (queue.length) this.trainer('misses', { queue, i: 0, ...queue[0] })
    else {
      intro.hidden = false
      this.home()
    }
  }
}

/* ---------- Solving with moves ----------
   A puzzle has a position and its moves: first one that is played for you, then the ones
   to find and the replies to them in turn. `answers` is the file with what to say about
   wrong moves, which tools/answers.js describes. */
export class SolvePage extends PuzzlePage {
  constructor(options) {
    super(options)
    Object.assign(this.actions, {
      hint: () => this.hint(),
      back: () => this.takeBack(),
      out: () => this.playOut(),
      live: () => this.look(Infinity),
      prev: () => this.look((this.T.view ?? this.T.history.length - 1) - 1),
      next: () => this.T.view !== null && this.look(this.T.view + 1),
    })
    this.answers = ui.lateFile('answers')
    ui.arrowKeys(this.actions, () => this.T)
  }
  trainer(kind, options) {
    this.answers.load() // tried again at the first wrong move
    super.trainer(kind, options)
  }
  start() {
    super.start()
    const { T } = this
    const game = new Chess(T.line.fen)
    Object.assign(T, { game, ply: 0, state: 'opp', view: null, legal: null, tries: 0, hint: 0 })
    Object.assign(T, { soft: null, wrong: null, verdict: '' })
    T.history = [{ fen: game.fen(), last: [], said: 'Before the last move.' }]
  }

  /* ---------- Moves ---------- */
  play(move) {
    const { T } = this
    const mover = T.game.turn()
    const m = T.game.move(move)
    const who = mover === T.side ? 'You' : color(mover)
    const text = m.promotion
      ? `${who} made a new queen.`
      : m.captured
        ? `${who} took the ${PIECE[m.captured]} with the ${PIECE[m.piece]}.`
        : m.san.startsWith('O')
          ? `${who} castled.`
          : `${who} moved the ${PIECE[m.piece]}.`
    T.history.push({ fen: T.game.fen(), last: [m.from, m.to], said: text })
    Object.assign(T, { ply: T.ply + 1, legal: null })
  }
  // The next move that isn't yours to find, and then it's your turn.
  theirs() {
    const { T } = this
    this.play(fromUci(T.line.moves[T.ply]))
    Object.assign(T, { state: 'you', tries: 0, hint: 0, wrong: null, soft: null })
    this.render()
  }
  legal() {
    const { T } = this
    return (T.legal ??= T.game.moves({ verbose: true }).filter(m => !m.promotion || m.promotion === 'q'))
  }
  answer() {
    return this.legal().find(m => m.lan === this.T.line.moves[this.T.ply])
  }
  // -> { good, text, shown } for a move that isn't the answer
  explain(lan) {
    const { data } = this.answers
    const { T } = this
    if (!data) return { good: false, text: "The explanation for it didn't load.", shown: [] }
    const row = data[T.line.id][T.ply >> 1].find(([, , moves]) => moves.split(' ').includes(lan))
    if (!row) return { good: false, text: 'There is something much stronger here, and this lets it go.', shown: [] }
    const [text, moves] = row
    return { good: text < data.good, text: data.texts[text], shown: moves ? moves.split(' ') : [] }
  }
  async onMove(m) {
    const { T } = this
    if (T.state !== 'you') return
    const { game } = T
    T.view = null
    // Any checkmate will do.
    if (m.lan === this.answer().lan || m.san.endsWith('#')) {
      this.play(m)
      T.verdict = '<b>Right.</b>'
      this.found(m.san.endsWith('#') || T.ply >= T.line.moves.length)
      return
    }
    const position = { fen: m.after, last: [m.from, m.to] }
    Object.assign(T, { soft: null, state: 'wait', show: position })
    if (!this.answers.data) {
      this.render()
      await this.answers.load()
      if (this.T?.game !== game) return // left or restarted meanwhile
    }
    const { good, text, shown } = this.explain(m.lan)
    if (good) {
      T.soft = text
      this.render()
      T.timer = setTimeout(() => {
        T.state = 'you'
        this.render()
      }, 900)
      return
    }
    T.tries++
    T.errors++
    Object.assign(T, { state: 'wrong', wrong: { ...position, text, shown, at: 0 } })
    this.render()
  }
  // After a right move
  found(over) {
    if (over) this.finish()
    else this.later(() => this.theirs())
  }
  later(step, delay = 600) {
    this.T.state = 'opp'
    this.render()
    this.T.timer = setTimeout(step, delay)
  }
  takeBack() {
    const { T } = this
    clearTimeout(T.timer)
    T.state = 'you'
    this.render()
    T.ui.board.focus({ preventScroll: true })
  }
  // Show on the board what a wrong move leads to.
  playOut() {
    const { T } = this
    clearTimeout(T.timer)
    const { wrong } = T
    Object.assign(wrong, { at: 0, running: true })
    this.render()
    const step = () => {
      wrong.at++
      wrong.running = wrong.at < wrong.shown.length
      this.render()
      if (wrong.running) T.timer = setTimeout(step, 1000)
    }
    T.timer = setTimeout(step, 450)
  }
  wrongPosition() {
    const { fen, last, shown, at } = this.T.wrong
    const game = new Chess(fen)
    const m = shown
      .slice(0, at)
      .map(uci => game.move(fromUci(uci)))
      .at(-1)
    return { fen: game.fen(), last: m ? [m.from, m.to] : last }
  }
  hint() {
    const { T } = this
    if (T.state !== 'you') return
    Object.assign(T, { helped: true, hint: Math.min(2, T.hint + 1), soft: null, view: null })
    this.render()
  }
  look(i) {
    const { T } = this
    if (!['you', 'done'].includes(T.state)) return
    T.view = i >= T.history.length - 1 ? null : Math.max(0, i)
    this.render()
  }

  /* ---------- Drawing it ---------- */
  get revealed() {
    return this.T.hint >= 2 || this.T.tries >= 3
  }
  get focus() {
    return !this.T.wrong?.running
  }
  drawBoard() {
    const { board, state, history, view: at, hint, show, wrong } = this.T
    const { fen, last } = history[at ?? history.length - 1]
    if (at !== null) board.set(history[at])
    else if (state === 'wait') board.set(show)
    else if (state === 'wrong') {
      const now = this.wrongPosition()
      const arrows =
        !wrong.running && !wrong.at && wrong.shown.length ? [{ ...fromUci(wrong.shown[0]), color: RED }] : []
      board.set({
        fen: now.fen,
        last: wrong.at ? now.last : [],
        classes: wrong.at ? {} : { bad: wrong.last },
        arrows,
      })
    } else if (state === 'you') {
      const { from, to } = this.answer()
      const classes = !this.revealed && hint === 1 ? { hint: [from] } : {}
      board.set({
        fen,
        last,
        legal: this.legal(),
        classes: { ...this.marks(), ...classes },
        arrows: this.revealed ? [{ from, to, color: BLUE }] : [],
      })
    } else board.set({ fen, last })
  }
  // Squares to color while you think, by the names the board knows
  marks() {
    return {}
  }
  coach() {
    const { T } = this
    const { state } = T
    if (T.view !== null)
      return `<div class="ask"><p>${esc(T.history[T.view].said)}</p></div>${acts(button('live', 'Back to the current move', true))}`
    if (state === 'done') return this.done()
    if (state === 'wrong') {
      const { text, shown, at } = T.wrong
      const more = shown.length > 1 || at ? button('out', at ? 'Show it again' : 'Show me on the board') : ''
      return ui.note('red', 'Not that one', text) + acts(button('back', 'Take it back', true), more)
    }
    const out = []
    if (T.verdict) out.push(said(T.verdict))
    if (T.soft) out.push(ui.note('blue', 'Not the best yet', T.soft))
    if (state !== 'you') return out.join('') || said(this.waiting())
    out.push(said(`<b>${esc(T.history.at(-1).said)}</b>`))
    const { piece, to } = this.answer()
    if (this.revealed) out.push(`<div class="ask"><b class="play">${capital(PIECE[piece])} to ${to}</b></div>`)
    else if (T.hint === 1) out.push(`<p class="ask">Move the marked ${PIECE[piece]}.</p>`)
    else out.push(`<p class="ask">${T.tries ? 'Have another go.' : this.prompt()}</p>`)
    out.push(this.aside())
    return out.join('')
  }
  // Anything a page adds under the question
  aside() {
    return ''
  }
  waiting() {
    return `Watch ${color(this.T.side === 'w' ? 'b' : 'w')}'s move.`
  }
  prompt() {
    return this.T.ply > 1 ? 'And now?' : 'Your move.'
  }
  solvedTitle() {
    const { clean, errors } = this.T
    return clean ? 'Solved.' : errors ? 'Solved, with corrections.' : 'Solved, with help.'
  }
  // What a puzzle of the mixed set was about
  kind() {
    const { kind } = this.T.line
    return kind ? `This one is called ${this.scores.byId[kind].name.toLowerCase()}. ` : ''
  }
  done() {
    return this.ending(this.solvedTitle(), `${this.kind()}${esc(this.T.line.why)}`)
  }
  tools() {
    const { T } = this
    const at = T.view ?? T.history.length - 1
    const free = ['you', 'done'].includes(T.state)
    return `${T.state === 'done' ? '' : tool('hint', T.hint ? 'Show the move' : 'Hint', T.state !== 'you' || this.revealed)}
      ${ui.steps(free && at > 0, free && T.view !== null)}`
  }
}
