// What the four portfolio designs (v1–v4) share at build time: helpers for
// turning the résumé (resume.js) into HTML, and the blocks every design
// uses the same way: the head's metadata, the structured data, the saved
// theme, the design switcher and the contact form.
//
// A design's index.html marks where its content goes with comments such
// as <!--portfolio:sections-->. The portfolio plugin in build/documents.js
// fills each one with renderPortfolio(): the blocks below, plus the ones
// the design's own renderer adds (designs.js lists them).

import { readFileSync } from 'node:fs'
import { escapeHtml, icons } from '../components/page-html.js'
import { resume } from './resume.js'

// Résumé text to HTML: **bold**, *italic*, and [outcome] as a metric with
// the design's class for it. An outcome is set in one unbroken span with
// the word before it ("by 25%"), so none is left alone on a line; a
// no-break space does not hold, since the figure is an inline block.
export const inline = (text, { metric = 'metric' } = {}) =>
  escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/([^\s<>]+ )(\[.+?\])/g, '<span class="with-metric">$1$2</span>')
    .replace(/\[(.+?)\]/g, (_, value) => `<span class="${metric}">${value}</span>`)

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const month = iso => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`

// A job's dates as the pages write them: "Oct 2022 — Present".
export const jobDates = job => `${month(job.start)} — ${job.end ? month(job.end) : 'Present'}`

// The current role, as the About section and the heroes give it.
const currentRole = (r = resume) => `${r.jobs[0].role} · ${r.jobs[0].org}`

// The About section's facts, the current role first.
export const facts = (r = resume) => [['role', currentRole(r)], ...r.facts]

// Where Sourav works from: "India · Remote / Hybrid / On-site".
const whereabouts = (r = resume) => `${r.location} · ${r.workModes}`

// The opening of a link that leaves the site.
export const external = url => `href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer"`

