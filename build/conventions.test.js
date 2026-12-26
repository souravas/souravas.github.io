import assert from 'node:assert/strict'
import { existsSync, globSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { test } from 'node:test'
import { ICON_VERSION, pageHtml } from '../shared/components/page-html.js'
import { checkPage, cspInlineHashes } from './html.js'

const root = resolve(import.meta.dirname, '..')
const read = file => readFileSync(resolve(root, file), 'utf8')

test('generated pages require a CSP, a single beacon, current icons and personal page noindex', () => {
  const source = '<head><!--personal-head--><!--personal-icons--><script>1</script></head><!--analytics-->'
  const render = s => cspInlineHashes().transformIndexHtml.handler(pageHtml(s))
  const html = render(source)
  checkPage(html, 'example', false)
  assert.throws(
    () => checkPage(html + '<nav id="jump"></nav><h3 id=jump>Jump</h3>', 'example', false),
    /Duplicate id "jump"/,
  )
  checkPage(html + '<p id="jump"></p><code>&lt;p id="jump"&gt;</code>', 'example', false)
  assert.throws(() => checkPage(pageHtml(source), 'example', false), /unsafe-inline/)
  assert.throws(() => checkPage(render(source.replace('<!--personal-head-->', '')), 'example', false), /CSP/)
  assert.throws(() => checkPage(html.replace('noindex', 'index'), 'example', false), /noindex/)
  assert.throws(() => checkPage(html.replace('favicon.ico?v=', 'favicon.ico?v=0'), 'example', false), /favicon/)
  assert.throws(() => checkPage(html + pageHtml('<!--analytics-->'), 'example', false), /beacon/)
  assert.throws(() => checkPage(render(source.replace('<!--analytics-->', '')), 'example', false), /beacon/)
})

test('only pages using external services allow their origins', () => {
  const policy = kind => pageHtml('<!--personal-head' + kind + '-->')
  assert.match(policy(':chess'), /connect-src 'self' https:\/\/api.chess.com https:\/\/lichess.org/)
  assert.match(policy(':chess'), /frame-src https:\/\/lichess.org/)
  assert.match(policy(':fit'), /img-src 'self' https:\/\/i.ytimg.com/)
  assert.match(pageHtml('<!--portfolio-csp-->'), /form-action 'self' https:\/\/formspree.io/)
  assert.doesNotMatch(policy(''), /chess.com|lichess.org|ytimg.com|formspree.io/)
})

test('static icons match the generated pages', () => {
  const manifest = JSON.parse(read('public/manifest.webmanifest'))
  const links = [...read('public/404.html').matchAll(/rel="(?:icon|apple-touch-icon)" href="([^"]+)"/g)]
  assert.ok(links.length && manifest.icons.length)
  for (const url of [...links.map(m => m[1]), ...manifest.icons.map(icon => icon.src)]) {
    assert.ok(url.endsWith('?v=' + ICON_VERSION), url)
    assert.ok(existsSync(resolve(root, 'public' + url.split('?')[0])), url)
  }
})

test('symbols that phones can draw as emoji ask for their text form', () => {
  const found = []
  for (const file of globSync('{pages,shared,public}/**/*.{js,css,html}', { cwd: root })) {
    if (file.endsWith('.test.js')) continue
    const source = read(file).replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|^\s*\/\/.*$/gm, '')
    // Digits, #, * and ©®™ count as emoji too, but only become one when asked.
    // The variation selector FE0E asks for text, however the file writes it.
    for (const [symbol] of source.matchAll(
      /(?![\d#*©®™]|\p{Emoji_Presentation})\p{Emoji}(?!\uFE0E|\\u?FE0E|&#xFE0E;)/gu,
    )) {
      found.push(file + ' ' + symbol)
    }
  }
  assert.deepEqual(found, [])
})

test('local links in repository and page guides resolve, including section links', () => {
  const guides = globSync(['AGENTS.md', 'CLAUDE.md', '{pages,shared,worker}/**/CLAUDE.md'], { cwd: root })
  assert.ok(guides.includes('CLAUDE.md') && guides.some(file => file.startsWith('pages')))
  for (const guide of guides) {
    const source = read(guide).replace(/\x60[^\x60\n]+\x60/g, '')
    for (const [, href] of source.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^https?:/.test(href)) continue
      const [path, id] = href.replace(/[<>]/g, '').split('#')
      const file = path ? resolve(root, dirname(guide), path) : guide
      const label = guide + ' → ' + href
      assert.ok(existsSync(resolve(root, file)), label)
      if (id) {
        const headings = [...read(file).matchAll(/^#+ (.+)$/gm)].map(m =>
          m[1]
            .toLowerCase()
            .replace(/[^\p{L}\d -]/gu, '')
            .replaceAll(' ', '-'),
        )
        assert.ok(headings.includes(id), label)
      }
    }
  }
})
