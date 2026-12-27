// The books behind /books. Each category is a folder here (social,
// habits, …) and each book a folder inside its category, holding the
// summary as note.md. Vite supplies the HTML entry in memory.
// The note opens with front matter that names the book:
//
//   ---
//   title: Platonic
//   author: Marisa G. Franco
//   year: 2022
//   summary: One sentence for /books and the page's description.
//   ---
//
// findBooks reads them all; build/readers.js gives each a route at
// /books/<book>/, and build/documents.js renders the library with renderShelf.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { escapeHtml } from '../../../shared/components/page-html.js'
import { noteDetails } from '../../../shared/reader/markdown.js'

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

const folders = dir =>
  readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)

// Every book under `dir` (pages/hope/books), sorted by category and then
// title. `base` is that folder relative to the project, for the routes map.
export function findBooks(dir, base = 'pages/hope/books') {
  const books = []
  for (const category of folders(dir)) {
    for (const slug of folders(join(dir, category))) {
      const folder = `${base}/${category}/${slug}`
      const note = join(dir, category, slug, 'note.md')
      if (!existsSync(note)) continue
      if (!SLUG.test(category))
        throw new Error(`${base}/${category}: a category folder is lowercase words joined by hyphens`)
      if (!SLUG.test(slug)) throw new Error(`${folder}: a book folder is lowercase words joined by hyphens`)
      books.push({ ...readMetadata(note), category, slug, route: `books/${slug}`, dir: folder })
    }
  }
  const seen = new Map()
  for (const book of books) {
    if (seen.has(book.slug))
      throw new Error(`${book.dir} and ${seen.get(book.slug)} would both be /books/${book.slug}/`)
    seen.set(book.slug, book.dir)
  }
  return books.sort((a, b) => a.category.localeCompare(b.category) || a.title.localeCompare(b.title))
}

// "social" is Social, "personal-finance" Personal Finance.
export const categoryName = category =>
  category
    .split('-')
    .map(word => word[0].toUpperCase() + word.slice(1))
    .join(' ')

export function readMetadata(file) {
  const source = readFileSync(file, 'utf8')
  return { ...frontMatter(source, file), ...noteDetails(source) }
}

export const byline = book => `${book.author} · ${book.year} · ${book.time}`

