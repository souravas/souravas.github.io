import { defineConfig } from 'vite'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { renderNote } from './pages/hope/kannada/render.js'
import { fillPageNav } from './shared/components/page-nav.js'
import { readerTemplate } from './shared/reader/template.js'
import { DOCS as CODE_DOCS, renderDocs } from './pages/hope/code/render.js'
import { escapeHtml, noteTime, renderNotebook } from './shared/reader/markdown.js'
import { COURSES, renderCourseList, renderSystem } from './pages/hope/systemdesign/render.js'
import { byline, findBooks, readMetadata, recentlyAdded, renderShelf } from './pages/hope/books/shelf.js'
import { renderQuotes } from './pages/hope/quotes/render.js'
import { DESIGNS } from './shared/portfolio/designs.js'
import { fillPage, renderPortfolio } from './shared/portfolio/render.js'
import { designCookie, pick } from './worker/design.js'

const SITE_ORIGIN = 'https://souravas.com'

// The book summaries, each a folder in its category's folder under
// pages/hope/books/ (see shelf.js). Read when the config loads, so a
// new book needs the dev server restarted.
const BOOKS_DIR = fileURLToPath(new URL('./pages/hope/books/', import.meta.url))
const BOOKS = findBooks(BOOKS_DIR)

// Public route (without slashes at the ends) to source directory. The
// same map supplies Vite's inputs, local routing and the build output paths.
const PAGES = new Map(Object.entries({
  v1: 'pages/portfolio/v1',
  v2: 'pages/portfolio/v2',
  v3: 'pages/portfolio/v3',
  v4: 'pages/portfolio/v4',
  chess: 'pages/apps/chess',
  fit: 'pages/apps/fit',
  pomodoro: 'pages/apps/pomodoro',
  hope: 'pages/hope/hub',
  books: 'pages/hope/books',
  ...Object.fromEntries(BOOKS.map(({ route, dir }) => [route, dir])),
  code: 'pages/hope/code',
  'code/python': 'pages/hope/code/python',
  courses: 'pages/hope/courses',
  kannada: 'pages/hope/kannada',
  quotes: 'pages/hope/quotes',
  systemdesign: 'pages/hope/systemdesign',
  ...Object.fromEntries(COURSES.map(({ path }) => [path, `pages/hope/${path}`])),
  cloud: 'pages/launchers/cloud',
  downloads: 'pages/launchers/downloads',
  invest: 'pages/launchers/invest',
  ipo: 'pages/launchers/ipo',
  start: 'pages/launchers/start',
}))
const pageSource = (route, file = 'index.html') => `${PAGES.get(route)}/${file}`

// public/'s redirect stubs (cv.html, resume.html), which Cloudflare also
// serves without the .html.
const STUBS = ['cv', 'resume']

// public/_redirects, which Cloudflare applies in production, for the
// local servers: each rule's from (a trailing * matches the rest of the
// path, handed to :splat), to and status.
const REDIRECTS = readFileSync(new URL('./public/_redirects', import.meta.url), 'utf8')
  .split('\n')
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith('#'))
  .map((line) => {
    const [from, to, status = '302'] = line.split(/\s+/)
    return { from, to, status: Number(status) }
  })
const redirectOf = (path) => {
  for (const { from, to, status } of REDIRECTS) {
    if (from === path) return { to, status }
    if (from.endsWith('*') && path.startsWith(from.slice(0, -1))) {
      return { to: to.replace(':splat', path.slice(from.length - 1)), status }
    }
  }
}

// Only / is listed. The design versions (/v1/–/v4/) show the same
// résumé, so each names / as its canonical rather than competing with
// it in search. Redirect stubs (/cv, /resume) are meta-refresh pages to
// the PDF and would just be deindexed, and the personal pages (/start/
// and the rest: every page but the portfolio) are noindex.
const SITEMAP_URLS = [
  { loc: '/', changefreq: 'monthly', priority: '1.0' },
]

// Contact for security.txt, the file emitted by the security-txt plugin.
const SECURITY_CONTACT = 'mailto:hello.souravas@gmail.com'

// The career began at Pelatro in June 2019; the pages count whole years
// from it (see the build-stamps plugin).
const CAREER_START = { year: 2019, month: 6 }
const NUMBER_WORDS = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty',
]
const ORDINAL_WORDS = [
  'zeroth', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth',
  'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth',
]
const capitalize = (s) => s[0].toUpperCase() + s.slice(1)

