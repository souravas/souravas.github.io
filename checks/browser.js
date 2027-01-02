import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { chromium, firefox, webkit } from 'playwright'
import { navigation, interactions, visualChecks } from './interactions.js'
import { READERS } from '../build/readers.js'
import { PAGES } from '../build/routes.js'
import { DESIGNS } from '../shared/portfolio/designs.js'
import { checkHosting } from './hosting.js'

const require = createRequire(import.meta.url)
const { unstable_dev } = require('../deploy/node_modules/wrangler')
const axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')
const phone = { width: 375, height: 667 }
const desktop = { width: 1366, height: 768 }
const errors = []

async function session(browser, baseURL, options = {}) {
  // WebKit upgrades even loopback HTTP via upgrade-insecure-requests.
  // Give it an HTTPS origin, serving the unmodified local Wrangler responses.
  const proxy = browser.browserType() === webkit
  const origin = proxy ? baseURL.replace('http:', 'https:') : baseURL
  const context = await browser.newContext({
    baseURL: origin,
    viewport: phone,
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
    ...options,
  })
  context.setDefaultTimeout(10000)
  // No analytics, personal destinations, live contact requests or external APIs.
  await context.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin) return route.abort()
    if (!proxy) return route.continue()
    const response = await context.request.get(baseURL + url.pathname + url.search)
    return route.fulfill({ response })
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
    for (const el of document.querySelectorAll('.sec')) el.style.contentVisibility = 'visible'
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
  for (const { page: design } of DESIGNS) {
    await page.setViewportSize(desktop)
    await open(page, '/' + design + '/')
    await checkAccessibility(page)
    await page.setViewportSize({ width: 3840, height: 2160 })
    for (const id of ['work', 'about', 'skills', 'credentials', 'contact']) {
      const link = page.locator('header a[href="#' + id + '"]').first()
      await link.click()
      await page.waitForFunction(hash => document.querySelector('header a[aria-current]')?.hash === hash, '#' + id)
      const header = await page.locator('header').first().boundingBox()
      const section = await page.locator('#' + id).boundingBox()
      assert.ok(
        section.y >= header.y + header.height - 1 && section.y < 2160,
        design + ' ' + id + ' must clear the sticky header',
      )
    }
    await open(page, '/' + design + '/')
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
    // A timeout is ambiguous. Never retry or open a mail app automatically.
    await page.evaluate(() => {
      window.fetch = async (_, options) => {
        if (!options.signal) throw new Error('Missing timeout')
        throw new DOMException('Timed out', 'TimeoutError')
      }
    })
    await page.fill('#name', 'Browser check')
    await page.fill('#email', 'check@example.invalid')
    await page.fill('#message', 'Unconfirmed message')
    await page.click('#contact-form button[type=submit]')
    const fallback = page.locator('#contact-form [role=status] a')
    await fallback.waitFor()
    assert.match(await fallback.getAttribute('href'), /^mailto:.*Unconfirmed%20message/)
    assert.equal(await page.inputValue('#message'), 'Unconfirmed message')
    assert.ok(await page.isEnabled('#contact-form button[type=submit]'))
    await page.evaluate(() => {
      window.fetch = async () => new Response('', { status: 503 })
    })
    await page.click('#contact-form button[type=submit]')
    await page.waitForFunction(() =>
      document.querySelector('#contact-form [role=status]').textContent.includes('Could not confirm'),
    )
    assert.ok(await fallback.isVisible())
    assert.equal(await page.inputValue('#message'), 'Unconfirmed message')
    // Hold the response so editing during submission is deterministic.
    await page.evaluate(() => {
      window.fetch = () =>
        new Promise(done => {
          window.finishSend = () => done(new Response('{}'))
        })
    })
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
  await page.goto('/')
  await page.waitForURL('**/v2/')
  assert.equal(await page.inputValue('#home-design'), 'v2')
  assert.ok(await page.locator('.m-nav').count())
  await page.selectOption('#home-design', '')
  assert.equal(
    (await page.context().cookies()).some(c => c.name === 'homeDesign'),
    false,
  )
  await page.context().close()
  const plain = await session(browser, origin, { javaScriptEnabled: false })
  for (const path of ['/', '/v1/', '/v2/']) {
    await plain.goto(path)
    await plain.click('header a[href="#contact"]')
    assert.ok(plain.url().endsWith('#contact'))
  }
  await plain.context().close()
  console.log('Portfolio menus, forms, preferences and script-free navigation passed')
}

// Every page, and the designs in dark too (portfolio() has them in light).
// The books share one reader, so one stands for them all.
const book = [...PAGES.keys()].find(route => route.startsWith('books/'))
const routes = [...PAGES.keys()].filter(route => !route.startsWith('books/') || route === book)

async function accessibility(browser, origin) {
  const page = await session(browser, origin, { colorScheme: 'dark' })
  // The openers stay on their page, saying the browser blocked their tabs.
  await page.addInitScript(() => {
    window.open = () => null
  })
  for (const route of [...routes, 'missing-page-check']) {
    await open(page, '/' + route + '/')
    if (route === 'fit') await page.click('.week + details summary')
    await checkAccessibility(page)
    if (route === book) {
      await page.click('#search-button')
      await page.fill('#find-input', 'a')
      await page.locator('.hit-path').first().waitFor()
      await checkAccessibility(page)
    }
  }
  await page.context().close()
  console.log('Accessibility passed on ' + (routes.length + 1) + ' pages')
}

