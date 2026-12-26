// /pomodoro: focus, break and long-break timers on one dial.
//
// Each mode keeps its own length, 1 to 60 minutes, set in Settings or
// with the dial (drag, arrow keys, Page Up/Down or the mouse wheel).
// Once that mode starts, +5 min adds time, up to two hours left.
// A running timer counts down to a moment (endsAt)
// rather than counting ticks, so a background tab, whose timers the
// browser slows, still ends on time and shows the right time when it
// comes back.
//
// When Focus ends, a break follows: a long one after every few focus
// sessions (Settings), else a short one. Breaks start on their own and
// Focus waits for Start, unless Settings say otherwise. Start and Resume
// make a wind-up sound; each end rings a chime and, when the page is not
// in front, shows a notification. A sound can play while
// Focus runs (sound.js).
//
// The page takes its colours from the shared theme, whose accent is
// Focus's, with one of the theme's own for the breaks.
//
// localStorage keeps the timer under `pomodoro` (the lengths, the mode,
// a running or paused timer, the round to a long break and today's
// sessions) and the settings under `pomodoro-settings`, so a reload or a
// closed tab picks up where it was. The page works without it. Two tabs
// of the page share it: each takes what the other writes, so they show
// one timer, and one of them rings.

import { readJSON, mergeSettings, writeJSON } from '../../../shared/components/storage.js'
import { initAppearance } from '../../../shared/appearance/theme-picker.js'
import { localDate } from '../../../shared/components/dates.js'
import { registerOffline } from '../../../shared/components/offline.js'
import { week } from '../../../shared/components/week.js'
import * as sound from './sound.js'
import { advanceTimer } from './timer.js'

const KEY = 'pomodoro'
const SETTINGS_KEY = 'pomodoro-settings'
const MIN = 1
const MAX = 60
// +5 min adds this much, until this much is left.
const EXTRA = 5
const CAP = 120
const LABEL = { focus: 'Focus', break: 'Break', long: 'Long break' }

const SETTINGS = {
  notify: true,
  start: true,
  alarm: true,
  alarmVolume: 70,
  ambient: 'off',
  ambientVolume: 50,
  every: 4,
  autoBreak: true,
  autoFocus: false,
  // A phone freezes a page it is not showing, and a frozen page cannot
  // ring. So a touch screen stays on while a timer runs, until Settings
  // say otherwise; a desktop's tab keeps time in the background.
  wake: matchMedia('(hover: none)').matches,
}
const CHOICES = {
  ambient: ['off', ...sound.AMBIENT_NAMES],
  every: [0, 2, 3, 4, 5, 6],
}

const $ = id => document.getElementById(id)
const root = document.documentElement
const dial = $('dial')
const arc = $('arc')
const knob = $('knob')
const time = $('time')
const stateLabel = $('state')
const go = $('go')
const reset = $('reset')
const more = $('more')
const round = $('round')
const rounds = $('rounds')
const roundText = $('round-text')
const tallyText = $('tally-text')
const sheet = $('settings')
const appearance = initAppearance($('appearance'))
const lengths = { focus: $('focus-len'), break: $('break-len'), long: $('long-len') }
const durationInputs = [...sheet.querySelectorAll('input[data-length]')]
const durationNote = $('duration-note')
const modeButtons = [...document.querySelectorAll('.mode')]

// ---------- Storage ----------

const clampMinutes = n => Math.min(MAX, Math.max(MIN, Math.round(n)))
const num = v => (Number.isFinite(v) ? v : null)

const loadState = () => {
  const s = readJSON(KEY)
  return {
    focus: clampMinutes(num(s.focus) ?? 25),
    break: clampMinutes(num(s.break) ?? 5),
    long: clampMinutes(num(s.long) ?? 15),
    mode: s.mode in LABEL ? s.mode : 'focus',
    endsAt: num(s.endsAt),
    left: num(s.left),
    // The whole of the timer going, +5s and all, for today's minutes.
    total: num(s.total),
    round: num(s.round) ?? 0,
    day: typeof s.day === 'string' ? s.day : localDate(),
    done: num(s.done) ?? 0,
    minutes: num(s.minutes) ?? 0,
    asked: s.asked === true,
  }
}

