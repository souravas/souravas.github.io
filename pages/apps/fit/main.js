import '../../../shared/appearance/theme-dialog.js'
import { notice, storageWarning } from '../../../shared/components/notice.js'
import { registerOffline } from '../../../shared/components/offline.js'
import { localDate } from '../../../shared/components/dates.js'
import { week } from '../../../shared/components/week.js'
import { readJSON, mergeSettings, writeJSON } from '../../../shared/components/storage.js'

registerOffline('/fit')
const boxes = [...document.querySelectorAll('.checklist input')]
const clear = document.getElementById('clear')
const undo = document.getElementById('undo')
const toggle = document.getElementById('track-sets')
const meter = document.getElementById('workout-meter')
const prefix = 'fit-workout-'
const historyKey = 'fit-history'
let history = readJSON(historyKey)
let sets = {}
let snapshot
let day
let resetTimer
let persistent = true
const rows = new Map()
const showAll = document.getElementById('show-sets')
const options = readJSON('fit-options')
let all = options.all === true
let active

function showSets() {
  showAll.hidden = !toggle.checked
  showAll.textContent = all ? 'One exercise' : 'Show all sets'
  for (const [box, buttons] of rows) {
    const li = box.closest('li')
    const expander = li.querySelector('.expand-sets')
    const open = toggle.checked && (all || box === active)
    expander.hidden = !toggle.checked || all
    expander.setAttribute('aria-expanded', String(open))
    const count = sets[box.name]?.filter(Boolean).length || 0
    const progress = count + '/' + buttons.length
    expander.textContent = progress
    expander.setAttribute('aria-label', li.querySelector('label span').textContent + ', ' + progress + ' sets')
    li.classList.toggle('active', open && !all)
    li.querySelector('.set-row').hidden = !open
  }
}

function advance(box) {
  if (!rows.has(box)) return
  active = box.checked ? boxes.slice(1).find(item => !item.checked) : box
}
showAll.onclick = () => {
  all = !all
  active ??= boxes.slice(1).find(item => !item.checked)
  showSets()
  mergeSettings('fit-options', { all })
}

for (const [index, box] of boxes.entries()) {
  box.onchange = () => {
    if (day !== localDate()) return restore()
    const buttons = rows.get(box)
    if (buttons) sets[box.name] = buttons.map(() => box.checked)
    advance(box)
    update()
  }
  if (!index) continue
  const li = box.closest('li')
  const count = parseInt(li.querySelector('.target').textContent, 10)
  const controls = document.createElement('div')
  controls.className = 'set-row'
  const buttons = Array.from({ length: count }, (_, i) => {
    const button = document.createElement('button')
    button.className = 'tool'
    button.textContent = 'Set ' + (i + 1)
    button.setAttribute('aria-label', li.querySelector('label span').textContent + ', Set ' + (i + 1))
    button.onclick = () => {
      if (day !== localDate()) return restore()
      sets[box.name][i] = !sets[box.name][i]
      box.checked = sets[box.name].every(Boolean)
      advance(box)
      update()
      if (!all && box.checked)
        (active?.closest('li').querySelector('.expand-sets') ?? box).focus({ preventScroll: true })
    }
    return button
  })
  rows.set(box, buttons)
  const video = document.querySelector(`.video[data-exercise="${box.name}"]`)
  const link = document.createElement('a')
  link.href = video.href
  link.className = 'demo'
  link.textContent = '▶\uFE0E'
  link.setAttribute('aria-label', 'Watch ' + video.querySelector('.name').textContent)
  controls.append(...buttons)
  controls.id = 'sets-' + box.name
  const expander = document.createElement('button')
  expander.className = 'expand-sets'
  expander.setAttribute('aria-controls', controls.id)
  expander.onclick = () => {
    active = active === box ? null : box
    showSets()
  }
  li.append(expander, link, controls)
}