// Exercise the production styles on a fresh wide load. A missing reader
// stylesheet can leave a visible outline stacked above the whole document.
async function wideLayouts(browser, origin) {
  const page = await session(browser, origin, { viewport: { width: 3440, height: 1440 } })
  await page.addInitScript(() => {
    window.open = () => null
  })
  for (const route of routes) {
    await open(page, '/' + route + '/')
    const visible = await page.evaluate(() => {
      const visibleBox = el => {
        const r = el.getBoundingClientRect()
        return (
          el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
          r.left >= 0 &&
          r.right <= innerWidth &&
          r.top >= 0 &&
          r.top < innerHeight &&
          r.width > 10 &&
          r.height > 10
        )
      }
      const main = document.querySelector('main')
      const heading = document.querySelector('#q') || document.querySelector('h1')
      const menu = document.querySelector('#open-settings, header a')
      return (
        document.documentElement.scrollWidth <= innerWidth + 1 &&
        visibleBox(main) &&
        visibleBox(heading) &&
        visibleBox(menu) &&
        document.styleSheets.length > 0
      )
    })
    assert.ok(visible, route + ' must show its main area and navigation on ultrawide screens')
    if (await page.locator('#reader-outline').count()) await checkRail(page, route)
    if (route === 'start') {
      const keys = page.locator('.group .links a')
      assert.ok(await keys.count())
      assert.ok(
        await keys.evaluateAll(items =>
          items.every(item => {
            const r = item.getBoundingClientRect()
            return r.width > 40 && r.height > 40 && r.top >= 0 && r.bottom <= innerHeight
          }),
        ),
        'Every launcher key must fit on screen',
      )
    }
    if (route === 'chess') {
      const left = await page.locator('.goal').boundingBox()
      const right = await page.locator('.moves').boundingBox()
      assert.ok(left.x + left.width <= right.x, 'Chess must keep its two columns on failure')
    }
  }
  await page.context().close()
  console.log('Ultrawide layouts passed on ' + routes.length + ' pages')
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

async function savedChoices(page) {
  await open(page, '/fit/')
  await page.check('input[name=warmup]')
  assert.equal(await page.innerText('#workout-saved'), 'Saved here')
  await page.click('#open-settings')
  await page.locator('[data-palette=paper]').click()
  await page.reload()
  assert.ok(await page.isChecked('input[name=warmup]'))
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('personal-look')).theme), 'paper')
  // System saves colours for light and dark. An older version's of either go
  // on the first load, so later pages open in the new ones.
  await page.click('#open-settings')
  await page.locator('[data-palette=system]').click()
  const look = () => page.evaluate(() => JSON.parse(localStorage.getItem('personal-look')))
  const current = await look()
  for (const half of ['paint', 'day']) {
    await page.evaluate(half => {
      const saved = JSON.parse(localStorage.getItem('personal-look'))
      const paint = half === 'day' ? saved.day.paint : saved.paint
      paint['--bg'] = '#ff0000'
      localStorage.setItem('personal-look', JSON.stringify(saved))
    }, half)
    await page.reload()
    assert.deepEqual(await look(), current, 'Refresh the saved ' + half + ' colours')
  }
  await page.evaluate(() => localStorage.clear())
  console.log('Checklist and theme kept after a reload, and old colours refreshed')
}

// A computer asleep over midnight wakes with yesterday on screen and its timers
// late. Clearing the list then starts today and leaves yesterday be.
async function overnight(page) {
  await page.clock.install({ time: new Date(2026, 11, 26, 22) })
  await open(page, '/fit/')
  await page.check('input[name=warmup]')
  await page.clock.pauseAt(new Date(2026, 11, 26, 23))
  await page.clock.setSystemTime(new Date(2026, 11, 27, 7))
  await page.click('#clear')
  assert.equal(await page.isChecked('input[name=warmup]'), false)
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('fit-history'))['2026-12-26']), 1)
  await page.context().close()
  console.log('Workout history kept over a night asleep')
}

// Play a move on the chess board, seen from White's side.
async function move(page, from, to) {
  const board = await page.locator('.board').boundingBox()
  for (const square of [from, to])
    await page.mouse.click(
      board.x + ((square.charCodeAt(0) - 96.5) * board.width) / 8,
      board.y + ((8.5 - square[1]) * board.height) / 8,
    )
}
// The move the arrow on the board shows, as two squares.
const arrow = page =>
  page.evaluate(() => {
    const path = document.querySelector('.arrows path')
    if (!path) return null
    const points = path
      .getAttribute('d')
      .slice(1, -1)
      .split('L')
      .map(point => point.split(' ').map(Number))
    const from = [0, 1].map(i => (points[0][i] + points[6][i]) / 2)
    const to = [0, 1].map(i => points[3][i] - Math.sign(points[3][i] - from[i]) * 0.1)
    return [from, to].map(([x, y]) => 'abcdefgh'[Math.floor(x)] + (8 - Math.floor(y)))
  })
const boardFits = async page => {
  const panel = await page.locator('.panel').boundingBox()
  const board = await page.locator('.board').boundingBox()
  return board.x + board.width < panel.x && board.y + board.height <= desktop.height
}

