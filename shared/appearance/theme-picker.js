import { openPages } from '../components/navigation.js'
import { DEFAULT_THEME, FAMILIES, MERGED, THEMES } from './themes.js'
import { knownTheme, TEXT_SIZES, themePaint, wasMerged } from './appearance.js'
import { readJSON, mergeSettings } from '../components/storage.js'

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
  return `<details><summary class="theme-family" id="family-${i}">${name}</summary>
    <div class="themes" data-group="${name}" role="group" aria-labelledby="family-${i}"></div></details>`
}

export function initAppearance(fields) {
  const root = document.documentElement
  const page = root.dataset.appearance
  const key = `${page}-settings`
  const reading = page === 'learn'
  const meta = document.querySelector('meta[name="theme-color"]')
  const siteKey = 'personal-look'
  const favoritesKey = 'favorite-themes'
  const media = matchMedia('(prefers-color-scheme: light)')
  let system, favorites, theme, textSize, lead
  let built = false

  // Settings opens on the whole list, under the themes most likely wanted:
  // the default, the light theme System uses, the one in use and the favorites.
  function open() {
    lead = [DEFAULT_THEME, DAY, theme, ...favorites]
    const filter = fields.querySelector('.theme-filter')
    if (filter?.value) {
      filter.value = ''
      for (const group of fields.querySelectorAll('.theme-list details')) group.open = false
    }
    showControls()
  }

  function showControls() {
    if (!built) {
      built = true
      fields.innerHTML = `${reading ? textSizeField() : ''}
        <div class="themes" data-group="first" role="group" aria-label="Themes"></div>
        <button type="button" class="settings-chip" data-star></button>
        <p class="settings-note" data-system>${THEMES[DAY].name} in light mode, ${THEMES[DEFAULT_THEME].name} in dark mode.</p>
        ${['start', 'cloud', 'invest', 'ipo', 'downloads'].includes(page) ? '<label class="launch-check"><input type="checkbox" name="confirmLaunch"> Preview sites before opening tabs</label>' : ''}
        <input type="search" class="tool theme-filter" aria-label="Find a theme" placeholder="Find a theme" autocomplete="off">
        <p role="status" class="settings-note" data-matches hidden></p>
        <div class="theme-list">${Object.keys(FAMILIES).map(familyGroup).join('')}</div>
        <button type="button" class="tool page-keys">Go to page · Shortcuts</button>`
      fields.querySelector('.theme-filter').oninput = filterThemes
      fields.querySelector('.page-keys').onclick = () => {
        fields.closest('dialog').close()
        openPages(true)
      }
      for (const key of ['system', ...Object.keys(THEMES)]) fields.querySelector('.themes').append(themeChoice(key))
    }
    const focused = document.activeElement
    arrange()
    filterThemes()
    if (fields.contains(focused) && document.activeElement !== focused) focused.focus({ preventScroll: true })
    for (const input of fields.querySelectorAll('input')) {
      if (input.name === 'theme') input.checked = input.value === (system ? 'system' : theme)
      else if (input.name === 'textSize') input.checked = Number(input.value) === textSize
      else if (input.name === 'confirmLaunch') input.checked = readJSON('launch-v1').confirm === true
    }
    fields.querySelector('[data-system]').hidden = !system
    const star = fields.querySelector('[data-star]')
    star.hidden = system
    star.textContent = favorites.includes(theme) ? '★ Remove favorite' : '☆ Add favorite'
  }

  function filterThemes() {
    const query = fields.querySelector('.theme-filter').value.trim().toLowerCase()
    let total = 0
    for (const tile of fields.querySelectorAll('[data-group="first"] .theme')) {
      tile.hidden = !tile.textContent.toLowerCase().includes(query)
      if (!tile.hidden) total++
    }
    for (const group of fields.querySelectorAll('.theme-list details')) {
      let count = 0
      for (const tile of group.querySelectorAll('.theme')) {
        tile.hidden = !tile.textContent.toLowerCase().includes(query)
        if (!tile.hidden) count++
      }
      group.hidden = !count
      total += count
      if (query) group.open = Boolean(count)
    }
    const status = fields.querySelector('[data-matches]')
    status.hidden = !query
    status.textContent = total ? total + (total === 1 ? ' theme' : ' themes') : 'No matching themes'
  }

  // System, the themes Settings opened with and any new favorites come first,
  // then the rest by family. Choosing a theme never moves it: that would take
  // it from under the pointer, and leave the arrow keys going between the same
  // two for ever.
  function arrange() {
    const first = ['system', ...new Set([...lead, ...favorites])]
    const groups = { first }
    for (const [name, keys] of Object.entries(FAMILIES)) groups[name] = keys.filter(key => !first.includes(key))
    for (const [name, keys] of Object.entries(groups)) {
      const list = fields.querySelector(`[data-group="${name}"]`)
      if (name !== 'first') list.parentElement.hidden = !keys.length
      keys.forEach((key, i) => {
        const tile = fields.querySelector(`[data-palette="${key}"]`)
        if (name === 'first') tile.hidden = false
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
    const global = readJSON(siteKey)
    const legacy = readJSON(key)
    const active = global.theme ? global : legacy
    system = Boolean(active.system)
    const ids = readJSON(favoritesKey).ids
    favorites = Array.isArray(ids)
      ? [...new Set(ids.map(id => (wasMerged(id) ? MERGED[id] : id)))].filter(
          id => typeof id === 'string' && Object.hasOwn(THEMES, id),
        )
      : []
    if (reading) resize(legacy.textSize)
    apply(system ? systemTheme() : knownTheme(active.theme))
    return active
  }

  // A theme changed or merged since it was saved leaves its old colours in
  // the record. Save the new ones, so the next first paint has them. Only on
  // load: tabs on two versions of the site would answer each other forever.
  function refresh(active) {
    if (!active.theme) return
    const now = record()
    // System saves two sets of colours, and either can be the one that changed.
    if (['paint', 'day'].every(key => JSON.stringify(now[key]) === JSON.stringify(active[key] ?? null))) return
    mergeSettings(readJSON(siteKey).theme ? siteKey : key, now, { quiet: true })
  }

  fields.addEventListener('click', ({ target }) => {
    if (!target.hasAttribute('data-star')) return
    favorites = favorites.includes(theme) ? favorites.filter(id => id !== theme) : [...favorites, theme]
    mergeSettings(favoritesKey, { ids: favorites })
    showControls()
  })
  fields.addEventListener('input', ({ target }) => {
    const { name, value } = target
    if (name === 'confirmLaunch') mergeSettings('launch-v1', { confirm: target.checked })
    if (name === 'textSize') {
      resize(Number(value))
      mergeSettings(key, { textSize })
    } else if (name === 'theme') {
      system = value === 'system'
      apply(system ? systemTheme() : value)
      mergeSettings(siteKey, record())
    }
  })

  refresh(restore())
  media.addEventListener('change', () => {
    if (system) restore()
  })
  window.addEventListener('storage', event => {
    if ([siteKey, favoritesKey, key, null].includes(event.key)) restore()
  })
  addEventListener('pageshow', e => {
    if (e.persisted) restore()
  })
  return { open }
}
