import { readJSON, writeJSON } from '../components/storage.js'
import { notice } from '../components/notice.js'

const queueKey = 'reading-queue-v1'
const bookPath = /^\/books\/[\w-]+\/$/
export const queue = () => readJSON(queueKey, []).filter(path => typeof path === 'string' && bookPath.test(path))
const buttons = []
let selected
function refreshQueue() {
  selected = new Set(queue())
  for (const paint of buttons) paint()
  dispatchEvent(new Event('queuechange'))
}
addEventListener('storage', e => {
  if (!e.key || e.key === queueKey) refreshQueue()
})
addEventListener('pageshow', e => {
  if (e.persisted) refreshQueue()
})
export function queueButton(path, title, compact = false) {
  const button = document.createElement('button')
  button.className = compact ? 'queue-toggle' : 'tool'
  button.type = 'button'
  const paint = () => {
    const saved = selected.has(path)
    button.textContent = compact ? (saved ? '✓' : '+') : saved ? 'Remove from queue' : 'Add to queue'
    button.setAttribute('aria-pressed', String(saved))
    button.setAttribute('aria-label', (saved ? 'Remove from queue' : 'Add to queue') + ' · ' + title)
  }
  selected ??= new Set(queue())
  buttons.push(paint)
  paint()
  button.onclick = () => {
    const paths = queue()
    const remove = paths.includes(path)
    if (writeJSON(queueKey, remove ? paths.filter(p => p !== path) : [...paths, path])) {
      refreshQueue()
      notice(remove ? 'Removed from queue' : 'Added to queue')
    }
  }
  return button
}

export function collection(title) {
  const dialog = document.createElement('dialog')
  dialog.className = 'settings-sheet collection'
  dialog.setAttribute('aria-label', title)
  dialog.innerHTML =
    '<header class="settings-head"><h2></h2><button class="settings-chip" autofocus>Close</button></header><div></div>'
  dialog.querySelector('h2').textContent = title
  dialog.querySelector('button').onclick = () => dialog.close()
  dialog.onclose = () => dialog.remove()
  document.body.append(dialog)
  dialog.showModal()
  return dialog.lastChild
}

export function openMarks() {
  const list = collection('Bookmarks & highlights')
  let keys = []
  try {
    keys = Object.keys(localStorage)
  } catch {
    /* no storage */
  }
  for (const key of keys) {
    if (!/^reader:\/(?:books\/[\w-]+|systemdesign\/[\w-]+|code\/python|kannada)$/.test(key)) continue
    const { marks, documentTitle } = readJSON(key)
    if (!Array.isArray(marks) || !marks.length) continue
    const path = key.slice(7)
    const heading = document.createElement('h3')
    heading.textContent = documentTitle || path.split('/').pop().replaceAll('-', ' ')
    list.append(heading)
    for (const mark of marks) {
      if (typeof mark?.id !== 'string' || !(mark.quote || mark.title)) continue
      const a = document.createElement('a')
      a.href = path + '/#' + encodeURIComponent(mark.id)
      a.textContent = mark.quote || mark.title
      list.append(a)
    }
  }
  if (!list.children.length)
    list.textContent = 'Bookmark a section or highlight a passage in any reader to find it here.'
}