// A wrong move is explained, taken back and remembered. Without the answers
// file the game goes on, and the next wrong move asks for it again.
async function openings(page) {
  await page.setViewportSize(desktop)
  await page.route('**/answers-*.json', route => route.abort())
  await open(page, '/chess/')
  await page.click('.play a[href="/chess/openings/"]')
  await page.click('.opening-row[href="#/o/london"]')
  await checkAccessibility(page)
  await page.locator('.lines a[href$="/test"]').first().click()
  await move(page, 'h2', 'h4')
  await page.locator('.note', { hasText: "didn't load" }).waitFor()
  await page.unroute('**/answers-*.json')
  await page.locator('.note', { hasText: 'Try another move' }).waitFor()
  await move(page, 'h2', 'h4')
  await page.locator('.note', { hasText: 'h4 is a small slip' }).waitFor()
  await checkAccessibility(page)
  assert.ok(await boardFits(page), 'The board must fit on screen')
  await page.getByRole('button', { name: 'Take it back' }).click()
  await move(page, 'd2', 'd4')
  await page.locator('.coach', { hasText: '1.d4 is right' }).waitFor()
  await page.locator('.coach', { hasText: 'Black played 1...d5' }).waitFor()
  await page.click('.back-link')
  await page.click('.back-link')
  await page.click('a[href="#/misses"]')
  await page.locator('.panel h1', { hasText: 'London System' }).waitFor()
  await page.setViewportSize(phone)
  await checkAccessibility(page)
  await page.context().close()
  console.log('Opening practice, explanations and missed moves passed')
}

// The browser solves the ending, the coach's arrows lead to mate, and a stalemate
// is explained and comes back among the missed positions. The Philidor file may
// fail to load, and a quiz needs no moves.
async function endgames(page) {
  await page.setViewportSize(desktop)
  await open(page, '/chess/')
  await page.click('.play a[href="/chess/endgames/"]')
  await page.click('.opening-row[href="#/o/queen"]')
  await checkAccessibility(page)
  await page.locator('.lines a[href$="/learn"]').first().click()
  const over = page.locator('.coach .result', { hasText: 'Checkmate' })
  for (let moves = 0; !(await over.count()); moves++) {
    assert.ok(moves < 15, 'The coach must reach mate')
    const shown = await arrow(page)
    if (shown) await move(page, ...shown)
    await page.locator('.arrows path, .coach .result').first().waitFor({ state: 'attached' })
  }
  await checkAccessibility(page)
  assert.ok(await boardFits(page), 'The board must fit on screen')
  await page.evaluate(() => {
    const miss = { op: 'queen', line: 'corner', fen: '7k/8/8/6Q1/8/8/3K4/8 w - - 0 1', n: 1, ok: 0 }
    localStorage.setItem('chess-endgames', JSON.stringify({ lines: {}, misses: { a: miss } }))
  })
  await page.reload()
  await open(page, '/chess/endgames/')
  await page.click('a[href="#/misses"]')
  await page.locator('.coach', { hasText: 'Win this' }).waitFor()
  await move(page, 'g5', 'g6')
  await page.locator('.note', { hasText: 'Stalemate' }).waitFor()
  await checkAccessibility(page)
  await page.getByRole('button', { name: 'Take it back' }).click()
  await move(page, 'd2', 'e3')
  await page.getByRole('button', { name: 'Done' }).click()

  await page.route('**/philidor-*.json', route => route.abort())
  await open(page, '/chess/endgames/#/t/philidor/row/learn')
  await page.reload()
  await page.locator('.note', { hasText: "didn't load" }).waitFor()
  await page.unroute('**/philidor-*.json')
  await page.getByRole('button', { name: 'Try again' }).click()
  await page.locator('.coach', { hasText: 'third row' }).waitFor()

  await page.setViewportSize(phone)
  await page.click('.back-link')
  await page.click('.back-link')
  await page.click('.opening-row[href="#/o/square"]')
  await page.click('.lines a[href$="/judge/test"]')
  for (let i = 0; i < 8; i++) {
    await page.locator('[data-answer]').first().click()
    if (!i) await checkAccessibility(page)
    await page.locator('[data-do=next]').click()
  }
  await page.locator('.result').waitFor()

  // A rook trade has three answers, and then plays itself out.
  await open(page, '/chess/endgames/#/t/trade/judge/test')
  await page.reload()
  await page.getByRole('button', { name: 'A draw' }).click()
  await page.getByRole('button', { name: 'Show me on the board' }).click()
  await page.getByRole('button', { name: 'Show it again' }).waitFor()
  await checkAccessibility(page)
  await page.context().close()
  console.log('Endgame practice, stalemate, missed positions, the Philidor file and two quizzes passed')
}

// A puzzle plays the other side's move first. A wrong move is explained, hints show
// the answer, and only the mixed set keeps its theme to itself until the end.
async function tactics(page) {
  await page.setViewportSize(desktop)
  await open(page, '/chess/')
  await page.click('.play a[href="/chess/tactics/"]')
  await page.click('.opening-row[href="#/o/fork"]')
  await checkAccessibility(page)
  const coach = text => page.locator('.coach', { hasText: text }).waitFor()
  // Follow the arrow from the hints to the end. It is read and played as if from White's side, flipped or not.
  const solve = async () => {
    for (let moves = 0; moves < 4; moves++) {
      await page.locator('.coach .result, [data-do=hint]:enabled').first().waitFor()
      if (await page.locator('.coach .result').count()) return
      await page.click('[data-do=hint]')
      await page.click('[data-do=hint]')
      await move(page, ...(await arrow(page)))
    }
    assert.fail('A puzzle must end')
  }
  await page.click('.puzzle-list .primary')
  await solve()
  await coach('at once')
  await checkAccessibility(page)
  assert.ok(await boardFits(page), 'The board must fit on screen')
  await page.getByRole('button', { name: 'Next puzzle' }).click()
  await page.locator('[aria-current]', { hasText: '2' }).waitFor()
  // An attack counts the pieces around the king, and a threat is told only at the end.
  await open(page, '/chess/tactics/#/o/kingsideAttack')
  await page.click('.puzzle-list .primary')
  await coach('3 attackers of yours')
  await page.getByRole('button', { name: 'Show who counts' }).click()
  assert.equal(await page.locator('.square.zone').count(), 3)
  await checkAccessibility(page)
  await open(page, '/chess/tactics/#/o/defensiveMove')
  await page.click('.puzzle-list .primary')
  await coach('Your move')
  assert.doesNotMatch(await page.locator('.panel').innerText(), /threatened/)
  await solve()
  await page.getByRole('button', { name: 'Show the threat' }).click()
  await coach('what they threatened')
  await open(page, '/chess/tactics/#/o/mixed')
  await page.click('.puzzle-list .primary')
  await coach('Your move')
  assert.equal(await page.locator('.look').count(), 0)
  await solve()
  await coach('This one is called')
  await page.click('.back-link')
  await page.click('.back-link')
  await page.click('a[href="#/misses"]')
  await page.locator('.panel header', { hasText: 'Missed puzzles, 1 of 3' }).waitFor()
  await page.setViewportSize(phone)
  await checkAccessibility(page)
  await page.context().close()
  console.log('Tactics, hints, attackers, threats, the mixed set and missed puzzles passed')
}

