import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('./opener.js', import.meta.url), 'utf8').replace(/^import .*storage\.js'$/m, '')

function launcher(prerendering = false, confirm = false) {
  const links = ['a', 'b', 'c', 'd'].map(name => {
    const link = new EventTarget()
    link.href = 'https://' + name + '.example.org/'
    link.dataset = {}
    link.prepend = () => {}
    return link
  })
  const retry = new EventTarget()
  const blocked = {
    hidden: true,
    before(button) {
      this.preview = button
    },
    prepend(summary, progress) {
      this.summary = summary
      this.progress = progress
    },
  }
  const document = Object.assign(new EventTarget(), {
    prerendering,
    querySelectorAll: () => links,
    getElementById: id => ({ retry, blocked })[id],
    createElement: () => ({ setAttribute() {}, remove() {} }),
  })
  const attempts = []
  const destinations = []
  let allowed = false
  const window = {
    open(url) {
      attempts.push(url)
      return allowed ? {} : null
    },
  }
  runInNewContext(source, {
    document,
    readJSON: () => ({ confirm }),
    addEventListener() {},
    window,
    URL,
    location: { replace: url => destinations.push(url) },
  })
  return {
    document,
    links,
    attempts,
    destinations,
    retry,
    blocked,
    allow() {
      allowed = true
    },
  }
}

test('a manual launch is excluded from retry, and the first site stays in the original tab', () => {
  const { links, attempts, destinations, retry, blocked, allow } = launcher()
  const [a, b, c, d] = links
  assert.equal(blocked.hidden, false)
  assert.equal(blocked.progress.max, 3)
  assert.equal(blocked.progress.value, 0)
  assert.deepEqual(attempts, [b.href, c.href, d.href])
  assert.deepEqual(destinations, [])
  allow()
  const click = new Event('click', { cancelable: true })
  c.dispatchEvent(click)
  assert.equal(blocked.progress.value, 1)
  assert.equal(click.defaultPrevented, true)
  assert.equal(retry.textContent, 'Open remaining tabs (2)')
  retry.dispatchEvent(new Event('click'))
  assert.deepEqual(attempts.slice(3), [c.href, b.href, d.href])
  assert.deepEqual(destinations, [a.href])
})

test('prerendering opens nothing until activation, then launches once', () => {
  const { document, links, attempts, destinations, allow } = launcher(true)
  assert.deepEqual(attempts, [])
  assert.deepEqual(destinations, [])
  allow()
  document.dispatchEvent(new Event('prerenderingchange'))
  document.dispatchEvent(new Event('prerenderingchange'))
  assert.deepEqual(
    attempts,
    links.slice(1).map(link => link.href),
  )
  assert.deepEqual(destinations, [links[0].href])
})

test('one site opened from the preview is no blocked launch, and leaves the rest to its button', () => {
  const { blocked, allow, attempts, destinations, links } = launcher(false, true)
  allow()
  links[2].dispatchEvent(new Event('click', { cancelable: true }))
  assert.deepEqual(attempts, [links[2].href])
  assert.equal(blocked.hidden, true)
  assert.equal(blocked.preview.textContent, 'Open 3 sites')
  assert.deepEqual(destinations, [])
  blocked.preview.onclick()
  assert.deepEqual(attempts.slice(1), [links[1].href, links[3].href])
  assert.deepEqual(destinations, [links[0].href])
})

test('a site blocked from the preview says so', () => {
  const { blocked, links } = launcher(false, true)
  links[1].dispatchEvent(new Event('click', { cancelable: true }))
  assert.equal(blocked.hidden, false)
  assert.equal(blocked.progress.value, 0)
})

test('confirmation waits for an explicit click before launching tabs', () => {
  const { blocked, allow, attempts, destinations, links } = launcher(false, true)
  assert.equal(attempts.length, 0)
  assert.equal(blocked.preview.textContent, 'Open 4 sites')
  allow()
  blocked.preview.onclick()
  assert.equal(attempts.length, 3)
  assert.deepEqual(destinations, [links[0].href])
})
