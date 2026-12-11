// The books behind /books. Each category is a folder here (social,
// habits, …) and each book a folder inside its category, holding the
// summary as note.md and a one-line index.html for Vite to build from.
// The note opens with front matter that names the book:
//
//   ---
//   title: Platonic
//   author: Marisa G. Franco
//   year: 2022
//   summary: One sentence for /books and the page's description.
//   ---
//
// findBooks reads them all; vite.config.js gives each a route at
// /books/<book>/ and renders /books' shelf and /learn's Books cards
// with the functions below.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { escapeHtml, noteTime } from '../code/render.js'

const FIELDS = ['title', 'author', 'year', 'summary']
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
// The same block the note renderer strips before it reads the headings.
const FRONT_MATTER = /^﻿?---\n([\s\S]*?)\n---(?=\n|$)/

// A note's front matter as { field: value }. Only `key: value` lines, one
// per field; a value may be wrapped in quotes.
export function frontMatter(source, file) {
  const match = FRONT_MATTER.exec(source.replace(/\r\n?/g, '\n'))
  if (!match) throw new Error(`${file}: the note must open with front matter (title, author, year, summary)`)
  const fields = {}
  for (const line of match[1].split('\n')) {
    if (!line.trim()) continue
    const pair = /^([a-z]+):\s*(.*?)\s*$/.exec(line)
    if (!pair) throw new Error(`${file}: front matter line "${line}" is not "key: value"`)
    const [, key, raw] = pair
    if (!FIELDS.includes(key)) throw new Error(`${file}: unknown front matter field "${key}"`)
    if (key in fields) throw new Error(`${file}: "${key}" is given twice`)
    fields[key] = raw.replace(/^(["'])(.*)\1$/, '$2')
  }
  for (const key of FIELDS) {
    if (!fields[key]) throw new Error(`${file}: front matter needs a "${key}"`)
  }
  if (!/^\d{4}$/.test(fields.year)) throw new Error(`${file}: year "${fields.year}" is not a four-digit year`)
  return fields
}

const folders = (dir) =>
  readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)

// Every book under `dir` (pages/learn/books), sorted by category and then
// title. `base` is that folder relative to the project, for the routes map.
export function findBooks(dir, base = 'pages/learn/books') {
  const books = []
  for (const category of folders(dir)) {
    for (const slug of folders(join(dir, category))) {
      const folder = `${base}/${category}/${slug}`
      const note = join(dir, category, slug, 'note.md')
      if (!existsSync(note)) continue
      if (!SLUG.test(category)) throw new Error(`${base}/${category}: a category folder is lowercase words joined by hyphens`)
      if (!SLUG.test(slug)) throw new Error(`${folder}: a book folder is lowercase words joined by hyphens`)
      if (!existsSync(join(dir, category, slug, 'index.html'))) throw new Error(`${folder}: has a note.md but no index.html`)
      const source = readFileSync(note, 'utf8')
      const fields = frontMatter(source, `${folder}/note.md`)
      books.push({ ...fields, time: noteTime(source), category, slug, route: `books/${slug}`, dir: folder })
    }
  }
  const seen = new Map()
  for (const book of books) {
    if (seen.has(book.slug)) throw new Error(`${book.dir} and ${seen.get(book.slug)} would both be /books/${book.slug}/`)
    seen.set(book.slug, book.dir)
  }
  return books.sort((a, b) => a.category.localeCompare(b.category) || a.title.localeCompare(b.title))
}

// "social" is Social, "personal-finance" Personal Finance.
export const categoryName = (category) =>
  category.split('-').map((word) => word[0].toUpperCase() + word.slice(1)).join(' ')

const byCategory = (books) => {
  const groups = new Map()
  for (const book of books) groups.set(book.category, [...(groups.get(book.category) ?? []), book])
  return groups
}

export const byline = (book) => `${book.author} · ${book.year} · ${book.time}`

// /books: a group per category, a card per book. shared/resume.js fills
// a card's data-read with how far the book has been read.
export function renderShelf(books) {
  if (!books.length) return '<p class="empty">No book summaries yet.</p>'
  return [...byCategory(books)]
    .map(([category, list]) => {
      const cards = list.map((book) => `<li>
  <a class="resource" href="/books/${book.slug}/">
    <div>
      <h3>${escapeHtml(book.title)}</h3>
      <p class="byline">${escapeHtml(byline(book))}<span class="read" data-read="/books/${book.slug}/"></span></p>
      <p>${escapeHtml(book.summary)}</p>
    </div>
    <span class="arrow" aria-hidden="true">→</span>
  </a>
</li>`)
      return `<section class="group" aria-labelledby="${category}">
<h2 id="${category}">${escapeHtml(categoryName(category))}</h2>
<ul class="resources" role="list">
${cards.join('\n')}
</ul>
</section>`
    })
    .join('\n')
}

// Up to three titles, then how many more: "Talk, Platonic, Quiet and 2 more".
const titles = (list) => {
  const names = list.map((book) => book.title)
  if (names.length === 1) return names[0]
  if (names.length <= 3) return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
  return `${names.slice(0, 3).join(', ')} and ${names.length - 3} more`
}

// /learn's Books group: a card per category, opening /books at it, or
// one card for /books while the shelf is empty.
export function renderLearnBooks(books) {
  const card = (href, title, text) => `<li>
  <a class="resource" href="${href}">
    <div>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(text)}</p>
    </div>
    <span class="arrow" aria-hidden="true">→</span>
  </a>
</li>`
  if (!books.length) return card('/books/', 'All books', 'Chapter-by-chapter book summaries.')
  return [...byCategory(books)]
    .map(([category, list]) => card(`/books/#${category}`, categoryName(category), titles(list)))
    .join('\n')
}
