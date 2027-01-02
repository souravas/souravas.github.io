// The parts the practice pages have in common: their lists, scores and the
// board with the coach beside it. Each page's main.js fills them in.
import { Board, FILES } from './board.js'

export const view = document.getElementById('view')

export const esc = s =>
  String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
export const scoreText = s => (s === 1 ? '1' : s === 0.5 ? '½' : s === 0 ? '0' : '')
const totalText = n => (n % 1 ? (n > 1 ? Math.floor(n) : '') + '½' : String(n))

// The colours of arrows
export const BLUE = '#1f6fd0'
export const RED = '#d92f26'

export function show(title, html) {
  document.title = title
  view.innerHTML = html
}

// A page's data file, named in its HTML by `id`. It comes after the rest, and `data` stays empty when it can't load.
export function lateFile(id) {
  let loading
  const file = {
    data: null,
    load: () =>
      (loading ??= fetch(document.getElementById(id).href, { signal: AbortSignal.timeout(20_000) })
        .then(response => (response.ok ? response.json() : Promise.reject(new Error(response.status))))
        .then(data => {
          file.data = data
        })
        .catch(() => {
          loading = null // asked for again the next time it is needed
        })),
  }
  return file
}

/* ---------- Lists and scores ---------- */
export function cell(scores, group, line) {
  const s = scores.scoreOf(group, line)
  const seen = scores.record(group, line)?.seen
  const say = s === null ? (seen ? 'walked through' : 'not started') : scoreText(s)
  const state = s === 0 ? ' zero' : s === null && seen ? ' seen' : ''
  return `<span class="cell${state}" title="${esc(line.name)}: ${say}">${scoreText(s)}</span>`
}

// What to do next, at the top of a page
export const upNext = ({ art, small, name, why, href, action }) =>
  `<section class="up-next sheet" aria-labelledby="next-line">${art}
    <div><p>${esc(small)}</p><h2 id="next-line">${esc(name)}</h2><p>${esc(why)}</p></div>
    <a class="tool primary" href="${href}">${action}</a></section>`

// A group in the list of all of them. `note` is HTML.
export function groupRow(scores, group, { art, note, words = ['line', 'lines'] }) {
  const { lines } = group
  const total = lines.reduce((n, line) => n + (scores.scoreOf(group, line) || 0), 0)
  const started = lines.some(line => scores.record(group, line))
  return `<a class="opening-row" href="#/o/${group.id}">${art}
    <div><h3>${esc(group.name)}</h3>${note ? `<p class="versus">${note}</p>` : ''}
    <p class="tag">${esc(group.tag)}</p><div class="cells" aria-hidden="true">${lines.map(line => cell(scores, group, line)).join('')}</div></div>
    <div class="total">${started ? `${totalText(total)} <small>of ${lines.length}</small>` : `<small>${lines.length} ${words[lines.length === 1 ? 0 : 1]}</small>`}</div></a>`
}

// What the boxes mean. `walks` when lines are walked through before they are tested.
export const legend = (started, walks = true) =>
  `<div class="legend"><span><span class="cell">1</span>clean ${walks ? 'from memory ' : ''}twice in a row</span><span><span class="cell">½</span>clean once</span>
    <span><span class="cell zero">0</span>mistakes last time</span>${walks ? '<span><span class="cell seen"></span>walked through</span>' : ''}
    ${started ? '<button class="tool" type="button" id="reset">Reset my progress</button>' : ''}</div>`

export function onReset(scores, home) {
  const reset = document.getElementById('reset')
  if (reset)
    reset.onclick = () => {
      if (!confirm('Erase all scores and missed moves?')) return
      scores.reset()
      home()
    }
}

// The lines of one group, each to walk through or to play. heads: the titles above the core lines and the others.
export function lineList(scores, group, { title, heads, test }) {
  const core = group.lines.filter(line => line.core)
  const rest = group.lines.filter(line => !line.core)
  // Only the next line to work on gets a filled button.
  const now = [...core, ...rest].find(line => scores.scoreOf(group, line) !== 1)
  const row = line => {
    const seen = scores.record(group, line)?.seen
    const url = `#/t/${group.id}/${line.id}`
    const learn = `<a class="tool${line === now && !seen ? ' primary' : ''}" href="${url}/learn" aria-label="Walk through ${esc(line.name)}">Walk through</a>`
    const play = `<a class="tool${line === now && (seen || line.quiz) ? ' primary' : ''}" href="${url}/test" aria-label="${test}: ${esc(line.name)}">${line.quiz ? 'Start' : test}</a>`
    return `<li>${cell(scores, group, line)}<div><h3>${esc(line.name)}</h3><p>${esc(line.when)}</p></div>
      <div class="do">${line.quiz ? '' : learn}${play}</div></li>`
  }
  return `<section class="sheet" aria-labelledby="lines"><div class="lines-head"><h2 class="heading" id="lines">${title}</h2><span>${group.lines.length} in total</span></div>
    <ul class="lines"><li class="group">${heads[0]}</li>${core.map(row).join('')}
    ${rest.length ? `<li class="group">${heads[1]}</li>${rest.map(row).join('')}` : ''}</ul></section>`
}

