import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { runInNewContext } from 'node:vm'
import { blend, normalizeAppearance, themePaint } from './appearance.js'
import { MERGED, THEMES } from './themes.js'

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

test('existing Start and Pomodoro choices keep their colours and background', () => {
  const start = normalizeAppearance({ theme: 'nord', accent: '#AABBCC', background: 'tint' })
  assert.equal(start.accent, '#aabbcc')
  assert.equal(start.background, 'tint')
  const timer = normalizeAppearance({
    theme: 'nord',
    focusColor: '#AABBCC',
    breakColor: '#112233',
    background: 'black',
  })
  assert.deepEqual(timer, { ...start, breakColor: '#112233', background: 'plain' })
  assert.deepEqual(normalizeAppearance({ theme: 'constructor', accent: 'red' }), normalizeAppearance())
})

test('a text size is one of the sizes offered, or the usual one', () => {
  assert.equal(normalizeAppearance({ textSize: 1.3 }).textSize, 1.3)
  for (const textSize of [undefined, 40, '1.3', null]) assert.equal(normalizeAppearance({ textSize }).textSize, 1)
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
  const sources = [
    ['start', 'launchers/start/index.html'],
    ['pomodoro', 'apps/pomodoro/index.html'],
    ['fit', 'apps/fit/index.html'],
    ...learn.map(file => ['learn', file]),
  ]
  const themes = { start: 'nord', pomodoro: 'paper', fit: 'glacier', learn: 'blossom' }
  const storage = new Map([['pomodoro', JSON.stringify({ mode: 'break' })]])
  const paints = {}
  for (const [page, theme] of Object.entries(themes)) {
    const settings = normalizeAppearance({ theme, background: 'tint', textSize: 1.15 })
    paints[page] = themePaint(settings, page)
    storage.set(`${page}-settings`, JSON.stringify({ ...settings, paint: paints[page] }))
  }

  for (const [page, file] of sources) {
    const html = readFileSync(new URL(file, pages), 'utf8')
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
    if (page === 'pomodoro') {
      assert.equal(root.dataset.mode, 'break')
      assert.equal(root.dataset.bg, 'tint')
    } else {
      assert.equal(meta.content, applied['--bg'])
    }
  }
})

test("Pomodoro's starting accents read on each palette and their tinted backgrounds", () => {
  for (const [name, theme] of Object.entries(THEMES)) {
    for (const accent of [theme.focus, theme.break]) {
      assert.ok(contrast(accent, theme.bg) >= 4.5, name)
      assert.ok(contrast(accent, blend(accent, theme.bg, 0.12)) >= 4.5, name)
    }
  }
})

test('light and dark palettes keep readable accents and adjust low-contrast custom colours', () => {
  for (const [name, theme] of Object.entries(THEMES)) {
    for (const background of ['plain', 'tint']) {
      const ink = theme.scheme === 'light' ? '#000000' : '#ffffff'
      for (const accent of [ink, theme.bg]) {
        const paint = themePaint(normalizeAppearance({ theme: name, accent, background }), 'code')
        if (accent === ink) assert.equal(paint['--accent'], ink, name)
        for (const [foreground, surface] of [
          ['--accent', '--face-hover'],
          ['--legend', '--face-hover'],
          ['--literal', '--code-bg'],
          ['--comment', '--code-bg'],
          ['--muted', '--bg'],
        ]) {
          assert.ok(contrast(paint[foreground], paint[surface]) >= 4.5, name + ' ' + foreground)
        }
      }
    }
  }
})

test('timer custom colors stay readable in either mode', () => {
  for (const [theme, { bg }] of Object.entries(THEMES)) {
    for (const background of ['plain', 'tint']) {
      const p = themePaint(normalizeAppearance({ theme, accent: bg, breakColor: bg, background }), 'pomodoro')
      for (const ink of [p['--focus'], p['--break']]) {
        assert.ok(contrast(ink, background === 'plain' ? bg : blend(ink, bg, 0.12)) >= 4.5, theme)
      }
    }
  }
})

test('first paint honors page overrides, system light mode and timer-specific paint', () => {
  const script = readFileSync(new URL('./theme-head.js', import.meta.url), 'utf8')
  const record = theme => {
    const value = normalizeAppearance({ theme })
    return { theme, paint: themePaint(value, 'site'), timerPaint: themePaint(value, 'pomodoro') }
  }
  const store = {
    'personal-look': { ...record('graphite'), system: true, day: record('paper') },
    'look:books/atomic-habits': record('nord'),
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
  assert.deepEqual(restore('/books/atomic-habits/', 'learn', true), { ...record('nord').paint, '--text-size': 1.15 })
  assert.deepEqual(restore('/pomodoro/', 'pomodoro', false), record('graphite').timerPaint)
  assert.deepEqual(restore('/pomodoro', 'pomodoro', true), record('paper').timerPaint)
})

test('text and accents stay readable on cards and selected controls', () => {
  for (const [theme, palette] of Object.entries(THEMES)) {
    for (const background of ['plain', 'tint']) {
      for (const accent of [palette.focus, palette.bg, '#ff0000', '#888888']) {
        const p = themePaint(normalizeAppearance({ theme, background, accent }), 'site')
        const selected = blend(p['--accent'], p['--bg'], 0.12)
        for (const ink of ['--accent', '--body', '--muted']) {
          for (const surface of [p['--face'], selected]) {
            assert.ok(contrast(p[ink], surface) >= 4.5, [theme, background, accent, ink, surface].join(' '))
          }
        }
      }
    }
  }
})

test("a theme merged into another opens in that one's own colours", () => {
  for (const [old, twin] of Object.entries(MERGED)) {
    assert.ok(!Object.hasOwn(THEMES, old) && Object.hasOwn(THEMES, twin), old)
    const saved = normalizeAppearance({
      theme: old,
      accent: '#ff0000',
      breakColor: '#00ff00',
      background: 'tint',
      textSize: 1.15,
    })
    assert.deepEqual(saved, { ...normalizeAppearance({ theme: twin }), background: 'tint', textSize: 1.15 })
  }
})
