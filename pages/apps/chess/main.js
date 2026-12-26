// /chess: the rapid rating on Chess.com on its way to the goal, the
// other ratings on Chess.com and Lichess, and the Lichess puzzle of the
// day. The accounts and the goal are attributes of the page's .goal
// section; ratings.js reads the answers.
//
// The numbers of the last visit, saved under "chess", show at once, and
// the page then asks both sites again. Chess.com is asked one request
// after another, as its API asks: the current ratings, the list of
// monthly archives, then the months themselves, newest first, until the
// chart has its games or MONTHS months have been read. A saved month is
// used as it is once it was read two days or more after it ended, by
// when all its games are in (complete in ratings.js). Any other month is
// asked for again: the current month always, and the one before it
// until it has been read that late, so games played after the last
// visit of a month still reach the chart. Lichess is asked alongside.
// When Chess.com does not answer, the saved numbers stay up with a line
// saying when they are from.
//
// The chart draws the rating after each of the last GAMES rated rapid
// games, a step across for each game, under a dashed line at the goal.
// It is drawn at the size it is shown, again whenever that changes.
import '../../../shared/appearance/theme-dialog.js'
import { readJSON, writeJSON } from '../../../shared/components/storage.js'
import {
  chartPoints,
  chessComStats,
  complete,
  lichessPerfs,
  monthOf,
  rapidGames,
  recentGames,
  tally,
} from './ratings.js'

const accounts = document.querySelector('.goal').dataset
const CHESS_COM = accounts.chesscom
const LICHESS = accounts.lichess
const GOAL = Number(accounts.goal)
const GAMES = 100
const MONTHS = 4
const STORE = 'chess'

const $ = id => document.getElementById(id)
const thisYear = new Date().getFullYear()
const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' })
const dayMonth = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' })
const dayMonthYear = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
const stamp = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

// { user, stats, lichess, months: { "2026/11": games }, read: { "2026/11":
// when that month was read }, at }, where at is when Chess.com last
// answered in full. Another account's numbers are left behind.
const saved = readJSON(STORE)
const data = saved.user === CHESS_COM ? saved : {}

// Until the first answers are in, whatever has no number yet keeps the
// dash and the room index.html gives it, so nothing moves when they come.
let settled = Boolean(data.stats || data.months || data.lichess)
if (settled) document.querySelector('.goal').classList.remove('unavailable')

async function getJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10_000) })
  if (!response.ok) throw new Error(`${url}: ${response.status}`)
  return response.json()
}

// The chart's games: the latest GAMES across the saved months, oldest first.
let days = 0
const recent = () => recentGames(data.months, days, GAMES)
for (const button of document.querySelectorAll('[data-days]')) {
  button.onclick = () => {
    days = Number(button.dataset.days)
    for (const tab of button.parentElement.children) tab.setAttribute('aria-pressed', String(tab === button))
    renderTrend()
  }
}

function renderRatings() {
  const { rapid, best, bestAt, blitz, bullet, puzzles } = data.stats ?? {}
  if (rapid == null && !settled) return
  document.querySelector('.goal').classList.toggle('no-rating', rapid == null)
  $('rapid').textContent = rapid ?? '—'
  $('to-go').textContent = rapid == null ? '' : rapid < GOAL ? `${GOAL - rapid} to ${GOAL}` : `${GOAL} reached`
  $('goal-meter').hidden = rapid == null
  $('goal-meter').max = GOAL
  $('goal-meter').value = rapid ?? 0
  $('best').textContent = best ? `Best ${best}, ${monthYear.format(bestAt * 1000)}` : ''

  const others = []
  if (blitz) others.push(['Blitz', blitz])
  if (bullet) others.push(['Bullet', bullet])
  if (puzzles) others.push(['Puzzles, best', puzzles])
  for (const perf of data.lichess ?? []) {
    const title = perf.provisional ? `Provisional, after ${perf.games} games` : `${perf.games} games`
    others.push([`Lichess ${perf.name.toLowerCase()}`, `${perf.rating}${perf.provisional ? '?' : ''}`, title])
  }
  if (!data.lichess && !settled) others.push(['Lichess rapid', '—'])
  $('others').replaceChildren(
    ...others.map(([label, value, title]) => {
      const item = document.createElement('div')
      const term = document.createElement('dt')
      const detail = document.createElement('dd')
      term.textContent = label
      detail.textContent = value
      if (title) detail.title = title
      item.append(term, detail)
      return item
    }),
  )
  $('others-section').hidden = !others.length
}

const SVG = 'http://www.w3.org/2000/svg'
const svgNode = (name, attributes) => {
  const node = document.createElementNS(SVG, name)
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value)
  return node
}

