import { readJSON } from '../../../shared/components/storage.js'
import { week } from '../../../shared/components/week.js'
const $ = id => document.getElementById(id)
const sheet = $('settings')

export function historyView(hours) {
  const records = readJSON('pomodoro-history')
  const days = Object.keys(records)
    .filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d))
    .sort()
    .reverse()
  const minutes = Object.fromEntries(days.map(day => [day, records[day]?.minutes || 0]))
  week(sheet.querySelector('.week'), minutes, { describe: n => n + (n === 1 ? ' focus minute' : ' focus minutes') })
  const log = $('history')
  log.replaceChildren(
    ...days.map(day => {
      const item = document.createElement('li')
      const count = records[day]?.sessions
      item.textContent = day + ' · ' + count + (count === 1 ? ' session · ' : ' sessions · ') + hours(minutes[day])
      return item
    }),
  )
  if (!days.length)
    log.append(
      Object.assign(document.createElement('li'), { textContent: 'Finish a focus session to start your history.' }),
    )
}

export function setupPanels() {
  const groupFor = id => $(id).closest('.group')
  const notifications = groupFor('notification-title')
  const historyPanel = sheet.querySelector('.focus-log')
  const settingsNav = document.createElement('nav')
  settingsNav.className = 'settings-nav'
  settingsNav.setAttribute('aria-label', 'Settings categories')
  historyPanel.open = true
  historyPanel.querySelector('summary').hidden = true
  sheet.querySelector('.sheet-head').after(settingsNav)
  const panels = [groupFor('timer-title'), groupFor('sound-title'), groupFor('colours-title'), historyPanel]
  const labels = ['Timer', 'Sound', 'Appearance', 'History']
  function showPanel(index) {
    panels.forEach((panel, i) => {
      panel.hidden = i !== index
      settingsNav.children[i].setAttribute('aria-pressed', String(i === index))
    })
    notifications.hidden = index !== 0
    sheet.scrollTop = 0
  }
  labels.forEach((name, i) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'tool'
    button.textContent = name
    button.onclick = () => showPanel(i)
    settingsNav.append(button)
  })
  showPanel(0)
}
