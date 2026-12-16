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
// /books/<book>/ and renders the library with renderShelf.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { escapeHtml, noteDetails } from '../code/render.js'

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
      books.push({ ...readMetadata(note), category, slug, route: `books/${slug}`, dir: folder })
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

export function readMetadata(file) {
  const source = readFileSync(file, 'utf8')
  return { ...frontMatter(source, file), ...noteDetails(source) }
}

export const byline = (book) => `${book.author} · ${book.year} · ${book.time}`

// A fresh checkout gives every file the same timestamp. Read additions in
// one pass instead. Keep a preview of a new, uncommitted note at the front.
export function recentlyAdded(books, root) {
  let files
  try {
    files = execFileSync('git', ['log', '--format=', '--name-only', '--diff-filter=A', '--', 'pages/learn/books/*/*/note.md'],
      { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim().split(/\r?\n/)
  } catch {
    return [] // Source archive without Git history.
  }
  const rank = new Map()
  for (const file of files) if (!rank.has(file)) rank.set(file, rank.size)
  const order = (book) => rank.get(`${book.dir}/note.md`) ?? -1
  return [...books].sort((a, b) => order(a) - order(b)).slice(0, 12)
}

// A series of illustrated jackets. The slug keeps each design stable
// across reordering and new additions. Symbols are shared by all sizes.
const designs = ['hills', 'voices', 'eye', 'rings', 'stairs', 'tiles']
const jackets = {
  outlive: 'hills', 'nonviolent-communication': 'voices', mindwise: 'eye',
  'mating-in-captivity': 'rings', 'mans-search-for-meaning': 'stairs', 'make-it-stick': 'tiles',
}
function cover({ slug, title, author }, small = false) {
  let seed = 0
  for (const char of slug) seed = (seed * 31 + char.charCodeAt(0)) >>> 0
  const design = Object.hasOwn(jackets, slug) ? jackets[slug] : designs[seed % designs.length]
  const longest = Math.max(...title.split(' ').map((word) => word.length))
  const size = title.length > 30 || longest > 12 ? 'compact' : title.length > 14 || longest > 8 ? 'medium' : 'large'
  const credit = author.length > 48 ? author.replace(/(, | and ).*$/, ' et al.') : author
  return `<span class="cover ${design} ${size}" aria-hidden="true">
    <strong>${escapeHtml(title)}</strong>${small ? '' : `<span>${escapeHtml(credit)}</span>`}
    <svg viewBox="0 0 160 110"><use href="#art-${design}"/></svg>
  </span>`
}

function recentShelf(recent) {
  if (!recent.length) return ''
  return `<section id="recent" aria-labelledby="recent-title">
    <div class="section-head">
      <h2 id="recent-title">Recently added</h2>
      <div class="controls" hidden>
        <button type="button" aria-label="Previous books"><svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg></button>
        <button type="button" aria-label="Next books"><svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button>
      </div>
    </div>
    <ul class="jackets" role="list">${recent.map((book) => `<li>
      <a href="/books/${book.slug}/" aria-label="${escapeHtml(book.title)} by ${escapeHtml(book.author)}">${cover(book)}</a>
    </li>`).join('')}</ul>
  </section>`
}

function row(book) {
  const { title, author, year, time, minutes, summary, topics, category, slug } = book
  return `<li data-category="${category}" data-minutes="${minutes}" data-topics="${escapeHtml(topics)}">
    <a class="book" href="/books/${slug}/">
      ${cover(book, true)}
      <div>
        <h3>${escapeHtml(title)}</h3>
        <p class="byline">${escapeHtml(author)} · ${year}</p>
        <p class="summary">${escapeHtml(summary)}</p>
      </div>
      <span class="category">${categoryName(category)}</span>
      <span class="duration">${time}</span>
      <span class="progress"></span>
    </a>
  </li>`
}

export function renderShelf(books, recent = []) {
  if (!books.length) return '<p>No book summaries yet.</p>'
  const categories = new Map()
  for (const { category } of books) categories.set(category, (categories.get(category) ?? 0) + 1)
  const options = [...categories].map(([key, count]) =>
    `<option value="${key}">${categoryName(key)} (${count})</option>`)
  const sorted = [...books].sort((a, b) => a.title.localeCompare(b.title))
  return `<div class="stats">
    <span><b>${books.length}</b> books</span>
    <span><b>${categories.size}</b> categories</span>
    <span hidden><b id="finished"></b> completed</span>
    <span hidden><b id="estimate"></b> estimated reading time so far</span>
  </div>
  <section id="reading" hidden>
    <h2>Continue reading</h2>
    <ul class="reading-list" role="list"></ul>
  </section>
  ${recentShelf(recent)}
  <section id="catalog" aria-labelledby="all-title">
    <div class="section-head">
      <h2 id="all-title">All books</h2>
      <span id="count" role="status"></span>
      <button id="clear" hidden>Clear filters</button>
    </div>
    <div class="filters" hidden>
      <div role="group" aria-label="Reading status">
        <button data-status="" aria-pressed="true">All</button>
        <button data-status="unread" aria-pressed="false">Unread</button>
        <button data-status="reading" aria-pressed="false">Reading</button>
        <button data-status="completed" aria-pressed="false">Completed</button>
      </div>
      <select aria-label="Category" id="category">
        <option value="">All categories</option>${options.join('')}
      </select>
      <select aria-label="Reading time" id="duration">
        <option value="">Reading time</option>
        <option value="short">Up to 2 hours</option>
        <option value="medium">Over 2 to 3 hours</option>
        <option value="long">Over 3 hours</option>
      </select>
    </div>
    <ul id="results" role="list">${sorted.map(row).join('')}</ul>
    <p id="empty" hidden>No books match these filters.</p>
  </section>`
}
