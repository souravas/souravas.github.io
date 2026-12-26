import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { runInNewContext } from 'node:vm'
import { blend, knownTheme, themePaint } from './appearance.js'
import { DEFAULT_THEME, FAMILIES, MERGED, THEMES } from './themes.js'
import { readerPage } from '../reader/template.js'

function contrast(a, b) {
  const luminance = hex => {
    const [r, g, b] = hex
      .slice(1)
      .match(/../g)
      .map(pair => {
        const c = parseInt(pair, 16) / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      })
    return r * 0.2126 + g * 0.7152 + b * 0.0722
  }
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (lighter + 0.05) / (darker + 0.05)
}

test('a saved theme opens as itself, in its twin if merged, or as the default if gone', () => {
  assert.equal(knownTheme('nord'), 'nord')
  for (const [old, twin] of Object.entries(MERGED)) {
    assert.ok(!Object.hasOwn(THEMES, old) && Object.hasOwn(THEMES, twin), old)
    assert.equal(knownTheme(old), twin)
  }
  for (const gone of ['constructor', 'porridge', 7, null, undefined]) assert.equal(knownTheme(gone), DEFAULT_THEME)
})

// Every Learn page with a theme picker shares one appearance, saved as
// learn-settings, so a theme picked on one shows on all of them.
test("first paint restores the page's own colours, one set for all of Learn, including a Pomodoro break", () => {
  const script = readFileSync(new URL('./theme-head.js', import.meta.url), 'utf8')
  const pages = new URL('../../pages/', import.meta.url)
  const learn = readdirSync(new URL('hope/', pages), { recursive: true })
    .map(file => `hope/${file.replaceAll('\\', '/')}`)
    .filter(file => file.endsWith('.html') && readFileSync(new URL(file, pages), 'utf8').includes('<!--theme-head-->'))
  assert.ok(learn.length >= 6, 'Learn pages found')
  const files = [
    ['start', 'launchers/start/index.html'],
    ['pomodoro', 'apps/pomodoro/index.html'],
    ['fit', 'apps/fit/index.html'],
    ...learn.map(file => ['learn', file]),
  ]
  const sources = [
    ...files.map(([page, file]) => [page, file, readFileSync(new URL(file, pages), 'utf8')]),
    ['learn', 'every reader', readerPage({ title: 'Note', description: 'A note.', above: ['start'] })],
  ]
  const themes = { start: 'nord', pomodoro: 'paper', fit: 'glacier', learn: 'blossom' }
  const storage = new Map([['pomodoro', JSON.stringify({ mode: 'break' })]])
  const paints = {}
  for (const [page, theme] of Object.entries(themes)) {
    paints[page] = themePaint(theme)
    storage.set(`${page}-settings`, JSON.stringify({ theme, textSize: 1.15, paint: paints[page] }))
  }

  for (const [page, file, html] of sources) {
    assert.ok(html.includes(`data-appearance="${page}"`), file)
    assert.match(html, /<!--theme-head-->[\s\S]*?<link rel="stylesheet"/, file)
    const applied = {}
    const root = {
      dataset: { appearance: page },
      style: {
        setProperty(key, value) {
          applied[key] = value
        },
        getPropertyValue(key) {
          return applied[key] ?? ''
        },
      },
    }
    const meta = {}
    runInNewContext(script, {
      document: { documentElement: root, querySelector: () => meta },
      localStorage: { getItem: key => storage.get(key) ?? null },
    })
    // Only the Learn pages have a text size.
    const size = page === 'learn' ? { '--text-size': 1.15 } : {}
    assert.deepEqual(applied, { ...paints[page], ...size }, file)
    assert.equal(applied['--scheme'], THEMES[themes[page]].scheme ?? 'dark')
    assert.equal(meta.content, applied['--bg'])
    if (page === 'pomodoro') assert.equal(root.dataset.mode, 'break')
  }
})

test('headings, icons, notes, controls and code read on each palette', () => {
  const hues = ['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'purple', 'pink']
  for (const theme of Object.keys(THEMES)) {
    const p = themePaint(theme)
    const reads = (ink, ground) =>
      assert.ok(contrast(p[ink] ?? ink, p[ground] ?? ground) >= 4.5, [theme, ink, ground].join(' '))
    const inks = ['--accent', '--break', '--second', '--text', '--body', '--muted', ...hues.map(hue => '--' + hue)]
    for (const ink of inks) for (const ground of ['--bg', '--deep', '--face']) reads(ink, ground)
    for (const ink of Object.keys(p).filter(key => key.startsWith('--code-'))) reads(ink, '--deep')
    // Notes and answers are tinted with their own colour, up to 12%, as is a
    // pressed control. Its text is the accent or one of the greys.
    for (const ink of ['--accent', '--break', ...hues.map(hue => '--' + hue)])
      reads(ink, blend(p[ink], p['--bg'], 0.12))
    for (const hue of ['yellow', 'blue', 'green']) reads('--body', blend(p['--' + hue], p['--bg'], 0.09))
    for (const ink of ['--body', '--muted', '--text']) reads(ink, blend(p['--accent'], p['--bg'], 0.12))
    for (const ink of ['--accent', '--legend']) reads(ink, '--face-hover')
    for (const ground of ['--bg', '--hover']) reads('--legend', ground)
    assert.notEqual(p['--second'], p['--accent'], theme)
    assert.notEqual(p['--break'], p['--accent'], theme)
  }
})

test('every theme is in the picker once, light ones together', () => {
  assert.deepEqual(Object.values(FAMILIES).flat().toSorted(), Object.keys(THEMES).toSorted())
  for (const [id, { scheme }] of Object.entries(THEMES))
    assert.equal(FAMILIES.Light.includes(id), scheme === 'light', id)
})

// A first visit has only the stylesheet until the picker runs.
test("the stylesheet starts in the default theme's own colours", () => {
  const css = readFileSync(new URL('../base/base.css', import.meta.url), 'utf8')
  const base = Object.fromEntries([...css.matchAll(/^ {2}(--[a-z-]+): (#[0-9a-f]{6});$/gm)].map(m => [m[1], m[2]]))
  const { '--scheme': scheme, ...paint } = themePaint(DEFAULT_THEME)
  assert.equal(scheme, 'dark')
  assert.deepEqual(base, paint)
})

test('first paint follows the shared choice, in system light mode too', () => {
  const script = readFileSync(new URL('./theme-head.js', import.meta.url), 'utf8')
  const record = theme => ({ theme, paint: themePaint(theme) })
  const store = {
    'personal-look': { ...record('tokyonight'), system: true, day: record('paper') },
    'learn-settings': { textSize: 1.15 },
  }
  function restore(pathname, page, matches) {
    const applied = {}
    const root = {
      dataset: { appearance: page },
      style: {
        setProperty(k, v) {
          applied[k] = v
        },
        getPropertyValue(k) {
          return applied[k]
        },
      },
    }
    runInNewContext(script, {
      location: { pathname },
      matchMedia: () => ({ matches }),
      document: { documentElement: root, querySelector: () => ({}) },
      localStorage: { getItem: key => JSON.stringify(store[key] || null) },
    })
    return applied
  }
  assert.deepEqual(restore('/books/', 'learn', true), { ...record('paper').paint, '--text-size': 1.15 })
  assert.deepEqual(restore('/books/atomic-habits/', 'learn', false), {
    ...record('tokyonight').paint,
    '--text-size': 1.15,
  })
  assert.deepEqual(restore('/pomodoro/', 'pomodoro', false), record('tokyonight').paint)
  assert.deepEqual(restore('/pomodoro', 'pomodoro', true), record('paper').paint)
})
