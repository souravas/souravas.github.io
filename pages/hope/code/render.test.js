// The three documents into the page. Run with `npm test`.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { DOCS, renderDocs } from './render.js'
import { noteTime, renderNotebook } from '../../../shared/reader/markdown.js'

const PYTHON = [
  'def two_sum(nums, target):      # PATTERNS.md → Fast & Slow Pointers',
  '    seen = {}',
  '    for i, n in enumerate(nums):',
  '        if target - n in seen:  # found',
  '            return [seen[target - n], i]',
  '',
  '        seen[n] = i  # "a < b" & more',
]

const SOURCES = {
  'PATTERNS.md': `# Patterns

Intro, see [the cheatsheet](CHEATSHEET.md#sorting--keys).

## Table of Contents

- [Sorting](#sorting)
- [Fast & Slow Pointers](#fast--slow-pointers)

---

## Sorting

Text.

\`\`\`python
${PYTHON.join('\n')}
\`\`\`

## Fast & Slow Pointers

More.
`,
  'CHEATSHEET.md': `# Cheatsheet

## Sorting & Keys

See [patterns](PATTERNS.md#fast--slow-pointers).
`,
  'README.md': '# Code\n\nHello.\n',
}

const render = sources => {
  const warnings = []
  return { ...renderDocs(sources, { warn: message => warnings.push(message) }), warnings }
}

const text = html =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')

test("headings take GitHub's anchors as ids, so a file link works on both", () => {
  const { html, warnings } = render(SOURCES)
  assert.match(html, /<h3 id="fast--slow-pointers">Fast &amp; Slow Pointers<\/h3>/)
  assert.match(html, /see <a href="#sorting--keys">the cheatsheet<\/a>/)
  assert.match(html, /See <a href="#fast--slow-pointers">patterns<\/a>/)
  assert.deepEqual(warnings, [])
})

test('a title in italics can open, close or fill bold text', () => {
  const words = text => render({ ...SOURCES, 'README.md': `# Code\n\n${text}\n` }).html
  const title = '<strong>Epictetus, <em>Handbook</em></strong>'
  assert.ok(words('- **Epictetus, *Handbook***').includes(`<li>${title}</li>`))
  assert.ok(words('**Epictetus, *Handbook*** and **more**').includes(`<p>${title} and <strong>more</strong></p>`))
  assert.ok(
    words('***Meditations*, a notebook** (***eros***)').includes(
      '<p><strong><em>Meditations</em>, a notebook</strong> (<strong><em>eros</em></strong>)</p>',
    ),
  )
})

test('a table with an empty corner heads its rows, so every cell has a heading both ways', () => {
  const table = rows => render({ ...SOURCES, 'README.md': `# Code\n\n${rows}\n` }).html
  const twoWays = table('| | Local | Chain |\n| --- | --- | --- |\n| Scale | 1 site | 50 sites |')
  assert.match(twoWays, /<thead><tr><td><\/td><th scope="col">Local<\/th><th scope="col">Chain<\/th><\/tr><\/thead>/)
  assert.match(twoWays, /<tr><th scope="row">Scale<\/th><td>1 site<\/td><td>50 sites<\/td><\/tr>/)
  const plain = table('| Name | Value |\n| --- | --- |\n| a | 1 |')
  assert.match(plain, /<tr><td>a<\/td><td>1<\/td><\/tr>/)
  assert.doesNotMatch(plain, /scope="row"/)
})

test('a link to a heading that is not there warns, and is left as text', () => {
  const { html, warnings } = render({
    ...SOURCES,
    'CHEATSHEET.md': '# Cheatsheet\n\n## Sorting & Keys\n\nSee [nowhere](PATTERNS.md#gone).\n',
  })
  assert.deepEqual(warnings, ['CHEATSHEET.md: PATTERNS.md#gone links to nothing'])
  assert.match(html, /<p>See nowhere\.<\/p>/)
})

// Copy, search and hand selection all read a block's text.
test("a code block's text is its source, line for line", () => {
  const { html } = render(SOURCES)
  const [, code] = /<pre><code>([\s\S]*?)<\/code><\/pre>/.exec(html)
  assert.equal(text(code), `${PYTHON.join('\n')}\n`.replace('PATTERNS.md →', 'Patterns →'))
})

