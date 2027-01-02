import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

const files = readdirSync('dist', { recursive: true }).map(file => file.replaceAll('\\', '/'))
const reader = /^books\/.+\/index\.html$/
const bookCount = files.filter(path => reader.test(path)).length

// Per-file limits allow new books and courses without raising a site-wide cap.
// The library lists every book, so its limit is a page plus a share for each,
// and so is that of the chapter names its search fetches.
// Text is measured as sent over gzip. Fonts and images are already compressed.
const limits = [
  [/^(?:v\d+\/)?index\.html$/, 18],
  [/^(?:books\/.+|systemdesign\/.+|code\/python|kannada)\/index\.html$/, 280],
  [/^books\/index\.html$/, 16 + bookCount * 0.16],
  [/^assets\/chapters-.+\.json$/, bookCount * 0.35],
  // The chess practice pages bring their lessons, and share the board and the rules of chess.
  [/^assets\/chess\/.+\.js$/, 32],
  [/^assets\/answers-.+\.json$/, 82],
  [/^assets\/philidor-.+\.json$/, 20],
  [/^quotes\/index\.html$/, 72],
  [/\.html$/, 16],
  [/\.js$/, 17],
  [/\.css$/, 12],
  [/\.woff2$/, 68],
  [/\.(?:png|ico|svg|webp|jpe?g)$/, 90],
]
const launchers = new Set()
const books = new Set()
let scripts = 0
let fonts = 0
let images = 0
function budget(name, size, kib) {
  assert.ok(size <= kib * 1024, name + ' is ' + Math.ceil(size / 1024) + ' KiB, over its ' + kib + ' KiB limit')
}
for (const path of files) {
  const limit = limits.find(([pattern]) => pattern.test(path))
  if (!limit) continue
  const data = readFileSync('dist/' + path)
  const size = /\.(?:html|js|css|json)$/.test(path) ? gzipSync(data).length : data.length
  budget(path, size, limit[1])
  if (path.endsWith('.js')) scripts += size
  if (path.endsWith('.woff2')) fonts += size
  if (/\.(?:png|ico|svg|webp|jpe?g)$/.test(path)) images += size
  if (reader.test(path) || /^(?:cloud|invest|ipo)\/index\.html$/.test(path)) {
    const link = /<link\b[^>]*rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"/.exec(data.toString())
    assert.ok(link, 'Missing cacheable stylesheet in ' + path)
    const group = reader.test(path) ? books : launchers
    group.add(link[1])
  }
}
assert.equal(launchers.size, 1, 'Launchers must share a single hashed stylesheet')
assert.ok(readFileSync('dist' + [...launchers][0]).length > 0)
assert.equal(books.size, 1, 'Book readers must share a single hashed stylesheet')
assert.ok(readFileSync('dist' + [...books][0]).length > 0)
budget('All JS (gzip)', scripts, 176)
budget('All fonts', fonts, 340)
budget('All images', images, 380)
console.log('Build budgets passed (bytes)', { scripts, fonts, images })
