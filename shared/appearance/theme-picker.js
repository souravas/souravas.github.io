import { DEFAULT_THEME, FAMILIES, MERGED, THEMES } from './themes.js'
import { knownTheme, readSettings, saveSettings, TEXT_SIZES, themePaint, wasMerged } from './appearance.js'

// System is the default theme in dark mode and this one in light mode.
const DAY = 'paper'

// Each radio shows a theme's background and four of its colours. System's
// shows the grounds of the two themes it goes between.
function themeChoice(key) {
  const theme = THEMES[key]
  const label = document.createElement('label')
  label.className = 'theme'
  label.dataset.palette = key
  if (theme) for (const token of ['bg', 'rule', 'text']) label.style.setProperty(`--t-${token}`, theme[token])

  const input = document.createElement('input')
  input.type = 'radio'
  input.name = 'theme'
  input.value = key

  const face = document.createElement('span')
  face.className = 'theme-face'
  const dots = document.createElement('span')
  dots.className = 'theme-dots'
  dots.setAttribute('aria-hidden', 'true')
  const { focus, second, hue } = theme ?? {}
  for (const color of theme ? [focus, second, hue.yellow, hue.green] : [THEMES[DEFAULT_THEME].bg, THEMES[DAY].bg]) {
    const dot = document.createElement('i')
    dot.style.background = color
    dots.append(dot)
  }
  const title = document.createElement('span')
  title.className = 'theme-name'
  title.textContent = theme?.name ?? 'System'

  face.append(dots, title)
  label.append(input, face)
  return label
}

function textSizeField() {
  const sizes = [...TEXT_SIZES].map(
    ([size, label]) =>
      `<label><input type="radio" name="textSize" value="${size}" /><span class="settings-chip">${label}</span></label>`,
  )
  return `<fieldset class="settings-field">
    <legend>Text size for learning pages</legend>
    <div class="settings-choices">${sizes.join('')}</div>
  </fieldset>`
}

function familyGroup(name, i) {
  return `<section><h3 class="theme-family" id="family-${i}">${name}</h3>
    <div class="themes" data-group="${name}" role="group" aria-labelledby="family-${i}"></div></section>`
}

