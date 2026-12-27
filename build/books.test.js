import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createServer } from 'vite'
import { BOOKS, READERS } from './readers.js'
import { escapeHtml } from '../shared/components/page-html.js'

test('dev serves every kind of reader from memory with the normal HTML transforms', async t => {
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
    assert.doesNotMatch(html, /<!--(?:reader|docs|sections|modules|settings|personal-head)-->/)
  }
  // The rest have no HTML file either, and each has a script or notes of its own.
  for (const { route, download, files } of READERS.filter(reader => !reader.route.startsWith('books/'))) {
    const response = await get(route + '/')
    assert.equal(response.status, 200, route)
    const html = await response.text()
    assert.match(html, /<h1 id="page-title">[^<]+<\/h1>/, route)
    assert.match(html, /<section class="sec"/, route)
    assert.doesNotMatch(html, /<!--(?:reader|docs|sections|modules|settings|personal-head)-->/, route)
    if (download) assert.equal(await (await get(download)).text(), readFileSync(files[0], 'utf8'), download)
  }
  // The library's search fetches the chapter names from the address in its page.
  const [, chapters] = /data-chapters="\/([^"]+)"/.exec(await (await get('books/')).text())
  const names = await (await get(chapters)).json()
  assert.deepEqual(
    Object.keys(names),
    BOOKS.map(book => `/${book.route}/`),
  )
  const missing = await get('books/nonexistent-test-book/')
  assert.equal(missing.status, 404)
  await missing.body?.cancel()
})