test("a comment's PATTERNS.md → Heading is a link to it", () => {
  const { html } = render(SOURCES)
  assert.match(html, /# <a href="#fast--slow-pointers">Patterns → Fast &amp; Slow Pointers<\/a>/)
})

test('every section is in the Sections sheet, under its document', () => {
  const { sections } = render(SOURCES)
  assert.match(
    sections,
    /<h2><a href="#patterns">Patterns<\/a><\/h2><ol><li><a href="#sorting">Sorting<\/a><\/li><li><a href="#fast--slow-pointers">Fast &amp; Slow Pointers<\/a><\/li><\/ol>/,
  )
})

// The page's length before its sections are laid out, and where a reload
// lands, depend on these estimates.
test('a section estimates its height in the column and on a phone, a diagram by its drawn height', () => {
  const note = `# Module\n\n## Topic\n\n${'Words that wrap. '.repeat(40)}\n\n\`\`\`mermaid\nflowchart TB\n  A --> B\n\`\`\`\n`
  const heights = drawn => {
    const { html } = renderNotebook(note, {
      file: 'note.md',
      renderDiagram: () => ({ html: '<figure></figure>', height: drawn }),
    })
    return /data-h="(\d+)" data-h-narrow="(\d+)"/.exec(html).slice(1).map(Number)
  }
  const [wide, narrow] = heights(400)
  assert.ok(narrow > wide, 'prose wraps sooner on a phone')
  assert.deepEqual(heights(900), [wide + 500, narrow + 500])
})

test('the documents themselves render with nothing to warn about', () => {
  const sources = Object.fromEntries(
    DOCS.map(doc => [doc.file, readFileSync(new URL(`./${doc.file}`, import.meta.url), 'utf8')]),
  )
  assert.deepEqual(render(sources).warnings, [])
})

test('Python takes the theme’s code colours by what each word is', () => {
  const lines = [
    'class Cache(Node):',
    '    def get(self, key: str, d=None, *args) -> List[int]:',
    '        self.items.sort(key=lambda p: (p[0], -key))',
    '        return Counter(d) if key <= 5 else print("none")',
  ]
  const { html } = renderNotebook('# One\n\n```python\n' + lines.join('\n') + '\n```', { file: 'x.md' })
  const words = kind => [...html.matchAll(new RegExp(`<span class="${kind}">([^<]*)</span>`, 'g'))].map(m => m[1])
  assert.deepEqual(words('k'), ['class', 'def', 'lambda', 'return', 'if', 'else'])
  assert.deepEqual(words('y'), ['Cache', 'Node', 'List', 'Counter'])
  assert.deepEqual(words('f'), ['get', 'sort', 'print'])
  assert.deepEqual(words('v'), ['self', 'key', 'd', 'args', 'self', 'p'])
  assert.deepEqual(words('n'), ['None', '0', '5'])
  assert.deepEqual(words('o'), ['=', '*', '-&gt;', '=', '-', '&lt;='])
  assert.deepEqual(words('s'), ['&quot;none&quot;'])
})

test('a book’s added notes are marked by kind, its own quotes are not', () => {
  const { html } = renderNotebook(
    '# One\n\n> **Fact check.** A\n\nText\n\n> **Later research.** B\n\nText\n\n> **Growth.** C',
    { file: 'x.md' },
  )
  assert.match(html, /<blockquote class="fact-check"><p><strong>Fact check/)
  assert.match(html, /<blockquote class="later-research"><p><strong>Later research/)
  assert.match(html, /<blockquote><p><strong>Growth/)
})

test('a course renders its quoted formulas and Obsidian links to itself', () => {
  const warnings = []
  const note =
    '# Introduction\n\n## Availability\n\n> **Availability** = uptime ÷ total time\n\nRelated: [[Course Notes]].'
  const { html } = renderNotebook(note, { file: '_NEW/Course Notes.md', warn: message => warnings.push(message) })
  assert.match(html, /<blockquote><p><strong>Availability<\/strong> = uptime ÷ total time<\/p><\/blockquote>/)
  assert.match(html, /Related: <a href="#introduction">Course Notes<\/a>\./)
  assert.deepEqual(warnings, [])
})

const BOOK = [
  '---',
  'title: A Book',
  '---',
  '# The book in brief',
  'In short.',
  '# Introduction',
  'Why.',
  '# Part One: The Start',
  'What this part does.',
  '# 1. First',
  'Opens.',
  '## A topic',
  `${'word '.repeat(480)}`,
  '## In practice',
  '- Do it.',
  '# The 2nd Law: Keep Going',
  'Another part.',
  '# 2. Second',
  '## Another topic',
  'Text.',
  '# Key terms',
  'Terms.',
].join('\n\n')

test('a book marks its parts, and never what opens or closes it', () => {
  const { html, sections, contents } = renderNotebook(BOOK, { file: 'note.md' })
  const parts = [...html.matchAll(/<section class="doc part" data-id="[^"]+" data-name="([^"]+)">/g)].map(m => m[1])
  assert.deepEqual(parts, ['Part One: The Start', 'The 2nd Law: Keep Going'])
  assert.equal(sections.match(/<section class="part">/g).length, 2)
  assert.equal(contents.match(/<li class="part">/g).length, 2)
})

test('the overview lists a chapter with its topics, and one without topics on its own', () => {
  const { sections } = renderNotebook(BOOK, { file: 'note.md' })
  assert.match(
    sections,
    /1\. First<\/a><\/h2><ol><li><a href="#a-topic">A topic<\/a><\/li><li><a href="#in-practice">In practice<\/a><\/li><\/ol>/,
  )
  assert.match(sections, /Key terms<\/a><\/h2><\/section>/)
})

test('the contents say how long each chapter takes, which a part does not need', () => {
  const { contents } = renderNotebook(BOOK, { file: 'note.md' })
  assert.match(contents, /1\. First <span class="minutes">2 min<\/span>/)
  assert.match(contents, /Key terms <span class="minutes">1 min<\/span>/)
  assert.doesNotMatch(contents, /Part One: The Start <span/)
})

test('a note says how long it takes to read, in minutes and then to the half hour, code left out', () => {
  const words = n => noteTime(`# Note\n\n${'word '.repeat(n)}`)
  assert.equal(words(10), '1 min')
  assert.equal(words(240 * 25), '25 min')
  assert.equal(words(240 * 60), '1 hour')
  assert.equal(words(240 * 95), '1½ hours')
  assert.equal(words(240 * 185), '3 hours')
  assert.equal(noteTime(`# Note\n\n\`\`\`\n${'word '.repeat(9999)}\n\`\`\``), '1 min')
})
