import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { chromium } from 'playwright'
import { PAGES } from '../build/routes.js'
import { DESIGNS } from '../worker/design.js'
import { checkHosting } from './hosting.js'

const require = createRequire(import.meta.url)
const { unstable_dev } = require('../deploy/node_modules/wrangler')
const axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')
const phone = { width: 375, height: 667 }
const desktop = { width: 1366, height: 768 }
const errors = []

async function session(browser, baseURL, options = {}) {
  const context = await browser.newContext({
    baseURL,
    viewport: phone,
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
    ...options,
  })
  context.setDefaultTimeout(10000)
  // No analytics, personal destinations, live contact requests or external APIs.
  await context.route('**/*', route => {
    if (new URL(route.request().url()).origin === baseURL) return route.continue()
    return route.abort()
  })
  context.on('page', page => {
    page.on('pageerror', error => errors.push(page.url() + ' ' + error.message))
    page.on('console', message => {
      if (message.type() === 'error' && /Content Security Policy/i.test(message.text())) errors.push(message.text())
    })
  })
  return context.newPage()
}

async function open(page, route) {
  await page.goto(route)
  await page.evaluate(async () => {
    await document.fonts.ready
  })
}

async function checkAccessibility(page) {
  // Lay out the sections a long page skips while they are off screen. axe
  // measures inside them, but their wide tables take focus only once drawn.
  await page.evaluate(async () => {
    for (const el of document.querySelectorAll('.sec, .lesson')) el.style.contentVisibility = 'visible'
    for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame)
  })
  await page.evaluate(axe)
  const failures = await page.evaluate(async () => {
    const result = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      resultTypes: ['violations'],
    })
    return result.violations.map(v => [v.id, v.nodes[0].target, v.nodes[0].failureSummary])
  })
  assert.deepEqual(failures, [], page.url() + ' ' + JSON.stringify(failures))
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), page.url())
}

async function portfolio(browser, origin) {
  const page = await session(browser, origin)
  for (const design of DESIGNS) {
    await page.setViewportSize(desktop)
    await open(page, '/' + design + '/')
    await checkAccessibility(page)
    await page.setViewportSize({ width: 667, height: 320 })
    if (await page.locator('#navToggle').count()) {
      const button = page.locator('#navToggle')
      await button.click()
      const contact = await page.locator('#primary-menu a[href="#contact"]').boundingBox()
      assert.ok(contact.y + contact.height <= 320, design + ' Contact must fit in landscape without scrolling')
      assert.equal(await page.evaluate(() => document.activeElement.hash), '#work')
      for (let i = 0; i < 4; i++) await page.keyboard.press('Tab')
      await page.waitForFunction(() => {
        const el = document.activeElement
        const r = el.getBoundingClientRect()
        return el.hash === '#contact' && r.top >= 0 && r.bottom <= innerHeight + 1
      })
      await page.keyboard.press('Tab')
      assert.equal(await button.getAttribute('aria-expanded'), 'false')
      await button.click()
      await page.keyboard.press('Escape')
      assert.equal(await page.evaluate(() => document.activeElement.id), 'navToggle')
    }
    // Hold the response so editing during submission is deterministic.
    await page.evaluate(() => {
      window.fetch = () =>
        new Promise(done => {
          window.finishSend = () => done(new Response('{}'))
        })
    })
    await page.fill('#name', 'Browser check')
    await page.fill('#email', 'check@example.invalid')
    await page.fill('#message', 'Original message')
    await page.click('#contact-form button[type=submit]')
    await page.fill('#message', 'New draft')
    await page.evaluate(() => window.finishSend())
    assert.equal(await page.inputValue('#message'), 'New draft')
    await page.click('#contact-form button[type=submit]')
    await page.evaluate(() => window.finishSend())
    assert.equal(await page.inputValue('#message'), '')
  }
  await page.selectOption('#home-design', 'v2')
  await open(page, '/')
  assert.equal(await page.inputValue('#home-design'), 'v2')
  assert.ok(await page.locator('.m-nav').count())
  await page.selectOption('#home-design', '')
  assert.equal(
    (await page.context().cookies()).some(c => c.name === 'homeDesign'),
    false,
  )
  await page.context().close()
  const plain = await session(browser, origin, { javaScriptEnabled: false })
  for (const path of ['/v1/', '/v2/']) {
    await plain.goto(path)
    await plain.click('header a[href="#contact"]')
    assert.ok(plain.url().endsWith('#contact'))
  }
  await plain.context().close()
  console.log('Portfolio menus, forms, preferences and script-free navigation passed')
}

// Every page, and the designs in dark too (portfolio() has them in light).
// The books share one reader, so one stands for them all.
async function accessibility(browser, origin) {
  const page = await session(browser, origin, { colorScheme: 'dark' })
  // The openers stay on their page, saying the browser blocked their tabs.
  await page.addInitScript(() => {
    window.open = () => null
  })
  const book = [...PAGES.keys()].find(route => route.startsWith('books/'))
  const routes = [...PAGES.keys()].filter(route => !route.startsWith('books/') || route === book)
  for (const route of [...routes, 'missing-page-check']) {
    await open(page, '/' + route + '/')
    await checkAccessibility(page)
  }
  await page.context().close()
  console.log('Accessibility passed on ' + (routes.length + 1) + ' pages')
}