const loadSettings = () => {
  const s = readJSON(SETTINGS_KEY)
  // Until December 2026 there were several of each, and off was one of them.
  for (const key of ['start', 'alarm']) if (typeof s[key] === 'string') s[key] = s[key] !== 'off'
  const out = {}
  for (const [key, fallback] of Object.entries(SETTINGS)) {
    const v = s[key]
    const ok = CHOICES[key]
      ? CHOICES[key].includes(v)
      : typeof v === typeof fallback && (typeof v !== 'number' || (v >= 0 && v <= 100))
    out[key] = ok ? v : fallback
  }
  return out
}

const state = loadState()
const settings = loadSettings()
const save = () => writeJSON(KEY, state)

const phase = () => (state.endsAt != null ? 'running' : state.left != null ? 'paused' : 'idle')
const fullLength = (mode = state.mode) => state[mode] * 60_000
const remaining = () => (state.endsAt != null ? Math.max(0, state.endsAt - Date.now()) : (state.left ?? fullLength()))

// ---------- Notifications ----------
// Asked for once, on the first Start. Android has no Notification to
// construct, and throws: there the page's service worker (/sw.js, see
// the foot of this file) shows it, and brings the page back on a tap.

const askToNotify = () => {
  if (!settings.notify || state.asked || !('Notification' in window)) return
  state.asked = true
  save()
  try {
    if (Notification.permission === 'default') Notification.requestPermission()
  } catch {}
}

const notify = (title, body) => {
  if (!settings.notify || document.hasFocus()) return
  // The app's own dial, as the installed app shows it (pomodoro.webmanifest).
  const options = { body, tag: 'pomodoro', icon: '/icon-pomodoro-192.png', silent: true }
  try {
    if (Notification.permission !== 'granted') return
    const note = new Notification(title, options)
    note.onclick = () => {
      window.focus()
      note.close()
    }
  } catch {
    navigator.serviceWorker
      ?.getRegistration('/pomodoro')
      .then(registration => registration?.showNotification(title, options))
      .catch(() => {})
  }
}

// Completing the timer and playing the chime are separate. A tab without
// audio can advance the timer first. An unlocked tab can still ring on
// receiving that exact completion, even after its own timeout is cancelled.
function once(key, end, action) {
  const claim = () => {
    const delay = Date.now() - end
    if (!Number.isFinite(end) || delay < 0 || delay > 60_000 || readJSON(key, 0) >= end) return
    writeJSON(key, end)
    action()
  }
  if (navigator.locks) navigator.locks.request(key, claim).catch(claim)
  else claim()
}

function ring(completion) {
  if (!completion || completion.late || !settings.alarm || !sound.ready()) return
  once('pomodoro-alarm', completion.end, () => {
    sound.chime(completion.mode === 'focus' ? 'rest' : 'work', settings.alarmVolume)
  })
}

// ---------- Side effects of the phase ----------
// The sound while focusing, and the screen kept on, follow the timer;
// both are checked whenever it changes.

let previewing = 0

const wantAmbient = () => settings.ambient !== 'off' && phase() === 'running' && state.mode === 'focus'

const syncAmbient = () => {
  if (wantAmbient()) {
    clearTimeout(previewing)
    previewing = 0
    // The clock ticks as the seconds turn over.
    sound.playAmbient(settings.ambient, settings.ambientVolume, (remaining() % 1000) / 1000)
  } else if (!previewing) {
    sound.stopAmbient()
  }
}

// A few seconds of the chosen sound, when it would not otherwise play.
const previewAmbient = () => {
  clearTimeout(previewing)
  previewing = 0
  if (wantAmbient() || settings.ambient === 'off') return syncAmbient()
  sound.playAmbient(settings.ambient, settings.ambientVolume)
  previewing = setTimeout(() => {
    previewing = 0
    syncAmbient()
  }, 4000)
}

let wakeLock = null
let wakePending = false

const syncWake = async () => {
  const want = settings.wake && phase() === 'running' && !document.hidden
  if (want && !wakeLock && !wakePending && 'wakeLock' in navigator) {
    wakePending = true
    try {
      wakeLock = await navigator.wakeLock.request('screen')
      wakeLock.addEventListener('release', () => {
        wakeLock = null
      })
    } catch {}
    wakePending = false
    if (!settings.wake || phase() !== 'running') syncWake()
  } else if (!want && wakeLock) {
    const lock = wakeLock
    wakeLock = null
    lock.release().catch(() => {})
  }
}

