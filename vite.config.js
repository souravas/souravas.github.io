import { defineConfig } from 'vite'
import { createHash } from 'node:crypto'
import { copyFileSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { renderNote } from './kannada/render.js'
import { DOCS as CODE_DOCS, renderDocs } from './code/render.js'
import { renderSystem } from './systemdesign/render.js'
import { renderQuotes } from './quotes/render.js'
import { DESIGNS } from './shared/portfolio/designs.js'
import { fillPage, renderPortfolio } from './shared/portfolio/render.js'

const SITE_ORIGIN = 'https://souravas.com'

// Every page the build makes: a folder of that name with an index.html,
// served at /<name>/. This list is the build's inputs (rolldownOptions)
// and the routes the dev and preview servers answer (html-routes), so a
// new page is added to this file by adding its name here.
const PAGES = ['v1', 'v2', 'v3', 'v4', 'v5', 'start', 'kannada', 'code', 'systemdesign', 'quotes', 'chess', 'fit', 'pomodoro', 'cloud', 'invest', 'downloads']

// public/'s redirect stubs (cv.html, resume.html), which Cloudflare also
// serves without the .html.
const STUBS = ['cv', 'resume']

// Only / is listed. The design versions (/v1/–/v5/) show the same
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
// (the ones that only import shared/opener.css: /cloud and /invest)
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

// Default designs: copy each built page to its section root so it is
// served there too — the portfolio's v1 at /. All asset URLs in the built
// HTML are absolute (base '/'), so a copy renders identically from either
// path. Dev serves the same page there through the html-routes plugin,
// which reads this list too, so a change of default is made only here.
const DEFAULT_PAGES = [
  ['v1/index.html', 'index.html'],
]

const rootDefault = () => ({
  name: 'root-default',
  apply: 'build',
  writeBundle(options) {
    const outDir = options.dir ?? 'dist'
    for (const [from, to] of DEFAULT_PAGES) {
      copyFileSync(join(outDir, from), join(outDir, to))
    }
  },
})

// Mirror production routing locally: Cloudflare answers a page without
// its slash (/v2, by a redirect to /v2/) and a redirect stub without its
// .html (/cv), which the dev and preview servers would not. This is the
// file such a path is served from, or undefined to leave the request
// alone. With `defaults`, a default design's address goes to its source
// as well (/ → /v1/index.html): dev needs that, while preview already
// has the DEFAULT_PAGES copy in dist/.
const fileFor = (path, { defaults = false } = {}) => {
  const bare = path.replace(/\/$/, '')
  if (defaults) {
    const page = DEFAULT_PAGES.find(([, to]) => bare === `/${to}`.replace(/\/?index\.html$/, ''))
    if (page) return `/${page[0]}`
  }
  const name = bare.slice(1)
  if (PAGES.includes(name)) return `${bare}/index.html`
  if (STUBS.includes(name)) return `${bare}.html`
  return undefined
}

const htmlRoutes = () => {
  const rewrite = (options) => (req, _res, next) => {
    const file = fileFor(req.url.split('?')[0], options)
    if (file) req.url = file
    next()
  }
  return {
    name: 'html-routes',
    configureServer(server) {
      server.middlewares.use(rewrite({ defaults: true }))
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite())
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
// over without a push:
//   __BUILD_DATE__         ISO timestamp, the portfolio's dateModified
//   __BUILD_YEAR__         four-digit year, the footer's no-JS fallback
//   __YEARS__              whole years since CAREER_START: 7
//   __YEARS_00__           the same, two digits: 07
//   __YEARS_WORD__         seven
//   __YEARS_WORD_CAP__     Seven
//   __YEARS_ORDINAL_CAP__  Seventh
const buildStamps = () => ({
  name: 'build-stamps',
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      const now = new Date()
      const months = (now.getUTCFullYear() - CAREER_START.year) * 12 + now.getUTCMonth() + 1 - CAREER_START.month
      const years = Math.floor(months / 12)
      const word = NUMBER_WORDS[years] ?? String(years)
      const ordinal = ORDINAL_WORDS[years] ?? `${years}th`
      return html
        .replaceAll('__BUILD_DATE__', now.toISOString())
        .replaceAll('__BUILD_YEAR__', String(now.getUTCFullYear()))
        .replaceAll('__YEARS_ORDINAL_CAP__', capitalize(ordinal))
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

// The Kannada page's content lives in kannada/note.md. kannada/render.js turns
// it into HTML at kannada/index.html's <!--note--> marker, and into the
// Lessons sheet's grid at <!--lessons-->, in dev as well as the build;
// dev reloads the page when the note changes. Every in-page link has to
// land on an id, so a renamed heading warns in dev and fails the build.
const KANNADA_NOTE = 'kannada/note.md'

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

// Render the Markdown for /code and /systemdesign into their pages and Sections
// sheets. Dev reloads when a source file changes. A dead heading link
// warns in dev and fails the build.
const referenceDocs = (page, files, render) => {
  let root = process.cwd()
  const name = `${page}-docs`
  const found = problems(name)
  const { warn } = found
  const path = (file) => resolve(root, page, file)
  return {
    name,
    configResolved(config) {
      root = config.root
      found.configure(config)
    },
    configureServer(server) {
      const watched = new Set(files.map(path))
      for (const file of watched) server.watcher.add(file)
      server.watcher.on('change', (file) => {
        if (watched.has(resolve(file))) server.ws.send({ type: 'full-reload' })
      })
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        if (resolve(ctx.filename) !== path('index.html')) return html
        const sources = Object.fromEntries(files.map((file) => [file, readFileSync(path(file), 'utf8')]))
        const docs = render(sources, { warn })
        const out = html
          .replace('<!--docs-->', () => docs.html)
          .replace('<!--sections-->', () => docs.sections)
          .replace('<!--modules-->', () => docs.contents)
        found.checkLinks(out)
        found.settle()
        return out
      },
    },
  }
}

// /quotes keeps its collection in quotes/note.md. quotes/render.js reads
// it into a JSON block at quotes/index.html's <!--quotes--> marker, with
// quotes/today.js inlined after it to put the day's quote on the page
// before first paint; the section picker's choices go at <!--sections-->
// and the number of quotes at each <!--count-->. In dev as well as the
// build, and dev reloads the page when either file changes. A slip in
// the note's format warns in dev and fails the build.
const QUOTES_NOTE = 'quotes/note.md'
const QUOTES_TODAY = 'quotes/today.js'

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

// The portfolio's designs (v1–v5) show one résumé, kept in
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
  // The design / serves, from DEFAULT_PAGES.
  const home = DEFAULT_PAGES.find(([, to]) => to === 'index.html')?.[0].split('/')[0]
  return {
    name: 'portfolio',
    configResolved(config) {
      root = config.root
      found.configure(config)
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const design = DESIGNS.find(({ page }) => resolve(ctx.filename) === resolve(root, page, 'index.html'))
        if (!design) return html
        const blocks = renderPortfolio(design, { designs: DESIGNS, home, origin: SITE_ORIGIN })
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
    const file = resolve(root, page, 'index.html')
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
        if (resolve(ctx.filename) !== resolve(root, 'start', 'index.html')) return html
        return html.replace(/<a href="\/([\w-]+)\/"/g, (link, page) => {
          const hosts = PAGES.includes(page) ? hostsOf(page) : []
          return hosts.length ? `${link} data-opens="${hosts.join(' ')}"` : link
        })
      },
    },
  }
}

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
        .replace(/\x00(\d+)\x00/g, (_, i) => guards[+i])
      return out.trim()
    },
  },
})

export default defineConfig({
  base: '/',
  // Separate pages, one for each name in PAGES, with no SPA fallback; /
  // is a copy of v1 (DEFAULT_PAGES).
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
      input: Object.fromEntries(PAGES.map((page) => [page, `${page}/index.html`])),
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
    {
      name: 'theme-head',
      transformIndexHtml: {
        order: 'pre',
        handler(html) {
          if (!html.includes('<!--theme-head-->')) return html
          const script = readFileSync(new URL('./shared/theme-head.js', import.meta.url), 'utf8').replaceAll('\r\n', '\n')
          return html.replace('<!--theme-head-->', () => `<script>${script}</script>`)
        },
      },
    },
    portfolio(),
    buildStamps(),
    kannadaNote(),
    referenceDocs('code', CODE_DOCS.map(({ file }) => file), renderDocs),
    referenceDocs('systemdesign', ['note.md'], renderSystem),
    quotesNote(),
    openerSites(),
    jsonLdMinify(),
    inlineCss(),
    cspInlineHashes(),
    htmlMinify(),
    sitemap(),
    securityTxt(),
    rootDefault(),
  ],
})