// The certification logos (Font Awesome brand marks), by the name a
// certification's `icon` gives.
export const LOGOS = {
  aws: '<svg viewBox="0 0 640 512" width="26" height="26"><path d="M180.4 203c-.7 22.7 10.6 32.7 10.9 39.1a8.2 8.2 0 0 1 -4.1 6.3l-12.8 9a10.7 10.7 0 0 1 -5.6 1.9c-.4 0-8.2 1.8-20.5-25.6a78.6 78.6 0 0 1 -62.6 29.5c-16.3 .9-60.4-9.2-58.1-56.2-1.6-38.3 34.1-62.1 70.9-60.1 7.1 0 21.6 .4 47 6.3v-15.6c2.7-26.5-14.7-47-44.8-43.9-2.4 0-19.4-.5-45.8 10.1-7.4 3.4-8.3 2.8-10.8 2.8-7.4 0-4.4-21.5-2.9-24.2 5.2-6.4 35.9-18.4 65.9-18.2a76.9 76.9 0 0 1 55.7 17.3 70.3 70.3 0 0 1 17.7 52.4l0 69.3zM94 235.4c32.4-.5 46.2-20 49.3-30.5 2.5-10.1 2.1-16.4 2.1-27.4-9.7-2.3-23.6-4.9-39.6-4.9-15.2-1.1-42.8 5.6-41.7 32.3-1.2 16.8 11.1 31.4 30 30.5zm170.9 23.1c-7.9 .7-11.5-4.9-12.7-10.4l-49.8-164.7c-1-2.8-1.6-5.7-1.9-8.6a4.6 4.6 0 0 1 3.9-5.3c.2 0-2.1 0 22.3 0 8.8-.9 11.6 6 12.6 10.4l35.7 140.8 33.2-140.8c.5-3.2 2.9-11.1 12.8-10.2h17.2c2.2-.2 11.1-.5 12.7 10.4l33.4 142.6L421 80.1c.5-2.2 2.7-11.4 12.7-10.4h19.7c.9-.1 6.2-.8 5.3 8.6-.4 1.9 3.4-10.7-52.8 169.9-1.2 5.5-4.8 11.1-12.7 10.4h-18.7c-10.9 1.2-12.5-9.7-12.7-10.8L328.7 110.7l-32.8 137c-.2 1.1-1.7 11.9-12.7 10.8h-18.3zm273.5 5.6c-5.9 0-33.9-.3-57.4-12.3a12.8 12.8 0 0 1 -7.8-11.9v-10.8c0-8.5 6.2-6.9 8.8-5.9 10 4.1 16.5 7.1 28.8 9.6 36.7 7.5 52.8-2.3 56.7-4.5 13.2-7.8 14.2-25.7 5.3-35-10.5-8.8-15.5-9.1-53.1-21-4.6-1.3-43.7-13.6-43.8-52.4-.6-28.2 25.1-56.2 69.5-56 12.7 0 46.4 4.1 55.6 15.6 1.4 2.1 2 4.6 1.9 7v10.1c0 4.4-1.6 6.7-4.9 6.7-7.7-.9-21.4-11.2-49.2-10.8-6.9-.4-39.9 .9-38.4 25-.4 19 26.6 26.1 29.7 26.9 36.5 11 48.7 12.8 63.1 29.6 17.1 22.3 7.9 48.3 4.4 55.4-19.1 37.5-68.4 34.4-69.3 34.4zm40.2 104.9c-70 51.7-171.7 79.3-258.5 79.3A469.1 469.1 0 0 1 2.8 327.5c-6.5-5.9-.8-14 7.2-9.5a637.4 637.4 0 0 0 316.9 84.1 630.2 630.2 0 0 0 241.6-49.6c11.8-5 21.8 7.8 10.1 16.4zm29.2-33.3c-9-11.5-59.3-5.4-81.8-2.7-6.8 .8-7.9-5.1-1.8-9.5 40.1-28.2 105.9-20.1 113.4-10.6 7.6 9.5-2.1 75.4-39.6 106.9-5.8 4.9-11.3 2.3-8.7-4.1 8.4-21.3 27.4-68.5 18.4-80z"/></svg>',
  hackerrank:
    '<svg viewBox="0 0 512 512" width="26" height="26"><path d="M477.5 128C463 103.1 285.1 0 256.2 0S49.3 102.8 34.8 128s-14.5 230.8 0 256 192.4 128 221.3 128S463 409.1 477.5 384s14.5-231 0-256zM316.1 414.2c-4 0-40.9-35.8-38-38.7 .9-.9 6.3-1.5 17.6-1.8 0-26.2 .6-68.6 .9-86.3 0-2-.4-3.4-.4-5.9h-79.9c0 7.1-.5 36.2 1.4 72.9 .2 4.5-1.6 6-5.7 5.9-10.1 0-20.3-.1-30.4-.1-4.1 0-5.9-1.5-5.7-6.1 .9-33.4 3-84-.2-212.7v-3.2c-9.7-.4-16.4-1-17.3-1.8-2.9-2.9 34.5-38.7 38.5-38.7s41.2 35.8 38.3 38.7c-.9 .9-7.9 1.5-16.8 1.8v3.2c-2.4 25.8-2 79.6-2.6 105.4h80.3c0-4.6 .4-34.7-1.2-83.6-.1-3.4 1-5.2 4.2-5.2 11.1-.1 22.2-.1 33.2-.1 3.5 0 4.6 1.7 4.5 5.4C333 354.6 336 341.3 336 373.7c8.9 .4 16.8 1 17.7 1.8 2.9 2.9-33.6 38.7-37.6 38.7z"/></svg>',
  coursera:
    '<svg viewBox="0 0 640 512" width="26" height="26"><path d="M320 32c-8.1 0-16.1 1.4-23.7 4.1L15.8 137.4C6.3 140.9 0 149.9 0 160s6.3 19.1 15.8 22.6l57.9 20.9C57.3 229.3 48 259.8 48 291.9l0 28.1c0 28.4-10.8 57.7-22.3 80.8c-6.5 13-13.9 25.8-22.5 37.6C0 442.7-.9 448.3.9 453.4s6 8.9 11.2 10.2l64 16c4.2 1.1 8.7 .3 12.4-2s6.3-6.1 7.1-10.4c8.6-42.8 4.3-81.2-2.1-108.7C90.3 344.3 86 329.8 80 316.5l0-24.6c0-30.2 10.2-58.7 27.9-81.5c12.9-15.5 29.6-28 49.2-35.7l157-61.7c8.2-3.2 17.5 .8 20.7 9s-.8 17.5-9 20.7l-157 61.7c-12.4 4.9-23.3 12.4-32.2 21.6l159.6 57.6c7.6 2.7 15.6 4.1 23.7 4.1s16.1-1.4 23.7-4.1L624.2 182.6c9.5-3.4 15.8-12.5 15.8-22.6s-6.3-19.1-15.8-22.6L343.7 36.1C336.1 33.4 328.1 32 320 32zM128 408c0 35.3 86 72 192 72s192-36.7 192-72l.7-145.4-142.2 51.4c-11.1 4-22.8 6-34.5 6s-23.5-2-34.5-6L143.3 262.6 128 408z"/></svg>',
}

