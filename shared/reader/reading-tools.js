import { queueButton } from './collections.js'
import { notice } from '../components/notice.js'
import { readJSON, mergeSettings } from '../components/storage.js'

const $ = id => document.getElementById(id)
const body = document.body
const code = Boolean($('cover'))
const key = 'reader:' + location.pathname.replace(/\/$/, '')
const preference = code ? 'reference-layout' : 'reading-layout'
const chapters = [...document.querySelectorAll('.doc:not(.part)')]
const sections = [...document.querySelectorAll('.sec')]
const stops = code ? sections : chapters
const label = el => el.dataset.name || el.querySelector('h3')?.textContent
const saved = readJSON(key)
function validMarks(value) {
  return Array.isArray(value)
    ? value.filter(
        m =>
          m &&
          typeof m.id === 'string' &&
          (typeof m.title === 'string' ||
            (typeof m.quote === 'string' &&
              Number.isInteger(m.start) &&
              m.start >= 0 &&
              m.end === m.start + m.quote.length)),
      )
    : []
}
let marks = validMarks(saved.marks)
let temporary = false
let current, selection, previous, next
let previousScroll = 0

// Keep the generated outline for print, direct fragment links and no-script reading.
// The normal screen view uses the rail or its mobile sheet.
body.classList.add('has-outline')
for (const a of document.querySelectorAll('.bar-links a')) {
  if ($(a.hash.slice(1))?.closest('.contents'))
    a.onclick = event => {
      event.preventDefault()
      openOutline()
    }
}

const dock = document.createElement('nav')
dock.className = 'reader-dock'
dock.setAttribute('aria-label', 'Reading tools')
dock.innerHTML = `
  <button id="previous-doc" aria-label="Previous" class="tool">←</button>
  <button id="chapter-info" class="tool" aria-label="Chapter navigation"></button>
  <button id="next-doc" aria-label="Next" class="tool">→</button>
  <button id="reader-options" class="tool">Aa · Tools</button>
  <button id="focus-reading" class="tool" aria-label="Focus mode">⛶</button>`
const panel = document.createElement('dialog')
panel.className = 'settings-sheet reader-panel'
panel.innerHTML = `<header class="settings-head"><h2>Reading tools</h2><button class="tool" autofocus>Close</button></header>
  <div class="read-options">
    <button class="tool" id="pin-place">Bookmark section</button>
    <button class="tool" id="save-selection">Highlight selection</button>
    <button class="tool" id="reset-reading">${code ? 'Back to start' : 'Reset progress'}</button>
  </div>
  <p id="mark-status" role="status"></p>
  <div class="read-options">
    ${code ? '' : '<label>Typeface <select class="tool" name="face"><option value="sans">Sans</option><option value="serif">Serif</option></select></label>'}
    <label>Spacing <select class="tool" name="spacing"><option value="normal">Normal</option><option value="open">Relaxed</option></select></label>
    <label>Width <select class="tool" name="width"><option value="normal">Normal</option><option value="narrow">Narrow</option><option value="wide">Wide</option></select></label>
    <button class="tool" id="type-size">Text size & theme</button>
    ${document.querySelector('.py') ? '<label><input type="checkbox" name="numbers"> Line numbers</label><label><input type="checkbox" name="scroll"> Scroll long lines</label>' : ''}
  </div>
  <div id="frequent"></div>
  <h3>Saved in this browser</h3><div id="saved-places"></div>`
panel.setAttribute('aria-label', 'Reading tools')
// In the bar, ahead of its other buttons, the outline and the document in
// keyboard order. document-reader.css moves them to the window's foot
// where the bar has no room for them.
document.querySelector('#percent, #cover').before(dock)
body.append(panel)
panel.querySelector('button').onclick = () => panel.close()
$('type-size').onclick = () => {
  panel.close()
  $('open-settings').click()
}