function paint() {
  let partial = false
  for (const [box, buttons] of rows) {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(sets[box.name][i])))
    box.indeterminate = !box.checked && sets[box.name].some(Boolean)
    partial ||= box.indeterminate
  }
  if (active === undefined)
    active = boxes.slice(1).find(b => sets[b.name].some(Boolean) && !b.checked) ?? boxes.slice(1).find(b => !b.checked)
  showSets()
  const done = boxes.filter(b => b.checked).length
  meter.max = boxes.length
  meter.value = done
  meter.parentElement.classList.toggle('complete', done === boxes.length)
  const label = done === boxes.length ? 'Workout complete ✓' : done + ' of ' + boxes.length + ' exercises'
  document.getElementById('completion').textContent = label
  clear.disabled = !done && !partial
  clear.hidden = false
  undo.hidden = !snapshot
  history[day] = done
  const max = boxes.length
  const list = document.querySelector('.week')
  const values = week(list, history, { max, describe: n => n + (n === 1 ? ' exercise' : ' exercises') + ' completed' })
  const total = values.filter(n => n === max).length
  document.getElementById('weekly-summary').textContent =
    total + (total === 1 ? ' complete workout · ' : ' complete workouts · ') + max + ' exercises per day'
  const log = document.getElementById('workout-history')
  const dates = Object.keys(history)
    .filter(d => history[d] > 0)
    .sort()
    .reverse()
  log.replaceChildren(
    ...dates.map(d => Object.assign(document.createElement('li'), { textContent: d + ' · ' + history[d] + '/' + max })),
  )
  if (!dates.length)
    log.append(Object.assign(document.createElement('li'), { textContent: 'Your first exercise will appear here.' }))
}

function update() {
  paint()
  try {
    for (const box of boxes) {
      if (box.checked) localStorage.setItem(prefix + box.name, new Date().toDateString())
      else localStorage.removeItem(prefix + box.name)
    }
    persistent = writeJSON('fit-sets', { day, sets }) && writeJSON(historyKey, history)
  } catch {
    storageWarning()
    persistent = false
  }
  document.getElementById('workout-saved').textContent = persistent ? 'Saved here' : 'Unsaved'
}

function restore() {
  const now = new Date()
  const changed = day !== localDate(now)
  if (changed) {
    snapshot = null
    document.getElementById('workout-saved').textContent = ''
    active = undefined
  }
  day = localDate(now)
  const record = readJSON('fit-sets')
  if (persistent) history = readJSON(historyKey)
  if (persistent || changed) {
    for (const box of boxes) {
      try {
        box.checked = localStorage.getItem(prefix + box.name) === now.toDateString()
      } catch {
        box.checked = false
      }
      const parts = record.day === day && record.sets?.[box.name]
      if (rows.has(box))
        sets[box.name] = rows.get(box).map((_, i) => box.checked || (Array.isArray(parts) && parts[i] === true))
    }
  }
  paint()
  clearTimeout(resetTimer)
  const midnight = new Date(now)
  midnight.setHours(24, 0, 0, 0)
  resetTimer = setTimeout(restore, midnight - now)
}

toggle.checked = options.sets === true
delete showAll.closest('.workout').dataset.pendingSets
toggle.onchange = () => {
  showSets()
  mergeSettings('fit-options', { sets: toggle.checked })
}
clear.onclick = () => {
  // A computer that slept past midnight still shows yesterday, whose count
  // must not go to zero.
  if (day !== localDate()) return restore()
  active = undefined
  snapshot = { checks: boxes.map(b => b.checked), sets }
  sets = {}
  for (const box of boxes) {
    box.checked = false
    if (rows.has(box)) sets[box.name] = rows.get(box).map(() => false)
  }
  update()
}
undo.onclick = () => {
  if (day !== localDate()) return restore()
  boxes.forEach((box, i) => {
    box.checked ||= snapshot.checks[i]
    if (!rows.has(box)) return
    sets[box.name] = sets[box.name].map((done, j) => done || snapshot.sets[box.name][j])
    box.checked = sets[box.name].every(Boolean)
  })
  snapshot = null
  active = undefined
  update()
  if (persistent) notice('Workout restored')
}
restore()
addEventListener('pageshow', restore)
addEventListener('focus', restore)
document.addEventListener('visibilitychange', restore)
addEventListener('storage', e => {
  if (!e.key || e.key === 'fit-options') {
    const saved = readJSON('fit-options')
    all = saved.all === true
    toggle.checked = saved.sets === true
    showSets()
  }
  if (!e.key || e.key.startsWith('fit-')) restore()
})