// Inline the built stylesheet into <head> in place of its <link>, removing
// the one render-blocking request. Must run before csp-inline-hashes so the
// resulting <style> body gets a style-src hash. Pages whose CSS is the same
// (the ones that only import shared/openers/opener.css: /cloud, /invest and /ipo)
// share one emitted file, so the inlined files leave the bundle only after
// every page is written (generateBundle, order 'post', runs after Vite's
// HTML plugin has called this for each page).
const inlineCss = () => {
  const inlined = new Set()
  return {
    name: 'inline-css',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const bundle = ctx.bundle
        if (!bundle) return html
        let out = html
        for (const [name, asset] of Object.entries(bundle)) {
          if (asset.type !== 'asset' || !name.endsWith('.css')) continue
          const href = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          const link = new RegExp(`<link\\b[^>]*\\bhref="/${href}"[^>]*>`)
          if (!link.test(out)) continue
          const css = typeof asset.source === 'string' ? asset.source : Buffer.from(asset.source).toString()
          out = out.replace(link, `<style>${css.trim()}</style>`)
          inlined.add(name)
        }
        return out
      },
    },
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        for (const name of inlined) delete bundle[name]
        inlined.clear()
      },
    },
  }
}

// Tighten the CSP meta tag at build time:
//   - script-src: replace 'unsafe-inline' with SHA-256 hashes of each inline <script>
//   - style-src:  replace 'unsafe-inline' with SHA-256 hashes of each inline <style>
//                 (the stylesheet inlined by inline-css; CSSOM mutations via
//                 element.style.X aren't governed by style-src)
// Dev keeps 'unsafe-inline' on both so Vite's HMR client and injected
// style tags continue to work. A built page whose CSP still allows
// 'unsafe-inline' fails the build: a source CSP that doesn't start with
// the exact prefix replaced below, or a page with no inline script left
// carrying `script-src 'self' 'unsafe-inline'`, would otherwise ship it.
const cspInlineHashes = () => ({
  name: 'csp-inline-hashes',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html, ctx) {
      const hashAll = (re) => {
        const hashes = new Set()
        let m
        while ((m = re.exec(html)) !== null) {
          const digest = createHash('sha256').update(m[1], 'utf8').digest('base64')
          hashes.add(`'sha256-${digest}'`)
        }
        return [...hashes]
      }
      const scripts = hashAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/gi)
      const styles = hashAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)
      let out = html
      if (scripts.length > 0) {
        out = out.replace(/script-src 'self' 'unsafe-inline'/, `script-src 'self' ${scripts.join(' ')}`)
      }
      out = out.replace(
        /style-src 'self' 'unsafe-inline'/,
        styles.length > 0 ? `style-src 'self' ${styles.join(' ')}` : "style-src 'self'",
      )
      // Only the CSP itself: a page's text may quote the keyword (/quotes does).
      const csp = out.match(/http-equiv="Content-Security-Policy"\s+content="([^"]*)"/i)
      if (csp?.[1].includes("'unsafe-inline'")) {
        throw new Error(`csp-inline-hashes: ${ctx.filename} still allows 'unsafe-inline': ${csp[1]}`)
      }
      return out
    },
  },
})

// / is a portfolio design picked at random and kept by a cookie, as the
// Worker's script (worker/) answers it in production; the build has no
// page of its own there.
const htmlRoutes = () => {
  const rewrite = (dev) => (req, res, next) => {
    const path = req.url.split('?', 1)[0]
    const query = req.url.slice(path.length)
    const redirect = redirectOf(path)
    if (redirect) {
      res.writeHead(redirect.status, { Location: `${redirect.to}${query}` })
      res.end()
      return
    }
    const bare = path.replace(/\/$/, '').slice(1)
    let route = bare.replace(/\/index\.html$/, '')
    if (path === '/') {
      route = pick(req.headers.cookie)
      res.setHeader('Set-Cookie', designCookie(route))
      res.setHeader('Cache-Control', 'no-cache')
    }
    if (PAGES.has(route)) req.url = `/${dev ? pageSource(route) : `${route}/index.html`}${query}`
    if (STUBS.includes(bare)) req.url = `/${bare}.html${query}`
    next()
  }
  return {
    name: 'html-routes',
    configureServer(server) {
      server.middlewares.use(rewrite(true))
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite(false))
    },
    generateBundle: {
      // Vite emits HTML at its source path. Move the finished HTML assets
      // after Vite has rewritten their asset URLs and all transforms have run.
      order: 'post',
      handler(_options, bundle) {
        for (const route of PAGES.keys()) {
          const source = pageSource(route)
          const page = bundle[source]
          if (!page || page.type !== 'asset') throw new Error(`[html-routes] Missing built HTML for /${route}/`)
          const fileName = `${route}/index.html`
          this.emitFile({ type: 'asset', fileName, source: page.source })
          delete bundle[source]
        }
      },
    },
  }
}

