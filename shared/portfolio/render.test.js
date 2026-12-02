// The portfolio's shared résumé and how each design renders it. Run with
// `npm test`.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { DESIGNS } from './designs.js'
import { fillPage, renderPortfolio, inline, jobDates, switcher } from './render.js'
import { resume } from './resume.js'

const ORIGIN = 'https://souravas.com'
// A design's page as the portfolio plugin fills it, from résumé r.
const page = (design, r = resume) => {
  const html = readFileSync(new URL(`../../${design.page}/index.html`, import.meta.url), 'utf8')
  const blocks = renderPortfolio(design, { designs: DESIGNS, home: 'v1', origin: ORIGIN, r })
  const missing = []
  const out = fillPage(html, blocks, { r, missing: (marker) => missing.push(marker) })
  return { out, missing }
}
// Text as a reader gets it: tags gone, entities read, spaces collapsed.
const text = (html) => html
  .replace(/<\/?(?:strong|em|span)\b[^>]*>/g, '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ')

test('marks bold, italic and outcomes, and escapes the rest', () => {
  assert.equal(inline('Rails & **Sanic** <APIs>'), 'Rails &amp; <strong>Sanic</strong> &lt;APIs&gt;')
  assert.equal(inline('building *resilient*'), 'building <em>resilient</em>')
  assert.equal(inline('[−53%] QC manpower', { metric: 'm' }), '<span class="m">−53%</span> QC manpower')
})

test('writes a job\'s dates as the pages show them', () => {
  assert.equal(jobDates({ start: '2022-10' }), 'Oct 2022 — Present')
  assert.equal(jobDates({ start: '2019-06', end: '2021-11' }), 'Jun 2019 — Nov 2021')
})

test('every marker in every design is filled', () => {
  for (const design of DESIGNS) {
    const { missing } = page(design)
    assert.deepEqual(missing, [], `${design.page}/index.html`)
  }
})

test('every design shows the whole résumé', () => {
  const plain = (s) => s.replace(/\*\*|\*|\[|\]/g, '')
  for (const design of DESIGNS) {
    const body = text(page(design).out)
    // The years tokens stay as they are: build-stamps fills them later.
    const expected = [
      plain(resume.lead),
      ...resume.about.map(plain),
      ...resume.jobs.flatMap((job) => [job.org, ...job.bullets.map(plain)]),
      ...resume.skills.flatMap((group) => group.items),
      ...resume.certifications.map((cert) => cert.title),
      ...resume.education.map((school) => school.name),
      resume.email,
      resume.phone.text,
    ]
    for (const piece of expected) {
      assert.ok(body.includes(piece), `${design.page} is missing: ${piece.slice(0, 60)}`)
    }
  }
})

test('one switch in the résumé shows or hides every design\'s "open to new roles" line', () => {
  for (const design of DESIGNS) {
    const on = text(page(design, { ...resume, available: true }).out)
    const off = page(design, { ...resume, available: false })
    assert.match(on, /opportunities/i, `${design.page} should say it when available`)
    // Every way a design says it: v2 also stamps its photo "Open to new work".
    assert.doesNotMatch(text(off.out), /opportunities|new work|open to new/i, `${design.page} should not say it when not`)
    assert.deepEqual(off.missing, [], `${design.page}/index.html`)
    assert.doesNotMatch(off.out, /portfolio:\/?available/, `${design.page} leaves a marker behind`)
  }
})

test('every in-page link lands on an id', () => {
  for (const design of DESIGNS) {
    const { out } = page(design)
    const ids = new Set([...out.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))
    for (const [, id] of out.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(id), `${design.page}: #${id}`)
  }
})

test('the switcher marks this design and links the home design as /', () => {
  const nav = switcher('v3', DESIGNS, 'v1')
  assert.match(nav, /<span class="ds-pill is-current" aria-current="page">Control Room<\/span>/)
  assert.match(nav, /<a class="ds-pill" href="\/">Editorial<\/a>/)
  assert.match(nav, /<a class="ds-pill" href="\/v5\/">Sunday<\/a>/)
  assert.equal((nav.match(/ds-pill/g) || []).length, DESIGNS.length)
})

test('the structured data parses and names this design\'s page', () => {
  for (const design of DESIGNS) {
    const { jsonld } = renderPortfolio(design, { designs: DESIGNS, home: 'v1', origin: ORIGIN })
    const json = jsonld.replace(/^<script[^>]*>|<\/script>$/g, '').trim()
    const data = JSON.parse(json)
    const [person, site, webpage] = data['@graph']
    assert.equal(person.name, resume.name)
    assert.equal(person.hasOccupation.length, resume.jobs.length)
    assert.equal(site['@id'], `${ORIGIN}/#website`)
    assert.equal(webpage.url, design.page === 'v1' ? `${ORIGIN}/` : `${ORIGIN}/${design.page}/`)
  }
})
