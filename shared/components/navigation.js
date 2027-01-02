import { normalize } from './search-text.js'
import { readJSON, writeJSON } from './storage.js'

// Keep only local paths and labels, never query strings or launcher destinations.
// The build counts each launcher's tabs (openerTabs in build/routes.js).
const pages = {
  start: 'Start',
  hope: 'Hope',
  books: 'Books',
  code: 'Code',
  'code/python': 'Python',
  systemdesign: 'System Design',
  courses: 'Courses',
  kannada: 'Kannada',
  quotes: 'Quotes',
  chess: 'Chess',
  'chess/openings': 'Chess openings',
  'chess/endgames': 'Chess endgames',
  'chess/tactics': 'Chess tactics',
  'chess/blunders': 'Chess: is this move safe?',
  'chess/pawns': 'Chess pawns',
  fit: 'Fit',
  pomodoro: 'Pomodoro',
  cloud: `Cloud · ${__TABS__.cloud} tabs`,
  invest: `Invest · ${__TABS__.invest} tabs`,
  ipo: `IPO · ${__TABS__.ipo} tabs`,
  downloads: 'Downloads · local list',
}
const path = location.pathname.replace(/^\/|\/$/g, '')
const valid = key =>
  typeof key === 'string' && (Object.hasOwn(pages, key) || /^(?:books|systemdesign)\/[a-z0-9-]+$/.test(key))
const key = 'recent-pages-v1'
export const recent = () =>
  readJSON(key, [])
    .filter(item => valid(item?.path) && typeof item.name === 'string')
    .slice(0, 6)
if (valid(path) && path !== 'start' && !['cloud', 'downloads', 'invest', 'ipo'].includes(path)) {
  const remember = () =>
    writeJSON(
      key,
      [
        { path, name: pages[path] || document.querySelector('h1').textContent },
        ...recent().filter(p => p.path !== path),
      ].slice(0, 6),
      { quiet: true },
    )
  if (document.prerendering) document.addEventListener('prerenderingchange', remember, { once: true })
  else remember()
}

let dialog
export function openPages(help = false) {
  if (!dialog) {
    dialog = document.createElement('dialog')
    dialog.className = 'settings-sheet page-finder'
    dialog.setAttribute('aria-label', 'Go to page and shortcuts')
    dialog.innerHTML = `<header class="settings-head"><h2>Go to page</h2><button class="settings-chip" type="button">Close</button></header>
    <input class="tool" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="found-pages" type="search" placeholder="Find a page" aria-label="Find a page" autocomplete="off" autofocus>
    <details><summary>Keyboard shortcuts</summary><dl></dl></details><div id="found-pages" role="listbox" aria-label="Pages"></div>`
    document.body.append(dialog)
    dialog.querySelector('button').onclick = () => dialog.close()
  }
  dialog.querySelector('dl').replaceChildren()
  const keys = [
    ['Ctrl / ⌘ K', 'Go to page'],
    ['?', 'Show shortcuts'],
    ['Esc', 'Close'],
  ]
  if (document.getElementById('search-button'))
    keys.push(['/', 'Search this document'], ['↑ ↓', 'Select a result'], ['Enter', 'Open result'])
  if (path === 'books') keys.push(['/', 'Search library'])
  if (path === 'start')
    keys.push(
      ['/', 'Find a bookmark'],
      ['↑ ↓', 'Select a result'],
      ['Enter', 'Launch'],
      ['b + words', 'Search books'],
      ['y + words', 'Search YouTube'],
    )
  if (path === 'quotes') keys.push(['Space / →', 'Another day'], ['←', 'Previous visit'])
  if (path === 'pomodoro') {
    const { shortcuts } = readJSON('pomodoro-settings')
    if (shortcuts !== 'off')
      keys.push(
        [shortcuts === 'letters' ? 'S' : 'Space', 'Start or pause'],
        [shortcuts === 'letters' ? 'E' : '+', 'Add five minutes'],
      )
    keys.push(['↑ ↓', 'Adjust the dial'])
  }
  for (const [key, action] of keys)
    dialog
      .querySelector('dl')
      .append(
        Object.assign(document.createElement('dt'), { textContent: key }),
        Object.assign(document.createElement('dd'), { textContent: action }),
      )
  const field = dialog.querySelector('input'),
    list = dialog.querySelector('#found-pages')
  const items = new Map(recent().map(p => [p.path, p.name]))
  for (const [route, name] of Object.entries(pages)) items.set(route, name)
  let active
  function select(i) {
    active = i
    for (const [n, a] of [...list.children].entries()) {
      a.classList.toggle('current', i === n)
      a.setAttribute('aria-selected', String(i === n))
    }
    if (i >= 0) field.setAttribute('aria-activedescendant', list.children[i].id)
    else field.removeAttribute('aria-activedescendant')
    if (i >= 0) list.children[i].scrollIntoView({ block: 'nearest' })
  }
  field.oninput = () => {
    list.replaceChildren()
    const query = normalize(field.value)
    for (const [route, name] of items) {
      if (!normalize(route + ' ' + name).includes(query)) continue
      const link = document.createElement('a')
      link.id = 'page-option-' + list.childElementCount
      link.setAttribute('role', 'option')
      link.tabIndex = -1
      link.textContent = name
      link.href = '/' + route + '/'
      link.onclick = () => dialog.close()
      list.append(link)
    }
    select(list.children.length ? 0 : -1)
    if (active < 0) list.textContent = 'No matching pages'
  }
  field.onkeydown = e => {
    if (active < 0 || e.isComposing) return
    const count = list.children.length
    if (e.key === 'Enter') list.children[active].click()
    else if (['ArrowUp', 'ArrowDown'].includes(e.key)) select((active + (e.key === 'ArrowUp' ? -1 : 1) + count) % count)
    else return
    e.preventDefault()
  }
  field.value = ''
  dialog.querySelector('details').open = help
  field.oninput()
  dialog.showModal()
  dialog.scrollTop = 0
}

document.addEventListener(
  'keydown',
  e => {
    if (e.defaultPrevented || e.isComposing || e.altKey) return
    const modal = document.querySelector('dialog[open]')
    if (modal) {
      // Native search inputs otherwise consume the first Escape to clear the query.
      if (e.key === 'Escape' && e.target.matches('input[type=search]')) {
        e.preventDefault()
        e.stopPropagation()
        modal.close()
      }
      return
    }
    const help = e.key === '?' && !e.target.closest('input,textarea,select,[contenteditable]')
    if (!help && !((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) return
    e.preventDefault()
    e.stopPropagation()
    openPages(help)
  },
  true,
)

// Use the same backdrop gesture for the timer, filters, settings and readers.
let outside
function backdrop(e) {
  if (!(e.target instanceof HTMLDialogElement)) return null
  const r = e.target.getBoundingClientRect()
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom ? e.target : null
}
document.addEventListener(
  'pointerdown',
  e => {
    outside = backdrop(e)
  },
  true,
)
document.addEventListener(
  'click',
  e => {
    if (outside && outside === backdrop(e)) outside.close()
    outside = null
  },
  true,
)
