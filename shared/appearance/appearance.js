import { DEFAULT_THEME, MERGED, THEMES } from './themes.js'

export function readSettings(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? {}
  } catch {
    return {}
  }
}

// Pomodoro keeps its timer preferences in the same record as its colours.
export function saveSettings(key, changes) {
  try {
    localStorage.setItem(key, JSON.stringify({ ...readSettings(key), ...changes }))
  } catch {}
}

// How large the Learn pages set their reading, against their usual size.
export const TEXT_SIZES = new Map([
  [0.9, 'Small'],
  [1, 'Normal'],
  [1.15, 'Large'],
  [1.3, 'Larger'],
])

export const wasMerged = theme => typeof theme === 'string' && Object.hasOwn(MERGED, theme)

// A theme by its saved name. One merged into another opens as that one, and
// one that is gone as the default.
export function knownTheme(saved) {
  const id = wasMerged(saved) ? MERGED[saved] : saved
  return typeof id === 'string' && Object.hasOwn(THEMES, id) ? id : DEFAULT_THEME
}

function rgb(hex) {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
}

export function blend(color, base, weight) {
  const channels = rgb(base)
  return (
    '#' +
    rgb(color)
      .map((value, i) => {
        const mixed = Math.round(value * weight + channels[i] * (1 - weight))
        return mixed.toString(16).padStart(2, '0')
      })
      .join('')
  )
}

function luminance(color) {
  const [r, g, b] = rgb(color).map(byte => {
    const channel = byte / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const contrast = (a, b) => {
  const [low, high] = [luminance(a) + 0.05, luminance(b) + 0.05].sort((x, y) => x - y)
  return high / low
}

// Move a colour toward the palette's ink, in either direction, until it
// reads at 4.5:1 on each ground. A ground can depend on the colour itself.
function readable(color, grounds, text) {
  for (let step = 0; step < 20; step++) {
    const ink = step === 0 ? color : blend(text, color, step / 20)
    if (grounds.every(ground => contrast(ink, typeof ground === 'function' ? ground(ink) : ground) >= 4.5)) return ink
  }
  return text
}

const mapValues = (record, change) => Object.fromEntries(Object.entries(record).map(([k, v]) => [k, change(v)]))
const prefixed = (prefix, record) => Object.fromEntries(Object.entries(record).map(([k, v]) => [prefix + k, v]))

// Everything a page is painted with. --break is for Pomodoro, whose Focus
// takes the accent.
export function themePaint(id) {
  const theme = THEMES[id]
  const { bg, deep, line, rule } = theme
  const light = theme.scheme === 'light'
  const black = id === 'black'
  const face = black ? '#0b0b0b' : blend(line, bg, light ? 0.36 : 0.5)
  const faceHover = black ? '#121212' : blend(line, bg, 0.82)
  // A selection and a note are their own colour at 12% over the page. Check
  // inks against that too.
  const tint = ink => blend(ink, bg, 0.12)
  const text = readable(theme.text, [faceHover, tint], light ? '#000000' : '#ffffff')
  const active = color => readable(color, [bg, deep, faceHover, tint], text)
  const accent = active(theme.focus)
  const soft = tint(accent)
  const hue = mapValues(theme.hue, color => readable(color, [bg, deep, face, tint], text))
  const notes = [hue.yellow, hue.green, hue.blue].map(tint)
  const muted = readable(theme.muted, [bg, deep, face, soft], text)

  return {
    '--scheme': theme.scheme,
    '--bg': bg,
    '--deep': deep,
    '--line': line,
    '--rule': blend(theme.text, rule, 0.055),
    '--edge': theme.edge,
    '--text': text,
    '--heading': black ? '#d4d4d4' : theme.text,
    '--body': readable(theme.body, [bg, deep, face, soft, ...notes], text),
    '--muted': muted,
    '--accent': accent,
    '--second': readable(theme.second, [bg, face, deep], text),
    '--break': active(theme.break),
    ...prefixed('--', hue),
    '--hover': black ? '#0f0f0f' : faceHover,
    '--face': face,
    '--face-hover': faceHover,
    '--face-line': black ? '#1e1e1e' : line,
    '--face-lip': black ? '#171717' : blend(line, bg, 0.76),
    '--icon': black ? '#8a8a8a' : blend(theme.body, muted, 0.24),
    '--legend': readable(black ? '#7d7d7d' : blend(theme.body, theme.muted, 0.52), [faceHover], text),
    ...prefixed(
      '--code-',
      mapValues(theme.code, color => readable(color, [deep], text)),
    ),
  }
}