export function initAppearance(fields) {
  const root = document.documentElement
  const page = root.dataset.appearance
  const key = `${page}-settings`
  const reading = page === 'learn'
  const meta = document.querySelector('meta[name="theme-color"]')
  const siteKey = 'personal-look'
  const localKey = 'look:' + location.pathname.replace(/^\/|\/$/g, '')
  const favoritesKey = 'favorite-themes'
  const media = matchMedia('(prefers-color-scheme: light)')
  let local, system, favorites, theme, textSize
  let built = false

  function showControls() {
    if (!built) {
      built = true
      fields.innerHTML = `<div class="themes" data-group="first" role="group" aria-label="Themes"></div>
        <button type="button" class="settings-chip" data-star></button>
        <p class="settings-note" data-system>${THEMES[DAY].name} in light mode, ${THEMES[DEFAULT_THEME].name} in dark mode.</p>
        ${Object.keys(FAMILIES).map(familyGroup).join('')}
        ${reading ? textSizeField() : ''}
        <fieldset class="settings-field">
          <legend>Apply colors to</legend>
          <div class="settings-choices split">
            <label><input type="radio" name="local" value="0"><span class="settings-chip">Personal pages</span></label>
            <label><input type="radio" name="local" value="1"><span class="settings-chip">Only this page</span></label>
          </div>
          <p class="settings-note" data-scope></p>
        </fieldset>`
      for (const key of ['system', ...Object.keys(THEMES)]) fields.querySelector('.themes').append(themeChoice(key))
    }
    arrange()
    for (const input of fields.querySelectorAll('input')) {
      if (input.name === 'theme') input.checked = input.value === (system ? 'system' : theme)
      else if (input.name === 'local') input.checked = Boolean(Number(input.value)) === local
      else input.checked = Number(input.value) === textSize
    }
    fields.querySelector('[data-scope]').textContent = local
      ? 'This page overrides your site colors.'
      : 'Pages with their own colors keep them.'
    fields.querySelector('[data-system]').hidden = !system
    const star = fields.querySelector('[data-star]')
    star.hidden = system
    star.textContent = favorites.includes(theme) ? '★ Remove favorite' : '☆ Add favorite'
  }

  // System, the default, the light theme System uses and the favorites come
  // first, then the rest by family. A tile moves only when its place changes,
  // so focus stays put.
  function arrange() {
    const first = ['system', ...new Set([DEFAULT_THEME, DAY, ...favorites])]
    const groups = { first }
    for (const [name, keys] of Object.entries(FAMILIES)) groups[name] = keys.filter(key => !first.includes(key))
    for (const [name, keys] of Object.entries(groups)) {
      const list = fields.querySelector(`[data-group="${name}"]`)
      if (name !== 'first') list.parentElement.hidden = !keys.length
      keys.forEach((key, i) => {
        const tile = fields.querySelector(`[data-palette="${key}"]`)
        if (list.children[i] !== tile) list.insertBefore(tile, list.children[i] ?? null)
      })
    }
  }

  function apply(id) {
    theme = id
    for (const [token, color] of Object.entries(themePaint(theme))) root.style.setProperty(token, color)
    meta.content = THEMES[theme].bg
    if (built) showControls()
  }

  function resize(size) {
    const was = textSize
    textSize = TEXT_SIZES.has(size) ? size : 1
    root.style.setProperty('--text-size', textSize)
    // A long page keeps the reader's place (document-reader.js).
    if (was && was !== textSize) dispatchEvent(new CustomEvent('textsize', { detail: textSize / was }))
  }

  const systemTheme = () => (media.matches ? DAY : DEFAULT_THEME)

  // The colours chosen, as theme-head.js paints them before the next page.
  const colors = id => ({ theme: id, paint: themePaint(id) })
  const record = () => ({ ...colors(system ? DEFAULT_THEME : theme), system, day: system ? colors(DAY) : null })

  function restore() {
    const override = readSettings(localKey)
    const global = readSettings(siteKey)
    const legacy = readSettings(key)
    local = Boolean(override.theme)
    const active = local ? override : global.theme ? global : legacy
    system = Boolean(active.system)
    const ids = readSettings(favoritesKey).ids
    favorites = Array.isArray(ids)
      ? [...new Set(ids.map(id => (wasMerged(id) ? MERGED[id] : id)))].filter(
          id => typeof id === 'string' && Object.hasOwn(THEMES, id),
        )
      : []
    if (reading) resize(legacy.textSize)
    apply(system ? systemTheme() : knownTheme(active.theme))
    return active
  }

  const persist = () => saveSettings(local ? localKey : siteKey, record())

  // A theme changed or merged since it was saved leaves its old colours in
  // the record. Save the new ones, so the next first paint has them. Only on
  // load: tabs on two versions of the site would answer each other forever.
  function refresh(active) {
    if (!active.theme) return
    const now = record()
    if (JSON.stringify(now.paint) === JSON.stringify(active.paint)) return
    saveSettings(local ? localKey : readSettings(siteKey).theme ? siteKey : key, now)
  }

  fields.addEventListener('click', ({ target }) => {
    if (!target.hasAttribute('data-star')) return
    favorites = favorites.includes(theme) ? favorites.filter(id => id !== theme) : [...favorites, theme]
    saveSettings(favoritesKey, { ids: favorites })
    showControls()
  })
  fields.addEventListener('input', ({ target: { name, value } }) => {
    if (name === 'textSize') {
      resize(Number(value))
      saveSettings(key, { textSize })
    } else if (name === 'theme') {
      system = value === 'system'
      apply(system ? systemTheme() : value)
      persist()
    } else if (name === 'local') {
      local = value === '1'
      if (local) {
        showControls()
        persist()
        return
      }
      try {
        localStorage.removeItem(localKey)
      } catch {}
      restore()
    }
  })

  refresh(restore())
  media.addEventListener('change', () => {
    if (system) restore()
  })
  window.addEventListener('storage', event => {
    if ([siteKey, localKey, favoritesKey, key, null].includes(event.key)) restore()
  })
  addEventListener('pageshow', e => {
    if (e.persisted) restore()
  })
  return { showControls }
}