let lastSide = ''

const syncSide = () => {
  const key = `${phase()}|${state.mode}|${settings.ambient}|${settings.wake}`
  if (key === lastSide) return
  lastSide = key
  syncAmbient()
  syncWake()
}

// ---------- Timing ----------

let endTimer = 0
let tickTimer = 0
let midnightTimer = 0

// One timeout for the end itself, set straight from a tap rather than
// chained off the display's ticks, so a hidden tab still runs it within
// a second. The ticks redraw, and end the timer too should the timeout
// come late.
const tick = () => (state.endsAt != null && Date.now() >= state.endsAt ? settle() : renderClock())

const schedule = () => {
  clearTimeout(endTimer)
  clearInterval(tickTimer)
  clearTimeout(midnightTimer)
  // Clock ticks leave the tally alone. Clear it at midnight in every phase.
  if (state.day === localDate() && (state.done || state.round)) {
    const midnight = new Date()
    midnight.setHours(24, 0, 0, 0)
    midnightTimer = setTimeout(render, midnight.getTime() - Date.now())
  }
  if (state.endsAt == null) return
  endTimer = setTimeout(settle, Math.max(0, state.endsAt - Date.now()) + 20)
  tickTimer = setInterval(tick, 250)
}

// Ends whatever has run out. Focus counts toward today and the round,
// and hands over to a break; a break hands back to Focus. The next one
// starts from the moment the last ended, if Settings say it starts on
// its own and the end was caught in time. Only the last end is rung.
function rememberDay() {
  if (!state.done) return
  // Store the day's cumulative total. Two tabs finishing together must not add it twice.
  mergeSettings('pomodoro-history', { [state.day]: { minutes: state.minutes, sessions: state.done } })
}

function historyView() {
  const records = readJSON('pomodoro-history')
  const days = Object.keys(records)
    .filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d))
    .sort()
    .reverse()
  const minutes = Object.fromEntries(days.map(day => [day, records[day]?.minutes || 0]))
  week(sheet.querySelector('.week'), minutes, { describe: n => n + ' focus minutes' })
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

const settle = () => {
  const completion = advanceTimer(state, settings, Date.now())
  if (completion) {
    writeJSON(KEY, { ...state, completion })
    ring(completion)
    rememberDay()
    if (sheet.open) historyView()
    if (!completion.late && settings.notify && !document.hasFocus()) {
      const ended = completion.mode
      const [title, body] =
        ended === 'focus'
          ? ['Focus done', `${LABEL[state.mode]} for ${state[state.mode]} min.`]
          : [`${LABEL[ended]} over`, `Back to focus: ${state.focus} min.`]
      once('pomodoro-notification', completion.end, () => notify(title, body))
    }
  }
  schedule()
  render()
}

// ---------- Actions ----------

const start = () => {
  sound.unlock()
  if (settings.start) sound.windUp(settings.alarmVolume)
  else sound.stop()
  askToNotify()
  if (state.left == null) state.total = fullLength()
  state.endsAt = Date.now() + (state.left ?? fullLength())
  state.left = null
  save()
  schedule()
  render()
}

const pause = () => {
  state.left = remaining()
  state.endsAt = null
  save()
  schedule()
  render()
}

const toggle = () => (phase() === 'running' ? pause() : start())

const stop = () => {
  sound.stop()
  state.endsAt = null
  state.left = null
  state.total = null
  save()
  schedule()
  render()
}

// Five more minutes on the timer going, never past two hours left.
const extend = () => {
  if (phase() === 'idle') return
  const add = Math.min(EXTRA * 60_000, CAP * 60_000 - remaining())
  if (add <= 0) return
  if (state.endsAt != null) state.endsAt += add
  else state.left += add
  state.total = (state.total ?? fullLength()) + add
  save()
  schedule()
  render()
}

// Switching modes drops a timer that was going, on purpose: pressing
// Break mid-focus means taking the break now.
const setMode = mode => {
  if (mode === state.mode) return
  state.mode = mode
  stop()
}