// The head's metadata: title, description, canonical, link previews and
// icons. Every design names / as its canonical and as its og:url, so
// search engines index one copy of the résumé and a link preview files a
// share under /, whichever design / served it (Sunday by default).
export function head({ r = resume, origin } = {}) {
  const { meta } = r
  const image = type => [
    `<meta property="og:image" content="${origin}/assets/og-cover.${type === 'image/jpeg' ? 'jpg' : 'webp'}" />`,
    `<meta property="og:image:type" content="${type}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${escapeHtml(meta.imageAlt)}" />`,
  ]
  return [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="author" content="${escapeHtml(r.name)}" />`,
    '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />',
    `<link rel="canonical" href="${origin}/" />`,
    `<meta property="og:site_name" content="${escapeHtml(r.name)}" />`,
    '<meta property="og:locale" content="en_US" />',
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:url" content="${origin}/" />`,
    '<meta property="og:type" content="profile" />',
    `<meta property="profile:first_name" content="${escapeHtml(r.name)}" />`,
    `<meta property="profile:username" content="${escapeHtml(r.github.handle)}" />`,
    ...image('image/jpeg'),
    ...image('image/webp'),
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${origin}/assets/og-cover.jpg" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(meta.imageAlt)}" />`,
    icons(true),
    `<meta name="apple-mobile-web-app-title" content="${escapeHtml(r.name)}" />`,
    '<link rel="manifest" href="/manifest.webmanifest" />',
  ].join('\n  ')
}

// The structured data (schema.org JSON-LD): the person, the site, and this
// design's page. __BUILD_DATE__ and __YEARS__ are filled by build-stamps,
// which runs after this.
function jsonLd(url, { r = resume, origin } = {}) {
  const org = job => ({ '@type': 'Organization', name: job.org, url: job.url })
  const [current] = r.jobs
  const person = {
    '@type': 'Person',
    '@id': `${origin}/#person`,
    name: r.name,
    ...(r.fullName ? { alternateName: r.fullName } : {}),
    givenName: r.name,
    url: `${origin}/`,
    image: {
      '@type': 'ImageObject',
      '@id': `${origin}/#profile-image`,
      url: `${origin}${r.photo.src}`,
      width: r.photo.width,
      height: r.photo.height,
      caption: `${r.name} — ${r.title}`,
    },
    nationality: { '@type': 'Country', name: r.location },
    description: r.meta.summary,
    jobTitle: r.title,
    knowsAbout: r.knowsAbout,
    sameAs: [r.github.url, r.linkedin.url],
    email: r.email,
    telephone: r.phone.schema,
    address: { '@type': 'PostalAddress', addressCountry: 'IN' },
    contactPoint: { '@type': 'ContactPoint', contactType: 'Personal', telephone: r.phone.schema, email: r.email },
    worksFor: { '@type': 'OrganizationRole', roleName: current.role, startDate: current.start, worksFor: org(current) },
    hasOccupation: r.jobs.map(job => ({
      '@type': 'EmployeeRole',
      roleName: job.role,
      startDate: job.start,
      ...(job.end ? { endDate: job.end } : {}),
      memberOf: org(job),
    })),
    alumniOf: r.education.map(school => ({
      '@type': school.college ? 'CollegeOrUniversity' : 'EducationalOrganization',
      name: school.schemaName ?? school.name,
      url: school.url,
    })),
  }
  const site = {
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    url: `${origin}/`,
    name: `${r.name} — ${r.title}`,
    description: r.meta.site,
    inLanguage: 'en',
    publisher: { '@id': `${origin}/#person` },
  }
  const page = {
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: r.meta.title,
    description: r.meta.description,
    inLanguage: 'en',
    dateModified: '__BUILD_DATE__',
    isPartOf: { '@id': `${origin}/#website` },
    about: { '@id': `${origin}/#person` },
    mainEntity: { '@id': `${origin}/#person` },
    primaryImageOfPage: { '@type': 'ImageObject', url: `${origin}/assets/og-cover.webp`, width: 1200, height: 630 },
  }
  const data = { '@context': 'https://schema.org', '@graph': [person, site, page] }
  return `<script type="application/ld+json">\n${JSON.stringify(data, null, 2)}\n  </script>`
}