/* ---------- The trainer ---------- */
// The board beside the coach. `lower` is what stands under the buttons. Returns the parts to fill in by name.
export function trainer(title, { back, where, lower }) {
  show(
    title,
    `<div class="trainer"><div class="bar"><a class="back-link" href="${back}">← ${esc(where)}</a><span data-tally></span></div>
    <div class="board-box"><div class="ranks" data-ranks aria-hidden="true"></div><div data-board></div><div class="files" data-files aria-hidden="true"></div></div>
    <section class="panel sheet" aria-label="Coach"><header data-head></header><div class="coach" tabindex="0" role="group" aria-label="Explanation" aria-live="polite" data-coach></div>
      <div class="tools" data-tools></div>${lower}</section></div>`,
  )
  const ui = {}
  for (const el of view.querySelectorAll('.trainer *')) for (const name of Object.keys(el.dataset)) ui[name] ??= el
  return ui
}

// Set up the board, seen from `side`.
export function mountBoard(ui, side, onMove, onTap) {
  const flip = side === 'b'
  const spans = names => (flip ? names.toReversed() : names).map(name => `<span>${name}</span>`).join('')
  ui.board.innerHTML = ''
  ui.ranks.innerHTML = spans([8, 7, 6, 5, 4, 3, 2, 1])
  ui.files.innerHTML = spans([...FILES])
  return new Board(ui.board, flip, onMove, onTap)
}

export const head = (small, big, lower = '') => `<p>${esc(small)}</p><h1>${esc(big)}</h1>${lower}`
// Walk through or test, for one line
export function modeSwitch(mode, test) {
  const choice = (name, label) =>
    `<button class="tool" type="button" data-mode="${name}" aria-pressed="${mode === name}">${label}</button>`
  return `<div class="switch" role="group" aria-label="Practice mode">${choice('learn', 'Walk through')}${choice('test', test)}</div>`
}

// Buttons do what their name stands for in the page's ACTIONS. The main one takes the focus.
export const button = (act, label, main = false) =>
  `<button class="tool${main ? ' primary' : ''}" type="button" data-do="${act}"${main ? ' data-auto' : ''}>${label}</button>`
export const acts = (...buttons) => `<div class="acts">${buttons.join('')}</div>`
export const tool = (act, label, disabled, name) =>
  `<button class="tool" type="button" data-do="${act}"${name ? ` aria-label="${name}"` : ''}${disabled ? ' disabled' : ''}>${label}</button>`
export const steps = (back, forward) =>
  `<div class="step">${tool('prev', '‹', !back, 'Look at the previous move')}${tool('next', '›', !forward, 'Look at the next move')}</div>`
export const note = (hue, title, text) => `<div class="note ${hue}"><h2>${esc(title)}</h2><p>${esc(text)}</p></div>`

export function result(score, title, text) {
  return `<div class="result"><span class="mark${score ? '' : ' zero'}">${scoreText(score)}</span><div><h2>${title}</h2><p class="said">${text}</p></div></div>`
}
// The words after playing a whole line from memory
export const verdict = (clean, score, mistakes) =>
  clean
    ? score === 1
      ? ['Clean again. Full point.', 'You know this one.']
      : ['Clean run.', 'Do it once more for the full point.']
    : [mistakes ? 'Finished, with corrections.' : 'Finished, with help.', 'Play it again without help to score.']

export function connect(ui, actions, { onMode, focus = true } = {}) {
  for (const el of view.querySelectorAll('[data-do]')) el.onclick = () => actions[el.dataset.do]()
  for (const el of ui.head.querySelectorAll('[data-mode]')) el.onclick = () => onMode(el.dataset.mode)
  if (focus) ui.coach.querySelector('[data-auto]')?.focus({ preventScroll: true })
}

// Arrow keys step through the moves, wherever they aren't needed for something else.
export function arrowKeys(actions, playing) {
  addEventListener('keydown', e => {
    if (!playing() || e.target.closest?.('.board, dialog, input, select')) return
    if (e.key === 'ArrowLeft') actions.prev()
    else if (e.key === 'ArrowRight') actions.next()
    else return
    e.preventDefault()
  })
}
