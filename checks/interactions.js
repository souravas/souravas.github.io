import assert from 'node:assert/strict'

// These checks exercise browser behavior shared by Blink, Gecko and WebKit.
export async function navigation(page) {
  await page.goto('/')
  await page.click('.design-trigger')
  await page.locator('#design-menu a').nth(1).click()
  await page.waitForURL(url => url.pathname === '/v2/')
  await page.goto('/hope/')
  await page.keyboard.press('Control+k')
  const field = page.locator('.page-finder input')
  // The build counts the tabs in each launcher's own list.
  await field.fill('cloud')
  assert.match(await page.locator('.page-finder [role=option]').innerText(), /^Cloud · [1-9]\d* tabs$/)
  await field.fill('Books')
  await field.press('Enter')
  await page.waitForURL('**/books/')
  await page.click('#open-settings')
  await page.fill('.theme-filter', 'no theme called this')
  assert.equal(await page.locator('.theme:visible').count(), 0)
  await page.fill('.theme-filter', 'paper')
  assert.ok(await page.locator('[data-palette=paper]').isVisible())
  await page.keyboard.press('Escape')
  await page.waitForSelector('#settings', { state: 'hidden' })
  // A search ends with the sheet. Then the arrow keys reach every theme of a
  // family in turn, so choosing one must not move it.
  await page.click('#open-settings')
  assert.equal(await page.inputValue('.theme-filter'), '')
  const family = page.locator('.theme-list details:not([hidden])').first()
  await family.locator('summary').click()
  const themes = await family.locator('input').evaluateAll(inputs => inputs.map(input => input.value))
  assert.ok(themes.length > 3)
  await family.locator('input').first().click()
  // Safari leaves a clicked radio button without focus.
  await family.locator('input').first().focus()
  const chosen = () => page.evaluate(() => document.activeElement.value)
  const visited = [await chosen()]
  while (visited.length < themes.length) {
    await page.keyboard.press('ArrowDown')
    visited.push(await chosen())
  }
  assert.deepEqual(visited, themes)
  await page.keyboard.press('Escape')
  await page.waitForSelector('#settings', { state: 'hidden' })
  // The library's own / key leaves the page finder alone.
  await page.keyboard.press('Control+k')
  await page.keyboard.press('/')
  assert.equal(await field.inputValue(), '/')
  await page.keyboard.press('Escape')
  await page.waitForSelector('.page-finder', { state: 'hidden' })
  await page.fill('#query', 'atomic habits')
  const book = page.locator('#compact-list .book:has(a[href="/books/atomic-habits/"]):visible').first()
  await book.locator('.queue-toggle').click()
  await page.click('#queue')
  await page.locator('.collection a[href="/books/atomic-habits/"]').click()
  await page.waitForURL('**/books/atomic-habits/')
  const crumb = page.locator('.trail a[href^="/books/"]')
  assert.match(await crumb.getAttribute('href'), /q=atomic/)
  await page.click('#reader-options')
  await page.click('#pin-place')
  await page.keyboard.press('Escape')
  await crumb.click()
  await page.waitForSelector('#query')
  assert.equal(await page.inputValue('#query'), 'atomic habits')
  await page.click('#marks')
  await page.locator('.collection a[href^="/books/atomic-habits/#"]').first().waitFor()
  await page.keyboard.press('Escape')
  await page.goto('/start/')
  await page.keyboard.press('/')
  assert.match(await page.locator('[role=option]').first().innerText(), /^Recent/)
  await page.fill('#q', 'ai')
  assert.match(await page.locator('[role=option]').first().innerText(), /2 tabs/)
  await page.fill('#q', 'invest')
  assert.match(await page.locator('[role=option]').first().innerText(), /4 tabs/)
  await page.fill('#q', 'cloud')
  assert.match(await page.locator('[role=option]').first().innerText(), /5 tabs/)
  await page.context().close()
}