async function launchers(page) {
  await page.addInitScript(() => {
    window.open = () => {
      throw new Error('Unexpected popup')
    }
  })
  for (const query of ['invest', 'ipo', 'd', 'kite', 'a', 'misc', 'example.com']) {
    await open(page, '/start/?q=' + query)
    assert.equal(new URL(page.url()).pathname, '/start/')
    assert.equal(await page.inputValue('#q'), query)
  }
  assert.match(await page.locator('.group-misc h2 button').innerText(), /11\+ tabs/)
  await page.fill('#q', 'hope')
  await page.keyboard.press('Enter')
  await page.waitForURL('**/hope/')
  await open(page, '/books/missing-page-check/')
  assert.ok(await page.locator('a[href="/books/"]').isVisible())
  console.log('Start activation, nested tab counts and 404 recovery passed')
}

async function backup(page) {
  await open(page, '/fit/')
  await page.check('input[name=warmup]')
  await page.click('#open-settings')
  await page.locator('[data-palette=paper]').click()
  await page.click('.backup-link')
  await page.waitForURL('**/backup/')
  await page.waitForSelector('#save:enabled')
  const pending = page.waitForEvent('download')
  await page.click('#save')
  const download = await pending
  const path = await download.path()
  const data = JSON.parse(readFileSync(path, 'utf8')).data
  assert.ok(data['fit-workout-warmup'])
  assert.equal(data['personal-look'].theme, 'paper')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await page.setInputFiles('#file', path)
  await page.waitForSelector('input[value="Appearance"]')
  await page.uncheck('input[value="Appearance"]')
  page.once('dialog', dialog => dialog.accept())
  await page.click('#save')
  await page.waitForFunction(() => document.getElementById('status').textContent.includes('Restored'))
  assert.equal(await page.evaluate(() => localStorage.getItem('personal-look')), null)
  await open(page, '/fit/')
  assert.ok(await page.isChecked('input[name=warmup]'))
  console.log('File download, selective restore and persistence passed')
}

// Hold the scripts back until the page has painted. What they add must already
// have its room, or everything below it jumps.
async function stability(browser, origin) {
  const page = await session(browser, origin)
  await page.route('**/*.js', async route => {
    await new Promise(resolve => setTimeout(resolve, 400))
    // On to the session's own rule, which blocks other origins.
    await route.fallback()
  })
  await page.addInitScript(() => {
    window.open = () => null
    const place = { place: 'x', child: 0, offset: 0, section: 'One', percent: 40, title: 'Atomic Habits', at: 1 }
    localStorage.setItem('learn-reading', JSON.stringify({ '/books/atomic-habits/': place }))
    window.shift = 0
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) window.shift += entry.value
    }).observe({ type: 'layout-shift', buffered: true })
  })
  for (const path of ['/start/', '/books/', '/books/atomic-habits/', '/quotes/#browse', '/cloud/']) {
    await open(page, path)
    await page.waitForSelector('#open-settings:not([hidden])', { state: 'attached' })
    await page.waitForTimeout(200)
    const shift = await page.evaluate(() => window.shift)
    assert.ok(shift < 0.02, path + ' shifts by ' + shift.toFixed(3) + ' once its scripts run')
  }
  await open(page, '/books/')
  await page.click('#filter-button')
  const spilled = await page.$$eval('#filter-sheet button', buttons =>
    buttons.filter(button => button.scrollWidth > button.clientWidth).map(button => button.textContent),
  )
  assert.deepEqual(spilled, [], 'Library filters must fit their words')
  await page.context().close()
  console.log('Layout stability with slow scripts and filter labels passed')
}

// From 1180px the outline is a rail beside the content. Below that it opens as
// a sheet. An outline without its styles is still visible, so measure both.
async function readerLayouts(page) {
  const outline = page.locator('#reader-outline')
  for (const path of ['/books/atomic-habits/', '/code/python/', '/systemdesign/beginners/']) {
    await page.setViewportSize(desktop)
    await open(page, path)
    const rail = await outline.boundingBox()
    const content = await page.locator('#content').boundingBox()
    assert.ok(rail && rail.x + rail.width <= content.x, path + ' outline must sit beside the content')
    assert.ok(content.width >= 800, path + ' content is only ' + content.width + 'px wide')
    await page.setViewportSize(phone)
    await page.click('#jump-button')
    const sheet = await outline.boundingBox()
    assert.ok(sheet.x === 0 && sheet.width >= 340 && sheet.y > 0, path + ' outline must open as a full-width sheet')
    assert.equal(Math.round(sheet.y + sheet.height), phone.height, path + ' outline must open from the bottom')
    await page.keyboard.press('Escape')
  }
  console.log('Reader rail, content width and outline sheet passed')
}

