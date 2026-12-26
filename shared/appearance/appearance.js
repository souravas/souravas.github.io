import { MERGED, THEMES } from './themes.js'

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
  const theme = typeof asked === 'string' && Object.hasOwn(THEMES, asked) ? asked : 'graphite'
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

// Move low-contrast colours toward the palette's ink, in either direction.
function readableColor(color, background, text) {
  const ground = luminance(background) + 0.05
  for (let step = 0; step < 20; step++) {
    const ink = step === 0 ? color : blend(text, color, step / 20)
    const light = luminance(ink) + 0.05
    if (Math.max(light, ground) / Math.min(light, ground) >= 4.5) return ink
  }
  return text
}

export function themePaint(settings, page) {
  const theme = THEMES[settings.theme]
  const scheme = theme.scheme ?? 'dark'
  const { accent } = settings
  // The dial switches between Focus and Break without changing the saved
  // appearance. Its stylesheet tints these base colours with the active mode.
  if (page === 'pomodoro') {
    // Check both modes against the brighter (or darker) of the two tints.
    function safe(value) {
      for (let i = 0; i <= 20; i++) {
        const ink = blend(theme.text, value, i / 20)
        const grounds = [theme.bg]
        if (settings.background === 'tint')
          grounds.push(
            ...[ink, theme.focus, theme.break, accent, settings.breakColor].map(c => blend(c, theme.bg, 0.12)),
          )
        if (grounds.every(bg => readableColor(ink, bg, theme.text) === ink)) return ink
      }
      return theme.text
    }
    return {
      '--scheme': scheme,
      '--base-bg': theme.bg,
      '--face': blend(theme.line, theme.bg, 0.45),
      '--base-line': theme.line,
      '--base-rule': theme.rule,
      '--base-muted': theme.muted,
      '--edge': theme.edge,
      '--text': theme.text,
      '--body': theme.body,
      '--focus': safe(accent),
      '--break': safe(settings.breakColor),
    }
  }
  const tinted = settings.background === 'tint'
  const black = settings.theme === 'black' && !tinted
  const bg = tinted ? blend(accent, theme.bg, 0.12) : theme.bg
  const line = tinted ? blend(accent, theme.line, 0.14) : theme.line
  const rule = tinted ? blend(accent, theme.rule, 0.16) : theme.rule
  const muted = tinted ? blend(theme.body, theme.muted, 0.6) : theme.muted
  const face = black ? '#0b0b0b' : blend(line, bg, scheme === 'light' ? 0.36 : 0.5)
  const faceHover = black ? '#121212' : blend(line, bg, 0.82)
  const text = readableColor(theme.text, faceHover, scheme === 'light' ? '#000000' : '#ffffff')
  // Selection fills use the adjusted accent. Check ink against both the
  // hover surface and that fill, including a second tint on tinted pages.
  let active = readableColor(accent, faceHover, text)
  let soft = blend(active, bg, 0.12)
  for (let i = 1; i <= 20 && readableColor(active, soft, text) !== active; i++) {
    active = readableColor(blend(text, accent, i / 20), faceHover, text)
    soft = blend(active, bg, 0.12)
  }
  const onSurface = color => readableColor(readableColor(color, face, text), soft, text)
  const legend = black ? '#7d7d7d' : blend(theme.body, muted, 0.52)

  return {
    '--scheme': scheme,
    '--bg': bg,
    '--line': line,
    '--rule': blend(theme.text, rule, 0.055),
    '--edge': theme.edge,
    '--text': text,
    '--heading': black ? '#d4d4d4' : theme.text,
    '--body': onSurface(theme.body),
    '--muted': onSurface(muted),
    '--accent': active,
    '--hover': black ? '#0f0f0f' : faceHover,
    '--face': face,
    '--face-hover': faceHover,
    '--face-line': black ? '#1e1e1e' : line,
    '--face-lip': black ? '#171717' : blend(line, bg, 0.76),
    '--icon': black ? '#8a8a8a' : blend(theme.body, muted, 0.24),
    '--legend': readableColor(legend, faceHover, text),
    '--code-bg': black ? '#0a0a0a' : face,
    '--comment': black ? '#8f8f8f' : readableColor(legend, face, text),
    '--literal': readableColor(theme.break, face, text),
  }
}
