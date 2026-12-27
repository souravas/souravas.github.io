import { registerOffline } from '../../../shared/components/offline.js'
import '../../../shared/appearance/theme-dialog.js'
import { initProgressResets } from '../../../shared/reader/reading-progress.js'

import { readJSON, writeJSON } from '../../../shared/components/storage.js'
import { collection, openMarks } from '../../../shared/reader/collections.js'

registerOffline('/hope')
initProgressResets()

document.querySelector('#bookmarks').onclick = openMarks
document.querySelector('#recent-reading').onclick = () => {
  const list = collection('Recent reading')
  const items = Object.entries(readJSON('learn-reading'))
    .filter(
      ([url, p]) =>
        /^\/(?:books\/[\w-]+|systemdesign\/[\w-]+|code\/python|kannada)\/$/.test(url) &&
        typeof p?.title === 'string' &&
        Number.isFinite(p.at) &&
        Number.isFinite(p.percent),
    )
    .sort((a, b) => b[1].at - a[1].at)
  for (const [href, p] of items) {
    const link = document.createElement('a')
    link.href = href
    link.textContent = p.title + ' · ' + Math.round(p.percent) + '% · ' + new Date(p.at).toLocaleDateString()
    list.append(link)
  }
  if (!items.length) list.textContent = 'Read a book or lesson to see your progress here.'
}

const pins = 'hope-pins-v1'
const grid = document.querySelector('.resources')
// index.html has already put the pinned ones first.
const cards = [...grid.children].sort((a, b) => a.dataset.place - b.dataset.place)
function arrange() {
  const saved = readJSON(pins, [])
  const pinned = card => saved.includes(card.querySelector('h2').textContent)
  for (const card of cards) {
    const active = pinned(card)
    const button = card.querySelector('button')
    button.textContent = active ? '★' : '☆'
    button.setAttribute('aria-pressed', String(active))
  }
  // Keep keyboard and visual order in sync.
  const focused = document.activeElement
  grid.replaceChildren(...[...cards].sort((a, b) => Number(pinned(b)) - Number(pinned(a))))
  if (grid.contains(focused)) focused.focus()
}
for (const card of cards) {
  const name = card.querySelector('h2').textContent
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'pin'
  button.title = 'Pin ' + name + ' to the top'
  button.setAttribute('aria-label', button.title)
  button.onclick = () => {
    const saved = readJSON(pins, [])
    if (writeJSON(pins, saved.includes(name) ? saved.filter(n => n !== name) : [...saved, name])) arrange()
  }
  card.append(button)
}
arrange()
addEventListener('storage', e => {
  if (!e.key || e.key === pins) arrange()
})
addEventListener('pageshow', e => {
  if (e.persisted) arrange()
})