// A mistake is named first and then punished, moving for the other side. The mixed set
// says what a position was about only after the answer.
async function blunders(page) {
  await page.setViewportSize(desktop)
  await open(page, '/chess/')
  await page.click('.play a[href="/chess/blunders/"]')
  await page.click('.opening-row[href="#/o/guard"]')
  await checkAccessibility(page)
  const coach = text => page.locator('.coach', { hasText: text }).waitFor()
  await page.click('.puzzle-list .primary')
  await coach('Your idea')
  await checkAccessibility(page)
  await page.getByRole('button', { name: 'Safe' }).click()
  await coach("Right, it's safe.")
  await page.getByRole('button', { name: 'Show me on the board' }).click()
  await page.getByRole('button', { name: 'Next position' }).click()
  await page.getByRole('button', { name: 'Mistake' }).click()
  await coach("No, it's safe.")
  await page.getByRole('button', { name: 'Next position' }).click()
  await page.getByRole('button', { name: 'Mistake' }).click()
  await coach("Right, it's a mistake.")
  await move(page, 'a7', 'b6')
  await page.locator('.note', { hasText: 'Not that one' }).waitFor()
  await checkAccessibility(page)
  assert.ok(await boardFits(page), 'The board must fit on screen')
  await page.getByRole('button', { name: 'Take it back' }).click()
  await page.click('[data-do=hint]')
  await page.click('[data-do=hint]')
  await move(page, ...(await arrow(page)))
  await coach('needed help with the reply')
  await page.getByRole('button', { name: 'Show a better move' }).click()
  await coach('Better:')
  await open(page, '/chess/blunders/#/o/mixed')
  await page.click('.puzzle-list .primary')
  await coach('Your idea')
  assert.equal(await page.locator('.look').count(), 0)
  await page.click('.back-link')
  await page.click('.back-link')
  await page.click('a[href="#/misses"]')
  await page.locator('.panel header', { hasText: 'Missed positions, 1 of 2' }).waitFor()
  await page.setViewportSize(phone)
  await checkAccessibility(page)
  await page.context().close()
  console.log('Safe moves, mistakes and how to punish them passed')
}

// A tap answers, a slip on another pawn doesn't count, a number counts islands and a push makes a break.
async function pawns(page) {
  await page.setViewportSize(desktop)
  await open(page, '/chess/')
  await page.click('.play a[href="/chess/pawns/"]')
  await page.click('.opening-row[href="#/o/isolated"]')
  await checkAccessibility(page)
  const coach = text => page.locator('.coach', { hasText: text }).waitFor()
  await page.click('.puzzle-list .primary')
  await coach('Tap it on the board')
  await move(page, 'a1', 'a1')
  await coach('Tap one of')
  await page.getByRole('button', { name: 'Show me' }).click()
  await coach('marked')
  await checkAccessibility(page)
  assert.ok(await boardFits(page), 'The board must fit on screen')
  const zone = await page.evaluate(() => {
    const board = document.querySelector('.board').getBoundingClientRect()
    const square = document.querySelector('.square.zone').getBoundingClientRect()
    return (
      'abcdefgh'[Math.round(((square.x - board.x) / board.width) * 8)] +
      (8 - Math.round(((square.y - board.y) / board.height) * 8))
    )
  })
  await move(page, zone, zone)
  await coach('with help')
  await open(page, '/chess/pawns/#/o/islands')
  await page.click('.puzzle-list .primary')
  await page.getByRole('button', { name: '5', exact: true }).click()
  await page.locator('.note', { hasText: 'Not that one' }).waitFor()
  await checkAccessibility(page)
  await open(page, '/chess/pawns/#/o/break')
  await page.click('.puzzle-list .primary')
  await page.getByRole('button', { name: 'Show me' }).click()
  await move(page, ...(await arrow(page)))
  await coach('attack each other')
  await page.click('.back-link')
  await page.click('.back-link')
  await page.click('a[href="#/misses"]')
  await page.locator('.panel header', { hasText: 'Missed positions, 1 of 2' }).waitFor()
  await page.setViewportSize(phone)
  await checkAccessibility(page)
  await page.context().close()
  console.log('Weak pawns, islands, pawn breaks and missed positions passed')
}