export async function interactions(page) {
  await page.goto('/hope/')
  await page.locator('.pin').nth(2).tap()
  await page.reload()
  assert.equal(await page.locator('.resources h2').first().textContent(), 'System Design')
  await page.tap('#open-settings')
  await page.locator('label:has([name=textSize])').last().tap()
  await page.keyboard.press('Escape')
  await page.keyboard.press('?')
  await page.waitForSelector('.page-finder details[open]')
  await page.keyboard.press('Escape')
  await page.goto('/code/python/')
  assert.ok(
    await page.evaluate(
      () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--text-size')) > 1,
    ),
  )
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
  await page.tap('#cover')
  const reveal = page.locator('.reveal:visible').first()
  await reveal.press('Enter')
  assert.equal(await reveal.getAttribute('aria-pressed'), 'true')
  await page.tap('#cover')
  await page.locator('[aria-label="Expand code"]:visible').first().tap()
  await page.waitForSelector('.code-viewer pre')
  await page.keyboard.press('Escape')
  await page.goto('/systemdesign/mastery/')
  await page.locator('.diagram .expand').first().tap()
  await page.waitForSelector('.diagram-modal[open] svg')
  await page.keyboard.press('+')
  await page.keyboard.press('Escape')
  await page.waitForSelector('.diagram-modal svg', { state: 'detached' })
  // Double-click enlarges every diagram, the small ones too, and then fits it again.
  const stuck = await page.evaluate(async () => {
    const modal = document.querySelector('.diagram-modal')
    const view = modal.querySelector('.diagram-view')
    const width = () => view.firstElementChild.getBoundingClientRect().width
    const failed = []
    for (const button of document.querySelectorAll('.diagram .expand')) {
      button.click()
      const widths = [width()]
      for (let i = 0; i < 2; i++) {
        view.dispatchEvent(new MouseEvent('dblclick'))
        widths.push(width())
      }
      if (widths[1] < widths[0] * 1.2 || widths[2] >= widths[1]) failed.push([button.closest('.diagram').id, ...widths])
      const closed = new Promise(resolve => modal.addEventListener('close', resolve, { once: true }))
      modal.close()
      await closed
    }
    return failed
  })
  assert.deepEqual(stuck, [], 'Double-click must zoom every diagram')
  await page.goto('/quotes/')
  const quote = await page.innerText('#quote-text')
  await page.tap('#save')
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: text => {
          window.copied = text
        },
      },
    }),
  )
  await page.tap('#more-actions')
  await page.tap('#copy-link')
  const url = await page.evaluate(() => window.copied)
  assert.match(url, /\/quotes\/#quote-/)
  await page.goto(url)
  await page.waitForSelector('#results li')
  assert.ok((await page.innerText('#results')).includes(quote))
  await page.tap('a[href="#favorites"]')
  await page.selectOption('#favorite-sort', 'author')
  assert.equal(await page.locator('#results li').count(), 1)
  await page.goto('/downloads/#edit')
  await page.fill('#urls', 'https://a.example.invalid\nhttps://a.example.invalid/')
  assert.ok(await page.isDisabled('#export'))
  await page.fill('#urls', 'https://a.example.invalid/\nhttps://b.example.invalid/')
  const downloaded = page.waitForEvent('download')
  await page.click('#export')
  const file = await downloaded
  await page.fill('#urls', '')
  await page.setInputFiles('#import', await file.path())
  await page.waitForFunction(() => document.querySelector('#urls').value.includes('b.example.invalid'))
  await file.delete()
  // An import that says Save keeps the sites must be one that Save accepts.
  await page.setInputFiles('#import', {
    name: 'bookmarks.html',
    mimeType: 'text/html',
    buffer: Buffer.from(
      '<DL><DT><H3>Downloads</H3><DL>' +
        ['a', 'b', 'a'].map(name => `<DT><A HREF="https://${name}.example.invalid/">${name}</A>`).join('') +
        '</DL></DL>',
    ),
  })
  await page.waitForFunction(() => /^Found 2 sites.*1 duplicate/.test(document.querySelector('#status').textContent))
  await page.click('#edit button[type=submit]')
  assert.match(await page.innerText('#status'), /^Saved 2 sites/)
  await page.goto('/pomodoro/')
  await page.click('#open-settings')
  await page.click('label:has(input[value=letters])')
  assert.match(await page.innerText('.sheet .keys'), /^S starts and pauses\. E adds/)
  assert.match(await page.getAttribute('#go', 'title'), /\(S\)$/)
  await page.keyboard.press('Escape')
  await page.keyboard.press('s')
  await page.waitForSelector('html[data-phase=running]')
  await page.keyboard.press('s')
  await page.waitForSelector('html[data-phase=paused]')
  // Exercise the separate-window fallback even on a browser with native PiP.
  await page.evaluate(() => Object.defineProperty(window, 'documentPictureInPicture', { value: null }))
  await page.click('#open-settings')
  const opened = page.waitForEvent('popup')
  await page.click('#mini-timer')
  const popup = await opened
  await popup.locator('button').first().click()
  await page.waitForSelector('html[data-phase=running]')
  await popup.close()
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('Storage full', 'QuotaExceededError')
    }
  })
  // What a page records by itself fails quietly.
  for (const path of [
    '/hope/',
    '/books/',
    '/books/atomic-habits/',
    '/quotes/',
    '/chess/',
    '/chess/openings/',
    '/chess/endgames/',
    '/chess/tactics/',
    '/chess/blunders/',
    '/chess/pawns/',
    '/pomodoro/',
    '/fit/',
  ]) {
    await page.goto(path)
    await page.evaluate(() => scrollTo(0, 900))
    await page.waitForTimeout(700)
    assert.equal(await page.locator('#site-notice').count(), 0, path + ' must not warn before a change')
  }
  await page.check('input[name=warmup]')
  await page.waitForSelector('#site-notice[data-important]')
  assert.equal(await page.innerText('#workout-saved'), 'Unsaved')
  assert.ok(await page.isChecked('input[name=warmup]'))
  await page.click('#site-notice button')
  await page.uncheck('input[name=warmup]')
  assert.equal(await page.locator('#site-notice').count(), 0, 'A dismissed warning must stay away')
  await page.context().close()
  console.log('Touch, large text, keyboard, quotes, bookmarks export, floating timer and storage failures passed')
}