if (location.pathname.startsWith('/books/')) {
  panel.querySelector('.read-options').prepend(queueButton(location.pathname, document.querySelector('h1').textContent))
  try {
    const state = JSON.parse(sessionStorage.getItem('library-visit'))
    if (state?.path === location.pathname && /^\/books\/(?:[?#]|$)/.test(state.url)) {
      const crumb = document.querySelector('.trail a[href="/books/"]')
      crumb.href = state.url
      crumb.addEventListener('click', () => {
        try {
          sessionStorage.setItem('library-return', JSON.stringify(state))
        } catch {
          /* optional */
        }
      })
    }
  } catch {
    /* Direct visit. */
  }
}
const prefs = readJSON(preference)
for (const field of panel.querySelectorAll('[name]')) {
  const name = field.name
  const check = field.type === 'checkbox'
  if (check) field.checked = Boolean(prefs[name])
  else if ([...field.options].some(o => o.value === prefs[name])) field.value = prefs[name]
  const apply = () => {
    body.dataset[name] = check ? String(field.checked) : field.value
  }
  apply()
  field.onchange = () => {
    apply()
    mergeSettings(preference, { [name]: check ? field.checked : field.value })
    dispatchEvent(new CustomEvent('textsize', { detail: 1 }))
  }
}

// Save text offsets within a heading's section. Refuse a stale match after an edit.
function locate(mark) {
  const root = $(mark.id)?.closest('.sec,.doc')
  if (!root || !mark.quote) return
  const exact = rangeAt(root, mark)
  if (exact || !root.querySelector('.copy')) return exact
  // Older saves made during "Copied" or "Not copied" counted two or six
  // extra characters. Recover only an unambiguous, exact text match.
  const text = root.textContent
  const start = text.indexOf(mark.quote)
  if (start < 0 || ![2, 6].includes(mark.start - start) || start !== text.lastIndexOf(mark.quote)) return
  return rangeAt(root, { ...mark, start, end: start + mark.quote.length })
}

function rangeAt(root, mark) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const range = new Range()
  let pos = 0
  while (walker.nextNode()) {
    const node = walker.currentNode
    const end = pos + node.length
    if (pos <= mark.start && mark.start < end) range.setStart(node, mark.start - pos)
    if (mark.end <= end) {
      range.setEnd(node, mark.end - pos)
      if (range.toString() === mark.quote) return range
      return
    }
    pos = end
  }
}
function capture() {
  const selected = getSelection()
  if (!selected.rangeCount || selected.isCollapsed) return null
  const range = selected.getRangeAt(0).cloneRange()
  const startNode = range.startContainer
  const root = (startNode.nodeType === Node.TEXT_NODE ? startNode.parentElement : startNode).closest('.sec,.doc')
  if (!root) return null
  // Three clicks on a section's last paragraph end the selection at the
  // start of the next section, with none of its words.
  if (!root.contains(range.endContainer)) {
    const words = range.toString().trim()
    range.setEnd(root, root.childNodes.length)
    if (range.toString().trim() !== words) return null
  }
  if (range.toString().length > 2000) return null
  const before = new Range()
  before.selectNodeContents(root)
  before.setEnd(range.startContainer, range.startOffset)
  const start = before.toString().length
  const quote = range.toString()
  return { id: root.dataset.id, start, end: start + quote.length, quote }
}
function drawMarks() {
  const list = $('saved-places')
  list.replaceChildren()
  const ranges = []
  for (const mark of marks) {
    const row = document.createElement('div')
    const link = document.createElement('a')
    link.textContent = mark.quote || mark.title
    link.href = '#' + encodeURIComponent(mark.id)
    const range = locate(mark)
    if (range) ranges.push(range)
    link.onclick = e => {
      panel.close()
      if (range) {
        e.preventDefault()
        const target = range.startContainer.parentElement
        for (let fold = target.closest('details'); fold; fold = fold.parentElement.closest('details')) fold.open = true
        target.scrollIntoView({ block: 'center' })
      }
    }
    const remove = document.createElement('button')
    remove.className = 'tool'
    remove.textContent = 'Remove'
    remove.onclick = () => {
      syncMarks()
      marks = marks.filter(m => m.id !== mark.id || m.start !== mark.start || m.end !== mark.end)
      store()
    }
    row.append(link, remove)
    list.append(row)
  }
  if (!marks.length) list.textContent = 'Select a passage in one section, then open Tools to highlight it.'
  if (CSS.highlights) CSS.highlights.set('saved', new Highlight(...ranges))
}
function store() {
  temporary = !mergeSettings(key, { marks, documentTitle: document.querySelector('h1').textContent })
  drawMarks()
  $('mark-status').textContent = temporary ? 'Storage unavailable. Changes last for this visit.' : 'Saved'
}
$('pin-place').onclick = () => {
  const target = current || stops[0]
  if (!target) return
  syncMarks()
  marks = marks.filter(m => m.quote || m.id !== target.dataset.id)
  marks.unshift({ id: target.dataset.id, title: label(target) })
  store()
}
const quick = document.createElement('button')
quick.className = 'tool primary quick-highlight'
quick.textContent = 'Highlight'
quick.hidden = true
body.append(quick)
let selected
document.addEventListener('selectionchange', () => {
  selected = capture()
  quick.hidden = !selected || !!document.querySelector('dialog[open]')
})
quick.onpointerdown = e => e.preventDefault()
quick.onclick = () => {
  if (!selected) return
  selection = selected
  saveSelection()
  getSelection().removeAllRanges()
  if (!temporary) notice('Highlight saved')
}
$('save-selection').onclick = saveSelection
function saveSelection() {
  if (!selection) return
  syncMarks()
  marks = marks.filter(m => m.id !== selection.id || m.start !== selection.start || m.end !== selection.end)
  marks.unshift(selection)
  store()
  $('save-selection').disabled = true
}
$('reader-options').onpointerdown = () => {
  selection = capture()
}
function openTools() {
  selection ??= capture()
  $('save-selection').disabled = !selection
  $('mark-status').textContent = ''
  quick.hidden = true
  panel.showModal()
  panel.scrollTop = 0
}
$('skip-tools').hidden = false
$('skip-tools').onclick = openTools
$('reader-options').onclick = openTools
panel.onclose = () => {
  selection = null
}
drawMarks()

function syncMarks() {
  if (temporary) return
  const next = validMarks(readJSON(key).marks)
  if (JSON.stringify(next) === JSON.stringify(marks)) return
  marks = next
  drawMarks()
}
addEventListener('storage', e => {
  if (!e.key || e.key === key) syncMarks()
})
addEventListener('pageshow', e => {
  if (e.persisted) syncMarks()
})

if (code) {
  let visited = { ...saved.visited }
  const shortcuts = document.createElement('details')
  shortcuts.className = 'shortcuts'
  shortcuts.append(Object.assign(document.createElement('summary'), { textContent: 'Frequent sections' }))
  $('reader-outline').querySelector('.jump-head').after(shortcuts)
  const showFrequent = () => {
    const frequent = $('frequent')
    frequent.replaceChildren()
    shortcuts.querySelectorAll('a').forEach(link => link.remove())
    const top = sections
      .filter(item => visited[item.dataset.id])
      .sort((a, b) => visited[b.dataset.id] - visited[a.dataset.id])
      .slice(0, 5)
    shortcuts.hidden = top.length === 0
    if (top.length) frequent.append(Object.assign(document.createElement('h3'), { textContent: 'Frequently visited' }))
    for (const item of top) {
      const link = document.createElement('a')
      link.href = '#' + item.dataset.id
      link.textContent = label(item)
      link.onclick = () => panel.close()
      frequent.append(link)
      shortcuts.append(link.cloneNode(true))
    }
  }
  showFrequent()
  addEventListener('storage', event => {
    if (event.key && event.key !== key) return
    visited = { ...readJSON(key).visited }
    showFrequent()
  })
  let timer
  addEventListener(
    'scroll',
    () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (!current?.matches('.sec')) return
        const id = current.dataset.id
        Object.assign(visited, readJSON(key).visited)
        visited[id] = (Number(visited[id]) || 0) + 1
        mergeSettings(key, { visited }, { quiet: true })
        showFrequent()
      }, 4000)
    },
    { passive: true },
  )
}