async function library(browser, origin) {
  const page = await session(browser, origin)
  await open(page, '/books/')
  const rows = page.locator('#results li:visible')
  const count = await rows.count()
  const psychology = page.locator('[data-shelf=psychology]')
  const shelf = page.locator('[data-view=shelf]')
  const compact = page.locator('[data-view=compact]')
  assert.equal(await compact.getAttribute('aria-pressed'), 'true')
  await shelf.click()
  await page.reload()
  assert.equal(await shelf.getAttribute('aria-pressed'), 'true')
  const subjectCount = await psychology.locator('li').count()
  await psychology.locator('.next').click()
  await page.waitForFunction(() => document.querySelector('#list-psychology').scrollLeft > 0)
  await psychology.locator('.expand').click()
  assert.ok(await psychology.locator('ul').evaluate(list => list.scrollWidth <= list.clientWidth + 1))
  await psychology.locator('.expand').click()
  assert.ok(await psychology.locator('.next').isEnabled())

  await compact.click()
  await page.reload()
  assert.equal(await compact.getAttribute('aria-pressed'), 'true')
  assert.equal(await rows.count(), count)
  const titles = await rows.locator('h3').allTextContents()
  assert.deepEqual(
    titles,
    [...titles].sort((a, b) => a.localeCompare(b)),
  )
  await page.setViewportSize(desktop)
  await page.click('#categories [data-category=psychology]')
  assert.equal(await rows.count(), subjectCount)
  assert.ok(await rows.evaluateAll(items => items.every(row => row.dataset.category === 'psychology')))
  assert.equal(new URL(page.url()).searchParams.get('category'), 'psychology')
  await checkAccessibility(page)
  await shelf.click()
  assert.equal(await page.locator('.subject:visible').count(), 1)
  assert.ok(await psychology.locator('ul').evaluate(list => list.scrollWidth <= list.clientWidth + 1))
  await page.selectOption('#category', '')
  await page.fill('#query', 'James Clear')
  assert.ok(await page.locator('#results a[href="/books/atomic-habits/"]').isVisible())
  const matches = await rows.locator('h3').allTextContents()
  await compact.click()
  assert.deepEqual(
    await rows.locator('h3').allTextContents(),
    matches.sort((a, b) => a.localeCompare(b)),
  )
  // Chapter names come in a file of their own, for a search typed or linked to.
  // Without it a search still covers the titles.
  const chapter = 'surprising power atomic'
  const found = page.locator('#results a[href="/books/atomic-habits/"]')
  await page.fill('#query', chapter)
  await found.waitFor()
  await open(page, '/books/?q=' + chapter)
  await found.waitFor()
  assert.ok((await rows.count()) < 5)
  await page.route('**/chapters-*.json', route => route.abort())
  await open(page, '/books/?q=atomic')
  await found.waitFor()
  await page.fill('#query', '')
  await shelf.click()
  assert.equal(await rows.count(), count)
  await page.context().close()
  console.log('Subject shelves, Compact, saved layout, chapter search and shared filters passed')
}

// Every other check blocks the ratings APIs, so /chess would only ever be seen
// failing. These answers have the shape of the real ones.
const CHESS = {
  '/pub/player/sourav_as/stats': {
    chess_rapid: { last: { rating: 842 }, best: { rating: 903, date: 1764547200 } },
    chess_blitz: { last: { rating: 611 } },
    chess_bullet: { last: { rating: 540 } },
    tactics: { highest: { rating: 1388 } },
  },
  '/pub/player/sourav_as/games/archives': {
    archives: ['https://api.chess.com/pub/player/sourav_as/games/2026/11'],
  },
  '/pub/player/sourav_as/games/2026/11': {
    games: Array.from({ length: 40 }, (_, i) => ({
      end_time: 1762000000 + i * 40000,
      rated: true,
      rules: 'chess',
      time_class: 'rapid',
      white: { username: 'sourav_as', rating: 800 + ((i * 7) % 60), result: i % 3 ? 'win' : 'resigned' },
      black: { username: 'someone', rating: 820, result: i % 3 ? 'resigned' : 'win' },
    })),
  },
  '/api/user/souravas': { perfs: { rapid: { games: 12, rating: 1204, prov: true } } },
}

async function ratings(page) {
  await page.route(/^https:\/\/(api\.chess\.com|lichess\.org\/api)\//, async route => {
    await new Promise(resolve => setTimeout(resolve, 150))
    const json = CHESS[new URL(route.request().url()).pathname]
    await route.fulfill({ status: json ? 200 : 404, json: json ?? {}, headers: { 'Access-Control-Allow-Origin': '*' } })
  })
  for (const viewport of [phone, desktop]) {
    await page.setViewportSize(viewport)
    // The first visit, then one that starts from the saved numbers.
    for (const visit of ['first', 'second']) {
      await page.goto('/hope/')
      if (visit === 'first') await page.evaluate(() => localStorage.removeItem('chess'))
      await open(page, '/chess/')
      await page.waitForFunction(() => document.querySelector('#rapid').textContent === '842')
      await page.waitForFunction(() => !document.querySelector('#loading').textContent)
      await page.waitForTimeout(200)
      assert.ok(await page.locator('#trend .rating-path').isVisible())
      const shift = await page.evaluate(() => window.shift)
      assert.ok(shift < 0.02, `/chess/ shifts by ${shift.toFixed(3)} on the ${visit} visit at ${viewport.width}px`)
    }
  }
  await page.setViewportSize(phone)
}

