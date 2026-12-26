// The sections Editorial (v1), Postmark (v3) and Sunday (v4) share: the
// same markup and classes, which each design's stylesheet sets its own
// way, and the hero's contact links. Work comes first, and a section's
// title is its plain name, as the nav has it. The options cover where they
// differ: v1 numbers its section heads, keeps each section in a .container,
// puts an arrow on each certification, has its own submit button and gives
// its contact links icons.

import { escapeHtml } from '../components/page-html.js'
import { LOGOS, bareUrl, contactForm, external, facts, inline, jobDates } from './render.js'

const CERT_ARROW =
  '<svg class="cert-arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>'

// The contact links' icons: mail, phone, GitHub, LinkedIn.
const ICON = {
  mail: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  phone:
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.86 19.86 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.86 19.86 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  github:
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.69 1.25 3.34.96.1-.74.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.18-3.09-.12-.3-.51-1.5.11-3.11 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.62 1.61.23 2.81.11 3.11.74.8 1.18 1.83 1.18 3.09 0 4.43-2.69 5.4-5.25 5.69.41.36.78 1.07.78 2.16 0 1.56-.01 2.81-.01 3.19 0 .31.21.67.8.56C20.21 21.38 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5z"/></svg>',
  linkedin:
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M20.5 3h-17A1.5 1.5 0 002 4.5v15A1.5 1.5 0 003.5 21h17a1.5 1.5 0 001.5-1.5v-15A1.5 1.5 0 0020.5 3zM8 18H5.5v-9H8v9zm-1.25-10.25a1.46 1.46 0 110-2.92 1.46 1.46 0 010 2.92zM18.5 18H16v-4.74c0-1.42-.59-1.91-1.35-1.91A1.86 1.86 0 0013 13.46V18h-2.5V9H13v1.27a2.84 2.84 0 012.5-1.46c1.85 0 3 1.06 3 3.37V18z"/></svg>',
}

