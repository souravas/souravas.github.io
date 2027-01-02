import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { READERS } from '../../build/readers.js'
import { fillPageNav, pageNav } from './page-nav.js'

const pages = new URL('../../pages/', import.meta.url)
const html = file => readFileSync(new URL(file, pages), 'utf8')

test('the trail starts at Start and keeps its order', () => {
  const nav = pageNav(['start', 'hope', 'books'])
  assert.deepEqual(
    [...nav.matchAll(/href="([^"]+)"/g)].map(m => m[1]),
    ['/start/', '/hope/', '/books/'],
  )
  assert.equal(nav.split('‹').length, 2)
  assert.throws(() => pageNav(['nowhere']), /nowhere/)
})

test('every personal page but Start has one trail, through Hope or Chess for the pages in them', () => {
  const files = readdirSync(pages, { recursive: true })
    .map(file => file.replaceAll('\\', '/'))
    .filter(
      file => file.endsWith('.html') && !file.startsWith('portfolio/') && html(file).includes('<!--theme-head-->'),
    )
  assert.ok(files.length > 12, String(files.length))
  for (const file of files) {
    if (file === 'launchers/start/index.html') continue
    const source = html(file)
    const trails = [...source.matchAll(/<!--page-nav:([\w ]+)-->/g)].map(m => m[1])
    assert.equal(trails.length, 1, file)
    const inHope = file.startsWith('hope/') && file !== 'hope/hub/index.html'
    const inChess = file.startsWith('apps/chess/') && file !== 'apps/chess/index.html'
    assert.equal(trails[0], inHope ? 'start hope' : inChess ? 'start chess' : 'start', file)
    assert.ok(!fillPageNav(source).includes('<!--page-nav'), file)
  }
  // The readers have no file. Each goes back through the hub that lists it.
  for (const { route, page } of READERS) {
    const above = page(() => '# Note')
      .above.map(name => '/' + name + '/')
      .join(' ')
    const hub = route.includes('/') ? ' /' + route.split('/')[0] + '/' : ''
    assert.equal(above, '/start/ /hope/' + hub, route)
  }
})