$('focus-reading').onclick = () => {
  const on = body.classList.toggle('quiet-reading')
  $('focus-reading').textContent = on ? 'Exit focus' : '⛶'
  $('focus-reading').setAttribute('aria-label', on ? 'Exit focus' : 'Focus mode')
  dispatchEvent(new CustomEvent('textsize', { detail: 1 }))
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && body.classList.contains('quiet-reading') && !document.querySelector('dialog[open]'))
    $('focus-reading').click()
})
// How long each chapter takes, which the build writes in the outline.
const times = new Map(
  [...document.querySelectorAll('#reader-outline [data-time]')].map(link => [
    decodeURIComponent(link.hash.slice(1)),
    parseInt(link.dataset.time, 10),
  ]),
)
function navigate(delta) {
  const target = delta === 1 ? next : previous
  if (target) {
    const heading = $(target.dataset.id)
    location.hash = target.dataset.id
    heading?.scrollIntoView()
  }
}
$('previous-doc').onclick = () => navigate(-1)
$('next-doc').onclick = () => navigate(1)
$('chapter-info').onclick = openOutline
function openOutline() {
  if (matchMedia('(min-width:1180px)').matches) {
    const rail = $('reader-outline')
    const item = rail.querySelector('[aria-current]') || rail.querySelector('section a')
    item?.focus({ preventScroll: true })
    if (item) rail.scrollTop = item.offsetTop - 50
  } else $('jump-button').click()
}