const setLength = (minutes, mode = state.mode) => {
  const n = clampMinutes(minutes)
  if ((mode === state.mode && phase() !== 'idle') || n === state[mode]) return
  state[mode] = n
  save()
  render()
}

// ---------- Drawing ----------

const pad = n => String(n).padStart(2, '0')
const clock = ms => {
  const secs = Math.ceil(ms / 1000)
  return `${Math.floor(secs / 60)}:${pad(secs % 60)}`
}
const at = ms => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
const hours = m => (m < 60 ? `${m}m` : `${Math.floor(m / 60)}h${m % 60 ? ` ${pad(m % 60)}m` : ''}`)

let lastLabel = ''
let lastRound = ''

function renderClock() {
  const ms = remaining()
  const p = phase()
  const shown = clock(ms)
  const title = p === 'idle' ? 'Pomodoro' : `${p === 'paused' ? 'Paused' : shown} · ${LABEL[state.mode]}`
  if (time.textContent !== shown) time.textContent = shown
  if (document.title !== title) document.title = title
  const capped = ms >= CAP * 60_000 - 1000
  if (more.disabled !== capped) more.disabled = capped
  arc.setAttribute('stroke-dasharray', `${Math.min(ms / 1000, 3600)} 3600`)
}

const render = () => {
  const p = phase()
  const mode = state.mode
  const set = state[mode]

  root.dataset.mode = mode
  root.dataset.phase = p
  for (const button of modeButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode))
    if (button.dataset.mode === 'long') button.hidden = !settings.every && mode !== 'long'
  }
  for (const m of Object.keys(lengths)) lengths[m].textContent = state[m]
  for (const input of durationInputs) {
    const m = input.dataset.length
    const value = String(state[m])
    const locked = m === mode && p !== 'idle'
    // Preserve a partially typed number until its mode starts or another
    // tab changes that duration.
    if (input.defaultValue !== value || (locked && !input.disabled)) {
      input.defaultValue = value
      input.value = value
    }
    input.disabled = locked
  }
  durationNote.hidden = p === 'idle'

  const angle = (set / 60) * 2 * Math.PI
  knob.setAttribute('cx', (150 + 118 * Math.sin(angle)).toFixed(2))
  knob.setAttribute('cy', (150 - 118 * Math.cos(angle)).toFixed(2))

  const label = p === 'running' ? `Ends ${at(state.endsAt)}` : p === 'paused' ? 'Paused' : 'Drag to set'
  if (label !== lastLabel) {
    stateLabel.textContent = label
    lastLabel = label
  }

  dial.setAttribute('aria-label', `${LABEL[mode]} length`)
  dial.setAttribute('aria-valuenow', String(set))
  dial.setAttribute('aria-valuetext', `${set} minute${set === 1 ? '' : 's'}`)
  dial.setAttribute('aria-disabled', String(p !== 'idle'))
  dial.tabIndex = p === 'idle' ? 0 : -1

  go.textContent = p === 'running' ? 'Pause' : p === 'paused' ? 'Resume' : 'Start'
  reset.hidden = p === 'idle'
  more.hidden = p === 'idle'

  // The round to a long break, as dots: one lit for each focus done,
  // and how many are left.
  const today = state.day === localDate()
  const every = settings.every
  const filled = today ? Math.min(state.round, every) : 0
  const roundKey = `${every}|${filled}|${mode === 'long'}`
  if (roundKey !== lastRound) {
    lastRound = roundKey
    const left = every - filled
    round.hidden = !every
    rounds.replaceChildren(
      ...Array.from({ length: every }, (_, i) => {
        const dot = document.createElement('span')
        if (i < filled) dot.className = 'on'
        return dot
      }),
    )
    roundText.textContent =
      mode === 'long'
        ? 'long break now'
        : left > 0
          ? `${left} session${left === 1 ? '' : 's'} to a long break`
          : 'long break next'
  }
  const done = today ? state.done : 0
  tallyText.hidden = done === 0
  tallyText.textContent = `${done} session${done === 1 ? '' : 's'} · ${hours(today ? state.minutes : 0)} today`

  renderClock()
  syncSide()
}

// ---------- Settings ----------

