// Keep both the course backup and site-wide backup on the same schema.
import { LAST_LESSON } from './lessons.js'

export const INTERVALS = [0, 1, 3, 7, 14, 30, 60]
const TOP = INTERVALS.length - 1
export const fresh = () => ({ v: 1, cards: {} })

const whole = n => Number.isInteger(n) && n >= 0
const record = o => o !== null && typeof o === 'object' && !Array.isArray(o)

// The entries of an object that pass, as a new object.
const pick = (o, ok) => Object.fromEntries(Object.entries(record(o) ? o : {}).filter(ok))

export function clean(data) {
  if (!record(data) || data.v !== 1 || !record(data.cards)) return null
  const out = fresh()
  out.cards = pick(
    data.cards,
    ([id, entry]) =>
      /^[0-9a-f]{10}$/.test(id) &&
      Array.isArray(entry) &&
      entry.length === 2 &&
      whole(entry[0]) &&
      entry[0] <= TOP &&
      whole(entry[1]),
  )
  if (whole(data.lesson) && data.lesson >= 1 && data.lesson <= LAST_LESSON + 1) out.lesson = data.lesson
  const done = pick(
    data.done,
    ([n, day]) => /^\d+$/.test(n) && Number(n) >= 1 && Number(n) <= LAST_LESSON && whole(day),
  )
  if (Object.keys(done).length) out.done = done
  if (record(data.today) && whole(data.today.day)) {
    const lessons = pick(data.today.lessons, ([n, ticks]) => /^\d+$/.test(n) && record(ticks))
    for (const n of Object.keys(lessons)) lessons[n] = pick(lessons[n], ([, on]) => typeof on === 'boolean')
    out.today = { day: data.today.day, lessons }
  }
  for (const key of ['reviewed', 'ahead']) if (whole(data[key])) out[key] = data[key]
  if (Array.isArray(data.active)) out.active = data.active.filter(whole).slice(-120)
  if (Array.isArray(data.introduced) && data.introduced.length === 2 && data.introduced.every(whole))
    out.introduced = [...data.introduced]
  if (data.view === 'note' || data.view === 'today') out.view = data.view
  if (data.started === true) out.started = true
  return out
}
