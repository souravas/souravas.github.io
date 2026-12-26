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

function color(value, fallback) {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : fallback
}

// How large the Learn pages set their reading, against their usual size.
export const TEXT_SIZES = new Map([
  [0.9, 'Small'],
  [1, 'Normal'],
  [1.15, 'Large'],
  [1.3, 'Larger'],
])

export const wasMerged = theme => typeof theme === 'string' && Object.hasOwn(MERGED, theme)

export function normalizeAppearance(saved) {
  const merged = wasMerged(saved?.theme)
  const asked = merged ? MERGED[saved.theme] : saved?.theme
  const theme = typeof asked === 'string' && Object.hasOwn(THEMES, asked) ? asked : DEFAULT_THEME
  return {
    theme,
    accent: color(merged ? null : (saved?.accent ?? saved?.focusColor), THEMES[theme].focus),
    breakColor: color(merged ? null : saved?.breakColor, THEMES[theme].break),
    background: saved?.background === 'tint' ? 'tint' : 'plain',
    textSize: TEXT_SIZES.has(saved?.textSize) ? saved.textSize : 1,
  }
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

export function themePaint(settings, page) {
  const theme = THEMES[settings.theme]
  const { accent } = settings
  const light = theme.scheme === 'light'
  const tinted = settings.background === 'tint'
  // The dial switches between Focus and Break without changing the saved
  // appearance. Its stylesheet tints these base colours with the active mode.
  if (page === 'pomodoro') {
    // Check both modes against the brighter (or darker) of the two tints.
    const tints = [theme.focus, theme.break, accent, settings.breakColor].map(c => blend(c, theme.bg, 0.12))
    const grounds = tinted ? [theme.bg, ...tints, ink => blend(ink, theme.bg, 0.12)] : [theme.bg]
    return {
      '--scheme': theme.scheme,
      '--base-bg': theme.bg,
      '--face': blend(theme.line, theme.bg, 0.45),
      '--base-line': theme.line,
      '--base-rule': theme.rule,
      '--base-muted': readable(theme.muted, grounds, theme.text),
      '--edge': theme.edge,
      '--text': theme.text,
      '--body': readable(theme.body, [theme.bg, theme.line], theme.text),
      '--focus': readable(accent, grounds, theme.text),
      '--break': readable(settings.breakColor, grounds, theme.text),
    }
  }
  const black = settings.theme === 'black' && !tinted
  const bg = tinted ? blend(accent, theme.bg, 0.12) : theme.bg
  const deep = tinted ? blend(accent, theme.deep, 0.12) : theme.deep
  const line = tinted ? blend(accent, theme.line, 0.14) : theme.line
  const rule = tinted ? blend(accent, theme.rule, 0.16) : theme.rule
  const quiet = tinted ? blend(theme.body, theme.muted, 0.6) : theme.muted
  const face = black ? '#0b0b0b' : blend(line, bg, light ? 0.36 : 0.5)
  const faceHover = black ? '#121212' : blend(line, bg, 0.82)
  // A selection and a note are their own colour at 12% over the page. Check
  // inks against that too, including a second tint on tinted pages.
  const tint = ink => blend(ink, bg, 0.12)
  const text = readable(theme.text, [faceHover, tint], light ? '#000000' : '#ffffff')
  const active = readable(accent, [bg, deep, faceHover, tint], text)
  const soft = tint(active)
  const hue = mapValues(theme.hue, color => readable(color, [bg, deep, face, tint], text))
  const notes = [hue.yellow, hue.green, hue.blue].map(tint)
  const second = readable(accent === theme.second ? theme.focus : theme.second, [bg, face, deep], text)
  const muted = readable(quiet, [bg, deep, face, soft], text)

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
    '--accent': active,
    '--second': second,
    ...prefixed('--', hue),
    '--hover': black ? '#0f0f0f' : faceHover,
    '--face': face,
    '--face-hover': faceHover,
    '--face-line': black ? '#1e1e1e' : line,
    '--face-lip': black ? '#171717' : blend(line, bg, 0.76),
    '--icon': black ? '#8a8a8a' : blend(theme.body, muted, 0.24),
    '--legend': readable(black ? '#7d7d7d' : blend(theme.body, quiet, 0.52), [faceHover], text),
    ...prefixed(
      '--code-',
      mapValues(theme.code, color => readable(color, [deep], text)),
    ),
  }
}
