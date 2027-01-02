import { resolve, relative } from 'node:path'
import { readFileSync, readdirSync } from 'node:fs'
import { SITE_ORIGIN } from './metadata.js'
import { checkPage } from './html.js'
import { READERS } from './readers.js'
import { DESIGNS } from '../shared/portfolio/designs.js'

// Public route (without slashes at the ends) to source directory. The
// same map supplies Vite's inputs, local routing and the build output paths.
export const PAGES = new Map(
  Object.entries({
    ...Object.fromEntries(DESIGNS.map(({ page }) => [page, `pages/portfolio/${page}`])),
    chess: 'pages/apps/chess',
    'chess/openings': 'pages/apps/chess/openings',
    'chess/endgames': 'pages/apps/chess/endgames',
    'chess/tactics': 'pages/apps/chess/tactics',
    'chess/blunders': 'pages/apps/chess/blunders',
    'chess/pawns': 'pages/apps/chess/pawns',
    fit: 'pages/apps/fit',
    pomodoro: 'pages/apps/pomodoro',
    hope: 'pages/hope/hub',
    books: 'pages/hope/books',
    code: 'pages/hope/code',
    courses: 'pages/hope/courses',
    quotes: 'pages/hope/quotes',
    systemdesign: 'pages/hope/systemdesign',
    ...Object.fromEntries(READERS.map(({ route, dir }) => [route, dir])),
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

// Resolve links from their public URLs, including links between generated pages.
export function checkLinks(pages, assets) {
  for (const [route, { links }] of pages) {
    const base = new URL('/' + route + '/', SITE_ORIGIN)
    for (const link of links) {
      const url = new URL(link, base)
      if (url.origin !== SITE_ORIGIN || url.pathname === '/' || redirectOf(url.pathname)) continue
      const path = decodeURIComponent(url.pathname).slice(1)
      if (assets.has(path)) continue
      const target = pages.get(path.replace(/\/(?:index\.html)?$/, ''))
      const id = decodeURIComponent(url.hash.slice(1))
      if (!target || (id && !target.ids.has(id) && !target.fragments.has(id))) {
        throw new Error(`[/${route}/] Broken link "${link}"`)
      }
    }
  }
}

// Serve the same default design on dev, preview and static hosting.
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
    const route = path === '/' ? 'v4' : bare.replace(/\/index\.html$/, '')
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
        const pages = new Map()
        for (const route of PAGES.keys()) {
          const source = pageSource(route)
          const page = bundle[source]
          if (!page || page.type !== 'asset') throw new Error(`[html-routes] Missing built HTML for /${route}/`)
          pages.set(
            route,
            checkPage(
              String(page.source),
              route,
              DESIGNS.some(design => design.page === route),
            ),
          )
          const fileName = `${route}/index.html`
          this.emitFile({ type: 'asset', fileName, source: page.source })
          if (route === 'v4') this.emitFile({ type: 'asset', fileName: 'index.html', source: page.source })
          delete bundle[source]
        }
        const assets = new Set(Object.keys(bundle))
        const root = resolve(import.meta.dirname, '../public')
        for (const file of readdirSync(root, { recursive: true, withFileTypes: true })) {
          if (file.isFile()) assets.add(relative(root, resolve(file.parentPath, file.name)).replaceAll('\\', '/'))
        }
        checkLinks(pages, assets)
      },
    },
  }
}

// The hosts in a page's ol.sites, one for each tab it opens, or undefined
// for a page without the list. /downloads keeps its sites in the browser, so
// its list is empty here.
function openerHosts(page, root) {
  const file = resolve(root, pageSource(page))
  const list = /<ol class="sites"[^>]*>([\s\S]*?)<\/ol>/.exec(readFileSync(file, 'utf8'))?.[1]
  if (list === undefined) return
  return [...list.matchAll(/\shref="([^"]+)"/g)].map(([, href]) => {
    try {
      return new URL(href.replaceAll('&amp;', '&')).host
    } catch {
      throw new Error(`[opener-sites] ${page}/index.html lists "${href}", which is not an address`)
    }
  })
}

// How many tabs each fixed launcher opens, as constants for the page finder
// (shared/components/navigation.js). Read when the config loads.
export const openerTabs = (root = resolve(import.meta.dirname, '..')) =>
  Object.fromEntries(['cloud', 'invest', 'ipo'].map(page => [`__TABS__.${page}`, openerHosts(page, root).length]))

// Copy the hosts from a linked page's ol.sites onto its /start link as
// data-opens in dev and production. This lets the prompt find Invest
// by "kite".
export const openerSites = () => {
  let root = process.cwd()
  // An empty list is still an opener. Only Downloads knows its destinations.
  const openerAttributes = page => {
    const hosts = openerHosts(page, root)
    if (!hosts) return ''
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
          return PAGES.get(page)?.startsWith('pages/launchers/') ? link + openerAttributes(page) : link
        })
      },
    },
  }
}
