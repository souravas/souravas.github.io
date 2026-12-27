import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { renderNotebook } from '../../../shared/reader/markdown.js'
import { categoryName, chapterNames, findBooks, frontMatter, renderShelf } from './shelf.js'

const note = (fields, body = '# The book in brief\n\nText.\n') =>
  `---\n${Object.entries(fields)
    .map(([key, value]) => `${key}: ${value}`)
    .join('\n')}\n---\n\n${body}`
const TALK = { title: 'Talk', author: 'Alison Wood Brooks', year: '2025', summary: 'How conversations work.' }

// A shelf in a temporary folder: { "category/slug": note.md or null for none }.
function shelf(books) {
  const dir = mkdtempSync(join(tmpdir(), 'shelf-'))
  for (const [path, source] of Object.entries(books)) {
    mkdirSync(join(dir, path), { recursive: true })
    if (source !== null) writeFileSync(join(dir, path, 'note.md'), source)
  }
  return dir
}

test('front matter gives the four fields, quotes stripped, CRLF or not', () => {
  const fields = frontMatter(note({ ...TALK, title: '"Talk: The Science"' }).replaceAll('\n', '\r\n'), 'talk/note.md')
  assert.deepEqual(fields, { ...TALK, title: 'Talk: The Science' })
})

test('front matter that is missing, incomplete, unknown or out of shape is refused', () => {
  assert.throws(() => frontMatter('# Talk\n', 'a.md'), /must open with front matter/)
  assert.throws(() => frontMatter(note({ ...TALK, summary: '' }), 'a.md'), /needs a "summary"/)
  assert.throws(() => frontMatter(note({ ...TALK, subtitle: 'x' }), 'a.md'), /unknown front matter field "subtitle"/)
  assert.throws(() => frontMatter(note({ ...TALK, year: '2025 (reprint)' }), 'a.md'), /four-digit year/)
  assert.throws(() => frontMatter(note(TALK).replace('author:', '- author:'), 'a.md'), /is not "key: value"/)
})

test('books without HTML stubs are found by category and title, each at /books/<folder>/', () => {
  const dir = shelf({
    'social/talk': note(TALK),
    'social/platonic': note({ ...TALK, title: 'Platonic', author: 'Marisa G. Franco', year: '2022' }),
    'habits/atomic-habits': note({ ...TALK, title: 'Atomic Habits', author: 'James Clear', year: '2018' }),
    'habits/unfinished': null,
  })
  try {
    const books = findBooks(dir, 'base')
    assert.deepEqual(
      books.map(({ category, title }) => `${category}: ${title}`),
      ['habits: Atomic Habits', 'social: Platonic', 'social: Talk'],
    )
    assert.deepEqual(books[2], {
      ...TALK,
      time: '1 min',
      minutes: 1,
      topics: 'The book in brief',
      category: 'social',
      slug: 'talk',
      route: 'books/talk',
      dir: 'base/social/talk',
    })
  } finally {
    rmSync(dir, { recursive: true })
  }
})

test('a book needs a folder name fit for a URL and a route of its own', () => {
  const cases = [
    [shelf({ 'social/Talk': note(TALK) }), /a book folder is lowercase words/],
    [shelf({ 'Social/talk': note(TALK) }), /a category folder is lowercase words/],
    [shelf({ 'social/talk': note(TALK), 'work/talk': note(TALK) }), /would both be \/books\/talk\//],
  ]
  for (const [dir, error] of cases) {
    try {
      assert.throws(() => findBooks(dir), error)
    } finally {
      rmSync(dir, { recursive: true })
    }
  }
})

test('the library lists every title, with category counts, a recent addition rank and its chapter names apart', () => {
  const books = [
    {
      ...TALK,
      time: '2 hours',
      minutes: 120,
      topics: 'What "counts"?',
      title: 'Me & You',
      category: 'personal-finance',
      slug: 'me-and-you',
    },
    { ...TALK, time: '3½ hours', minutes: 210, topics: 'Asking', category: 'social', slug: 'talk' },
  ]
  const { fileName, source } = chapterNames(books)
  const html = renderShelf(books, { recent: [books[1]], chapters: '/' + fileName })
  assert.match(html, /<option value="personal-finance">Personal Finance \(1\)<\/option>/)
  assert.match(html, /data-minutes="120"/)
  assert.match(fileName, /^assets\/chapters-[\da-f]{8}\.json$/)
  assert.ok(html.includes('data-chapters="/' + fileName + '"'))
  assert.doesNotMatch(html, /counts/)
  assert.deepEqual(JSON.parse(source), { '/books/me-and-you/': 'What "counts"?', '/books/talk/': 'Asking' })
  assert.notEqual(chapterNames(books.slice(1)).fileName, fileName)
  assert.match(html, /<h3><a href="\/books\/me-and-you\/">Me &amp; You<\/a><\/h3>/)
  assert.match(html, /<h3><a href="\/books\/talk\/">Talk<\/a><\/h3>/)
  assert.match(html, /Alison Wood Brooks · 2025 · 3½ hours/)
  assert.match(html, /Social<\/span> · 3½h/)
  assert.match(html, /data-rank="0" data-category="social"/)
  assert.match(html, /option value="recent"/)
  assert.doesNotMatch(renderShelf(books), /option value="recent"/)
  assert.equal(categoryName('social'), 'Social')
  assert.match(renderShelf([]), /No book summaries yet/)
})

test('the static library has one shelf per subject and only one copy of each title', () => {
  const book = { ...TALK, time: '2 hours', minutes: 120, topics: 'Asking', category: 'social', slug: 'talk' }
  const html = renderShelf([
    book,
    { ...book, title: 'Atomic Habits', category: 'habits', slug: 'atomic-habits' },
    { ...book, title: 'Platonic', slug: 'platonic' },
  ])
  assert.match(html, /id="catalog" class="shelf"/)
  assert.match(html, /data-view="compact">Compact<\/button><button data-view="shelf">Shelf/)
  assert.deepEqual(
    [...html.matchAll(/data-shelf="(.*?)"/g)].map(match => match[1]),
    ['habits', 'social'],
  )
  assert.match(html, /id="heading-social">Social<\/h2>\s*<span class="total">2<\/span>/)
  assert.deepEqual(
    [...html.matchAll(/<h3><a [^>]*>(.*?)<\/a>/g)].map(match => match[1]),
    ['Atomic Habits', 'Platonic', 'Talk'],
  )
})

test('every book on the site has sound front matter and a note that renders', () => {
  const dir = fileURLToPath(new URL('./', import.meta.url))
  for (const book of findBooks(dir)) {
    const file = `${book.dir}/note.md`
    const warnings = []
    const source = readFileSync(join(dir, book.category, book.slug, 'note.md'), 'utf8')
    const page = renderNotebook(source, { file, warn: message => warnings.push(message) })
    assert.ok(page.html.length > 0, file)
    assert.deepEqual(warnings, [], file)
    // An asterisk inside a word is a name, such as E*Trade.
    const stray = /<(strong|em|a)\b[^>]*>[^<]*(?:(?<!\w)\*|\*(?!\w))[^<]*<\/\1>/
    assert.doesNotMatch(page.html, stray, file + ' shows an asterisk meant as emphasis')
  }
})
