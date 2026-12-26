import '../../../shared/appearance/theme-dialog.js'
import { localDate } from '../../../shared/components/dates.js'
import { registerOffline } from '../../../shared/components/offline.js'
import { collect, groups, parseBackup, restore, serialize } from './data.js'

registerOffline('/backup')

const byId = id => document.getElementById(id)
const file = byId('file')
const save = byId('save')
const choose = byId('choose')
const list = byId('categories')
const status = byId('status')
function currentData() {
  let skipped = 0
  const data = collect(localStorage, () => {
    skipped++
  })
  byId('warning').textContent = skipped ? 'Some browser records were unreadable and have been excluded.' : ''
  return data
}
const details = {
  Reading: 'Progress, bookmarks, highlights and reader layout',
  Kannada: 'Lessons, review cards and daily activity',
  Quotes: 'Favorites and daily selection',
  Fitness: 'Checklist, sets and workout history',
  Pomodoro: 'Durations, preferences and focus history',
  Appearance: 'Themes, favorites and text size',
  Start: 'Key order, colors and compact layout',
}

let backup
const selected = () => [...list.querySelectorAll('input:checked')].map(input => input.value)
list.onchange = () => {
  save.disabled = !selected().length
}

function display(copy) {
  backup = copy
  list.replaceChildren()
  status.textContent = ''
  byId('warning').textContent = ''
  byId('source').textContent = copy ? 'Review backup' : 'This browser'
  choose.textContent = copy ? 'Cancel' : 'Choose backup file'
  save.textContent = copy ? 'Restore selected' : 'Download backup'
  list.closest('fieldset').hidden = true
  save.disabled = true
  let categories
  try {
    categories = groups(copy ? copy.data : currentData())
  } catch {
    byId('description').textContent = 'Cannot read this browser’s saved data. Check site storage and try again.'
    return
  }
  if (!categories.size) {
    byId('description').textContent = copy
      ? 'This file has no saved data.'
      : 'There’s no saved data here yet. You can still restore a file.'
    return
  }
  byId('description').textContent = copy
    ? 'Saved ' +
      new Date(copy.saved).toLocaleString() +
      '. Matching records will be replaced. Other records stay as they are.'
    : 'Choose what to save, or open a backup to review it before restoring.'
  list.closest('fieldset').hidden = false
  list.closest('fieldset').querySelector('legend').textContent = copy ? 'Restore from file' : 'Include in backup'
  for (const name of Object.keys(details)) {
    if (!categories.has(name)) continue
    const row = document.createElement('label')
    const input = Object.assign(document.createElement('input'), { type: 'checkbox', checked: true, value: name })
    const label = document.createElement('span')
    label.append(
      Object.assign(document.createElement('strong'), { textContent: name }),
      Object.assign(document.createElement('small'), { textContent: details[name] }),
    )
    row.append(input, label)
    list.append(row)
  }
  save.disabled = false
}

choose.onclick = () => {
  if (backup) display()
  else file.click()
}
file.onchange = async () => {
  const chosen = file.files[0]
  file.value = ''
  if (!chosen) return
  try {
    if (chosen.size > 32 * 1024 * 1024) throw new Error('File too large')
    display(parseBackup(await chosen.text()))
    byId('source').tabIndex = -1
    byId('source').focus()
  } catch {
    status.textContent = 'This file isn’t a valid site backup. Nothing was changed.'
  }
}

save.onclick = () => {
  const names = selected()
  if (!names.length) return
  try {
    const source = backup ? backup.data : currentData()
    const available = groups(source)
    const keys = names.flatMap(name => available.get(name) ?? [])
    if (!keys.length) return display()
    const data = Object.fromEntries(keys.map(key => [key, source[key]]))
    if (backup) {
      if (!confirm('Replace matching records in this browser for ' + names.join(', ') + '?')) return
      restore(localStorage, data)
      display()
      status.textContent = 'Restored. Reload other open pages to see all changes.'
      return
    }
    const blob = new Blob([serialize(data)], { type: 'application/json' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'souravas-backup-' + localDate() + '.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    status.textContent = 'Backup created. Check your downloads.'
  } catch {
    status.textContent = 'Couldn’t finish. Check storage permissions and available space, then try again.'
  }
}

display()
addEventListener('pageshow', e => {
  if (e.persisted && !backup) display()
})