// Direct links remain usable without scripts.
export function switcher(page, designs) {
  const pills = designs.map(design =>
    design.page === page
      ? `<span class="ds-pill is-current" aria-current="page">${escapeHtml(design.name)}</span>`
      : `<a class="ds-pill" href="/${design.page}/">${escapeHtml(design.name)}</a>`,
  )
  const choices = designs.map(design => `<option value="${design.page}">${escapeHtml(design.name)}</option>`)
  return `<nav class="design-switch" aria-label="Site design">
    <span class="design-switch-label">Design</span>
    ${pills.join('\n')}
    <div class="home-design" hidden>
      <label for="home-design">Homepage</label>
      <select id="home-design"><option value="">Default (Sunday)</option><option value="random">Random daily</option>${choices.join('')}</select>
      <span role="status"></span>
    </div>
  </nav>`
}

// The contact form, which shared/portfolio/page.js sends to Formspree
// (or offers a mail link on failure). A design picks
// the class of its rows and labels, may number the labels, sets its own
// button, and may word the button's progress (data-sending, data-sent).
export function contactForm({
  r = resume,
  row = 'row',
  label = '',
  numbered = false,
  before = '',
  button,
  words = {},
}) {
  const fields = [
    [
      'name',
      'Your name *',
      '<input id="name" name="name" type="text" required placeholder="Jane Doe" autocomplete="name" aria-describedby="name-help" />',
      'Enter your full name',
    ],
    [
      'email',
      'Email *',
      '<input id="email" name="email" type="email" required placeholder="jane@company.com" autocomplete="email" aria-describedby="email-help" />',
      'Enter a valid email address',
    ],
    [
      'message',
      'Message *',
      '<textarea id="message" name="message" rows="5" required placeholder="Tell me about the role, project, or question…" aria-describedby="message-help"></textarea>',
      'Describe the opportunity or inquiry',
    ],
  ]
  const labelClass = label ? ` class="${label}"` : ''
  const rows = fields.map(([id, text, control, help], i) =>
    [
      `<div class="${row}">`,
      `<label${labelClass} for="${id}">${numbered ? `0${i + 1} — ` : ''}${text}</label>`,
      control,
      `<small id="${id}-help" class="sr-only">${help}</small>`,
      '</div>',
    ].join('\n'),
  )
  const data = Object.entries(words)
    .map(([key, value]) => ` data-${key}="${escapeHtml(value)}"`)
    .join('')
  return [
    `<form id="contact-form" class="contact-form" aria-label="Contact form" action="${escapeHtml(r.form)}" method="POST" data-email="${escapeHtml(r.email)}"${data}>`,
    before,
    ...rows,
    `<div class="${row} hp" aria-hidden="true">`,
    '<label for="hp-field">Leave this field empty</label>',
    '<input id="hp-field" name="_gotcha" type="text" tabindex="-1" autocomplete="off" />',
    '</div>',
    button,
    '</form>',
  ]
    .filter(Boolean)
    .join('\n')
}

