// The Worker's script for /: which design it picks, the cookie that keeps
// it, and the headers it has to send itself. Run with `npm test`.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { DESIGNS as PORTFOLIO } from '../shared/portfolio/designs.js'
import { DESIGNS, HEADERS, KEEP_SECONDS, pick } from './design.js'
import worker from './index.js'

// The Worker's assets binding, answering each page with its path and
// noting what it was asked for.
const assets = () => {
  const asked = []
  return {
    asked,
    fetch: async request => {
      asked.push(request)
      return new Response(new URL(request.url).pathname, {
        headers: { 'Content-Type': 'text/html', 'Cache-Control': 'public, max-age=0, must-revalidate' },
      })
    },
  }
}
const visit = (path, headers = {}) => new Request(`https://souravas.com${path}`, { headers })

test('picks from every portfolio design and no other page', () => {
  assert.deepEqual(
    DESIGNS,
    PORTFOLIO.map(design => design.page),
  )
})

test('keeps the design a cookie names, and picks again for one that is gone', () => {
  assert.equal(
    pick('design=v3', () => 0),
    'v3',
  )
  assert.equal(
    pick('theme=dark; design=v2; other=1', () => 0),
    'v2',
  )
  assert.equal(
    pick('design=v9', () => 0),
    'v1',
  )
  assert.equal(
    pick('undesign=v3', () => 0),
    'v1',
  )
  assert.equal(
    pick(null, () => 0.99),
    DESIGNS.at(-1),
  )
  const seen = new Set(DESIGNS.map((_, i) => pick('', () => i / DESIGNS.length)))
  assert.equal(seen.size, DESIGNS.length)
})

test("answers / with the design's own page and a cookie that keeps it", async () => {
  const env = { ASSETS: assets() }
  const response = await worker.fetch(visit('/?ref=x', { Cookie: 'design=v4' }), env)
  assert.equal(await response.text(), '/v4/')
  assert.equal(new URL(env.ASSETS.asked[0].url).pathname, '/v4/')
  assert.equal(response.headers.get('Content-Type'), 'text/html')
  assert.equal(
    response.headers.get('Set-Cookie'),
    `design=v4; Max-Age=${KEEP_SECONDS}; Path=/; Secure; HttpOnly; SameSite=Lax`,
  )
  for (const [name, value] of Object.entries(HEADERS)) assert.equal(response.headers.get(name), value, name)
})

test("passes the method and the browser's headers on to the page", async () => {
  const env = { ASSETS: assets() }
  await worker.fetch(
    new Request('https://souravas.com/', { method: 'HEAD', headers: { 'If-None-Match': '"abc"' } }),
    env,
  )
  const [asked] = env.ASSETS.asked
  assert.equal(asked.method, 'HEAD')
  assert.equal(asked.headers.get('If-None-Match'), '"abc"')
})

test('a remembered homepage takes precedence and renews only a valid choice', async () => {
  const env = { ASSETS: assets() }
  const response = await worker.fetch(visit('/', { Cookie: 'design=v1; homeDesign=v3' }), env)
  assert.equal(await response.text(), '/v3/')
  assert.match(response.headers.get('Set-Cookie'), /^homeDesign=v3; Max-Age=31536000;/)
  assert.equal(pick('homeDesign=unknown; design=v2'), 'v2')
})

test('leaves any other path to the static files', async () => {
  const env = { ASSETS: assets() }
  const response = await worker.fetch(visit('/v2/'), env)
  assert.equal(await response.text(), '/v2/')
  assert.equal(response.headers.get('Set-Cookie'), null)
})

test('sends the HSTS that public/_headers gives every other response', () => {
  const rules = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8')
  const hsts = /^\/\*\r?\n\s+Strict-Transport-Security:\s*(.+?)\s*$/m.exec(rules)?.[1]
  assert.ok(hsts, 'public/_headers has no HSTS rule for /*')
  assert.equal(HEADERS['Strict-Transport-Security'], hsts)
})