export const editorial =
  ({
    numbered = false,
    container = false,
    arrows = false,
    icons = false,
    button = '<button class="btn" type="submit">\n<span aria-live="polite">Send message</span>\n</button>',
  } = {}) =>
  r => {
    // The hero's contact links: with icons and the full addresses (v1), or
    // as plain names. GitHub and LinkedIn open in a new tab, as every other
    // link that leaves the site does.
    const socials = icons
      ? [
          `<a href="mailto:${r.email}" class="social-link">\n${ICON.mail}\n${r.email}\n</a>`,
          `<a href="tel:${r.phone.tel}" class="social-link">\n${ICON.phone}\n${r.phone.text}\n</a>`,
          `<a ${external(r.github.url)} class="social-link">\n${ICON.github}\n${bareUrl(r.github.url)}\n</a>`,
          `<a ${external(r.linkedin.url)} class="social-link">\n${ICON.linkedin}\n${bareUrl(r.linkedin.url)}\n</a>`,
        ].join('\n')
      : `<a href="mailto:${r.email}">${r.email}</a><a href="tel:${r.phone.tel}">${r.phone.text}</a><a ${external(r.github.url)}>GitHub</a><a ${external(r.linkedin.url)}>LinkedIn</a>`

    const sectionClass = container ? 'section container' : 'section'
    const section = (n, id, title, body) =>
      [
        `<section id="${id}" class="${sectionClass}">`,
        '<div class="section-head">',
        numbered ? `<span class="mono section-num" aria-hidden="true">0${n}</span>` : '',
        `<h2 class="section-title">${title}</h2>`,
        '</div>',
        body,
        '</section>',
      ]
        .filter(Boolean)
        .join('\n')

    const about = section(
      2,
      'about',
      'About',
      [
        '<div class="about-grid">',
        ...r.about.map(text => `<p class="prose">${inline(text)}</p>`),
        '<ul class="kv">',
        ...facts(r).map(([key, value]) => `<li><span class="mono">${key}</span><span>${escapeHtml(value)}</span></li>`),
        '</ul>',
        '</div>',
      ].join('\n'),
    )

    const work = section(
      1,
      'work',
      'Work',
      [
        '<ol class="timeline">',
        ...r.jobs.map(job =>
          [
            '<li class="t-item">',
            '<header class="t-head">',
            '<div class="t-org">',
            `<img src="${job.logo}" alt="${escapeHtml(job.org)} logo" width="44" height="44" loading="lazy" decoding="async" />`,
            '<div>',
            `<h3><a ${external(job.url)}>${escapeHtml(job.org)}</a></h3>`,
            `<p class="t-role">${escapeHtml(job.role)} · ${escapeHtml(job.mode)}</p>`,
            '</div>',
            '</div>',
            `<span class="t-when mono">${jobDates(job)}</span>`,
            '</header>',
            '<ul class="t-bullets">',
            ...job.bullets.map(text => `<li>${inline(text)}</li>`),
            '</ul>',
            '</li>',
          ].join('\n'),
        ),
        '</ol>',
      ].join('\n'),
    )

    const skills = section(
      3,
      'skills',
      'Skills',
      [
        '<div class="skill-groups">',
        ...r.skills.map(group =>
          [
            '<article class="tile">',
            `<header><span class="mono">${escapeHtml(group.label)}</span><h3>${escapeHtml(group.title)}</h3></header>`,
            `<div class="chips">${group.items.map(item => `<span class="chip">${escapeHtml(item)}</span>`).join(' ')}</div>`,
            '</article>',
          ].join('\n'),
        ),
        '</div>',
      ].join('\n'),
    )

    const credentials = section(
      4,
      'credentials',
      'Credentials',
      [
        '<h3 class="sub-title">Certifications</h3>',
        '<div class="grid cards">',
        ...r.certifications.map(cert =>
          [
            `<a class="cert" ${external(cert.url)}>`,
            `<div class="cert-icon" aria-hidden="true">${LOGOS[cert.icon]}</div>`,
            '<div class="cert-body">',
            `<h4>${escapeHtml(cert.title)}</h4>`,
            `<p class="muted">${escapeHtml(cert.issuer)} · ${escapeHtml(cert.date)}</p>`,
            '</div>',
            arrows ? CERT_ARROW : '',
            '</a>',
          ]
            .filter(Boolean)
            .join('\n'),
        ),
        '</div>',
        '<h3 class="sub-title">Education</h3>',
        '<div class="grid cards">',
        ...r.education.map(school =>
          [
            '<article class="edu">',
            `<img src="${school.logo}" alt="${escapeHtml(school.name.split(',')[0])} logo" width="48" height="48" loading="lazy" decoding="async" />`,
            '<div>',
            `<h4><a ${external(school.url)}>${escapeHtml(school.name)}</a></h4>`,
            `<p class="muted">${escapeHtml(school.degree)}</p>`,
            `<p class="mono small">${escapeHtml(school.when)}</p>`,
            '</div>',
            '</article>',
          ].join('\n'),
        ),
        '</div>',
      ].join('\n'),
    )

    const contact = section(
      5,
      'contact',
      'Contact',
      [
        '<div class="contact-wrap">',
        '<div class="contact-side">',
        `<p class="lead">${inline(r.contactNote)}</p>`,
        '<ul class="kv">',
        `<li><span class="mono">email</span><a href="mailto:${r.email}">${r.email}</a></li>`,
        `<li><span class="mono">phone</span><a href="tel:${r.phone.tel}">${r.phone.text}</a></li>`,
        `<li><span class="mono">linkedin</span><a ${external(r.linkedin.url)}>/in/${r.linkedin.handle}</a></li>`,
        `<li><span class="mono">github</span><a ${external(r.github.url)}>@${r.github.handle}</a></li>`,
        '</ul>',
        '</div>',
        contactForm({ r, button }),
        '</div>',
      ].join('\n'),
    )

    return { socials, sections: [work, about, skills, credentials, contact].join('\n\n') }
  }
