import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { DOCS as CODE_DOCS } from '../pages/hope/code/render.js'
import { noteTime } from '../shared/reader/markdown.js'
import { readerPage } from '../shared/reader/template.js'
import { renderCourseList } from '../pages/hope/systemdesign/render.js'
import { chapterNames, readMetadata, recentlyAdded, renderShelf } from '../pages/hope/books/shelf.js'
import { renderQuotes } from '../pages/hope/quotes/render.js'
import { DESIGNS } from '../shared/portfolio/designs.js'
import { fillPage, renderPortfolio } from '../shared/portfolio/render.js'
import { BOOKS, READERS } from './readers.js'
import { pageSource } from './routes.js'
import { SITE_ORIGIN } from './metadata.js'

// Warn during editing and fail builds before broken content ships.
const problems = name => {
  let logger = console
  let strict = false
  const found = []
  const warn = message => {
    found.push(message)
    logger.warn(`[${name}] ${message}`)
  }
  return {
    warn,
    configure(config) {
      logger = config.logger
      strict = config.command === 'build'
    },
    // The production build checks all links together in html-routes.
    checkLinks(html, page) {
      if (strict) return
      const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]))
      const missing = new Set([...html.matchAll(/href="#([^"]+)"/g)].map(m => m[1]).filter(id => !ids.has(id)))
      for (const id of missing) warn(`${page}: #${id} links to nothing`)
    },
    // Called once the page is rendered and checked.
    settle() {
      const all = found.splice(0)
      if (strict && all.length) throw new Error(`[${name}] ${all.join('; ')}`)
    },
  }
}

// Reload the page when one of its notes changes.
function watchNotes(server, files) {
  const watched = new Set(files)
  for (const file of watched) server.watcher.add(file)
  server.watcher.on('change', file => {
    if (watched.has(resolve(file))) server.ws.send({ type: 'full-reload' })
  })
}

// The readers (build/readers.js) and what their hubs say about them.
//
// A reader has notes and no HTML file, so its index.html is virtual: Vite is
// given the template early, to find the script and stylesheet, and the long
// chapters and inline SVGs after its HTML parser, before CSP and minification.
// The notes must use final URLs, since Vite won't rewrite them here.
export const readers = () => {
  const found = problems('readers')
  const pages = new Map()
  // Books whose notes changed in dev, to read the title and time again.
  const stale = new Set()
  let root = process.cwd()
  const read = file => readFileSync(resolve(root, file), 'utf8')
  const noteOf = book => resolve(root, book.dir, 'note.md')
  const entryOf = reader => `${reader.dir}/index.html`

  const hubs = {
    '<!--shelf-->': () =>
      renderShelf(BOOKS, { recent: recentlyAdded(BOOKS, root), chapters: '/' + chapterNames(BOOKS).fileName }),
    '<!--courses-->': () => renderCourseList(course => noteTime(read(`pages/hope/${course.path}/note.md`))),
    '<!--reference-time-->': () => noteTime(CODE_DOCS.map(doc => read(pageSource('code', doc.file))).join('\n\n')),
  }

  const templates = {
    name: 'readers',
    configResolved(config) {
      root = config.root
      found.configure(config)
      for (const reader of READERS) pages.set(resolve(root, entryOf(reader)), reader)
    },
    resolveId(id) {
      if (id.endsWith('/index.html') && pages.has(resolve(root, id))) return resolve(root, id).replaceAll('\\', '/')
    },
    load(id) {
      if (id.endsWith('/index.html') && pages.has(resolve(id))) return '<!--reader-->'
    },
    configureServer(server) {
      // The dev HTML middleware only reads physical files. Pass the same
      // virtual entry through Vite after htmlRoutes rewrites the public URL.
      const paths = new Set(READERS.map(reader => '/' + entryOf(reader)))
      const downloads = new Map(READERS.filter(r => r.download).map(r => ['/' + r.download, r.files[0]]))
      server.middlewares.use(async (req, res, next) => {
        const path = req.url.split('?', 1)[0]
        if (!['GET', 'HEAD'].includes(req.method)) return next()
        if (path.startsWith('/assets/chapters-')) {
          res.setHeader('Content-Type', 'application/json')
          res.end(chapterNames(BOOKS).source)
          return
        }
        if (downloads.has(path)) {
          res.setHeader('Content-Type', 'text/markdown; charset=utf-8')
          res.end(read(downloads.get(path)))
          return
        }
        if (!paths.has(path)) return next()
        try {
          const html = await server.transformIndexHtml(path, '<!--reader-->', req.originalUrl)
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.setHeader('Cache-Control', 'no-cache')
          res.end(html)
        } catch (error) {
          next(error)
        }
      })
      const notes = new Map(BOOKS.map(book => [noteOf(book), book]))
      server.watcher.on('change', file => {
        const book = notes.get(resolve(file))
        if (book) stale.add(book)
      })
      watchNotes(
        server,
        READERS.flatMap(reader => reader.files.map(file => resolve(root, file))),
      )
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        for (const book of stale) {
          Object.assign(book, readMetadata(noteOf(book)))
          stale.delete(book)
        }
        const reader = pages.get(resolve(ctx.filename))
        if (reader) return readerPage(reader.page(read))
        for (const [marker, render] of Object.entries(hubs)) {
          if (html.includes(marker)) html = html.replace(marker, render)
        }
        return html
      },
    },
    generateBundle() {
      this.emitFile({ type: 'asset', ...chapterNames(BOOKS) })
      for (const { download, files } of READERS) {
        if (download) this.emitFile({ type: 'asset', fileName: download, source: read(files[0]) })
      }
    },
  }

  const content = {
    name: 'readers-content',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const reader = pages.get(resolve(ctx.filename))
        if (!reader) return html
        const notes = reader.render(reader.files.map(read), { warn: found.warn })
        const out = html
          .replace('<!--docs-->', () => notes.html)
          .replace('<!--sections-->', () => notes.sections)
          .replace('<!--modules-->', () => notes.contents)
        found.checkLinks(out, reader.route)
        found.settle()
        return out
      },
    },
  }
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

export const quotesNote = () => {
  let root = process.cwd()
  const found = problems('quotes-note')
  return {
    name: 'quotes-note',
    configResolved(config) {
      root = config.root
      found.configure(config)
    },
    configureServer(server) {
      watchNotes(
        server,
        [QUOTES_NOTE, QUOTES_TODAY].map(file => resolve(root, file)),
      )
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
          .replace(
            '<!--quotes-->',
            () => `<script type="application/json" id="quotes-data">${note.json}</script><script>${today}</script>`,
          )
        found.settle()
        return out
      },
    },
  }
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
export const portfolio = () => {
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
          missing: marker => found.warn(`${design.page}/index.html has ${marker}, which nothing fills`),
        })
        found.checkLinks(out, design.page)
        found.settle()
        return out
      },
    },
  }
}
