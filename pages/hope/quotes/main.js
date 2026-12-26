// /quotes: the controls around the day's quote and the days before it,
// which today.js (inlined in the page by the quotes-note plugin) has
// already put on the page, and which hands over the collection and its
// helpers as self.quotes.
//
// Every date has its quote, so Another day, Space or → opens a past date
// picked at random, from as many days as the pool has quotes: the section
// chosen in the picker or the whole collection. On a touch screen a tap
// on the quote does too. ← steps back through the days this visit has
// opened. The keys act only while the stage is in view, so they scroll
// the list below as usual. A day in the list opens it, and Back to today
// or the Today tab returns. The section is saved under "quotes" (by name,
// so it survives a reordered note) for the next visit. A day still on
// screen as today at midnight gives way to the next. Explore has its own
// selection.
import '../../../shared/appearance/theme-dialog.js'
import { readJSON, writeJSON } from '../../../shared/components/storage.js'
import { registerOffline } from '../../../shared/components/offline.js'
import { notice } from '../../../shared/components/notice.js'
import { createSearch, directory, hues, quoteId } from './browse.js'

const { sections, quotes, dayOf, pool, ofDay, paint } = self.quotes
const find = id => document.getElementById(id)
const daily = find('daily')
const stage = find('stage')
const select = find('section')
const todayButton = find('today')
const anotherButton = find('another')
const exit = find('exit-display')
const status = find('quote-status')

// ---------- Favorites ----------
function savedFavorites() {
  const list = readJSON('favorite-quotes', [])
  return new Set(Array.isArray(list) ? list : [])
}
let favorites = savedFavorites()
let temporary = false
const favoriteView = () => location.hash === '#favorites'

function toggleFavorite([words]) {
  if (!temporary) favorites = savedFavorites()
  if (!favorites.delete(words)) favorites.add(words)
  temporary = !writeJSON('favorite-quotes', [...favorites])
  if (!temporary) notice(favorites.has(words) ? 'Saved to favorites' : 'Removed from favorites')
  if (temporary) status.textContent = 'Favorites are available for this visit only.'
}

// ---------- Copy and Share ----------
const spoken = ([words, by]) => words + ' — ' + by

async function copy(button, quote) {
  try {
    await navigator.clipboard.writeText(spoken(quote))
    button.textContent = 'Copied'
  } catch {
    button.textContent = 'Copy failed'
  }
  setTimeout(() => (button.textContent = 'Copy'), 1600)
}

const address = quote => location.origin + '/quotes/#' + quoteId(quote)
async function copyLink(quote) {
  try {
    await navigator.clipboard.writeText(address(quote))
    notice('Quote link copied')
  } catch {
    window.prompt('Quote link', address(quote))
  }
}
find('copy-link').onclick = () => {
  find('more-options').hidePopover()
  copyLink(shown())
}
async function share(quote) {
  try {
    await navigator.share({ text: spoken(quote), url: address(quote) })
  } catch {}
}

// ---------- The day ----------
const WEEK = 7
let section = self.quotes.section
let today = self.quotes.day
// The days this visit has opened, and which of them is on the stage.
let trail = [today]
let at = 0
let before = WEEK

const shown = () => quotes[ofDay(pool(section), trail[at])]

function showSaved() {
  const saved = favorites.has(shown()[0])
  find('save').textContent = saved ? '★ Saved' : '☆ Save'
  find('save').setAttribute('aria-pressed', String(saved))
}

function show() {
  paint(section, trail[at], before)
  showSaved()
  if (daily.classList.contains('display-mode')) daily.scrollTop = 0
  todayButton.hidden = trail[at] === today
  anotherButton.disabled = pool(section).length < 2
}

function go(day) {
  trail = [...trail.slice(0, at + 1), day]
  at = trail.length - 1
  before = WEEK
  show()
}

function start() {
  trail = [today]
  at = 0
  before = WEEK
  show()
}

// Counted back from today, the pool's quotes fill its last n days, once
// each. Any of them but the one on the stage.
function another() {
  const n = pool(section).length
  if (n < 2) return
  const current = (((today - trail[at]) % n) + n) % n
  go(today - ((current + 1 + Math.floor(Math.random() * (n - 1))) % n))
}

function stepBack() {
  if (at === 0) return
  at--
  before = WEEK
  show()
}

anotherButton.addEventListener('click', another)
todayButton.addEventListener('click', () => {
  go(today)
  anotherButton.focus({ preventScroll: true })
})
document.querySelector('.quote-tabs [href="#daily"]').addEventListener('click', () => {
  if (trail[at] !== today) go(today)
})
find('days').addEventListener('click', event => {
  const button = event.target.closest('button')
  if (!button) return
  go(Number(button.dataset.day))
  anotherButton.focus({ preventScroll: true })
  scrollTo(0, 0)
})
find('earlier').addEventListener('click', () => {
  const first = before
  before += WEEK
  show()
  find('days').children[first]?.querySelector('button').focus({ preventScroll: true })
})
find('save').addEventListener('click', () => {
  toggleFavorite(shown())
  showSaved()
})
find('copy').addEventListener('click', event => copy(event.currentTarget, shown()))
find('share').hidden = !navigator.share
find('share').addEventListener('click', () => share(shown()))

