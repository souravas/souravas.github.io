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
  const html = readFileSync(new URL(`../../pages/portfolio/${design.page}/index.html`, import.meta.url), 'utf8')
  const blocks = renderPortfolio(design, { designs: DESIGNS, origin: ORIGIN, r })
  const missing = []
  const out = fillPage(html, blocks, { r, missing: marker => missing.push(marker) })
  return { out, missing }
}
// Text as a reader gets it: tags gone, entities read, spaces collapsed.
const text = html =>
  html
    .replace(/<\/?(?:strong|em|span)\b[^>]*>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')

test('marks bold, italic and outcomes, and escapes the rest', () => {
  assert.equal(inline('Rails & **Sanic** <APIs>'), 'Rails &amp; <strong>Sanic</strong> &lt;APIs&gt;')
  assert.equal(inline('building *resilient*'), 'building <em>resilient</em>')
  assert.equal(inline('[−53%] QC manpower', { metric: 'm' }), '<span class="m">−53%</span> QC manpower')
  assert.equal(
    inline('errors by [25%].'),
    'errors <span class="with-metric">by <span class="metric">25%</span></span>.',
  )
})

test("writes a job's dates as the pages show them", () => {
  assert.equal(jobDates({ start: '2022-10' }), 'Oct 2022 — Present')
  assert.equal(jobDates({ start: '2019-06', end: '2021-11' }), 'Jun 2019 — Nov 2021')
})

test('every marker in every design is filled', () => {
  for (const design of DESIGNS) {
    const { missing } = page(design)
    assert.deepEqual(missing, [], `${design.page}/index.html`)
  }
})

test('each portrait preload and image select the same existing candidate', () => {
  for (const design of DESIGNS) {
    const { out } = page(design)
    const preload = out.match(/<link rel="preload" as="image"[^>]+>/)[0]
    const image = out.match(/<img [^>]*src="\/assets\/profile\.webp"[^>]*>/)[0]
    const sources = image.match(/srcset="([^"]+)"/)[1]
    const sizes = image.match(/sizes="([^"]+)"/)[1]
    assert.ok(preload.includes(`imagesrcset="${sources}"`), design.page)
    assert.ok(preload.includes(`imagesizes="${sizes}"`), design.page)
    for (const candidate of sources.split(', ')) {
      const [path] = candidate.split(' ')
      assert.ok(readFileSync(new URL(`../../public${path}`, import.meta.url)).length)
    }
  }
})

test('every design shows the whole résumé', () => {
  const plain = s => s.replace(/\*\*|\*|\[|\]/g, '')
  for (const design of DESIGNS) {
    const body = text(page(design).out)
    // The years tokens stay as they are: build-stamps fills them later.
    const expected = [
      plain(resume.lead),
      ...resume.about.map(plain),
      ...resume.jobs.flatMap(job => [job.org, ...job.bullets.map(plain)]),
      ...resume.skills.flatMap(group => group.items),
      ...resume.certifications.map(cert => cert.title),
      ...resume.education.map(school => school.name),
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
    assert.doesNotMatch(
      text(off.out),
      /opportunities|new work|open to new/i,
      `${design.page} should not say it when not`,
    )
    assert.deepEqual(off.missing, [], `${design.page}/index.html`)
    assert.doesNotMatch(off.out, /portfolio:\/?available/, `${design.page} leaves a marker behind`)
  }
})

test('no design writes the title itself, so a new one reaches all four', () => {
  for (const design of DESIGNS) {
    const html = readFileSync(new URL(`../../pages/portfolio/${design.page}/index.html`, import.meta.url), 'utf8')
    assert.ok(
      !html.toLowerCase().includes(resume.title.toLowerCase()),
      `${design.page}/index.html names the title: use <!--portfolio:title-->`,
    )
  }
  const { out } = page(
    DESIGNS.find(design => design.page === 'v4'),
    { ...resume, title: 'Staff Engineer' },
  )
  assert.match(out, /<span class="mast-role">Staff Engineer<\/span>/)
})

test('every link that leaves the site opens in a new tab, without an opener', () => {
  for (const design of DESIGNS) {
    const links = [...page(design).out.matchAll(/<a\b[^>]*\shref="https?:\/\/[^"]*"[^>]*>/g)].map(([tag]) => tag)
    assert.ok(
      links.some(tag => tag.includes(resume.github.url)),
      `${design.page} links GitHub`,
    )
    for (const tag of links) {
      assert.match(tag, /\starget="_blank"/, `${design.page}: ${tag}`)
      assert.match(tag, /\srel="[^"]*\bnoopener\b/, `${design.page}: ${tag}`)
    }
  }
})

test('every design names / as its canonical and its og:url, whichever design / serves', () => {
  for (const design of DESIGNS) {
    const { head } = renderPortfolio(design, { designs: DESIGNS, origin: ORIGIN })
    assert.ok(head.includes(`<link rel="canonical" href="${ORIGIN}/" />`), design.page)
    assert.ok(head.includes(`<meta property="og:url" content="${ORIGIN}/" />`), design.page)
  }
})

test('every in-page link lands on an id', () => {
  for (const design of DESIGNS) {
    const { out } = page(design)
    const ids = new Set([...out.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]))
    for (const [, id] of out.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(id), `${design.page}: #${id}`)
  }
})

test('the nav lists the sections in the order the page has them', () => {
  for (const design of DESIGNS) {
    const { out } = page(design)
    const nav = out.match(/<nav [^>]*aria-label="(?:Primary|Portfolio sections)"[\s\S]*?<\/nav>/)[0]
    const linked = [...nav.matchAll(/href="#([^"]+)"/g)].map(m => m[1])
    const sections = [...out.matchAll(/<section id="([^"]+)"/g)].map(m => m[1])
    assert.deepEqual(linked, sections, design.page)
  }
})

test('the switcher marks this design and links each other at its own address', () => {
  const nav = switcher('v3', DESIGNS)
  assert.match(nav, /<span class="ds-pill is-current" aria-current="page">Postmark<\/span>/)
  assert.match(nav, /<a class="ds-pill" href="\/v1\/">Editorial<\/a>/)
  assert.match(nav, /<a class="ds-pill" href="\/v4\/">Sunday<\/a>/)
  assert.equal((nav.match(/ds-pill/g) || []).length, DESIGNS.length)
})

test("the structured data parses and names this design's page", () => {
  for (const design of DESIGNS) {
    const { jsonld } = renderPortfolio(design, { designs: DESIGNS, origin: ORIGIN })
    const json = jsonld.replace(/^<script[^>]*>|<\/script>$/g, '').trim()
    const data = JSON.parse(json)
    const [person, site, webpage] = data['@graph']
    assert.equal(person.name, resume.name)
    assert.equal(person.hasOccupation.length, resume.jobs.length)
    assert.equal(site['@id'], `${ORIGIN}/#website`)
    assert.equal(webpage.url, `${ORIGIN}/${design.page}/`)
  }
})