async function readers(page) {
  await open(page, '/books/from-strength-to-strength/#jump')
  assert.equal(await page.locator(':target').evaluate(el => el.tagName), 'H3')
  await page.waitForFunction(() => scrollY > 0)
  await open(page, '/books/atomic-habits/')
  await page.click('#jump-button')
  assert.ok(await page.locator('#reader-outline').isVisible())
  await page.keyboard.press('Escape')
  // Offscreen sections use content-visibility. Check keyboard scrolling
  // once a real table is on screen and ResizeObserver has measured it.
  await page.setViewportSize({ width: 320, height: 640 })
  await page
    .locator('.table')
    .last()
    .evaluate(el => el.scrollIntoView({ block: 'center' }))
  await page.waitForFunction(() => {
    const el = [...document.querySelectorAll('.table')].at(-1)
    return el.scrollWidth > el.clientWidth && el.tabIndex === 0 && el.classList.contains('sideways')
  })
  await page.locator('.table').last().focus()
  await page.keyboard.press('ArrowRight')
  await page.waitForFunction(() => document.activeElement.scrollLeft > 0)
  console.log('Reader fragments, outline and horizontal keyboard scrolling passed')
}

// Code and diagrams get a header with a Copy button. A highlight below one
// has to find its words again after a reload.
async function highlights(page) {
  await page.setViewportSize(desktop)
  for (const path of ['/code/python/', '/systemdesign/design-patterns/']) {
    await open(page, path)
    const quote = await page.evaluate(() => {
      const text = [...document.querySelectorAll('.sec > .code ~ p, .sec > .diagram ~ p')].find(
        p => p.firstChild.nodeType === Node.TEXT_NODE && p.firstChild.length > 20,
      )
      text.scrollIntoView({ block: 'center' })
      getSelection().setBaseAndExtent(text.firstChild, 0, text.firstChild, 20)
      return getSelection().toString()
    })
    await page.click('#reader-options')
    await page.click('#save-selection')
    const drawn = () => page.evaluate(() => [...CSS.highlights.get('saved')].map(String))
    assert.deepEqual(await drawn(), [quote], path)
    await page.reload()
    assert.deepEqual(await drawn(), [quote], path + ' must keep its highlight after a reload')
  }
  console.log('Saved highlights passed')
}

async function offline(browser, origin) {
  const page = await session(browser, origin, { serviceWorkers: 'allow' })
  const scopes = [
    'start',
    'backup',
    'hope',
    'pomodoro',
    'quotes',
    'code',
    'code/python',
    'systemdesign',
    'systemdesign/beginners',
    'systemdesign/design-patterns',
    'systemdesign/mastery',
    'systemdesign/ood-interview',
    'kannada',
  ]
  for (const scope of scopes) {
    await open(page, '/' + scope + '/')
    // For nested routes, serviceWorker.ready may resolve with the parent.
    // Await the exact worker and its cached response before cutting the network.
    await page.evaluate(async name => {
      const end = performance.now() + 15000
      const path = '/' + name
      while (performance.now() < end) {
        const registration = await navigator.serviceWorker.getRegistration(path + '/')
        if (
          registration?.active?.state === 'activated' &&
          new URL(registration.scope).pathname === path &&
          (await (await caches.open(name)).match(path + '/'))
        )
          return
        await new Promise(resolve => setTimeout(resolve, 50))
      }
      throw new Error('Offline installation did not complete for ' + path)
    }, scope)
  }
  await page.context().setOffline(true)
  for (const scope of scopes) {
    const response = await page.goto('/' + scope + '/')
    assert.ok(response.ok() && response.fromServiceWorker(), scope)
    await page.waitForSelector('#open-settings:not([hidden])', { state: 'attached' })
    assert.ok(
      await page.evaluate(async () => {
        const icon = document.querySelector('link[rel=icon][type="image/svg+xml"]')
        return (await fetch(icon.href)).ok
      }),
      scope + ' offline favicon',
    )
  }
  await page.context().close()
  console.log(scopes.length + ' offline scopes and icons passed')
}

async function profile(page) {
  const client = await page.context().newCDPSession(page)
  await client.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  for (const path of ['/code/python/', '/kannada/', '/systemdesign/mastery/']) {
    await open(page, path)
    const metrics = await page.evaluate(() => ({
      elements: document.getElementsByTagName('*').length,
      domReadyMs: Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),
    }))
    console.log('Mobile viewport, 4x CPU slowdown', path, metrics)
  }
  await client.detach()
}

const dev = await unstable_dev('worker/index.js', {
  config: 'wrangler.jsonc',
  ip: '127.0.0.1',
  port: 0,
  inspectorPort: 0,
  local: true,
  persist: false,
  logLevel: 'warn',
  experimental: { disableExperimentalWarning: true, forceLocal: true, disableDevRegistry: true, watch: false },
})
try {
  const origin = 'http://127.0.0.1:' + dev.port
  await checkHosting(origin)
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    await portfolio(browser, origin)
    const page = await session(browser, origin)
    await accessibility(browser, origin)
    await stability(browser, origin)
    await launchers(page)
    await backup(page)
    await readerLayouts(page)
    await readers(page)
    await highlights(page)
    await profile(page)
    await page.context().close()
    await offline(browser, origin)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
} finally {
  await dev.stop()
}