// Hold the scripts back until the page has painted. What they add must already
// have its room, or everything below it jumps.
async function stability(browser, origin) {
  const page = await session(browser, origin)
  await page.route(/\.js(?:on)?$/, async route => {
    await new Promise(resolve => setTimeout(resolve, 400))
    // On to the session's own rule, which blocks other origins.
    await route.fallback()
  })
  await page.addInitScript(() => {
    window.open = () => null
    if (window.top !== window) return
    const place = {
      place: 'x',
      child: 0,
      offset: 0,
      section: 'One',
      percent: 40,
      title: 'Atomic Habits',
      at: Date.now(),
    }
    localStorage.setItem('fit-options', JSON.stringify({ sets: true, all: true }))
    localStorage.setItem('keypad', JSON.stringify({ dense: true, brand: true, Daily: ['Hope', 'Fit'] }))
    localStorage.setItem('hope-pins-v1', JSON.stringify(['Quotes', 'Kannada']))
    if (location.hash) localStorage.setItem('library-layout', 'shelf')
    localStorage.setItem('learn-reading', JSON.stringify({ '/books/atomic-habits/': place }))
    window.shift = 0
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) window.shift += entry.value
    }).observe({ type: 'layout-shift', buffered: true })
  })
  for (const path of [
    '/start/',
    '/books/',
    '/books/?sort=recent',
    '/books/#psychology',
    '/books/?q=sleep',
    '/books/atomic-habits/',
    '/quotes/',
    '/quotes/#browse',
    '/cloud/',
    '/hope/',
    '/fit/',
    // Not next to each other, because a new fragment alone loads nothing.
    '/chess/openings/#/t/london/main/learn',
    '/chess/endgames/#/t/square/judge/test',
    '/chess/tactics/#/o/fork',
    '/chess/blunders/#/o/guard',
    '/chess/pawns/#/o/isolated',
    '/chess/',
    '/chess/openings/',
    '/chess/endgames/',
    '/chess/tactics/',
    '/chess/blunders/',
    '/chess/pawns/',
  ]) {
    await open(page, path)
    await page.waitForSelector('#open-settings:not([hidden])', { state: 'attached' })
    if (path.includes('?q=')) await page.locator('#results .book:visible').first().waitFor()
    await page.waitForTimeout(200)
    const shift = await page.evaluate(() => window.shift)
    if (path.startsWith('/books/?') || path.startsWith('/books/#')) {
      assert.ok(await page.locator('#results .book:visible').count(), path + ' must show matching results')
      assert.equal(await page.locator('#reading').isVisible(), path.includes('sort='))
    }
    assert.ok(shift < 0.02, path + ' shifts by ' + shift.toFixed(3) + ' once its scripts run')
  }
  await ratings(page)
  await page.setViewportSize(desktop)
  await open(page, '/start/')
  await page.waitForSelector('body.dense #open-settings:not([hidden])')
  await page.waitForTimeout(200)
  assert.ok((await page.evaluate(() => window.shift)) < 0.02, 'Compact keys shifted on desktop')
  await page.setViewportSize(phone)
  await open(page, '/books/')
  await page.click('#filter-button')
  const spilled = await page.$$eval('#filter-sheet button', buttons =>
    buttons.filter(button => button.scrollWidth > button.clientWidth).map(button => button.textContent),
  )
  assert.deepEqual(spilled, [], 'Library filters must fit their words')
  await open(page, '/quotes/')
  const bottom = await page.evaluate(() => {
    document.documentElement.style.setProperty('--text-size', '1.3')
    const { quotes, pool, ofDay, paint, day } = window.quotes
    const days = quotes.map((_, i) => day - i)
    const length = day => quotes[ofDay(pool(-1), day)][0].length
    paint(
      -1,
      days.reduce((longest, day) => (length(day) > length(longest) ? day : longest)),
    )
    return document.querySelector('#another').getBoundingClientRect().bottom
  })
  assert.ok(bottom > 0 && bottom <= phone.height, 'Quote actions must remain on screen with large text')
  // Even when the module fails, a filtered link must still show the static catalog.
  await page.route('**/*.js', route => route.abort())
  await open(page, '/books/?q=sleep')
  assert.ok(await page.locator('#results .book').first().isVisible())
  // Pinned cards and moved keys are in place before any script loads. Moving
  // them later is no layout shift to the browser, though a reader sees it.
  await open(page, '/hope/')
  const cards = await page.locator('.resources h2').allTextContents()
  assert.deepEqual(cards.slice(0, 3), ['Kannada', 'Quotes', 'Books'])
  await open(page, '/start/')
  const keys = await page.locator('.group-daily .name').allTextContents()
  assert.deepEqual(keys, ['Hope', 'Fit', 'Tasks', 'AI', 'Mail', 'Pomodoro'])
  assert.equal(await page.getAttribute('body', 'class'), 'brand dense')
  await page.context().close()
  console.log('Layout stability with slow scripts and filter labels passed')
}

// From 1180px the outline is a rail beside the content. Below that it opens as
// a sheet. An outline without its styles is still visible, so measure both.
async function checkRail(page, path) {
  const rail = await page.locator('#reader-outline').boundingBox()
  const content = await page.locator('#content').boundingBox()
  assert.ok(rail && rail.width > 100 && rail.x + rail.width <= content.x, path + ' outline must sit beside the content')
  assert.ok(
    content.width >= 800 && content.y < page.viewportSize().height,
    path + ' content must be visible and readable',
  )
}

