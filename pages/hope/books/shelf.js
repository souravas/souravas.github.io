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
// findBooks reads them all; build/routes.js gives each a route at
// /books/<book>/ and renders the library with renderShelf.
import { execFileSync } from 'node:child_process'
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
function cover({ slug, title, author }, small = false) {
  let seed = 0
  for (const char of slug) seed = (seed * 31 + char.charCodeAt(0)) >>> 0
  const design = Object.hasOwn(jackets, slug) ? jackets[slug] : designs[seed % designs.length]
  const longest = Math.max(...title.split(' ').map(word => word.length))
  const size = title.length > 30 || longest > 12 ? 'compact' : title.length > 14 || longest > 8 ? 'medium' : 'large'
  const credit = author.length > 48 ? author.replace(/(, | and ).*$/, ' et al.') : author
  return `<span class="cover ${design} ${size}" aria-hidden="true">
    <strong>${escapeHtml(title)}</strong>${small ? '' : `<span>${escapeHtml(credit)}</span>`}
    <svg viewBox="0 0 160 110"><use href="#art-${design}"/></svg>
  </span>`
}

function row(book, rank) {
  const { title, author, year, time, minutes, summary, topics, category, slug } = book
  return `<li data-rank="${rank}" data-category="${category}" data-minutes="${minutes}" data-topics="${escapeHtml(topics)}">
    <div class="book">
      ${cover(book, true)}
      <div>
        <h3><a href="/books/${slug}/">${escapeHtml(title)}</a></h3>
        <p class="byline">${escapeHtml(author)} · ${year}</p>
        <p class="summary">${escapeHtml(summary)}</p>
      </div>
      <span class="category">${categoryName(category)}</span>
      <span class="duration">${time}</span>
      <span class="progress"></span>
    </div>
  </li>`
}

// Reserve space for the active chips and unfinished books while the module loads.
// Sorting alone leaves Continue visible. Check the actual filter options so
// old or unknown links fall back to the unfiltered library.
const RESTORE_SHELF = `<script>
  (() => {
    try {
      const params = new URLSearchParams(location.search);
      const selected = (id, value) => value && [...document.getElementById(id).options].some(option => option.index && option.value === value);
      const category = location.hash.slice(1) || params.get("category");
      const results = document.getElementById("results");
      results.classList.toggle("shelf", localStorage.getItem("library-layout") === "shelf");
      const filters = selected("category", category)
        || selected("duration", params.get("time"))
        || [...document.querySelectorAll("[data-status]")].some(button => button.dataset.status && button.dataset.status === params.get("status"));
      if (filters || selected("sort", params.get("sort"))) document.getElementById("applied").classList.add("pending");
      // Avoid flashing the wrong books on a filtered return. If the module
      // fails, DOMContentLoaded still reveals the complete static catalog.
      if (filters || params.get("q")) {
        const count = document.getElementById("count");
        count.textContent = "Filtering…";
        results.hidden = true;
        addEventListener("DOMContentLoaded", () => {
          if (!results.hidden) return;
          results.hidden = false;
          count.textContent = "";
          document.getElementById("applied").classList.remove("pending");
        }, { once: true });
        return;
      }
      const places = Object.entries(JSON.parse(localStorage.getItem("learn-reading")) ?? {});
      document.getElementById("reading").hidden = !places.some(([path, place]) =>
        Number.isFinite(place?.percent) && place.percent >= 0 && place.percent < 100 &&
        results.querySelector('a[href="' + CSS.escape(path) + '"]'));
    } catch {}
  })()
  </script>`

export function renderShelf(books, recent = []) {
  if (!books.length) return '<p>No book summaries yet.</p>'
  const categories = new Map()
  for (const { category } of books) categories.set(category, (categories.get(category) ?? 0) + 1)
  const options = [...categories].map(
    ([key, count]) => `<option value="${key}">${categoryName(key)} (${count})</option>`,
  )
  const sorted = [...books].sort((a, b) => a.title.localeCompare(b.title))
  const ranks = new Map(recent.map(({ slug }, i) => [slug, i]))
  return `<details class="statistics"><summary>Reading statistics</summary><div class="stats">
    <span><b>${books.length}</b> books</span>
    <span><b>${categories.size}</b> categories</span>
    <span hidden><b id="finished"></b> completed</span>
    <span hidden><b id="estimate"></b> estimated reading time so far</span>
    <progress id="completion" aria-label="Library completed" max="${books.length}" value="0"></progress>
  </div></details>
  <section id="reading" hidden>
    <h2>Continue reading</h2>
    <ul class="reading-list" role="list"></ul>
  </section>

  <section id="catalog" aria-labelledby="all-title">
    <div class="catalog-tools">
      <div class="library-top">
        <button id="filter-button" aria-haspopup="dialog" aria-controls="filter-sheet" hidden>Filters</button>
      </div>
      <div class="section-head">
        <h2 id="all-title">All books</h2>
        <span id="count" role="status"></span>
        <div class="views" hidden><button data-view="index">Index</button><button data-view="shelf">Shelf</button></div>
      </div>
      <div id="applied"></div>
    </div>
    <dialog class="settings-sheet" id="filter-sheet" aria-labelledby="filter-title">
      <header class="settings-head"><h2 id="filter-title">Sort and filter</h2><button id="filter-done" autofocus>Done</button></header>
      <div class="filters">
        <strong>Reading status</strong>
        <div role="group" aria-label="Reading status">
          <button data-status="" aria-pressed="true">All</button>
          <button data-status="unread" aria-pressed="false">Unread</button>
          <button data-status="reading" aria-pressed="false">Reading</button>
          <button data-status="completed" aria-pressed="false">Completed</button>
        </div>
        <label for="sort">Sort by</label>
        <select id="sort" aria-label="Sort books">
          <option value="title">Title A–Z</option>
          <option value="author">Author</option>
          <option value="minutes">Shortest</option>
          ${recent.length ? '<option value="recent">Newest</option>' : ''}
          <option value="progress">Progress</option>
        </select>
        <label for="category">Category</label>
        <select aria-label="Category" id="category">
          <option value="">All categories</option>${options.join('')}
        </select>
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
    <ul id="results" role="list">${sorted.map(book => row(book, ranks.get(book.slug) ?? books.length)).join('')}</ul>
    ${RESTORE_SHELF}
    <p id="empty" hidden>No books match these filters.</p>
  </section>`
}