// Ticks what is chosen in the sheet.
const showSettings = () => {
  for (const input of sheet.querySelectorAll('input[name]')) {
    if (!Object.hasOwn(settings, input.name)) continue
    const v = settings[input.name]
    if (input.type === 'checkbox') input.checked = v === true
    else if (input.type === 'radio') input.checked = String(v).toLowerCase() === input.value.toLowerCase()
    else if (input.type === 'range') input.value = String(v)
  }
  $('wake-row').hidden = !('wakeLock' in navigator)
}

const change = (name, value) => {
  settings[name] = value
  mergeSettings(SETTINGS_KEY, settings)
  showSettings()
  render()
}

sheet.addEventListener('change', event => {
  const input = event.target
  if (input.dataset.length) {
    const mode = input.dataset.length
    if (Number.isFinite(input.valueAsNumber)) setLength(input.valueAsNumber, mode)
    input.value = state[mode]
    return
  }
  const { name } = input
  if (!Object.hasOwn(settings, name)) return
  sound.unlock()
  if (input.type === 'checkbox') {
    change(name, input.checked)
    if (name === 'start' && input.checked) sound.windUp(settings.alarmVolume)
    else if (name === 'alarm' && input.checked) sound.chime('rest', settings.alarmVolume, 1)
    else if (name === 'start' || name === 'alarm') sound.stop()
    return
  }
  if (input.type === 'range') {
    change(name, Number(input.value))
    if (name === 'alarmVolume') sound.chime('rest', settings.alarmVolume, 1)
    else previewAmbient()
    return
  }
  change(name, name === 'every' ? Number(input.value) : input.value)
  if (name === 'ambient') previewAmbient()
})

// Ambient volume follows the pointer as it moves.
sheet.addEventListener('input', event => {
  const input = event.target
  if (input.name === 'ambientVolume') {
    settings.ambientVolume = Number(input.value)
    sound.setAmbientVolume(settings.ambientVolume)
  }
})

$('open-settings').hidden = false
$('open-settings').onclick = () => {
  historyView()
  $('permission').textContent =
    'Notification' in window
      ? 'Browser permission · ' + Notification.permission
      : 'Notifications unavailable in this browser.'
  appearance.showControls()
  showSettings()
  sheet.showModal()
}
$('close-settings').onclick = () => sheet.close()

// ---------- Dial input ----------
// The angle from twelve o'clock, in whole minutes. A drag cannot wrap
// past twelve: from 60 it stays at 60, from 1 it stays at 1, until it
// comes back round the way it went.

const minutesAt = (event, from) => {
  const box = dial.getBoundingClientRect()
  const x = event.clientX - (box.left + box.width / 2)
  const y = event.clientY - (box.top + box.height / 2)
  // A first touch near the middle has no clear angle; let it be.
  if (from == null && Math.hypot(x, y) < box.width * 0.22) return null
  const degrees = ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360
  let n = Math.round(degrees / 6) || 60
  if (from != null && Math.abs(n - from) > 30) n = from > 30 ? MAX : MIN
  return clampMinutes(n)
}

let dragging = null

dial.addEventListener('pointerdown', event => {
  if (phase() !== 'idle' || event.button > 0) return
  const n = minutesAt(event, null)
  if (n == null) return
  event.preventDefault()
  dial.setPointerCapture(event.pointerId)
  dragging = event.pointerId
  dial.classList.add('is-dragging')
  dial.focus({ preventScroll: true })
  setLength(n)
})

dial.addEventListener('pointermove', event => {
  if (event.pointerId !== dragging) return
  setLength(minutesAt(event, state[state.mode]))
})

const endDrag = event => {
  if (event.pointerId !== dragging) return
  dragging = null
  dial.classList.remove('is-dragging')
}
dial.addEventListener('pointerup', endDrag)
dial.addEventListener('pointercancel', endDrag)

dial.addEventListener('keydown', event => {
  if (phase() !== 'idle') return
  const n = state[state.mode]
  const next = {
    ArrowUp: n + 1,
    ArrowRight: n + 1,
    ArrowDown: n - 1,
    ArrowLeft: n - 1,
    PageUp: n + 5,
    PageDown: n - 5,
    Home: MIN,
    End: MAX,
  }[event.key]
  if (next == null) return
  event.preventDefault()
  setLength(next)
})

