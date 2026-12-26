import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { COURSES } from '../pages/hope/systemdesign/render.js'
import { findBooks } from '../pages/hope/books/shelf.js'
import { checkPage } from './html.js'
import { DESIGNS } from '../shared/portfolio/designs.js'
import { designCookie, pick, preferred } from '../worker/design.js'

// The book summaries, each a folder in its category's folder under
// pages/hope/books/ (see shelf.js). Read when the config loads, so a
// new book needs the dev server restarted.
const BOOKS_DIR = fileURLToPath(new URL('../pages/hope/books/', import.meta.url))
export const BOOKS = findBooks(BOOKS_DIR)

// Public route (without slashes at the ends) to source directory. The
// same map supplies Vite's inputs, local routing and the build output paths.
export const PAGES = new Map(
  Object.entries({
    ...Object.fromEntries(DESIGNS.map(({ page }) => [page, `pages/portfolio/${page}`])),
    backup: 'pages/apps/backup',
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
  }),
)
export const pageSource = (route, file = 'index.html') => `${PAGES.get(route)}/${file}`

// public/_redirects, which Cloudflare applies in production, for the
// local servers: each rule's from (a trailing * matches the rest of the
// path, handed to :splat), to and status.
const REDIRECTS = readFileSync(new URL('../public/_redirects', import.meta.url), 'utf8')
  .split('\n')
  .map(line => line.trim())
  .filter(line => line && !line.startsWith('#'))
  .map(line => {
    const [from, to, status = '302'] = line.split(/\s+/)
    return { from, to, status: Number(status) }
  })
const redirectOf = path => {
  for (const { from, to, status } of REDIRECTS) {
    if (from === path) return { to, status }
    if (from.endsWith('*') && path.startsWith(from.slice(0, -1))) {
      return { to: to.replace(':splat', path.slice(from.length - 1)), status }
    }
  }
}

// / is the saved portfolio design or a random pick kept by a cookie, as the
// Worker's script (worker/) answers it in production; the build has no
// page of its own there.
export const htmlRoutes = () => {
  const rewrite = dev => (req, res, next) => {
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
      if (!preferred(req.headers.cookie)) res.setHeader('Set-Cookie', designCookie(route))
      res.setHeader('Cache-Control', 'no-cache')
    }
    if (PAGES.has(route)) req.url = `/${dev ? pageSource(route) : `${route}/index.html`}${query}`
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
          checkPage(
            String(page.source),
            route,
            DESIGNS.some(design => design.page === route),
          )
          const fileName = `${route}/index.html`
          this.emitFile({ type: 'asset', fileName, source: page.source })
          delete bundle[source]
        }
      },
    },
  }
}

// Copy the hosts from a linked page's ol.sites onto its /start link as
// data-opens in dev and production. This lets the prompt find Invest
// by "kite". /downloads keeps its sites in the browser.
export const openerSites = () => {
  let root = process.cwd()
  // An empty list is still an opener. Only Downloads knows its destinations.
  const openerAttributes = page => {
    const file = resolve(root, pageSource(page))
    const list = /<ol class="sites"[^>]*>([\s\S]*?)<\/ol>/.exec(readFileSync(file, 'utf8'))?.[1]
    if (list === undefined) return ''
    const hosts = [...list.matchAll(/\shref="([^"]+)"/g)].map(([, href]) => {
      try {
        return new URL(href.replaceAll('&amp;', '&')).host
      } catch {
        throw new Error(`[opener-sites] ${page}/index.html lists "${href}", which is not an address`)
      }
    })
    const tabs = hosts.length > 1 ? ` data-tabs="${hosts.length}"` : ''
    return ` data-opens="${[...new Set(hosts)].join(' ')}"${tabs}`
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
          return PAGES.has(page) ? link + openerAttributes(page) : link
        })
      },
    },
  }
}