// Compare decoded pixels. A composited layer may round an edge differently
// after a popover closes even when the element has the exact same dimensions.
async function changedPixels(page, before, after) {
  if (before.equals(after)) return 0
  return page.evaluate(
    async images => {
      const [a, b] = await Promise.all(
        images.map(data =>
          createImageBitmap(new Blob([Uint8Array.from(atob(data), c => c.charCodeAt(0))], { type: 'image/png' })),
        ),
      )
      if (a.width !== b.width || a.height !== b.height) return 1
      const canvas = document.createElement('canvas')
      canvas.width = a.width
      canvas.height = a.height
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      function pixels(image) {
        ctx.clearRect(0, 0, a.width, a.height)
        ctx.drawImage(image, 0, 0)
        return ctx.getImageData(0, 0, a.width, a.height).data
      }
      const x = pixels(a),
        y = pixels(b)
      let changed = 0
      for (let i = 0; i < x.length; i += 4)
        if (Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2]) > 30) changed++
      return changed / (a.width * a.height)
    },
    [before, after].map(image => image.toString('base64')),
  )
}

// Compare pixels in the same browser session, avoiding OS font and clock differences.
// Opening, then dismissing the menu should restore the complete masthead.
export async function visualChecks(page) {
  for (const version of [1, 2, 3, 4]) {
    await page.goto('/v' + version + '/')
    await page.evaluate(() => document.fonts.ready)
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 768 })
      const header = page.locator('header').first()
      const capture = async () => {
        await page.mouse.move(0, 720)
        await page.evaluate(() => document.activeElement.blur())
        return header.screenshot({ animations: 'disabled' })
      }
      const before = await capture()
      const issues = await header.evaluate(header => {
        const links = [...header.querySelectorAll('a,button')].filter(el => el.offsetWidth && el.offsetHeight)
        return links
          .filter((el, i) => {
            const a = el.getBoundingClientRect()
            return (
              a.left < -1 ||
              a.right > innerWidth + 1 ||
              links.slice(i + 1).some(other => {
                const b = other.getBoundingClientRect()
                return (
                  Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3 &&
                  Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3
                )
              })
            )
          })
          .map(el => el.outerHTML.slice(0, 90))
      })
      assert.deepEqual(issues, [], page.url() + ' ' + width + 'px ' + issues)
      await page.click('.design-trigger')
      const menu = await page.locator('#design-menu').boundingBox()
      assert.ok(menu.x >= 8 && menu.x + menu.width <= width - 8, 'Design menu must fit at ' + width)
      await page.keyboard.press('Escape')
      const difference = await changedPixels(page, before, await capture())
      assert.ok(
        difference < 0.001,
        'Header changed after menu closed, v' + version + ' at ' + width + 'px by ' + difference,
      )
    }
  }
  await page.context().close()
  console.log('Header screenshots and control bounds passed across 20 layouts')
}
