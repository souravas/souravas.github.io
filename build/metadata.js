import { execFileSync } from 'node:child_process'
import { statSync } from 'node:fs'
import { resume } from '../shared/portfolio/resume.js'

export const SITE_ORIGIN = 'https://souravas.com'

// Only / is listed. The design versions (/v1/–/v4/) show the same
// résumé, so each names / as its canonical rather than competing with
// it in search. /cv and /resume redirect to the PDF, and the personal
// pages (/start/ and the rest: every page but the portfolio) are noindex.
const SITEMAP_URLS = [{ loc: '/', changefreq: 'monthly', priority: '1.0' }]

// Contact for security.txt, the file emitted by the security-txt plugin.
const SECURITY_CONTACT = 'mailto:' + resume.email

// Dates are YYYY-MM. A change to the earliest job also updates experience counts.
const [startYear, startMonth] = resume.jobs
  .map(job => job.start)
  .sort()[0]
  .split('-')
  .map(Number)
// Ignore unrelated changes and scheduled rebuilds. Experience changes in
// the anniversary month even when no portfolio source has changed.
export function modifiedDate(commit, now, month = startMonth) {
  const year = now.getUTCFullYear() - Number(now.getUTCMonth() + 1 < month)
  return new Date(Math.max(commit.getTime(), Date.UTC(year, month - 1, 1))).toISOString()
}

function portfolioCommit() {
  try {
    const stamp = execFileSync(
      'git',
      [
        'log',
        '-1',
        '--format=%cI',
        '--',
        'shared/portfolio',
        'pages/portfolio',
        'shared/base/fonts.css',
        'public/assets',
        'public/fonts',
        ':(exclude)**/*.test.js',
        ':(exclude)**/CLAUDE.md',
      ],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    ).trim()
    if (stamp) return new Date(stamp)
  } catch {
    // An exported source tree may have no Git history.
  }
  return statSync(new URL('../shared/portfolio/resume.js', import.meta.url)).mtime
}

const modified = modifiedDate(portfolioCommit(), new Date())
const NUMBER_WORDS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
  'twenty',
]
const ORDINAL_WORDS = [
  'zeroth',
  'first',
  'second',
  'third',
  'fourth',
  'fifth',
  'sixth',
  'seventh',
  'eighth',
  'ninth',
  'tenth',
  'eleventh',
  'twelfth',
  'thirteenth',
  'fourteenth',
  'fifteenth',
  'sixteenth',
  'seventeenth',
  'eighteenth',
  'nineteenth',
  'twentieth',
]
const capitalize = s => s[0].toUpperCase() + s.slice(1)

export const sitemap = () => ({
  name: 'sitemap',
  apply: 'build',
  generateBundle() {
    const lastmod = modified.slice(0, 10)
    const body = SITEMAP_URLS.map(
      ({ loc, changefreq, priority }) =>
        `  <url>\n    <loc>${SITE_ORIGIN}${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`,
    ).join('\n')
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: xml })
  },
})

// security.txt (RFC 9116) must carry an Expires date, which the RFC wants
// less than a year out. Each build moves it 364 days on, and the monthly
// rebuild (.github/workflows/rebuild.yml) keeps it there without a push.
export const securityTxt = () => ({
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
//   __BUILD_DATE__                 timestamp of the latest portfolio change
//   __BUILD_YEAR__                 four-digit year, the footer's no-JS fallback
//   __YEARS__                      whole years since the first job: 7
//   __YEARS_00__                   the same, two digits: 07
//   __YEARS_WORD__                 seven
//   __YEARS_WORD_CAP__             Seven
//   __SERVICE_YEAR_00__            the year of service in progress: 08
//   __SERVICE_YEAR_ORDINAL_CAP__   Eighth
export const buildStamps = () => ({
  name: 'build-stamps',
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      const now = new Date()
      const months = (now.getUTCFullYear() - startYear) * 12 + now.getUTCMonth() + 1 - startMonth
      const years = Math.floor(months / 12)
      const word = NUMBER_WORDS[years] ?? String(years)
      const service = years + 1
      const ordinal = ORDINAL_WORDS[service] ?? `${service}th`
      return html
        .replaceAll('__BUILD_DATE__', modified)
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
