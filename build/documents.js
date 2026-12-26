import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { renderNote } from '../pages/hope/kannada/render.js'
import { DOCS as CODE_DOCS, renderDocs } from '../pages/hope/code/render.js'
import { escapeHtml } from '../shared/components/page-html.js'
import { noteTime, renderNotebook } from '../shared/reader/markdown.js'
import { COURSES, renderCourseList, renderSystem } from '../pages/hope/systemdesign/render.js'
import { byline, readMetadata, recentlyAdded, renderShelf } from '../pages/hope/books/shelf.js'
import { renderQuotes } from '../pages/hope/quotes/render.js'
import { DESIGNS } from '../shared/portfolio/designs.js'
import { fillPage, renderPortfolio } from '../shared/portfolio/render.js'
import { BOOKS, pageSource } from './routes.js'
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
    // Every #link in the finished page has to land on an id.
    checkLinks(html) {
      const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]))
      const missing = new Set([...html.matchAll(/href="#([^"]+)"/g)].map(m => m[1]).filter(id => !ids.has(id)))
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

export const kannadaNote = () => {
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
      watchReferences(server, [note])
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
  server.watcher.on('change', file => {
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
export const referenceDocs = () => {
  const files = CODE_DOCS.map(doc => doc.file)
  let root = process.cwd()
  const name = 'code-docs'
  const found = problems(name)
  const { warn } = found
  const path = file => resolve(root, pageSource('code', file))
  const read = () => Object.fromEntries(files.map(file => [file, readFileSync(path(file), 'utf8')]))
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
        if (file !== resolve(root, pageSource('code/python'))) return html
        return fillReference(html, renderDocs(read(), { warn }), found)
      },
    },
  }
}

// Fill the /systemdesign hub and its four reader entries. This runs before
// theme-head, so that plugin also sees the marker in the shared reader.
export const systemdesignDocs = () => {
  const name = 'systemdesign-docs'
  const found = problems(name)
  const template = pageSource('systemdesign', 'reader.html')
  const sourceFile = course => pageSource('systemdesign', course.file)
  const sourceAsset = course => `${course.path}/note.md`
  let root
  let build
  let readers
  const templates = {
    name,
    configResolved(config) {
      root = config.root
      build = config.command === 'build'
      readers = new Map(COURSES.map(course => [resolve(root, pageSource(course.path)), course]))
      found.configure(config)
    },
    configureServer(server) {
      watchReferences(
        server,
        [template, ...COURSES.map(sourceFile)].map(file => resolve(root, file)),
      )
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const file = resolve(ctx.filename)
        if (file === resolve(root, pageSource('systemdesign'))) {
          return html.replace('<!--courses-->', () =>
            renderCourseList(course => noteTime(readFileSync(resolve(root, sourceFile(course)), 'utf8'))),
          )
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
        this.emitFile({
          type: 'asset',
          fileName: sourceAsset(course),
          source: readFileSync(resolve(root, sourceFile(course))),
        })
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
      watchReferences(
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

// A book has a real note.md and a virtual index.html. Keep each entry's
// source path distinct so Vite processes book.html once per route.
const BOOK_TEMPLATE = pageSource('books', 'book.html')

export const books = () => {
  const found = problems('books')
  const dirty = new Set()
  let readers, notes
  let root = process.cwd()
  const templates = {
    name: 'books',
    resolveId(id) {
      if (id.endsWith('/index.html') && readers.has(resolve(root, id))) {
        return resolve(root, id).replaceAll('\\', '/')
      }
    },
    load(id) {
      if (id.endsWith('/index.html') && readers.has(resolve(id))) return '<!--book-->'
    },
    configResolved(config) {
      root = config.root
      found.configure(config)
      readers = new Map(BOOKS.map(book => [resolve(root, pageSource(book.route)), book]))
      notes = new Map(BOOKS.map(book => [resolve(root, book.dir, 'note.md'), book]))
    },
    configureServer(server) {
      // The dev HTML middleware only reads physical files. Pass the same
      // virtual entry through Vite after htmlRoutes rewrites the public URL.
      const paths = new Set(BOOKS.map(book => '/' + pageSource(book.route)))
      server.middlewares.use(async (req, res, next) => {
        const path = req.url.split('?', 1)[0]
        if (!paths.has(path) || !['GET', 'HEAD'].includes(req.method)) return next()
        try {
          const html = await server.transformIndexHtml(path, '<!--book-->', req.originalUrl)
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.setHeader('Cache-Control', 'no-cache')
          res.end(html)
        } catch (error) {
          next(error)
        }
      })
      server.watcher.on('change', file => {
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
        found.checkLinks(out)
        found.settle()
        return out
      },
    },
  }
}
