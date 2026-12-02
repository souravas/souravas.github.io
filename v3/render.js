// Control Room's sections, rendered from the shared résumé
// (shared/portfolio/resume.js) at build time: the config panel, the deploy
// log, the services, the audits and boot sequence, and the contact
// console. The portfolio plugin puts them at index.html's
// <!--portfolio:sections--> marker.

import { bareUrl, contactForm, escapeHtml, external, facts, inline, jobDates } from '../shared/portfolio/render.js'

const LED = '<span class="status-led ok" aria-hidden="true"></span>'

// Each service card's sparkline, in turn.
const SPARKS = [
  '0,26 24,22 48,25 72,16 96,19 120,12 144,15 168,9 192,12 216,6 240,8',
  '0,28 30,24 60,26 90,18 120,21 150,13 180,16 210,8 240,11',
  '0,24 30,27 60,20 90,23 120,14 150,18 180,10 210,13 240,7',
  '0,27 24,20 48,23 72,15 96,18 120,10 144,14 168,7 192,11 216,5 240,9',
]

export default function controlRoom(r) {
  const section = (n, id, title, status, body) => [
    `<section id="${id}" class="section container">`,
    '<header class="sec-head">',
    `<span class="sec-id mono">sys.0${n}</span>`,
    `<h2 class="sec-title">${title}</h2>`,
    `<span class="sec-status mono">${LED}${status}</span>`,
    '</header>',
    body,
    '</section>',
  ].join('\n')

  const rows = facts(r)
  const about = section(1, 'about', 'Profile', 'identity verified', [
    '<div class="about-grid">',
    '<div class="prose">',
    ...r.about.map((text) => `<p>${inline(text)}</p>`),
    '</div>',
    '<figure class="conf">',
    '<figcaption class="conf-bar mono"><span class="prompt">$</span> cat /etc/sourav.conf</figcaption>',
    '<dl class="conf-body mono">',
    ...rows.map(([key, value], i) => `<div class="conf-row"><dt>${key}</dt><dd${i === rows.length - 1 ? ' class="amber"' : ''}>${escapeHtml(value)}</dd></div>`),
    '</dl>',
    '</figure>',
    '</div>',
  ].join('\n'))

  const work = section(2, 'work', 'Deploy log', `${r.jobs.length} deployments · 0 rollbacks`, [
    '<ol class="deploys">',
    ...r.jobs.map((job) => [
      '<li class="deploy">',
      '<div class="d-rail mono" aria-hidden="true"><span class="d-node"></span></div>',
      '<article>',
      '<header class="d-head">',
      '<div class="d-org">',
      `<img src="${job.logo}" alt="${escapeHtml(job.org)} logo" width="40" height="40" loading="lazy" decoding="async" />`,
      '<div>',
      `<h3><a ${external(job.url)}>${escapeHtml(job.org)}</a></h3>`,
      `<p class="d-role mono">${escapeHtml(job.role)} · ${escapeHtml(job.mode.toLowerCase())}</p>`,
      '</div>',
      '</div>',
      '<div class="d-meta mono">',
      job.end
        ? '<span class="d-tag">archived</span>'
        : '<span class="d-tag live-tag"><span class="live-dot" aria-hidden="true"></span>in production</span>',
      `<span class="d-when">${jobDates(job).replace('Present', 'present')}</span>`,
      '</div>',
      '</header>',
      '<ul class="d-bullets">',
      ...job.bullets.map((text) => `<li>${inline(text, { metric: 'm' })}</li>`),
      '</ul>',
      '</article>',
      '</li>',
    ].join('\n')),
    '</ol>',
  ].join('\n'))

  const skills = section(3, 'skills', 'Services', 'all systems operational', [
    '<div class="services">',
    ...r.skills.map((group, i) => [
      `<article class="svc svc-${'abcd'[i % 4]}">`,
      '<header class="svc-head">',
      '<div>',
      `<span class="svc-sub mono">${escapeHtml(group.label)}</span>`,
      `<h3>${escapeHtml(group.title)}</h3>`,
      '</div>',
      `<span class="svc-status mono">${LED}operational</span>`,
      '</header>',
      `<svg class="spark" viewBox="0 0 240 36" preserveAspectRatio="none" aria-hidden="true"><polyline points="${SPARKS[i % SPARKS.length]}" /></svg>`,
      `<div class="chips">${group.items.map((item) => `<span class="chip">${escapeHtml(item)}</span>`).join('')}</div>`,
      '</article>',
    ].join('\n')),
    '</div>',
  ].join('\n'))

  // The boot sequence runs oldest first.
  const schools = [...r.education].reverse()
  const credentials = section(4, 'credentials', 'Audits', 'all checks passed', [
    '<h3 class="sub-head mono">integrity checks — certifications</h3>',
    '<div class="audits">',
    ...r.certifications.map((cert) => [
      `<a class="audit" ${external(cert.url)}>`,
      '<span class="audit-tag mono">[ pass ]</span>',
      '<span class="audit-body">',
      `<strong>${escapeHtml(cert.title)}</strong>`,
      `<span class="audit-meta mono">${escapeHtml(cert.issuer)} · ${escapeHtml(cert.date)}</span>`,
      '</span>',
      '<span class="audit-arrow" aria-hidden="true">↗</span>',
      '</a>',
    ].join('\n')),
    '</div>',
    '<h3 class="sub-head mono">boot sequence — education</h3>',
    '<div class="boot-seq">',
    ...schools.map((school, i) => [
      '<article class="edu">',
      `<span class="edu-tag mono"><span class="ok-tag">[ ok ]</span> stage_${i} · ${escapeHtml(school.when)}</span>`,
      '<div class="edu-body">',
      `<img src="${school.logo}" alt="${escapeHtml(school.name.split(',')[0])} logo" width="44" height="44" loading="lazy" decoding="async" />`,
      '<div>',
      `<h4><a ${external(school.url)}>${escapeHtml(school.name)}</a></h4>`,
      `<p class="edu-deg">${escapeHtml(school.degree)}</p>`,
      '</div>',
      '</div>',
      '</article>',
    ].join('\n')),
    '</div>',
  ].join('\n'))

  const contact = section(5, 'contact', 'Open a channel', 'channel open', [
    '<div class="contact-grid">',
    '<div class="contact-side">',
    `<p class="lead">${inline(r.contactNote)}</p>`,
    '<ul class="channels channels-stack mono">',
    `<li><span class="ch-k">mail</span><a href="mailto:${r.email}">${r.email}</a></li>`,
    `<li><span class="ch-k">tel</span><a href="tel:${r.phone.tel}">${r.phone.text}</a></li>`,
    `<li><span class="ch-k">lnk</span><a ${external(r.linkedin.url)}>/in/${r.linkedin.handle}&nbsp;↗</a></li>`,
    `<li><span class="ch-k">git</span><a ${external(r.github.url)}>@${r.github.handle}&nbsp;↗</a></li>`,
    '</ul>',
    '</div>',
    contactForm({
      r,
      label: 'mono',
      before: '<p class="form-bar mono" aria-hidden="true"><span class="prompt">$</span> mail -s "hello sourav" <span class="form-bar-status">— awaiting input<span class="caret"></span></span></p>',
      button: '<button class="btn btn-solid" type="submit">\n<span aria-live="polite">Transmit</span>\n<span aria-hidden="true">▸</span>\n</button>',
      words: { sending: 'Transmitting…', sent: 'Transmission ok ✓' },
    }),
    '</div>',
  ].join('\n'))

  // The hero's contact channels.
  const channels = [
    `<li><span class="ch-k">mail</span><a href="mailto:${r.email}">${r.email}</a></li>`,
    `<li><span class="ch-k">tel</span><a href="tel:${r.phone.tel}">${r.phone.text}</a></li>`,
    `<li><span class="ch-k">git</span><a ${external(r.github.url)}>${bareUrl(r.github.url)}&nbsp;↗</a></li>`,
    `<li><span class="ch-k">lnk</span><a ${external(r.linkedin.url)}>${bareUrl(r.linkedin.url)}&nbsp;↗</a></li>`,
  ].join('\n')

  return { channels, sections: [about, work, skills, credentials, contact].join('\n\n') }
}