const sitemap = () => ({
  name: 'sitemap',
  apply: 'build',
  generateBundle() {
    const today = new Date().toISOString().slice(0, 10)
    const body = SITEMAP_URLS.map(
      ({ loc, changefreq, priority }) =>
        `  <url>\n    <loc>${SITE_ORIGIN}${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`,
    ).join('\n')
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: xml })
  },
})

// security.txt (RFC 9116) must carry an Expires date, which the RFC wants
// less than a year out. Each build moves it 364 days on, and the monthly
// rebuild (.github/workflows/rebuild.yml) keeps it there without a push.
const securityTxt = () => ({
  name: 'security-txt',
  apply: 'build',
  generateBundle() {
    const expires = new Date(Date.now() + 364 * 24 * 60 * 60 * 1000)
    const txt = [
      `Contact: ${SECURITY_CONTACT}`,
      `Expires: ${expires.toISOString().slice(0, 10)}T00:00:00Z`,
      'Preferred-Languages: en',
      `Canonical: ${SITE_ORIGIN}/.well-known/security.txt`,
    ].join('\n')
    this.emitFile({ type: 'asset', fileName: '.well-known/security.txt', source: `${txt}\n` })
  },
})

// Fill in the date-dependent tokens in each page. It runs in dev too, so
// no token ever shows on screen, and the monthly rebuild rolls the values
// over without a push. The years count whole years; the year of service
// is the one in progress, one more (seven years done, so the eighth):
//   __BUILD_DATE__                 ISO timestamp, the portfolio's dateModified
//   __BUILD_YEAR__                 four-digit year, the footer's no-JS fallback
//   __YEARS__                      whole years since CAREER_START: 7
//   __YEARS_00__                   the same, two digits: 07
//   __YEARS_WORD__                 seven
//   __YEARS_WORD_CAP__             Seven
//   __SERVICE_YEAR_00__            the year of service in progress: 08
//   __SERVICE_YEAR_ORDINAL_CAP__   Eighth
const buildStamps = () => ({
  name: 'build-stamps',
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      const now = new Date()
      const months = (now.getUTCFullYear() - CAREER_START.year) * 12 + now.getUTCMonth() + 1 - CAREER_START.month
      const years = Math.floor(months / 12)
      const word = NUMBER_WORDS[years] ?? String(years)
      const service = years + 1
      const ordinal = ORDINAL_WORDS[service] ?? `${service}th`
      return html
        .replaceAll('__BUILD_DATE__', now.toISOString())
        .replaceAll('__BUILD_YEAR__', String(now.getUTCFullYear()))
        .replaceAll('__SERVICE_YEAR_ORDINAL_CAP__', capitalize(ordinal))
        .replaceAll('__SERVICE_YEAR_00__', String(service).padStart(2, '0'))
        .replaceAll('__YEARS_WORD_CAP__', capitalize(word))
        .replaceAll('__YEARS_WORD__', word)
        .replaceAll('__YEARS_00__', String(years).padStart(2, '0'))
        .replaceAll('__YEARS__', String(years))
    },
  },
})

// What a Markdown plugin finds wrong with its page: a link the renderer
// could not place, or one that lands on no id, as after a heading is
// renamed; for /quotes, a quote out of format. Dev only warns, so the page keeps reloading while a document
// is being edited. A build stops, or CI would deploy the dead link.
const problems = (name) => {
  let logger = console
  let strict = false
  const found = []
  const warn = (message) => {
    found.push(message)
    logger.warn(`[${name}] ${message}`)
  }
  return {
    warn,
    configure(config) {
      logger = config.logger
      strict = config.command === 'build'
    },
    // Every #link in the finished page has to land on an id.
    checkLinks(html) {
      const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))
      const missing = new Set([...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]).filter((id) => !ids.has(id)))
      for (const id of missing) warn(`#${id} links to nothing`)
    },
    // Called once the page is rendered and checked.
    settle() {
      const all = found.splice(0)
      if (strict && all.length) throw new Error(`[${name}] ${all.join('; ')}`)
    },
  }
}

