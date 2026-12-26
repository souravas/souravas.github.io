import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createServer } from 'vite'
import { BOOKS } from './routes.js'
import { escapeHtml } from '../shared/components/page-html.js'

test('dev serves distinct virtual book entries with the normal HTML transforms', async t => {
  const server = await createServer({
    server: { host: '127.0.0.1', port: 0, open: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => server.close())
  await server.listen()
  const origin = server.resolvedUrls.local[0]
  const get = path => fetch(origin + path, { headers: { accept: 'text/html' } })
  for (const [book, suffix] of [
    [BOOKS[0], '/'],
    [BOOKS.at(-1), '/index.html?test=1'],
  ]) {
    const response = await get(book.route + suffix)
    assert.equal(response.status, 200)
    const html = await response.text()
    assert.ok(html.includes('<title>' + escapeHtml(book.title) + ' · Books</title>'))
    assert.match(html, /\/@vite\/client/)
    assert.match(html, /id="contents"/)
    assert.match(html, /id="settings"/)
    assert.doesNotMatch(html, /<!--(?:docs|book-title|reader-layout|personal-head)-->/)
  }
  const missing = await get('books/nonexistent-test-book/')
  assert.equal(missing.status, 404)
  await missing.body?.cancel()
})