// Inlined in each design's head: the saved or preferred theme, set before
// the first paint. Read on every render, so dev picks up an edit to it.
const themeHead = () =>
  readFileSync(new URL('./theme-head.js', import.meta.url), 'utf8')
    .replaceAll('\r\n', '\n')
    .trim()

// A profile link as written out: "github.com/souravas".
export const bareUrl = url => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

// Keep each preload and its portrait on the same candidate at every width.
const portraitSizes = {
  v1: '(max-width: 600px) 128px, (max-width: 1024px) min(92vw, 360px), 380px',
  v2: '(max-width: 720px) min(88vw, 400px), min(36vw, 480px)',
  v3: '(max-width: 44rem) 4.35rem, 9rem',
  v4: '(max-width: 44rem) 5rem, min(29vw, 22rem)',
}

// Every block a design's page can mark, by name: the shared ones, then
// the design's own (which may replace a shared one). `url` is the
// design's own address, /vN/, though / may serve it too by preference.
export function renderPortfolio(design, { designs, origin, r = resume }) {
  const url = `${origin}/${design.page}/`
  const companies = new Set(r.jobs.map(job => job.org)).size
  return {
    head: head({ r, origin }),
    'portrait-sizes': portraitSizes[design.page] ?? '100vw',
    'portrait-sources':
      '/assets/profile-160.webp 160w, /assets/profile-256.webp 256w, /assets/profile-400.webp 400w, /assets/profile.webp 640w',
    jsonld: jsonLd(url, { r, origin }),
    theme: `<script>\n${themeHead()}\n</script>`,
    'design-menu': `<button class="design-trigger" type="button" popovertarget="design-menu" aria-label="Change design" title="Change design"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="2" y="2" width="14" height="14" rx="2"/><path d="M2 7h14M7 7v9"/></svg></button>
      <div id="design-menu" popover aria-label="Choose design" role="group">${designs.map(d => `<a href="/${d.page}/"${d === design ? ' aria-current="page"' : ''}>${escapeHtml(d.name)}</a>`).join('')}</div>`,
    switcher: switcher(design.page, designs),
    // The hero's headline in one run, its last line kept whole...
    headline: r.headline
      .map((line, i, all) => (i === all.length - 1 ? `<span class="keep">${inline(line)}</span>` : inline(line)))
      .join(' '),
    // ...or line by line, as v1 sets it.
    'headline-lines': r.headline.map(line => `<span class="line">${inline(line)}</span>`).join('\n'),
    lead: inline(r.lead),
    // The plain-text blocks are escaped for an attribute as well, so they
    // can fill an alt text (v1's and v2's photo name the title).
    name: escapeHtml(r.name),
    title: escapeHtml(r.title),
    current: escapeHtml(currentRole(r)),
    location: escapeHtml(r.location),
    // A word joiner keeps "On-site" from breaking at its hyphen.
    'work-modes': escapeHtml(r.workModes).replaceAll('-', '-\u2060'),
    whereabouts: escapeHtml(whereabouts(r)),
    companies: String(companies),
    'companies-00': String(companies).padStart(2, '0'),
    ...design.render(r),
  }
}

// A design's index.html with its markers filled: each
// <!--portfolio:name--> with that block (renderPortfolio), and what stands
// between <!--portfolio:available--> and <!--portfolio:/available--> (each
// design's own way of saying Sourav is open to new roles) kept only while
// the résumé's `available` is true. `missing` hears of a marker nothing
// fills; the portfolio plugin in build/documents.js and the tests use this.
export function fillPage(html, blocks, { r = resume, missing = () => {} } = {}) {
  return html
    .replace(/<!--portfolio:available-->([\s\S]*?)<!--portfolio:\/available-->/g, (_, part) =>
      r.available ? part : '',
    )
    .replace(/<!--portfolio:([\w-]+)-->/g, (marker, name) => {
      if (name in blocks) return blocks[name]
      missing(marker)
      return ''
    })
}