// The Kannada page's content lives in its note.md. Its renderer turns
// it into HTML at index.html's <!--note--> marker, and into the
// Lessons sheet's grid at <!--lessons-->, in dev as well as the build;
// dev reloads the page when the note changes. Every in-page link has to
// land on an id, so a renamed heading warns in dev and fails the build.
const KANNADA_NOTE = pageSource('kannada', 'note.md')

// The quizzes' cards, built from the note's tables, go in a file of their
// own (/kannada/cards.<hash>.json, named in the page's <!--cards--> meta)
// so the page stays light; main.js fetches it once the page is idle. The
// hash changes with the cards, so a cached page never meets new cards.

const kannadaNote = () => {
  let root = process.cwd()
  let cards = null
  const found = problems('kannada-note')
  const { warn } = found
  const render = () => {
    const note = renderNote(readFileSync(resolve(root, KANNADA_NOTE), 'utf8'), { warn })
    const json = JSON.stringify(note.cards)
    const hash = createHash('sha1').update(json).digest('hex').slice(0, 8)
    cards = { fileName: `kannada/cards.${hash}.json`, source: json }
    return note
  }
  return {
    name: 'kannada-note',
    configResolved(config) {
      root = config.root
      found.configure(config)
    },
    configureServer(server) {
      const note = resolve(root, KANNADA_NOTE)
      server.watcher.add(note)
      server.watcher.on('change', (file) => {
        if (resolve(file) === note) server.ws.send({ type: 'full-reload' })
      })
      // Dev serves the cards of the note as it is now, whatever the hash.
      server.middlewares.use((req, res, next) => {
        const path = req.url.split('?')[0]
        if (!/^\/kannada\/cards\.[0-9a-f]+\.json$/.test(path)) return next()
        render()
        res.setHeader('Content-Type', 'application/json')
        res.end(cards.source)
      })
    },
    generateBundle() {
      if (cards) this.emitFile({ type: 'asset', fileName: cards.fileName, source: cards.source })
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        if (!html.includes('<!--note-->')) return html
        const note = render()
        const out = html
          .replace('<!--note-->', () => note.html)
          .replace('<!--lessons-->', () => note.jump)
          .replace('<!--cards-->', () => `<meta name="cards" content="/${cards.fileName}" />`)
        found.checkLinks(out)
        found.settle()
        return out
      },
    },
  }
}

// The reference readers refresh on Markdown edits and check their generated anchor links.
function watchReferences(server, files) {
  const watched = new Set(files)
  for (const file of watched) server.watcher.add(file)
  server.watcher.on('change', (file) => {
    if (watched.has(resolve(file))) server.ws.send({ type: 'full-reload' })
  })
}

// Vite needs the template early to find scripts and styles. Insert the long
// chapters and inline SVGs after its HTML parser, before CSP and minification.
// Generated content must use final URLs, since Vite won't rewrite them here.
function readerContent(name, render) {
  return {
    name: `${name}-content`,
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        return render(html, resolve(ctx.filename))
      },
    },
  }
}

function fillReference(html, docs, found) {
  for (const marker of docs.contents == null ? ['docs', 'sections'] : ['docs', 'sections', 'modules']) {
    if (!html.includes(`<!--${marker}-->`)) throw new Error(`Missing reader marker <!--${marker}-->`)
  }
  const out = html
    .replace('<!--docs-->', () => docs.html)
    .replace('<!--sections-->', () => docs.sections)
    .replace('<!--modules-->', () => docs.contents)
  found.checkLinks(out)
  found.settle()
  return out
}