// A minute a notch, and a trackpad's small scrolls add up to one.
let wheel = 0
dial.addEventListener(
  'wheel',
  event => {
    if (phase() !== 'idle') return
    event.preventDefault()
    wheel += event.deltaMode === 0 ? event.deltaY : event.deltaY * 40
    const steps = Math.trunc(wheel / 40)
    if (steps === 0) return
    wheel -= steps * 40
    setLength(state[state.mode] - steps)
  },
  { passive: false },
)

// ---------- Buttons and keys ----------

for (const button of modeButtons) {
  button.addEventListener('click', () => setMode(button.dataset.mode))
}
go.addEventListener('click', toggle)
reset.addEventListener('click', stop)
more.addEventListener('click', extend)

// Space starts and pauses, and + adds five minutes, from anywhere a key
// would not already type or choose something. A button the mouse pressed
// keeps the focus, but Space there still means the timer, not that
// button again; on a button reached by Tab, Space presses the button.
let pointerFocus = false
document.addEventListener('pointerdown', () => (pointerFocus = true), { capture: true })
document.addEventListener(
  'keydown',
  event => {
    if (event.key === 'Tab') pointerFocus = false
  },
  { capture: true },
)

document.addEventListener('keydown', event => {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || sheet.open) return
  if (event.target.closest('a, input, select, textarea')) return
  const onButton = event.target.closest('button') != null
  if (event.key === ' ' && !(onButton && !pointerFocus)) {
    event.preventDefault()
    toggle()
  } else if (event.key === '+' || event.key === '=') {
    event.preventDefault()
    extend()
  }
})

// Any tap or key opens the audio, so a timer restored on load can ring,
// and its sound can start. A touch counts as one only once it lifts.
const opened = () => {
  sound.unlock()
  lastSide = ''
  setTimeout(syncSide, 50)
}
for (const type of ['pointerdown', 'pointerup', 'keydown']) {
  document.addEventListener(type, opened, { capture: true })
}

// A tab that comes back, or a phone that wakes, catches up at once, and
// takes the screen lock again (the browser lets it go when hidden).
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return
  settle()
  syncWake()
})

// ---------- Other tabs ----------
// Another tab of this page keeps the same storage. What it writes is
// taken up here at once, so a timer paused there is paused here too, and
// an end it has already moved past is not rung again. A cleared storage
// (no key) is read as both.
addEventListener('storage', event => {
  if (event.key === KEY || event.key === null) {
    if (event.newValue) {
      try {
        ring(JSON.parse(event.newValue)?.completion)
      } catch {}
    }
    Object.assign(state, loadState())
    schedule()
  }
  if ((event.key === 'pomodoro-history' || event.key === null) && sheet.open) historyView()
  if (event.key === SETTINGS_KEY || event.key === null) {
    Object.assign(settings, loadSettings())
    showSettings()
  }
  if (event.key === KEY || event.key === SETTINGS_KEY || event.key === null) render()
})

// Keep the original fields and handlers mounted when switching panels.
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
const page = document.querySelector('.page')
function focusMode(on) {
  page.classList.toggle('expanded', on)
  $('expand').textContent = on ? 'Exit' : '⛶'
  $('expand').setAttribute('aria-label', on ? 'Exit fullscreen' : 'Fullscreen')
  $('expand').title = $('expand').getAttribute('aria-label')
}
$('expand').onclick = async () => {
  const on = !page.classList.contains('expanded')
  focusMode(on)
  try {
    if (on) await page.requestFullscreen()
    else if (document.fullscreenElement) await document.exitFullscreen()
  } catch {
    /* In-page mode still works without the Fullscreen API. */
  }
}
document.addEventListener('fullscreenchange', () => focusMode(document.fullscreenElement === page))
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !document.fullscreenElement) focusMode(false)
})
showSettings()
rememberDay()
mergeSettings(SETTINGS_KEY, settings)
settle()

// ---------- Offline ----------
// /sw.js keeps a copy of the page, so the timer opens without a network,
// and shows the notifications on Android. Production only: in dev it
// would serve stale copies over HMR.
registerOffline('/pomodoro')
