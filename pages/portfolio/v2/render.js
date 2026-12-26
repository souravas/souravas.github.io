// Systems Ledger's sections, rendered from the shared résumé
// (shared/portfolio/resume.js) at build time: the ledger of work with its
// band of outcomes, the bill of materials, the record rows and the
// contact form. The portfolio plugin puts them at index.html's
// <!--portfolio:sections--> marker.

import { escapeHtml } from '../../../shared/components/page-html.js'
import { bareUrl, contactForm, external, facts, inline, jobDates } from '../../../shared/portfolio/render.js'

const pad = n => String(n).padStart(2, '0')
const capitalize = text => text[0].toUpperCase() + text.slice(1)

export default function ledger(r) {
  const section = (n, id, title, note, body) =>
    [
      `<section id="${id}" class="section container">`,
      '<header class="sec-head">',
      `<span class="sec-tag mono">Sec. ${pad(n)}</span>`,
      `<h2 class="sec-title">${title}</h2>`,
      note ? `<span class="sec-note mono">${note}</span>` : '',
      '</header>',
      body,
      '</section>',
    ]
      .filter(Boolean)
      .join('\n')

  const about = section(
    2,
    'about',
    'A profile of the engineer',
    '',
    [
      '<div class="about-grid">',
      '<div class="prose">',
      ...r.about.map((text, i) => `<p${i === 0 ? ' class="has-dropcap"' : ''}>${inline(text)}</p>`),
      '</div>',
      '<dl class="spec">',
      ...facts(r).map(
        ([key, value]) =>
          `<div class="spec-row"><dt class="mono">${capitalize(key)}</dt><dd>${escapeHtml(value)}</dd></div>`,
      ),
      '</dl>',
      '</div>',
    ].join('\n'),
  )

  const first = r.jobs.at(-1).start.slice(0, 4)
  const work = section(
    1,
    'work',
    'Record of work',
    `${first} → present`,
    [
      '<ol class="ledger">',
      ...r.jobs.map((job, i) =>
        [
          '<li class="entry">',
          '<div class="e-meta">',
          `<span class="e-idx mono">Entry ${pad(r.jobs.length - i)}</span>`,
          `<span class="e-when mono">${jobDates(job)}</span>`,
          `<span class="e-role">${escapeHtml(job.role)} · ${escapeHtml(job.mode)}</span>`,
          '</div>',
          '<div class="e-main">',
          '<h3 class="e-org">',
          `<img src="${job.logo}" alt="" width="40" height="40" loading="lazy" decoding="async" />`,
          `<a ${external(job.url)}>${escapeHtml(job.org)}</a>`,
          '</h3>',
          '<ul class="e-bullets">',
          ...job.bullets.map(text => `<li>${inline(text, { metric: 'm' })}</li>`),
          '</ul>',
          '</div>',
          '</li>',
        ].join('\n'),
      ),
      '</ol>',
    ].join('\n'),
  )

  const band = [
    '<aside class="band" aria-label="Measured outcomes">',
    '<div class="container band-grid">',
    ...r.outcomes.map(
      ([value, label]) =>
        `<div class="band-cell"><span class="band-num count">${value}</span><span class="band-lbl mono">${escapeHtml(label)}</span></div>`,
    ),
    '</div>',
    '</aside>',
  ].join('\n')

  let item = 0
  const skills = section(
    3,
    'skills',
    'Bill of materials',
    'Tools in active service',
    [
      '<div class="bom">',
      ...r.skills.map(group =>
        [
          '<div class="bom-group">',
          `<h3 class="mono">${escapeHtml(group.short ?? group.title)}</h3>`,
          '<ul>',
          ...group.items.map(name => `<li><span class="bom-i mono">${pad(++item)}</span>${escapeHtml(name)}</li>`),
          '</ul>',
          '</div>',
        ].join('\n'),
      ),
      '</div>',
    ].join('\n'),
  )

  const credentials = section(
    4,
    'credentials',
    'Verified records',
    'Certifications · education',
    [
      '<h3 class="sub mono">Certifications</h3>',
      '<ul class="rows">',
      ...r.certifications.map(cert =>
        [
          `<li><a class="row" ${external(cert.url)}>`,
          `<span class="row-title">${escapeHtml(cert.title)}</span>`,
          `<span class="row-meta mono">${escapeHtml(cert.issuer)} · ${escapeHtml(cert.date)}</span>`,
          '<span class="row-arrow" aria-hidden="true">↗&#xFE0E;</span>',
          '</a></li>',
        ].join('\n'),
      ),
      '</ul>',
      '<h3 class="sub mono">Education</h3>',
      '<ul class="rows">',
      ...r.education.map(school =>
        [
          `<li><a class="row row-edu" ${external(school.url)}>`,
          `<img src="${school.logo}" alt="" width="36" height="36" loading="lazy" decoding="async" />`,
          `<span class="row-title">${escapeHtml(school.name)} <span class="row-sub">${escapeHtml(school.degree)}</span></span>`,
          `<span class="row-meta mono">${escapeHtml(school.when)}</span>`,
          '<span class="row-arrow" aria-hidden="true">↗&#xFE0E;</span>',
          '</a></li>',
        ].join('\n'),
      ),
      '</ul>',
    ].join('\n'),
  )

  const contact = section(
    5,
    'contact',
    'Open a line',
    'All transmissions read',
    [
      '<div class="contact-grid">',
      '<div class="contact-side">',
      `<p class="dek dek-sm">${inline(r.contactNote)}</p>`,
      '<dl class="spec">',
      `<div class="spec-row"><dt class="mono">Email</dt><dd><a href="mailto:${r.email}">${r.email}</a></dd></div>`,
      `<div class="spec-row"><dt class="mono">Phone</dt><dd><a href="tel:${r.phone.tel}">${r.phone.text}</a></dd></div>`,
      `<div class="spec-row"><dt class="mono">LinkedIn</dt><dd><a ${external(r.linkedin.url)}>/in/${r.linkedin.handle}&nbsp;↗&#xFE0E;</a></dd></div>`,
      `<div class="spec-row"><dt class="mono">GitHub</dt><dd><a ${external(r.github.url)}>@${r.github.handle}&nbsp;↗&#xFE0E;</a></dd></div>`,
      '</dl>',
      '</div>',
      contactForm({
        r,
        row: 'f-row',
        label: 'mono',
        numbered: true,
        button:
          '<button class="btn btn-solid" type="submit"><span aria-live="polite">Transmit message</span> <span aria-hidden="true">→</span></button>',
        words: { sending: 'Transmitting…' },
      }),
      '</div>',
    ].join('\n'),
  )

  // The hero's contact links.
  const socials = [
    `<li><a href="mailto:${r.email}">${r.email}</a></li>`,
    `<li><a href="tel:${r.phone.tel}">${r.phone.text}</a></li>`,
    `<li><a ${external(r.github.url)}>${bareUrl(r.github.url).replace('.com', '')}&nbsp;↗&#xFE0E;</a></li>`,
    `<li><a ${external(r.linkedin.url)}>${bareUrl(r.linkedin.url).replace('.com/in', '')}&nbsp;↗&#xFE0E;</a></li>`,
  ].join('\n')

  return { socials, sections: [work, band, about, skills, credentials, contact].join('\n\n') }
}