export function trackReading(place, atEnd) {
  if (atEnd) dock.classList.remove('retracted')
  current = place
  if (Math.abs(scrollY - previousScroll) > 12) {
    dock.classList.toggle('retracted', scrollY > previousScroll && scrollY > innerHeight / 2 && !atEnd)
    previousScroll = scrollY
  }
  const target = code ? place : place?.closest('.doc')
  const index = stops.indexOf(target)
  const chapter = index < 0 ? null : target
  previous = stops[index - 1]
  next = stops[index + 1]
  $('previous-doc').disabled = index <= 0
  $('next-doc').disabled = index === stops.length - 1
  if (!chapter) {
    const position = stops.findIndex(s => s.getBoundingClientRect().top > 0)
    next = stops[position]
    previous = position === -1 ? stops.at(-1) : stops[position - 1]
    $('chapter-info').style.removeProperty('--portion')
    $('previous-doc').disabled = !previous
    $('next-doc').disabled = !next
    $('chapter-info').textContent = code ? 'Sections' : 'Chapters'
    $('chapter-info').removeAttribute('title')
    $('chapter-info').setAttribute('aria-label', `${$('chapter-info').textContent}, open the list`)
    return
  }
  const box = chapter.getBoundingClientRect()
  const fraction = atEnd ? 1 : Math.max(0, Math.min(1, (innerHeight / 3 - box.top) / box.height))
  const left = Math.ceil((times.get(chapter.dataset.id) || 0) * (1 - fraction))
  const info = $('chapter-info')
  const percent = fraction < 1 ? Math.min(99, Math.round(fraction * 100)) : 100
  const text = index + 1 + '/' + stops.length + ' · ' + (left ? left + 'm left' : percent + '%')
  if (text !== info.textContent) info.textContent = text
  info.title = label(chapter)
  const unit = code ? 'Section' : 'Chapter'
  // The name holds the words on the button, for speaking to it.
  info.setAttribute('aria-label', `${unit} ${text}, ${info.title}, ${percent}% read. Open sections`)
  info.style.setProperty('--portion', fraction * 100 + '%')
}
document.addEventListener('selectionchange', () => {
  if (!getSelection().isCollapsed) dock.classList.remove('retracted')
})
$('content').addEventListener('click', () => dock.classList.remove('retracted'))