select.addEventListener('change', () => {
  section = select.value === '' ? -1 : Number(select.value)
  try {
    if (section < 0) localStorage.removeItem('quotes')
    else writeJSON('quotes', { section: sections[section] })
  } catch {
    // The section still holds for this visit.
  }
  start()
})

// ---------- Fullscreen ----------
function collapse() {
  daily.classList.remove('display-mode')
  exit.hidden = true
  if (document.fullscreenElement === daily) document.exitFullscreen()
}
find('fullscreen').addEventListener('click', async () => {
  find('more-options').hidePopover()
  daily.classList.add('display-mode')
  exit.hidden = false
  try {
    await daily.requestFullscreen()
  } catch {}
  exit.focus()
})
exit.addEventListener('click', collapse)
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement) collapse()
})

// ---------- Keys and taps ----------
document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]')) return
  if (event.key === 'Escape') collapse()
  if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const displaying = daily.classList.contains('display-mode')
  if (
    event.target.closest?.('a, button, input, select, textarea, dialog, #browse') &&
    !(displaying && ['ArrowLeft', 'ArrowRight'].includes(event.key))
  )
    return
  if (stage.getBoundingClientRect().bottom <= 0) return
  if (event.key === ' ' || event.key === 'ArrowRight') {
    event.preventDefault()
    another()
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    stepBack()
  }
})

// A tap, not a click: a mouse on the quote is there to select its words.
let pointer = ''
stage.addEventListener('pointerdown', event => {
  pointer = event.pointerType
})
stage.addEventListener('click', event => {
  if (pointer === 'touch' && !event.target.closest('a, button') && getSelection().isCollapsed) another()
})

let midnight
function checkDay() {
  const now = new Date()
  const next = dayOf(now)
  if (next !== today) {
    const wasToday = trail[at] === today
    today = next
    if (wasToday) start()
    else show()
  }
  clearTimeout(midnight)
  midnight = setTimeout(checkDay, new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now)
}

show()
checkDay()
window.addEventListener('pageshow', checkDay)
document.addEventListener('visibilitychange', checkDay)

// ---------- Explore and Favorites ----------
// Browsing never changes the section saved for the days.
const browse = find('browse')
const title = find('browse-title')
const count = find('count')
const categories = find('categories')
const search = find('search')
const hint = search.placeholder
const searchLabel = search.getAttribute('aria-label')
const directoryList = find('directory')
const results = find('results')
const empty = find('empty')
const pages = find('pages')
const previous = find('previous')
const next = find('next')
const position = find('position')
const match = createSearch(sections, quotes)
const pageSize = 10
const order = find('favorite-sort')
order.onchange = () => refresh()
const shared = () =>
  location.hash.startsWith('#quote-') ? quotes.find(q => quoteId(q) === location.hash.slice(1)) : null

let category = -1
// A category to open Explore at, from the quote on the stage.
let asked = -1
let matches = []
let page = 0
let opener

const categoryButton = s => directoryList.querySelector(`[data-category="${s}"]`)

function button(name, className, handle) {
  const made = document.createElement('button')
  made.type = 'button'
  made.className = className
  made.textContent = name
  made.addEventListener('click', handle)
  return made
}

function result(quote) {
  const [words, by, s] = quote
  const item = document.createElement('li')
  const block = document.createElement('blockquote')
  const who = document.createElement('p')
  const row = document.createElement('div')
  block.textContent = words
  who.textContent = by
  if (category < 0)
    who.append(
      ' · ',
      button(sections[s], 'text-button', () => {
        if (favoriteView() || shared()) {
          asked = s
          location.hash = '#browse'
          return
        }
        category = s
        search.value = ''
        opener = categoryButton(s)
        refresh()
        readFromTop()
      }),
    )
  row.className = 'quote-actions'
  row.append(button('Copy', '', event => copy(event.currentTarget, quote)))
  row.append(button('Link', '', () => copyLink(quote)))
  if (navigator.share) row.append(button('Share', '', () => share(quote)))
  const star = button('', 'star', () => {
    toggleFavorite(quote)
    if (!favoriteView()) return drawStar()
    const index = [...results.children].indexOf(item)
    refresh(true)
    const left = results.children[index] ?? results.lastElementChild
    ;(left?.querySelector('.star') ?? title).focus()
  })
  const drawStar = () => {
    const saved = favorites.has(words)
    star.textContent = saved ? '★' : '☆'
    star.setAttribute('aria-pressed', String(saved))
  }
  star.setAttribute('aria-label', 'Save')
  drawStar()
  row.append(star)
  item.append(block, who, row)
  return item
}