function renderTrend() {
  const chart = $('trend')
  const caption = $('trend-caption')
  const games = recent()
  if (!games.length && !settled) return
  const slider = $('inspect')
  slider.hidden = games.length < 2
  slider.disabled = false
  chart.classList.toggle('no-games', !games.length)
  $('outcomes').replaceChildren()
  $('scorecard').replaceChildren()
  document.querySelector('.periods').hidden = !data.months
  $('game').textContent = ''
  if (!games.length) {
    chart.onpointermove = chart.onpointerdown = slider.oninput = null
    chart.replaceChildren()
    caption.textContent = data.months ? 'No rated rapid games in this range.' : ''
    return
  }
  const width = chart.clientWidth
  const height = chart.clientHeight
  const ratings = games.map(([, rating]) => rating)
  const { points, goal } = chartPoints(ratings, GOAL, width, height)
  const [lastX, lastY] = points.at(-1)
  const label = svgNode('text', { class: 'goal-label', x: width - 8, y: goal - 6, 'text-anchor': 'end' })
  label.textContent = GOAL
  chart.setAttribute('viewBox', `0 0 ${width} ${height}`)
  chart.setAttribute(
    'aria-label',
    `Rapid rating over these games, from ${ratings[0]} to ${ratings.at(-1)}, with a goal of ${GOAL}`,
  )
  chart.replaceChildren(
    svgNode('line', { class: 'goal-line', x1: 0, x2: width, y1: goal, y2: goal }),
    label,
    svgNode('polyline', {
      class: 'rating-path',
      points: points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '),
    }),
    svgNode('circle', { class: 'rating-dot', cx: lastX, cy: lastY, r: 3.5 }),
  )
  slider.max = games.length - 1
  function inspect(index) {
    const i = Math.min(games.length - 1, Math.max(0, index))
    slider.value = i
    const [time, rating, result] = games[i]
    const delta = rating - ratings[Math.max(0, i - 1)]
    const info =
      dayMonth.format(time * 1000) +
      ' · ' +
      result +
      ' · ' +
      rating +
      (i ? ' (' + (delta > 0 ? '+' : '') + delta + ')' : '')
    $('game').textContent = info
    slider.setAttribute('aria-valuetext', info)
    const dot = chart.querySelector('circle')
    dot.setAttribute('cx', points[i][0])
    dot.setAttribute('cy', points[i][1])
    dot.setAttribute('r', 5)
  }
  chart.onpointermove = chart.onpointerdown = event => {
    const x = event.clientX - chart.getBoundingClientRect().left
    inspect(Math.round(((x - 8) * (games.length - 1)) / Math.max(1, width - 16)))
  }
  slider.oninput = () => inspect(Number(slider.value))
  inspect(games.length - 1)
  const first = new Date(games[0][0] * 1000)
  const since = (first.getFullYear() === thisYear ? dayMonth : dayMonthYear).format(first)
  const { win, loss, draw } = tally(games)
  for (const [label, n] of [
    ['Wins', win],
    ['Losses', loss],
    ['Draws', draw],
  ]) {
    const metric = document.createElement('div')
    metric.append(
      Object.assign(document.createElement('dt'), { textContent: label }),
      Object.assign(document.createElement('dd'), { textContent: n }),
    )
    $('scorecard').append(metric)
    const segment = document.createElement('span')
    segment.style.flexGrow = n
    $('outcomes').append(segment)
  }
  const change = ratings.at(-1) - ratings[0]
  caption.textContent = `${games.length} ${games.length === 1 ? 'game' : 'games'} · ${change > 0 ? '+' : ''}${change} rating since ${since}`
}

function render() {
  renderRatings()
  renderTrend()
}

async function refresh() {
  $('status').textContent = ''
  $('loading').textContent = data.at ? 'Updating…' : 'Loading…'
  $('retry').hidden = true
  const lichess = getJson(`https://lichess.org/api/user/${LICHESS}`)
    .then(lichessPerfs)
    .catch(() => null)
  let answered = true
  try {
    data.stats = chessComStats(await getJson(`https://api.chess.com/pub/player/${CHESS_COM}/stats`))
    renderRatings()
    const { archives = [] } = await getJson(`https://api.chess.com/pub/player/${CHESS_COM}/games/archives`)
    const months = {}
    const read = {}
    let count = 0
    for (const [i, url] of [...archives].reverse().entries()) {
      if (i === MONTHS) break
      const month = monthOf(url)
      if (data.months?.[month] && complete(month, data.read?.[month])) {
        months[month] = data.months[month]
        read[month] = data.read[month]
      } else {
        read[month] = Date.now()
        months[month] = rapidGames(await getJson(url), CHESS_COM)
      }
      count += months[month].length
      if (count >= GAMES && Date.now() - Date.parse(month.replace('/', '-') + '-01T00:00:00Z') >= 30 * 86400000) break
    }
    data.months = months
    data.read = read
    data.at = Date.now()
  } catch {
    answered = false
  }
  const perfs = await lichess
  if (perfs) data.lichess = perfs
  // Keep the board available independently when just one ratings API is down.
  $('puzzle').hidden = !navigator.onLine || (!answered && !perfs)
  $('reload-board').textContent = $('puzzle').hidden ? 'Try board' : 'Reload board'
  writeJSON(STORE, { ...data, user: CHESS_COM })
  // Keep the compact retry panel until fresh or cached ratings are available.
  settled = Boolean(data.stats || data.months || data.lichess)
  document.querySelector('.goal').classList.toggle('unavailable', !settled)
  render()
  const warnings = []
  if (!answered)
    warnings.push(data.at ? 'Chess.com unavailable · saved ' + stamp.format(data.at) : 'Chess.com unavailable.')
  if (!perfs) warnings.push('Lichess unavailable.' + (data.lichess ? ' Showing saved ratings.' : ''))
  $('loading').textContent = ''
  $('status').textContent = warnings.join(' ')
  $('retry').hidden = !warnings.length
}

render()
$('retry').onclick = refresh
refresh()
new ResizeObserver(renderTrend).observe($('trend'))

// The puzzle's frame takes a light or dark background: the theme's.
const puzzle = $('puzzle')
let scheme
function framePuzzle() {
  const next =
    getComputedStyle(document.documentElement).getPropertyValue('--scheme').trim() === 'light' ? 'light' : 'dark'
  if (next === scheme) return
  scheme = next
  puzzle.src = `https://lichess.org/training/frame?theme=brown&bg=${scheme}`
}
framePuzzle()
$('reload-board').onclick = () => {
  puzzle.hidden = false
  $('reload-board').textContent = 'Reload board'
  scheme = null
  framePuzzle()
}
new MutationObserver(framePuzzle).observe(document.documentElement, { attributes: true, attributeFilter: ['style'] })