// Render Markdown into a reference page and its navigation. The documents
// live in the folder of the hub that links to the reference (/code, for
// /code/python), whose <!--reference-time--> gets their reading time.
const referenceDocs = (hub, page, files, render) => {
  let root = process.cwd()
  const name = `${hub}-docs`
  const found = problems(name)
  const { warn } = found
  const path = (file) => resolve(root, pageSource(hub, file))
  const read = () => Object.fromEntries(files.map((file) => [file, readFileSync(path(file), 'utf8')]))
  return {
    name,
    configResolved(config) {
      root = config.root
      found.configure(config)
    },
    configureServer(server) {
      watchReferences(server, files.map(path))
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const file = resolve(ctx.filename)
        if (file === path('index.html')) {
          return html.replace('<!--reference-time-->', () => noteTime(Object.values(read()).join('\n\n')))
        }
        if (file !== resolve(root, pageSource(page))) return html
        return fillReference(html, render(read(), { warn }), found)
      },
    },
  }
}

// Fill the /systemdesign hub and its four reader entries. This runs before
// theme-head, so that plugin also sees the marker in the shared reader.
const systemdesignDocs = () => {
  const name = 'systemdesign-docs'
  const found = problems(name)
  const template = pageSource('systemdesign', 'reader.html')
  const sourceFile = (course) => pageSource('systemdesign', course.file)
  const sourceAsset = (course) => `${course.path}/note.md`
  let root
  let build
  let readers
  const templates = {
    name,
    configResolved(config) {
      root = config.root
      build = config.command === 'build'
      readers = new Map(COURSES.map((course) => [resolve(root, pageSource(course.path)), course]))
      found.configure(config)
    },
    configureServer(server) {
      watchReferences(server, [template, ...COURSES.map(sourceFile)].map((file) => resolve(root, file)))
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const file = resolve(ctx.filename)
        if (file === resolve(root, pageSource('systemdesign'))) {
          return html.replace('<!--courses-->', () => renderCourseList((course) => noteTime(readFileSync(resolve(root, sourceFile(course)), 'utf8'))))
        }
        const course = readers.get(file)
        if (!course) return html

        const markdown = sourceFile(course)
        const sourceUrl = build ? sourceAsset(course) : markdown.split('/').map(encodeURIComponent).join('/')
        return readFileSync(resolve(root, template), 'utf8')
          .replaceAll('<!--course-title-->', () => escapeHtml(course.title))
          .replace('<!--course-description-->', () => escapeHtml(course.description))
          .replace('<!--course-source-->', () => `/${sourceUrl}`)
      },
    },
    generateBundle() {
      for (const course of COURSES) {
        this.emitFile({ type: 'asset', fileName: sourceAsset(course), source: readFileSync(resolve(root, sourceFile(course))) })
      }
    },
  }
  const content = readerContent(name, (html, file) => {
    const course = readers.get(file)
    if (!course) return html
    const markdown = sourceFile(course)
    const source = readFileSync(resolve(root, markdown), 'utf8')
    const reader = html.replace('<!--course-time-->', () => noteTime(source))
    return fillReference(reader, renderSystem(source, { file: markdown, warn: found.warn }), found)
  })
  return [templates, content]
}

// /quotes keeps its collection in note.md. Its renderer reads
// it into a JSON block at index.html's <!--quotes--> marker, with
// today.js inlined after it to put the day's quote on the page
// before first paint; the section picker's choices go at <!--sections-->
// and the number of quotes at each <!--count-->. In dev as well as the
// build, and dev reloads the page when either file changes. A slip in
// the note's format warns in dev and fails the build.
const QUOTES_NOTE = pageSource('quotes', 'note.md')
const QUOTES_TODAY = pageSource('quotes', 'today.js')

const quotesNote = () => {
  let root = process.cwd()
  const found = problems('quotes-note')
  return {
    name: 'quotes-note',
    configResolved(config) {
      root = config.root
      found.configure(config)
    },
    configureServer(server) {
      const watched = new Set([QUOTES_NOTE, QUOTES_TODAY].map((file) => resolve(root, file)))
      for (const file of watched) server.watcher.add(file)
      server.watcher.on('change', (file) => {
        if (watched.has(resolve(file))) server.ws.send({ type: 'full-reload' })
      })
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        if (!html.includes('<!--quotes-->')) return html
        const note = renderQuotes(readFileSync(resolve(root, QUOTES_NOTE), 'utf8'), { warn: found.warn })
        const today = readFileSync(resolve(root, QUOTES_TODAY), 'utf8').replaceAll('\r\n', '\n')
        const out = html
          .replace('<!--sections-->', () => note.options)
          .replaceAll('<!--count-->', () => String(note.quotes.length))
          .replace('<!--quotes-->', () => `<script type="application/json" id="quotes-data">${note.json}</script><script>${today}</script>`)
        found.settle()
        return out
      },
    },
  }
}