// A fresh checkout gives every file the same timestamp. Read additions in
// one pass instead. Keep a preview of a new, uncommitted note at the front.
export function recentlyAdded(books, root) {
  let files
  try {
    files = execFileSync(
      'git',
      ['log', '--format=', '--name-only', '--diff-filter=A', '--', 'pages/hope/books/*/*/note.md'],
      { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    )
      .trim()
      .split(/\r?\n/)
  } catch {
    return [] // Source archive without Git history.
  }
  const rank = new Map()
  for (const file of files) if (!rank.has(file)) rank.set(file, rank.size)
  const order = book => rank.get(`${book.dir}/note.md`) ?? -1
  return [...books].sort((a, b) => order(a) - order(b))
}

// The chapter names of every book, by its address, which the library's search
// looks through too. They outweigh the rest of the page, so they are a file of
// their own that main.js fetches for a search. It is named by its content, as
// Vite's assets are, so browsers keep it until a book changes it.
export function chapterNames(books) {
  const source = JSON.stringify(Object.fromEntries(books.map(({ slug, topics }) => [`/books/${slug}/`, topics])))
  const hash = createHash('sha256').update(source).digest('hex').slice(0, 8)
  return { fileName: `assets/chapters-${hash}.json`, source }
}

// A series of illustrated jackets. The slug keeps each design stable
// across reordering and new additions. Symbols are shared by all sizes.
const designs = [
  'hills',
  'voices',
  'eye',
  'rings',
  'stairs',
  'tiles',
  'arch',
  'orbit',
  'peaks',
  'eclipse',
  'tide',
  'weave',
]
const jackets = {
  'the-art-of-thinking-clearly': 'orbit',
  'the-art-of-gathering': 'arch',
  'the-art-of-learning': 'hills',
  'the-7-habits-of-highly-effective-people': 'peaks',
  'the-art-of-spending-money': 'voices',
  'a-little-more-social': 'voices',
  'atomic-habits': 'rings',
  'how-to-change': 'eclipse',
  outlive: 'hills',
  'nonviolent-communication': 'voices',
  mindwise: 'eye',
  'mating-in-captivity': 'rings',
  'mans-search-for-meaning': 'stairs',
  'make-it-stick': 'tiles',
}
function cover({ slug, title }) {
  let seed = 0
  for (const char of slug) seed = (seed * 31 + char.charCodeAt(0)) >>> 0
  const design = Object.hasOwn(jackets, slug) ? jackets[slug] : designs[seed % designs.length]
  const longest = Math.max(...title.split(' ').map(word => word.length))
  const size = title.length > 30 || longest > 12 ? 'compact' : title.length > 14 || longest > 8 ? 'medium' : 'large'
  return `<span class="cover ${design} ${size}" aria-hidden="true">
      <strong>${escapeHtml(title)}</strong>
      <svg viewBox="0 0 160 110"><use href="#art-${design}"/></svg>
    </span>`
}

function row(book, rank, hue) {
  const { title, author, time, minutes, summary, category, slug } = book
  const credit = author.length > 40 ? author.replace(/(, | and ).*$/, ' et al.') : author
  return `<li data-rank="${rank}" data-category="${category}" data-minutes="${minutes}" data-author="${escapeHtml(author)}" title="${escapeHtml(byline(book) + '\n' + summary)}">
      <div class="book">
        ${cover(book)}
        <div>
          <h3><a href="/books/${slug}/">${escapeHtml(title)}</a></h3>
          <p class="byline">${escapeHtml(credit)}</p>
          <p class="facts"><span class="category ${hue}">${categoryName(category)}</span> · ${time.replace(/ hours?$/, 'h')}<span class="progress"></span></p>
        </div>
      </div>
    </li>`
}

const hues = [
  'cyan',
  'orange',
  'green',
  'red',
  'yellow',
  'purple',
  'green',
  'blue',
  'orange',
  'pink',
  'cyan',
  'yellow',
  'purple',
]

function subject({ key, name, books, hue }, ranks, total) {
  return `<section class="subject" data-shelf="${key}" aria-labelledby="heading-${key}">
      <header>
        <h2 id="heading-${key}">${name}</h2>
        <span class="total">${books.length}</span>
        <div class="shelf-tools" hidden>
          <button class="expand" aria-expanded="false" aria-controls="list-${key}" aria-describedby="heading-${key}">See all</button>
          <button class="previous" aria-label="Previous ${name} books" disabled><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button>
          <button class="next" aria-label="Next ${name} books"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button>
        </div>
      </header>
      <ul class="editions" id="list-${key}" role="list">${books.map(book => row(book, ranks.get(book.slug) ?? total, hue)).join('')}</ul>
    </section>`
}

// The static shelves are ready to read. Only hold back the list when a
// layout or a URL will change which books appear in the first row.
const RESTORE_SHELF = `<script>
    (() => {
      const params = new URLSearchParams(location.search);
      const selected = (id, value) => value && [...document.getElementById(id).options].some(option => option.index && option.value === value);
      const category = location.hash.slice(1) || params.get("category");
      const filters = selected("category", category)
        || selected("duration", params.get("time"))
        || [...document.querySelectorAll("[data-status]")].some(button => button.dataset.status && button.dataset.status === params.get("status"));
      const sorted = selected("sort", params.get("sort"));
      const results = document.getElementById("results");
      const applied = document.getElementById("applied");
      if (filters || sorted) applied.classList.add("pending");
      let shelf = false;
      try { shelf = localStorage.getItem("library-layout") === "shelf"; } catch {}
      if (!shelf || filters || sorted || params.get("q")) {
        results.hidden = true;
        addEventListener("DOMContentLoaded", () => {
          if (!results.hidden || results.dataset.searching) return;
          results.hidden = false;
          applied.classList.remove("pending");
        }, { once: true });
      }
      if (filters || params.get("q")) return;
      try {
        const places = Object.entries(JSON.parse(localStorage.getItem("learn-reading")) ?? {});
        document.getElementById("reading").hidden = !places.some(([path, place]) =>
          Number.isFinite(place?.percent) && place.percent >= 0 && place.percent < 100 &&
          results.querySelector('a[href="' + CSS.escape(path) + '"]'));
      } catch {}
    })()
    </script>`

export function renderShelf(books, { recent = [], chapters = '' } = {}) {
  if (!books.length) return '<p>No book summaries yet.</p>'
  const sorted = [...books].sort((a, b) => a.title.localeCompare(b.title))
  const ranks = new Map(recent.map(({ slug }, i) => [slug, i]))
  const groups = [...Map.groupBy(sorted, book => book.category)]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, books], i) => ({ key, books, name: categoryName(key), hue: hues[i % hues.length] }))
  const options = groups.map(({ key, name, books }) => `<option value="${key}">${name} (${books.length})</option>`)
  const categories = groups.map(
    ({ key, name, books, hue }) =>
      `<button data-category="${key}" class="${hue}">${name}<span>${books.length}</span></button>`,
  )
  return `<details class="statistics"><summary><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19v-7m7 7V5m7 14V9"/></svg>Reading statistics</summary><div class="stats">
      <span><b>${books.length}</b> books</span>
      <span><b>${groups.length}</b> categories</span>
      <span hidden><b id="finished"></b> completed</span>
      <span hidden><b id="estimate"></b> estimated reading time so far</span>
      <progress id="completion" aria-label="Library completed" max="${books.length}" value="0"></progress>
    </div></details>
    <div class="library-actions">
      <button id="queue" type="button">Queue</button>
      <button id="marks" type="button">Bookmarks</button>
      <button id="offline-books" type="button">Offline</button>
      <select id="jump-letter" aria-label="Jump to initial"><option value="">A–Z</option></select>
    </div>
    <section id="reading" hidden>
      <h2>Continue reading</h2>
      <ul class="reading-list" role="list"></ul>
    </section>
    <section id="catalog" class="shelf" aria-label="Book catalog" data-chapters="${chapters}">
      <div class="catalog-tools" hidden>
        <div class="library-top">
          <label class="search">
            <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
            <input id="query" type="search" aria-label="Search library" placeholder="Search books" autocomplete="off" />
            <kbd>/</kbd>
          </label>
          <button id="filter-button" aria-haspopup="dialog" aria-controls="filter-sheet"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 7h5m5 0h8M3 17h10m5 0h3M8 5v4h5V5zm5 10v4h5v-4z"/></svg>Filters</button>
        </div>
        <div class="section-head">
          <h2 id="all-title">All books</h2>
          <label class="choice subjects">
            <select aria-label="Category" id="category">
              <option value="">All categories</option>${options.join('')}
            </select>
          </label>
          <span id="count" role="status"></span>
        </div>
        <label class="choice order">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 6h16M4 12h11M4 18h6"/></svg>
          <select id="sort" aria-label="Sort books">
            <option value="title">Title A–Z</option>
            <option value="author">Author</option>
            <option value="minutes">Shortest</option>
            ${recent.length ? '<option value="recent">Newest</option>' : ''}
            <option value="progress">Progress</option>
          </select>
        </label>
        <div class="views" role="group" aria-label="Library view"><button data-view="compact">Compact</button><button data-view="shelf">Shelf</button></div>
        <div id="applied"></div>
      </div>
      <dialog class="settings-sheet" id="filter-sheet" aria-labelledby="filter-title">
        <header class="settings-head"><h2 id="filter-title">Filters</h2><button id="filter-done" autofocus>Done</button></header>
        <div class="filters">
          <strong>Reading status</strong>
          <div role="group" aria-label="Reading status">
            <button data-status="" aria-pressed="true">All</button>
            <button data-status="unread" aria-pressed="false">Unread</button>
            <button data-status="reading" aria-pressed="false">Reading</button>
            <button data-status="completed" aria-pressed="false">Completed</button>
          </div>
          <label for="duration">Reading time</label>
          <select aria-label="Reading time" id="duration">
            <option value="">Any length</option>
            <option value="short">Up to 2 hours</option>
            <option value="medium">Over 2 to 3 hours</option>
            <option value="long">Over 3 hours</option>
          </select>
          <button id="clear" hidden>Reset search and filters</button>
        </div>
      </dialog>
      <div id="results">
        <div id="categories" role="group" aria-label="Categories">
          <h2>Categories</h2>
          <button data-category=""><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z"/></svg>All books<span>${books.length}</span></button>
          ${categories.join('')}
        </div>
        <ul id="compact-list" role="list" aria-label="Books"></ul>
        ${groups.map(group => subject(group, ranks, books.length)).join('')}
        <p id="empty" hidden>No books match these filters.</p>
      </div>
      ${RESTORE_SHELF}
    </section>`
}