function showPage(number) {
  page = number
  const start = page * pageSize
  const end = Math.min(start + pageSize, matches.length)
  results.replaceChildren(...matches.slice(start, end).map(result))
  pages.hidden = matches.length <= pageSize
  previous.disabled = page === 0
  next.disabled = end === matches.length
  position.textContent = `${start + 1}–${end} of ${matches.length}`
}

function refresh(keepPage = false) {
  const browsing = !favoriteView() && category === -1 && !search.value.trim()
  title.textContent = favoriteView()
    ? 'Favorites'
    : category >= 0
      ? sections[category]
      : browsing
        ? 'Categories'
        : 'Results'
  search.placeholder = category < 0 ? hint : 'Search this category'
  search.setAttribute('aria-label', category < 0 ? searchLabel : 'Search this category')
  browse.classList.toggle('browsing', browsing)
  categories.hidden = category < 0
  directoryList.hidden = !browsing
  results.hidden = browsing
  matches = browsing ? [] : match(search.value, category)
  order.hidden = !favoriteView()
  if (favoriteView()) {
    const positions = new Map([...favorites].map((words, i) => [words, i]))
    matches = matches.filter(([words]) => favorites.has(words))
    matches.sort((a, b) =>
      order.value === 'author'
        ? a[1].localeCompare(b[1])
        : order.value === 'category'
          ? sections[a[2]].localeCompare(sections[b[2]])
          : positions.get(b[0]) - positions.get(a[0]),
    )
  }
  if (shared() && !search.value) {
    title.textContent = 'Shared quote'
    matches = [shared()]
    directoryList.hidden = true
    results.hidden = false
    browse.classList.remove('browsing')
    categories.hidden = false
  }
  const total = !directoryList.hidden ? quotes.length : matches.length
  count.textContent = total === 1 ? '1 quote' : `${total} quotes`
  empty.hidden = total > 0
  const noFavorites = favoriteView() && !search.value.trim()
  find('empty-message').textContent = noFavorites
    ? 'Save a quote with the star to see it here.'
    : 'No quotes match this search.'
  find('find-quotes').hidden = !noFavorites
  find('clear').hidden = noFavorites
  showPage(keepPage ? Math.min(page, Math.max(0, Math.ceil(matches.length / pageSize) - 1)) : 0)
}

function readFromTop() {
  title.focus({ preventScroll: true })
  browse.scrollIntoView()
}

for (const [group, names] of directory(sections)) {
  const block = document.createElement('div')
  const heading = document.createElement('h3')
  block.className = hues[group] ?? 'blue'
  heading.textContent = group
  block.append(heading)
  for (const name of names) {
    const s = sections.indexOf(name)
    const size = document.createElement('span')
    size.textContent = pool(s).length
    const label = name.replace(/^(On|From) /, '')
    const link = button(label[0].toUpperCase() + label.slice(1), '', () => {
      opener = link
      category = s
      refresh()
      readFromTop()
    })
    link.dataset.category = s
    link.append(size)
    block.append(link)
  }
  directoryList.append(block)
}

categories.addEventListener('click', () => {
  if (shared()) {
    location.hash = '#browse'
    return
  }
  category = -1
  search.value = ''
  refresh()
  ;(opener ?? search).focus({ preventScroll: true })
  ;(opener ?? search).scrollIntoView({ block: 'center' })
})
search.addEventListener('input', () => {
  refresh()
  // A search started in the sticky header halfway down the directory
  // should still show the first match.
  if (browse.getBoundingClientRect().top < 0) browse.scrollIntoView()
})
find('clear').addEventListener('click', () => {
  search.value = ''
  refresh()
  search.focus()
})
previous.addEventListener('click', () => {
  showPage(page - 1)
  readFromTop()
})
next.addEventListener('click', () => {
  showPage(page + 1)
  readFromTop()
})
find('quote-section').addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return
  event.preventDefault()
  asked = shown()[2]
  location.hash = '#browse'
})

function view() {
  const target = shared() ? '#browse' : ['#favorites', '#browse'].includes(location.hash) ? location.hash : '#daily'
  for (const link of document.querySelectorAll('.quote-tabs a')) {
    if (link.hash === target) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  if (target !== '#daily' && daily.classList.contains('display-mode')) collapse()
  daily.hidden = target !== '#daily'
  browse.hidden = !daily.hidden
  category = asked
  asked = -1
  search.value = ''
  if (daily.hidden) refresh()
  else show()
  if (category >= 0) {
    opener = categoryButton(category)
    title.focus({ preventScroll: true })
  }
  scrollTo(0, 0)
}
function syncFavorites() {
  if (temporary) return
  favorites = savedFavorites()
  if (daily.hidden) refresh(true)
  else showSaved()
}
addEventListener('storage', event => {
  if (!event.key || event.key === 'favorite-quotes') syncFavorites()
})
addEventListener('pageshow', event => {
  if (event.persisted) syncFavorites()
})
addEventListener('hashchange', view)
view()

registerOffline('/quotes')