// /books and its book pages. Each book page renders its note.md into
// book.html, the template they share (the book's own index.html is a
// one-line stub for Vite to build from), with the note's front matter in
// the masthead. Reuse the metadata collected for routing in production.
// In dev, invalidate only the entry whose source changed.
const BOOK_TEMPLATE = 'pages/hope/books/book.html'

const books = () => {
  const found = problems('books')
  const dirty = new Set()
  let readers, notes
  let root = process.cwd()
  const templates = {
    name: 'books',
    configResolved(config) {
      root = config.root
      found.configure(config)
      readers = new Map(BOOKS.map((book) => [resolve(root, pageSource(book.route)), book]))
      notes = new Map(BOOKS.map((book) => [resolve(root, book.dir, 'note.md'), book]))
    },
    configureServer(server) {
      server.watcher.on('change', (file) => {
        const book = notes.get(resolve(file))
        if (book) dirty.add(book)
      })
      watchReferences(server, [resolve(root, BOOK_TEMPLATE), ...notes.keys()])
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const file = resolve(ctx.filename)
        const library = file === resolve(root, pageSource('books'))
        const book = readers.get(file)
        if (!library && !book) return html
        for (const entry of dirty) {
          Object.assign(entry, readMetadata(resolve(root, entry.dir, 'note.md')))
          dirty.delete(entry)
        }
        if (library) return html.replace('<!--shelf-->', () => renderShelf(BOOKS, recentlyAdded(BOOKS, root)))
        return readFileSync(resolve(root, BOOK_TEMPLATE), 'utf8')
          .replaceAll('<!--book-title-->', () => escapeHtml(book.title))
          .replaceAll('<!--book-summary-->', () => escapeHtml(book.summary))
          .replace('<!--book-byline-->', () => escapeHtml(byline(book)))
          .replace('<!--book-category-->', () => book.category)
      },
    },
  }
  const content = readerContent('books', (html, file) => {
    const book = readers.get(file)
    if (!book) return html
    const note = `${book.dir}/note.md`
    const source = readFileSync(resolve(root, note), 'utf8')
    return fillReference(html, renderNotebook(source, { file: note, warn: found.warn }), found)
  })
  return [templates, content]
}

// The portfolio's designs (v1–v4) show one résumé, kept in
// shared/portfolio/resume.js. Each design's index.html marks where its
// parts go (<!--portfolio:head-->, <!--portfolio:sections--> and the
// rest), and shared/portfolio/render.js fills them, with the design's own
// renderer for its sections (shared/portfolio/designs.js). What a page
// holds between <!--portfolio:available--> and <!--portfolio:/available-->
// stays only while the résumé's `available` is true. Dev as well as the
// build; a marker nothing fills, or an in-page link to no id, warns in
// dev and fails the build. It runs before build-stamps, so the résumé can
// count the years with their tokens.
const portfolio = () => {
  let root = process.cwd()
  const found = problems('portfolio')
  return {
    name: 'portfolio',
    configResolved(config) {
      root = config.root
      found.configure(config)
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const design = DESIGNS.find(({ page }) => resolve(ctx.filename) === resolve(root, pageSource(page)))
        if (!design) return html
        const blocks = renderPortfolio(design, { designs: DESIGNS, origin: SITE_ORIGIN })
        const out = fillPage(html, blocks, {
          missing: (marker) => found.warn(`${design.page}/index.html has ${marker}, which nothing fills`),
        })
        found.checkLinks(out)
        found.settle()
        return out
      },
    },
  }
}

// Copy the hosts from a linked page's ol.sites onto its /start link as
// data-opens in dev and production. This lets the prompt find Invest
// by "kite". /downloads keeps its sites in the browser.
const openerSites = () => {
  let root = process.cwd()
  // The hosts in a page's ol.sites, once each, in order; none if it has
  // no such list.
  const hostsOf = (page) => {
    const file = resolve(root, pageSource(page))
    const list = /<ol class="sites"[^>]*>([\s\S]*?)<\/ol>/.exec(readFileSync(file, 'utf8'))?.[1] ?? ''
    const hosts = [...list.matchAll(/\shref="([^"]+)"/g)].map(([, href]) => {
      try {
        return new URL(href.replaceAll('&amp;', '&')).host
      } catch {
        throw new Error(`[opener-sites] ${page}/index.html lists "${href}", which is not an address`)
      }
    })
    return [...new Set(hosts)]
  }
  return {
    name: 'opener-sites',
    configResolved(config) {
      root = config.root
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        if (resolve(ctx.filename) !== resolve(root, pageSource('start'))) return html
        return html.replace(/<a href="\/([\w-]+)\/"/g, (link, page) => {
          const hosts = PAGES.has(page) ? hostsOf(page) : []
          return hosts.length ? `${link} data-opens="${hosts.join(' ')}"` : link
        })
      },
    },
  }
}