async function readerLayouts(page) {
  const outline = page.locator('#reader-outline')
  for (const path of ['/books/atomic-habits/', '/code/python/', '/systemdesign/beginners/', '/kannada/']) {
    await page.setViewportSize(desktop)
    await open(page, path)
    await checkRail(page, path)
    await page.setViewportSize({ width: 1180, height: 820 })
    await checkRail(page, path)
    await page.setViewportSize({ width: 1179, height: 820 })
    assert.ok(await page.locator('#jump-button').isVisible())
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
    const quote = await page.evaluate(async () => {
      const text = [...document.querySelectorAll('.sec > .code ~ p, .sec > .diagram ~ p')].find(
        p => p.firstChild.nodeType === Node.TEXT_NODE && p.firstChild.length > 20,
      )
      const copy = text.closest('.sec').querySelector('.copy')
      if (copy) {
        navigator.clipboard.writeText = async () => {}
        copy.click()
        await Promise.resolve()
        if (copy.dataset.feedback !== 'Copied') throw new Error('Missing Copy feedback')
      }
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
    if (path === '/code/python/') {
      await page.evaluate(() => {
        const key = 'reader:/code/python'
        const saved = JSON.parse(localStorage.getItem(key))
        saved.marks[0].start += 2
        saved.marks[0].end += 2
        localStorage.setItem(key, JSON.stringify(saved))
      })
      await page.reload()
      assert.deepEqual(await drawn(), [quote], 'Recover a highlight made while an older Copy button said Copied')
    }
  }
  // Three clicks on a section's last paragraph end the selection in the next section.
  await open(page, '/books/atomic-habits/')
  const last = await page.evaluateHandle(() => {
    const text = document.querySelector('.sec > p:last-child')
    text.scrollIntoView({ block: 'center' })
    return text
  })
  await last.click({ clickCount: 3, position: { x: 20, y: 10 } })
  await page.click('.quick-highlight')
  assert.deepEqual(await page.evaluate(() => [...CSS.highlights.get('saved')].map(range => String(range).trim())), [
    await last.innerText(),
  ])
  await open(page, '/kannada/')
  await page.evaluate(() => {
    const text = document.querySelector('.sec details p')
    text.closest('details').open = true
    getSelection().selectAllChildren(text)
  })
  await page.click('#reader-options')
  await page.click('#save-selection')
  await page.reload()
  await page.click('#reader-options')
  await page.click('#saved-places a')
  assert.ok(await page.locator('.sec details p').first().isVisible())
  // The Python reference's bookmarks from when it was /code show on the first visit.
  await page.evaluate(() => {
    localStorage.clear()
    localStorage.setItem('reader:/code', JSON.stringify({ marks: [{ id: 'sorting', title: 'Sorting' }] }))
    localStorage.setItem('reader:/code/python', JSON.stringify({ visited: { arrays: 3 } }))
  })
  await open(page, '/code/python/')
  assert.equal(await page.locator('#saved-places a').textContent(), 'Sorting')
  await page.reload()
  assert.equal(await page.locator('#saved-places a').count(), 1)
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('reader:/code/python')).visited.arrays), 3)
  assert.equal(await page.evaluate(() => localStorage.getItem('reader:/code')), null)
  await page.evaluate(() => {
    localStorage.setItem('reader:/code', localStorage.getItem('reader:/code/python'))
    localStorage.removeItem('reader:/code/python')
  })
  await page.addInitScript(() => {
    if (location.search !== '?quota') return
    const write = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (key === 'reader:/code/python') throw new DOMException('Full', 'QuotaExceededError')
      write.call(this, key, value)
    }
  })
  await open(page, '/code/python/?quota')
  assert.ok(await page.evaluate(() => localStorage.getItem('reader:/code')))
  await page.evaluate(() => localStorage.clear())
  console.log('Saved highlights, disclosures and bookmark migration passed')
}

// Only the tab with a user gesture can play sound. Hold one tab's timers
// back to test both possible writers without relying on scheduler timing.
async function alarms(browser, origin) {
  const controller = await session(browser, origin)
  await open(controller, '/hope/')
  const context = controller.context()
  await controller.evaluate(() => {
    localStorage.setItem(
      'pomodoro-settings',
      JSON.stringify({ notify: false, start: false, autoBreak: false, alarm: true }),
    )
  })
  await context.addInitScript(() => {
    window.notes = 0
    const create = AudioContext.prototype.createOscillator
    AudioContext.prototype.createOscillator = function () {
      window.notes++
      return create.call(this)
    }
    const timeout = window.setTimeout
    const interval = window.setInterval
    window.setTimeout = (fn, ms, ...args) => timeout(fn, window.lag && ms < 1000 ? 5000 : ms, ...args)
    window.setInterval = (fn, ms, ...args) => interval(fn, window.lag && ms === 250 ? 5000 : ms, ...args)
  })
  const a = await context.newPage()
  const b = await context.newPage()
  await open(a, '/pomodoro/')
  await open(b, '/pomodoro/')
  await a.locator('#dial').press('ArrowRight')
  for (const [index, first] of [b, a, b].entries()) {
    // Both tabs can play in the last round.
    if (index === 2) await b.locator('#dial').press('ArrowRight')
    for (const tab of [a, b])
      await tab.evaluate(lag => {
        window.lag = lag
      }, tab !== first)
    await controller.evaluate(() => {
      const timer = JSON.parse(localStorage.getItem('pomodoro'))
      localStorage.setItem(
        'pomodoro',
        JSON.stringify({ ...timer, mode: 'focus', endsAt: Date.now() + 300, total: 60000 }),
      )
    })
    await controller.waitForFunction(() => {
      const state = JSON.parse(localStorage.getItem('pomodoro'))
      return state.mode === 'break' && state.completion?.end === Number(localStorage.getItem('pomodoro-alarm'))
    })
    for (const tab of [a, b]) await tab.waitForSelector('html[data-mode=break]')
    const notes = await Promise.all([a, b].map(tab => tab.evaluate(() => window.notes)))
    assert.equal(notes[0] + notes[1], (index + 1) * 6, 'Exactly one chime per completion')
    assert.equal(await controller.evaluate(() => JSON.parse(localStorage.getItem('pomodoro')).done), index + 1)
  }
  await context.close()
  console.log('One chime and one session across two Pomodoro tabs passed')
}

