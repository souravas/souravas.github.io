import { DEFAULT_THEME, THEMES } from '../appearance/themes.js'

// Shared HTML is expanded before Vite discovers assets and hashes inline code.
export const ICON_VERSION = 4

export const escapeHtml = text =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const settingsDialog = '<dialog class="settings-sheet" id="settings" aria-labelledby="settings-title"></dialog>'
// What the opener pages say when the browser blocks their tabs (shared/openers/opener.js).
const blockedTabs = `<p>The browser blocked the new tabs. Allow pop-ups for souravas.com in its site settings and this page opens them all as it loads. Until then, each click opens one more.</p>
      <button class="tool primary" id="retry" type="button">Open the rest</button>`
const beacon = `<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "40e800aeadd0416d922cd4df15f80f38"}'></script><!-- End Cloudflare Web Analytics -->`

export function icons(portfolio = false) {
  const sizes = portfolio ? [16, 32, 48] : [32]
  return [
    `<link rel="icon" href="/favicon.ico?v=${ICON_VERSION}" sizes="48x48" />`,
    ...sizes.map(
      n => `<link rel="icon" href="/favicon-${n}x${n}.png?v=${ICON_VERSION}" sizes="${n}x${n}" type="image/png" />`,
    ),
    `<link rel="icon" href="/favicon.svg?v=${ICON_VERSION}" type="image/svg+xml" />`,
    `<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=${ICON_VERSION}" />`,
  ].join('\n  ')
}

function policy(kind) {
  const portfolio = kind === 'portfolio'
  const chess = kind === 'chess'
  const images = { portfolio: ' data:', fit: ' https://i.ytimg.com' }
  const connections = { portfolio: ' https://formspree.io', chess: ' https://api.chess.com https://lichess.org' }
  const directives = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'" + (portfolio ? ' https://static.cloudflareinsights.com' : ''),
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self'" + (images[kind] ?? ''),
    "connect-src 'self'" + (connections[kind] ?? '') + (portfolio ? ' https://cloudflareinsights.com' : ''),
    chess && 'frame-src https://lichess.org',
    portfolio && "manifest-src 'self'",
    "base-uri 'self'",
    portfolio ? "form-action 'self' https://formspree.io" : "form-action 'none'",
    "object-src 'none'",
    'upgrade-insecure-requests',
  ]
  return `<meta http-equiv="Content-Security-Policy" content="${directives.filter(Boolean).join('; ')}" />`
}

function personalHead(kind) {
  return `<meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="referrer" content="no-referrer" />
  <meta name="theme-color" content="${THEMES[DEFAULT_THEME].bg}" />
  <meta name="color-scheme" content="${kind === 'opener' ? 'dark' : 'dark light'}" />

  ${policy(kind)}`
}

function preloads(fonts) {
  return fonts
    .split(' ')
    .map(
      font =>
        `<link rel="preload" as="font" type="font/woff2" href="/fonts/${font}.woff2" crossorigin fetchpriority="high" />`,
    )
    .join('\n  ')
}

export function pageHtml(html) {
  return html
    .replace(/<!--personal-head(?::(chess|fit|opener))?-->/, (_, kind) => personalHead(kind))
    .replace('<!--portfolio-csp-->', () => policy('portfolio'))
    .replace('<!--personal-icons-->', () => `<meta name="robots" content="noindex, nofollow" />\n\n  ${icons()}`)
    .replace(/<!--fonts:([a-z -]+)-->/, (_, fonts) => preloads(fonts))
    .replace('<!--settings-->', settingsDialog)
    .replace('<!--blocked-->', blockedTabs)
    .replace('<!--analytics-->', html.includes('<!--portfolio-csp-->') ? beacon : '')
}