// Inline shared/<folder>/<name>.js where a page has <!--name-->, for what has to
// run before first paint: theme-head restores the saved colours, and
// resume fills Continue on /hope and progress on the system design hub.
const inlineScript = (folder, name) => ({
  name,
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      const marker = `<!--${name}-->`
      if (!html.includes(marker)) return html
      const script = readFileSync(new URL(`./shared/${folder}/${name}.js`, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
      return html.replace(marker, () => `<script>${script}</script>`)
    },
  },
})

// Collapse whitespace inside JSON-LD blocks so they minify alongside the rest
// of the HTML. Runs before csp-inline-hashes so the SHA-256 matches the body
// the browser sees.
const jsonLdMinify = () => ({
  name: 'json-ld-minify',
  apply: 'build',
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      return html.replace(
        /(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi,
        (_, open, body, close) => {
          try {
            return open + JSON.stringify(JSON.parse(body)) + close
          } catch {
            return open + body.replace(/\s+/g, ' ').trim() + close
          }
        },
      )
    },
  },
})

// Lightweight HTML whitespace minifier. Skips <pre>, <textarea>, and
// inline <script>/<style> bodies (which already have their own minification
// or are CSP-hashed). Those are stashed behind NUL-delimited placeholders,
// which page text can't contain; the NULs are written as \x00 escapes so
// git keeps treating this file as text. Each run of whitespace becomes one
// space rather than being dropped between tags: between two inline
// elements that space is visible, so the build renders exactly like dev.
const htmlMinify = () => ({
  name: 'html-minify',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html) {
      const guards = []
      const stash = (s) => `\x00${guards.push(s) - 1}\x00`
      const out = html
        .replace(/<(pre|textarea|script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, (m) => stash(m))
        .replace(/<!--(?!\s*\[if)[\s\S]*?-->/g, '')
        .replace(/\s+/g, ' ')
        // oxlint-disable-next-line no-control-regex -- Restore the NUL-delimited placeholders created by stash.
        .replace(/\x00(\d+)\x00/g, (_, i) => guards[+i])
      return out.trim()
    },
  },
})

export default defineConfig({
  base: '/',
  // Separate pages, one for each name in PAGES, with no SPA fallback; /
  // is one of the portfolio's designs, picked by worker/.
  appType: 'mpa',
  build: {
    outDir: 'dist',
    sourcemap: false,
    target: 'es2022',
    // Each page has its own stylesheet — keep them split so the pages' CSS
    // doesn't merge into one bundle.
    cssCodeSplit: true,
    // Let browsers that support modulepreload fetch shared chunks early.
    // Browsers without it can follow the imports from the entry module.
    modulePreload: { polyfill: false },
    rolldownOptions: {
      input: Object.fromEntries([...PAGES.keys()].map((route) => [route, pageSource(route)])),
      output: {
        assetFileNames: 'assets/[name]-[hash][extname]',
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
      },
    },
  },
  server: {
    open: true,
  },
  plugins: [
    htmlRoutes(),
    systemdesignDocs(),
    books(),
    { name: 'reader-template', transformIndexHtml: { order: 'pre', handler: readerTemplate } },
    { name: 'page-nav', transformIndexHtml: { order: 'pre', handler: fillPageNav } },
    inlineScript('appearance', 'theme-head'),
    inlineScript('reader', 'reader-head'),
    inlineScript('reader', 'resume'),
    portfolio(),
    buildStamps(),
    kannadaNote(),
    referenceDocs('code', 'code/python', CODE_DOCS.map(({ file }) => file), renderDocs),
    quotesNote(),
    openerSites(),
    jsonLdMinify(),
    inlineCss(),
    cspInlineHashes(),
    htmlMinify(),
    sitemap(),
    securityTxt(),
  ],
})