async function offline(browser, origin) {
  const page = await session(browser, origin, { serviceWorkers: 'allow' })
  const scopes = [
    'start',
    'fit',
    'chess/openings',
    'chess/endgames',
    'chess/tactics',
    'chess/blunders',
    'chess/pawns',
    'books',
    'hope',
    'pomodoro',
    'quotes',
    'code',
    'systemdesign',
    ...READERS.map(reader => reader.route).filter(route => !route.startsWith('books/')),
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
  for (const [path, save, remove] of [
    ['/books/atomic-habits/', 'Save offline', 'Remove offline copy'],
    ['/kannada/', 'Download audio', 'Remove downloaded audio'],
  ]) {
    await open(page, path)
    await page.click('#reader-options')
    await page.getByRole('button', { name: save }).click()
    await page.getByRole('button', { name: remove }).waitFor({ timeout: 30000 })
  }
  // Chrome keeps a removed worker while its page is open. A copy removed and
  // saved again from that page has to be whole.
  await open(page, '/books/atomic-habits/')
  await page.click('#reader-options')
  await page.getByRole('button', { name: 'Remove offline copy' }).click()
  await page.getByRole('button', { name: 'Save offline' }).click()
  await page.getByRole('button', { name: 'Remove offline copy' }).waitFor()
  scopes.push('books/atomic-habits')
  await page.context().setOffline(true)
  // The worker answers /books without its slash, and a book still leads back
  // to the search it was opened from.
  await page.goto('/books?q=atomic')
  await page.click('#compact-list a[href="/books/atomic-habits/"]')
  await page.waitForSelector('.trail a[href="/books/?q=atomic"]')
  for (const scope of scopes) {
    const response = await page.goto('/' + scope + '/')
    assert.ok(response.ok() && response.fromServiceWorker(), scope)
    if (scope === 'kannada') {
      const clip = await page.evaluate(async () => {
        const response = await fetch(document.querySelector('audio').src, { headers: { Range: 'bytes=0-90' } })
        return [response.status, (await response.arrayBuffer()).byteLength]
      })
      assert.deepEqual(clip, [206, 91])
    }
    if (scope === 'books')
      assert.ok(await page.evaluate(async () => (await fetch(document.getElementById('catalog').dataset.chapters)).ok))
    if (['chess/openings', 'chess/tactics', 'chess/blunders'].includes(scope))
      assert.ok(await page.evaluate(async () => (await fetch(document.getElementById('answers').href)).ok))
    if (scope === 'chess/endgames')
      assert.ok(await page.evaluate(async () => (await fetch(document.getElementById('philidor').href)).ok))
    if (scope === 'books/atomic-habits')
      assert.ok(await page.evaluate(() => document.querySelector('link[rel=stylesheet]').sheet !== null))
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

const SEARCH_BUDGET = 400

async function firstSearch(page, path) {
  await open(page, path)
  const metrics = await page.evaluate(() => ({
    elements: document.getElementsByTagName('*').length,
    domReadyMs: Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),
  }))
  await page.click('#search-button')
  const latency = await page.evaluate(
    term => {
      const input = document.querySelector('#find-input')
      input.value = term
      const start = performance.now()
      input.dispatchEvent(new Event('input', { bubbles: true }))
      if (!document.querySelector('#find-results [aria-selected=true]')) throw new Error('No search result for ' + term)
      return Math.round(performance.now() - start)
    },
    path.includes('python') ? 'binary search' : path.includes('kannada') ? 'milk' : 'cache',
  )
  console.log('Mobile viewport, 4x CPU slowdown', path, { ...metrics, firstSearchMs: latency })
  return latency
}

async function profile(page) {
  const client = await page.context().newCDPSession(page)
  await client.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  for (const path of ['/code/python/', '/kannada/', '/systemdesign/mastery/']) {
    // A busy machine can spoil one measurement. Slow code is slow twice.
    let latency = await firstSearch(page, path)
    if (latency >= SEARCH_BUDGET) latency = await firstSearch(page, path)
    assert.ok(latency < SEARCH_BUDGET, path + ' first search took ' + latency + ' ms, twice over its budget')
    await page.keyboard.press('Enter')
    assert.ok(
      await page.evaluate(() => document.activeElement.classList.contains('is-found')),
      path + ' focus after search',
    )
    await page.keyboard.press('Tab')
    assert.ok(
      await page.evaluate(() => !document.activeElement.closest('.trail')),
      path + ' tab returned to breadcrumb',
    )
  }
  await client.detach()
}

const dev = await unstable_dev(undefined, {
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
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] })
  try {
    await portfolio(browser, origin)
    await visualChecks(await session(browser, origin))
    await navigation(await session(browser, origin))
    await interactions(await session(browser, origin, { hasTouch: true }))
    const page = await session(browser, origin)
    await accessibility(browser, origin)
    await wideLayouts(browser, origin)
    await alarms(browser, origin)
    await stability(browser, origin)
    await openings(await session(browser, origin))
    await endgames(await session(browser, origin))
    await tactics(await session(browser, origin))
    await blunders(await session(browser, origin))
    await pawns(await session(browser, origin))
    await library(browser, origin)
    await launchers(page)
    await savedChoices(page)
    await overnight(await session(browser, origin))
    await readerLayouts(page)
    await readers(page)
    await highlights(page)
    await profile(page)
    await page.context().close()
    await offline(browser, origin)
  } finally {
    await browser.close()
  }
  for (const engine of [firefox, webkit]) {
    const other = await engine.launch()
    try {
      await navigation(await session(other, origin))
      console.log(engine.name() + ' navigation, settings, library and bookmarks passed')
    } finally {
      await other.close()
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await dev.stop()
}
