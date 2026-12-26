import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { parse } from 'parse5'
import { ICON_VERSION } from '../shared/components/page-html.js'

// Inline the built stylesheet into <head> in place of its <link>, removing
// the one render-blocking request. Must run before csp-inline-hashes so the
// resulting <style> body gets a style-src hash. Pages whose CSS is the same
// (the ones that only import shared/openers/opener.css: /cloud, /invest and /ipo)
// share one emitted file, so the inlined files leave the bundle only after
// every page is written (generateBundle, order 'post', runs after Vite's
// HTML plugin has called this for each page).
export const inlineCss = () => {
  const inlined = new Set()
  const linked = new Set()
  return {
    name: 'inline-css',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const bundle = ctx.bundle
        if (!bundle) return html
        // The entire library uses one book stylesheet. Keep its hashed URL
        // so the browser can reuse it when the reader opens another book.
        const book = /\/pages\/hope\/books\/.+\/index\.html$/.test(ctx.filename.replaceAll('\\', '/'))
        return html.replace(/<link\b(?=[^>]*\srel="stylesheet")[^>]*\shref="\/([^"]+\.css)"[^>]*>/gi, (link, name) => {
          const asset = bundle[name]
          if (asset?.type !== 'asset') return link
          if (book) {
            linked.add(name)
            return link
          }
          inlined.add(name)
          const css = typeof asset.source === 'string' ? asset.source : Buffer.from(asset.source).toString()
          return `<style>${css.trim()}</style>`
        })
      },
    },
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        for (const name of inlined) if (!linked.has(name)) delete bundle[name]
        inlined.clear()
        linked.clear()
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
export const cspInlineHashes = () => ({
  name: 'csp-inline-hashes',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html) {
      const hashAll = re => {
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
      return out
    },
  },
})

// Inline shared/<folder>/<name>.js where a page has <!--name-->, for what has to
// run before first paint: theme-head restores the saved colours, and
// resume fills Continue on /hope and progress on the system design hub.
export const inlineScript = (folder, name) => ({
  name,
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      const marker = `<!--${name}-->`
      if (!html.includes(marker)) return html
      const script = readFileSync(new URL(`../shared/${folder}/${name}.js`, import.meta.url), 'utf8').replaceAll(
        '\r\n',
        '\n',
      )
      return html.replace(marker, () => `<script>${script}</script>`)
    },
  },
})

// Collapse whitespace inside JSON-LD blocks so they minify alongside the rest
// of the HTML. Runs before csp-inline-hashes so the SHA-256 matches the body
// the browser sees.
export const jsonLdMinify = () => ({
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
export const htmlMinify = () => ({
  name: 'html-minify',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html) {
      const guards = []
      const stash = s => `\x00${guards.push(s) - 1}\x00`
      const out = html
        .replace(/<(pre|textarea|script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, m => stash(m))
        .replace(/<!--(?!\s*\[if)[\s\S]*?-->/g, '')
        .replace(/\s+/g, ' ')
        // oxlint-disable-next-line no-control-regex -- Restore the NUL-delimited placeholders created by stash.
        .replace(/\x00(\d+)\x00/g, (_, i) => guards[+i])
      return out.trim()
    },
  },
})

// Check the final HTML so every generated book and course is covered too.
export function checkPage(html, route, portfolio) {
  const fail = message => {
    throw new Error('[/' + route + '/] ' + message)
  }
  // Parse the assembled document, including reader chrome and inline SVGs.
  // Code examples, JSON and quoted attribute values are not elements.
  const ids = new Set()
  const links = new Set()
  const fragments = new Set()
  const visit = node => {
    for (const { name, value } of node.attrs ?? []) {
      if (!value) continue
      if (name === 'id') {
        if (ids.has(value)) fail('Duplicate id "' + value + '"')
        ids.add(value)
      }
      if (name === 'href' || name === 'src' || name === 'action' || name === 'poster') links.add(value)
      if ((name === 'srcset' || name === 'imagesrcset') && !value.includes('data:')) {
        for (const item of value.split(',')) links.add(item.trim().split(/\s+/)[0])
      }
      // The library accepts category keys in the fragment as well as IDs.
      if (
        route === 'books' &&
        node.tagName === 'option' &&
        name === 'value' &&
        node.parentNode.attrs.some(attr => attr.name === 'id' && attr.value === 'category')
      )
        fragments.add(value)
    }
    for (const child of node.childNodes ?? []) visit(child)
  }
  visit(parse(html))
  const head = html.slice(0, html.indexOf('</head>'))
  const policies = [...head.matchAll(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/gi)]
  if (policies.length !== 1) fail('Expected one CSP meta tag')
  if (/<script\b/i.test(head.slice(0, policies[0].index))) fail('CSP must precede scripts')
  if (policies[0][1].includes("'unsafe-inline'")) fail("CSP still allows 'unsafe-inline'")
  if (!portfolio && !/<meta name="robots" content="noindex, nofollow"/.test(head)) fail('Missing noindex')
  const beacons = html.match(/<script\b[^>]*\ssrc=['"]https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js['"]/g)
  if (beacons?.length !== 1) fail('Expected one analytics beacon')
  const icons = [...head.matchAll(/<link rel="(?:icon|apple-touch-icon)" href="([^"]+)"/g)]
  if (!icons.length || icons.some(([, url]) => !url.endsWith('?v=' + ICON_VERSION))) fail('Missing or outdated favicon')
  if (route === 'quotes') for (const key of ['daily', 'favorites', 'browse']) fragments.add(key)
  if (route === 'downloads') fragments.add('edit')
  return { ids, links, fragments }
}
