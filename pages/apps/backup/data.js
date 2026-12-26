import { clean as cleanKannada } from '../../hope/kannada/progress.js'
import { localDate } from '../../../shared/components/dates.js'

const record = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const text = value => typeof value === 'string'
const strings = value => Array.isArray(value) && value.every(text)
const bool = value => typeof value === 'boolean'
const count = value => Number.isSafeInteger(value) && value >= 0
const entries = (value, valid) => record(value) && Object.entries(value).every(([k, v]) => valid(k, v))
const days = valid => data => entries(data, (day, value) => /^\d{4}-\d\d-\d\d$/.test(day) && valid(value))
const scalar = value => bool(value) || text(value) || Number.isFinite(value)
const fields = (value, checks) => entries(value, (key, v) => Object.hasOwn(checks, key) && checks[key](v))
const colors = value =>
  entries(value, (k, v) =>
    k === '--scheme' ? ['light', 'dark'].includes(v) : /^--[a-z-]+$/.test(k) && text(v) && /^#[0-9a-f]{6}$/i.test(v),
  )
const appearance = value => entries(value, (k, v) => (['paint', 'timerPaint'].includes(k) ? colors(v) : scalar(v)))
const settings = value =>
  entries(value, (key, v) =>
    key === 'day' ? v === null || appearance(v) : ['paint', 'timerPaint'].includes(key) ? colors(v) : scalar(v),
  )

const progress = value =>
  entries(
    value,
    (url, p) =>
      /^\/(books|systemdesign)\/[\w-]+\/$/.test(url) &&
      record(p) &&
      text(p.title) &&
      text(p.place) &&
      text(p.section) &&
      Number.isInteger(p.child) &&
      Number.isFinite(p.offset) &&
      count(p.percent) &&
      p.percent <= 100 &&
      count(p.at),
  )

const mark = m =>
  record(m) &&
  text(m.id) &&
  (m.quote === undefined ? text(m.title) : text(m.quote) && count(m.start) && m.end === m.start + m.quote.length)
const reader = value =>
  fields(value, {
    marks: items => Array.isArray(items) && items.every(mark),
    visited: items => entries(items, (_, n) => count(n)),
  })
const minutes = n => count(n) && n >= 1 && n <= 60

// Only these keys can leave or enter the browser. Never copy all localStorage.
// The backup holds the user-facing values, including raw (non-JSON) settings.
const rules = [
  ['Reading', /^learn-reading$/, progress],
  ['Reading', /^reader:\/(?:(?:books|systemdesign)\/[\w-]+|code(?:\/python)?)$/, reader],
  [
    'Reading',
    /^(?:reading|reference)-layout$/,
    v => fields(v, { face: text, width: text, spacing: text, numbers: bool, scroll: bool }),
  ],
  ['Reading', /^library-layout$/, v => ['index', 'shelf'].includes(v)],
  ['Kannada', /^kannada$/, v => cleanKannada(v) !== null],
  ['Quotes', /^favorite-quotes$/, strings],
  ['Quotes', /^quotes$/, v => fields(v, { section: text })],
  ['Fitness', /^fit-history$/, days(count)],
  ['Fitness', /^fit-options$/, v => fields(v, { all: bool, sets: bool })],
  [
    'Fitness',
    /^fit-sets$/,
    v => record(v) && text(v.day) && entries(v.sets, (_, sets) => Array.isArray(sets) && sets.every(bool)),
  ],
  ['Fitness', /^fit-workout-[a-z0-9-]+$/, v => text(v) && /^\w{3} \w{3} \d\d \d{4}$/.test(v)],
  ['Pomodoro', /^pomodoro-history$/, days(v => record(v) && count(v.minutes) && count(v.sessions))],
  ['Pomodoro', /^pomodoro$/, v => fields(v, { focus: minutes, break: minutes, long: minutes })],
  ['Pomodoro', /^pomodoro-settings$/, settings],
  ['Appearance', /^theme$/, v => ['light', 'dark'].includes(v)],
  ['Appearance', /^favorite-themes$/, v => record(v) && strings(v.ids)],
  [
    'Appearance',
    /^(?:personal-look|look:[a-z0-9-]+(?:\/[a-z0-9-]+)*|(?:learn|start|fit|chess|backup|cloud|invest|ipo|downloads)-settings)$/,
    settings,
  ],
  ['Start', /^keypad$/, v => fields(v, { brand: bool, dense: bool, Daily: strings, Misc: strings })],
]
const rule = key => rules.find(([, pattern]) => pattern.test(key))
const raw = key => key === 'theme' || key === 'library-layout' || key.startsWith('fit-workout-')
const kind = 'souravas-personal-data'

export function groups(data) {
  const result = new Map()
  for (const key of Object.keys(data)) {
    const [group] = rule(key)
    if (!result.has(group)) result.set(group, [])
    result.get(group).push(key)
  }
  return result
}

function validate(data) {
  if (!record(data)) throw new Error('Missing backup data.')
  for (const [key, value] of Object.entries(data)) {
    const entry = rule(key)
    if (!entry || !entry[2](value)) throw new Error('Unrecognized or invalid setting.')
    if (key === 'kannada') data[key] = cleanKannada(value)
  }
  return data
}

export function collect(storage, onInvalid) {
  const data = {}
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i)
    if (!rule(key)) continue
    const stored = storage.getItem(key)
    try {
      let value = raw(key) ? stored : JSON.parse(stored)
      if (key === 'pomodoro') {
        // Leave the session, deadlines and permission state on the original device.
        value = Object.fromEntries(Object.entries(value).filter(([k]) => ['focus', 'break', 'long'].includes(k)))
      }
      data[key] = validate({ [key]: value })[key]
    } catch (error) {
      if (!onInvalid) throw error
      onInvalid()
    }
  }
  return data
}

export function serialize(data) {
  return JSON.stringify({ kind, version: 1, saved: new Date().toISOString(), data: validate(data) })
}

export function parseBackup(source) {
  const file = JSON.parse(source, (key, value) => {
    if (['__proto__', 'constructor', 'prototype'].includes(key)) throw new Error('Invalid property.')
    return value
  })
  if (file?.kind !== kind || file.version !== 1 || !text(file.saved) || !Number.isFinite(Date.parse(file.saved))) {
    throw new Error('Unrecognized backup.')
  }
  return { saved: file.saved, data: validate(file.data) }
}

export function restore(storage, data) {
  const incoming = { ...validate(data) }
  // The timer writes its cumulative totals back to history on launch. Keep
  // today's imported totals in sync without copying a live session.
  const day = localDate()
  const today = incoming['pomodoro-history']?.[day]
  if (today) incoming.pomodoro = { ...incoming.pomodoro, day, done: today.sessions, minutes: today.minutes }
  const changes = Object.entries(incoming).map(([key, value]) => {
    const old = storage.getItem(key)
    // Keep books and days that aren't present in the file.
    if (['pomodoro', 'learn-reading', 'fit-history', 'pomodoro-history'].includes(key)) {
      value = { ...JSON.parse(old ?? '{}'), ...value }
    }
    return { key, old, next: raw(key) ? value : JSON.stringify(value) }
  })
  // Write shrinking entries first. Reverse the writes on a quota error.
  const delta = change => change.next.length - (change.old?.length ?? 0)
  changes.sort((a, b) => delta(a) - delta(b))
  const applied = []
  try {
    for (const change of changes) {
      storage.setItem(change.key, change.next)
      applied.push(change)
    }
  } catch (error) {
    for (const { key, old } of applied.reverse()) {
      if (old === null) storage.removeItem(key)
      else storage.setItem(key, old)
    }
    throw error
  }
}
