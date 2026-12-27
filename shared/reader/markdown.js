/* ============================================================
   SOURAV — the document readers' build-time Markdown renderer
   Turns the books, courses, Kannada lessons and Python reference into
   the pages' HTML, including Python highlighting.
   build/documents.js imports this; the browser never loads it.
   It reads the Markdown the documents use — headings, paragraphs,
   pipe tables, lists, blockquotes, callouts, fenced code, inline code,
   bold, italics, links and links to recordings.
   ============================================================ */

import { escapeHtml } from '../components/page-html.js'

// Running text: the page's names, and a bound that stays in one piece, as
// in a narrow table's "≤ 1,000".
const prose = (s, ctx) => escapeHtml(ctx.rename(s)).replace(/([≤≥]) (?=\S)/g, '$1\u00a0')

// A heading's leading emoji belongs to the file, not the page.
const LEADING_EMOJI = /^\p{Extended_Pictographic}️?\s*/u

/* ---------- Blocks ---------- */

const HEADING = /^(#{1,6})\s+(.+?)\s*$/
const TABLE_ROW = /^\s*\|/
const ORDERED = /^\s*(\d+)[.)]\s+(.*)$/
const BULLET = /^\s*[-*+]\s+(.*)$/
const QUOTE = /^> ?(.*)$/
// Obsidian's callouts, folded when a hyphen follows: "> [!example]- Answer".
const CALLOUT = /^\[!([a-z]+)\](-?)\s*(.+)$/
const RULE = /^\s*([-*_])(?:\s*\1){2,}\s*$/
const FENCE = /^```(\w*)\s*$/
const startsBlock = line =>
  HEADING.test(line) ||
  TABLE_ROW.test(line) ||
  ORDERED.test(line) ||
  BULLET.test(line) ||
  QUOTE.test(line) ||
  RULE.test(line) ||
  FENCE.test(line)

export const splitRow = row => {
  let s = row.trim()
  if (s.startsWith('|')) s = s.slice(1)
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1)
  return s.split(/(?<!\\)\|/).map(cell => cell.trim().replace(/\\\|/g, '|'))
}

export function parseBlocks(lines) {
  const blocks = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    let m
    if (!line.trim()) {
      i++
    } else if ((m = FENCE.exec(line))) {
      const code = []
      i++
      while (i < lines.length && !/^```\s*$/.test(lines[i])) code.push(lines[i++])
      i++
      blocks.push({ type: 'code', lang: m[1], lines: code })
    } else if ((m = HEADING.exec(line))) {
      blocks.push({ type: 'heading', level: m[1].length, text: m[2].replace(LEADING_EMOJI, ''), raw: m[2] })
      i++
    } else if (TABLE_ROW.test(line)) {
      const rows = []
      while (i < lines.length && TABLE_ROW.test(lines[i])) rows.push(lines[i++])
      // The second row is the |---|---| line under the header.
      blocks.push({ type: 'table', header: splitRow(rows[0]), rows: rows.slice(2).map(splitRow) })
    } else if (QUOTE.test(line)) {
      const quote = []
      while (i < lines.length && (m = QUOTE.exec(lines[i]))) {
        quote.push(m[1])
        i++
      }
      const [, kind, folded, title] = CALLOUT.exec(quote[0]) ?? []
      blocks.push(
        kind
          ? { type: 'callout', kind, folded: Boolean(folded), title, blocks: parseBlocks(quote.slice(1)) }
          : { type: 'quote', text: quote.join(' ') },
      )
    } else if (RULE.test(line)) {
      // The files rule off each section, and the page's sections rule
      // themselves off.
      i++
    } else if (ORDERED.test(line) || BULLET.test(line)) {
      const ordered = ORDERED.test(line)
      const item = ordered ? ORDERED : BULLET
      const list = { type: 'list', ordered, start: ordered ? Number(ORDERED.exec(line)[1]) : 1, items: [] }
      while (i < lines.length && item.test(lines[i])) {
        list.items.push(item.exec(lines[i++]).at(-1))
        // Indented lines continue the item above.
        while (i < lines.length && /^\s+\S/.test(lines[i]) && !startsBlock(lines[i])) {
          list.items[list.items.length - 1] += ` ${lines[i++].trim()}`
        }
      }
      blocks.push(list)
    } else {
      const text = []
      while (i < lines.length && lines[i].trim() && !startsBlock(lines[i])) text.push(lines[i++].trim())
      blocks.push({ type: 'paragraph', text: text.join(' ') })
    }
  }
  return blocks
}

/* ---------- Ids ----------
   The documents link to each other by GitHub's anchors: lowercased, its
   punctuation dropped and each space a hyphen, so "Fast & Slow Pointers"
   is fast--slow-pointers. The page uses the same ids, so those links work
   as written. An id two documents would share takes its document's name. */

const SLUG_STRIP = /[ -⁯⸀-⹿\\'!"#$%&()*+,./:;<=>?@[\]^`{|}~·‐-―]/g
const slug = text => text.trim().toLowerCase().replace(SLUG_STRIP, '').replace(/ /g, '-')

const isContents = block => block.type === 'heading' && block.level === 2 && /table of contents/i.test(block.text)

function assignIds(docs, rename) {
  const used = new Set(docs.map(doc => doc.id))
  for (const doc of docs) {
    doc.anchors = new Map()
    doc.headings = new Map()
    const seen = new Map()
    for (const block of doc.blocks) {
      if (block.type !== 'heading') continue
      const base = slug(block.raw)
      const n = seen.get(base) ?? 0
      seen.set(base, n + 1)
      const anchor = n ? `${base}-${n}` : base
      let id = anchor
      if (block.level === 1) id = doc.id
      else if (isContents(block)) id = `${doc.id}-contents`
      else if (used.has(id)) {
        const prefixed = `${doc.id}-${id}`
        id = prefixed
        for (let i = 1; used.has(id); i++) id = `${prefixed}-${i}`
      }
      used.add(id)
      block.id = id
      doc.anchors.set(anchor, id)
      const title = stripInline(rename(block.text))
      if (!doc.headings.has(title)) doc.headings.set(title, id)
    }
  }
}

/* ---------- Inline ----------
   Bold ends at the last of the asterisks there, so a title in italics can
   close it: "**Epictetus, *Handbook***". */

const INLINE =
  /`([^`]+)`|\[\[(#?)([^\]|]+)(?:\|([^\]]+))?\]\]|\[([^\]]*)\]\(([^)\s]+)\)|\*\*(.+?)\*\*(?!\*)|\*([^*\s][^*]*?)\*/g

const stripInline = s =>
  s
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*([^*\s][^*]*?)\*/g, '$1')
    .replace(/`/g, '')
    .trim()

// Where a link goes: out to the web, to a heading in this document, or to
// another document or a heading in it. Null if it lands nowhere.
function resolve(url, ctx) {
  if (/^https?:/i.test(url)) return url
  const [file, anchor] = url.split('#')
  const target = file ? ctx.byFile.get(file) : ctx.doc
  if (!target) return null
  return anchor ? (target.anchors.has(anchor) ? `#${target.anchors.get(anchor)}` : null) : `#${target.id}`
}

function inline(text, ctx) {
  let html = ''
  let last = 0
  for (const m of text.matchAll(INLINE)) {
    html += prose(text.slice(last, m.index), ctx)
    last = m.index + m[0].length
    const [, code, fragment, wiki, alias, label, url, bold, italic] = m
    if (code !== undefined) html += `<code>${escapeHtml(code)}</code>`
    else if (wiki !== undefined) {
      const title = ctx.rename(wiki.trim())
      const id = fragment
        ? (ctx.doc.headings.get(title) ?? ctx.docs.find(doc => doc.headings.has(title))?.headings.get(title))
        : ctx.docs.find(doc => doc.file.split('/').at(-1) === `${wiki.trim()}.md`)?.id
      if (!id) ctx.warn(`${ctx.doc.file}: ${m[0]} links to nothing`)
      const shown = alias ? inline(alias, ctx) : prose(wiki, ctx)
      html += id ? `<a href="#${id}">${shown}</a>` : shown
    } else if (url !== undefined) {
      const href = resolve(url, ctx)
      if (!href) ctx.warn(`${ctx.doc.file}: ${url} links to nothing`)
      html += href ? `<a href="${escapeHtml(href)}">${inline(label, ctx)}</a>` : inline(label, ctx)
    } else if (bold !== undefined) html += `<strong>${inline(bold, ctx)}</strong>`
    else html += `<em>${inline(italic, ctx)}</em>`
  }
  return html + prose(text.slice(last), ctx)
}

/* ---------- Python ----------
   Each line is one span, so that a phone can wrap it under its own indent
   and Cover can hide it: .l, with its leading spaces in .w and its code in
   .x. A line with a comment on its end (.e) keeps the comment apart in .t,
   and the code with the spaces that align the comment (.p) in .a: on a
   narrow screen a comment that does not fit goes under its line instead of
   off the edge. A comment line lined up under such a comment continues it
   (.cc), and drops the alignment with it. A line's newline stays in the text, so a block's
   textContent is exactly its source, and wide screens lay the spans out
   inline as the plain text it is.
   Tokens take the theme's own code colours: keywords (.k), functions (.f),
   types (.y), parameters and self (.v), strings (.s), numbers and constants
   (.n), operators (.o) and comments (.c). */

const KEYWORDS = new Set([
  'and',
  'as',
  'assert',
  'async',
  'await',
  'break',
  'class',
  'continue',
  'def',
  'del',
  'elif',
  'else',
  'except',
  'finally',
  'for',
  'from',
  'global',
  'if',
  'import',
  'in',
  'is',
  'lambda',
  'nonlocal',
  'not',
  'or',
  'pass',
  'raise',
  'return',
  'try',
  'while',
  'with',
  'yield',
])

const CONSTANTS = new Set(['False', 'None', 'True'])

const PY_TOKEN =
  /(#.*)|((?:\b[rRbBfFuU]{1,2})?(?:"(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?))|(\b(?:0[xXbBoO][\da-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)\b)|(@[A-Za-z_][\w.]*)|([A-Za-z_]\w*)|([-+*/%=<>!&|^~]+)/g

function pyTokens(code) {
  const tokens = []
  let last = 0
  // The word a definition opens with, until its name.
  let defining = ''
  // Brackets open in a def's signature, null outside one. A lambda counts as
  // one already open. Then whether the next name in it is a parameter.
  let depth = null
  let lambda = false
  let naming = false
  function plain(text) {
    if (!text) return
    tokens.push(['', text])
    if (depth === null) return
    for (const c of text) {
      if ('([{'.includes(c)) depth++
      else if (')]}'.includes(c)) depth--
      if (c === ',' || c === '(') naming = depth === 1
      else if (c === ':') naming = false
      if (depth < 1 || (lambda && c === ':')) depth = null
      if (depth === null) return
    }
  }
  for (const m of code.matchAll(PY_TOKEN)) {
    plain(code.slice(last, m.index))
    last = m.index + m[0].length
    const [text, comment, string, number, decorator, word] = m
    let kind = 'o'
    if (comment) kind = 'c'
    else if (string) kind = 's'
    else if (number || CONSTANTS.has(word)) kind = 'n'
    else if (decorator) kind = 'k'
    else if (word) {
      const called = code[last] === '('
      if (defining) kind = defining === 'class' ? 'y' : 'f'
      else if (KEYWORDS.has(word)) kind = 'k'
      else if (naming || word === 'self' || word === 'cls') kind = 'v'
      else if (/^[A-Z]\w*[a-z]/.test(word)) kind = 'y'
      else kind = called ? 'f' : ''
      if (defining === 'def' || word === 'lambda') {
        lambda = word === 'lambda'
        depth = lambda ? 1 : 0
      }
      naming = lambda && word === 'lambda'
      defining = word === 'def' || word === 'class' ? word : ''
    }
    tokens.push([kind, text])
  }
  plain(code.slice(last))
  return tokens
}

const tokenHtml = ([kind, text]) => (kind ? `<span class="${kind}">${escapeHtml(text)}</span>` : escapeHtml(text))

// A comment's "PATTERNS.md → Sorting" is a link to that heading.
const CROSS_REF = /\b(PATTERNS|CHEATSHEET)\.md → ([^).]+)/g

function commentHtml(text, ctx) {
  let html = ''
  let last = 0
  for (const m of text.matchAll(CROSS_REF)) {
    html += escapeHtml(ctx.rename(text.slice(last, m.index)))
    last = m.index + m[0].length
    const id = ctx.byFile.get(`${m[1]}.md`)?.headings.get(m[2].trim())
    if (!id) ctx.warn(`${ctx.doc.file}: "${m[0]}" names no heading`)
    const label = escapeHtml(ctx.rename(m[0]))
    html += id ? `<a href="#${id}">${label}</a>` : label
  }
  return html + escapeHtml(ctx.rename(text.slice(last)))
}

// The indent, as a class: the hanging indent on a phone is set from it.
const indentClass = n => {
  const step = Math.min(Math.floor(n / 4) * 4, 28)
  return step ? ` i${step}` : ''
}

function renderPython(lines, ctx) {
  // The column of the end-of-line comment above, and the indent of its code.
  let comment = null
  return lines
    .map(raw => {
      if (!raw.trim()) {
        comment = null
        return '<span class="l">\n</span>'
      }
      const lead = /^ */.exec(raw)[0]
      const tokens = pyTokens(raw.slice(lead.length))
      const ws = lead ? `<span class="w">${lead}</span>` : ''
      const end = tokens.at(-1)[0] === 'c' ? tokens.pop()[1] : null

      if (end !== null && !tokens.length) {
        const cc = comment?.column === lead.length
        if (!cc) comment = null
        const classes = cc ? `l cc${indentClass(comment.indent)}` : `l${indentClass(lead.length)}`
        return `<span class="${classes}">${ws}<span class="c">${commentHtml(end, ctx)}</span>\n</span>`
      }

      if (end === null) {
        comment = null
        return `<span class="l${indentClass(lead.length)}">${ws}<span class="x">${tokens.map(tokenHtml).join('')}</span>\n</span>`
      }

      // The spaces that align the comment come off the code before it.
      const tail = tokens.at(-1)
      const pad = /\s*$/.exec(tail[1])[0]
      tail[1] = tail[1].slice(0, tail[1].length - pad.length)
      if (!tail[1]) tokens.pop()
      comment = { column: raw.length - end.length, indent: lead.length }
      return `<span class="l e${indentClass(lead.length)}"><span class="a">${ws}<span class="x">${tokens.map(tokenHtml).join('')}</span><span class="p">${pad}</span></span><span class="t c">${commentHtml(end, ctx)}\n</span></span>`
    })
    .join('')
}

// A shell line, laid out like Python so that its comment stays in reach.
function renderConsole(lines) {
  return lines
    .map(raw => {
      const m = /^(.*?)(\s+)(# .*)$/.exec(raw)
      if (!m) return `<span class="l"><span class="x">${escapeHtml(raw)}</span>\n</span>`
      return `<span class="l e"><span class="a"><span class="x">${escapeHtml(m[1])}</span><span class="p">${m[2]}</span></span><span class="t c">${escapeHtml(m[3])}\n</span></span>`
    })
    .join('')
}

// A block with no language is the README's listing of the trees, which lines
// up as columns, so it never wraps. It scrolls sideways instead, which takes a
// tabindex to reach by keyboard. The others wrap (.wrap in
// shared/reader/document-reader.css).
const wraps = block => block.lang === 'python' || block.lang === 'console'

// A diagram's drawn height goes on its block, for its section's estimate.
function renderCode(block, ctx, topic) {
  if (block.lang === 'python')
    return `<div class="code py wrap"><pre><code>${renderPython(block.lines, ctx)}</code></pre></div>`
  if (block.lang === 'console')
    return `<div class="code wrap"><pre><code>${renderConsole(block.lines)}</code></pre></div>`
  const plain = `<div class="code plain"><pre tabindex="0"><code>${block.lines.map(raw => `${escapeHtml(raw)}\n`).join('')}</code></pre></div>`
  if (block.lang === 'mermaid' && ctx.renderDiagram) {
    const figure = ctx.renderDiagram(block.lines.join('\n'), topic, plain)
    block.height = figure.height
    return figure.html
  }
  return plain
}

/* ---------- Rendering ---------- */

function renderTable(block, ctx) {
  const cell = (tag, text, attrs = '') => `<${tag}${attrs}>${inline(text, ctx)}</${tag}>`
  // The README's first table has an empty header row: it is only a layout.
  const named = block.header.some(Boolean)
  // A table with an empty top-left heading compares its rows by its
  // columns ("| | Local | Chain |"): the corner stays an empty cell and
  // each row's first cell heads that row, so every value has a heading
  // both ways. reader.css sets such a row heading like any other cell.
  const byRow = named && !block.header[0]
  const head = named
    ? `<thead><tr>${block.header.map((h, i) => (byRow && i === 0 ? '<td></td>' : cell('th', h, ' scope="col"'))).join('')}</tr></thead>`
    : ''
  const rows = block.rows
    .map(
      row =>
        `<tr>${block.header.map((_, i) => (byRow && i === 0 ? cell('th', row[i] ?? '', ' scope="row"') : cell('td', row[i] ?? ''))).join('')}</tr>`,
    )
    .join('\n')
  return `<div class="table"><table>${head}<tbody>\n${rows}\n</tbody></table></div>`
}

function renderList(block, ctx, className = '') {
  const tag = block.ordered ? 'ol' : 'ul'
  const start = block.ordered && block.start !== 1 ? ` start="${block.start}"` : ''
  const cls = className ? ` class="${className}"` : ''
  return `<${tag}${cls}${start}>${block.items.map(item => `<li>${inline(item, ctx)}</li>`).join('')}</${tag}>`
}

// A paragraph that is only a link to a recording plays it.
const AUDIO = /^\[([^\]]+)\]\((\/\S+\.mp3)\)$/

// The notes a book summary adds to what the book says, by how each opens.
const NOTES = { 'Fact check': 'fact-check', 'Later research': 'later-research' }

function renderBlock(block, ctx, topic) {
  switch (block.type) {
    case 'paragraph': {
      const [, name, src] = AUDIO.exec(block.text) ?? []
      if (src)
        return `<audio controls preload="none" src="${escapeHtml(src)}" aria-label="${escapeHtml(name)}"></audio>`
      return `<p>${inline(block.text, ctx)}</p>`
    }
    case 'callout': {
      const title = inline(block.title, ctx)
      const body = block.blocks.map(each => renderBlock(each, ctx, topic)).join('\n')
      const cls = `class="callout callout-${block.kind}"`
      return block.folded
        ? `<details ${cls}><summary>${title}</summary>${body}</details>`
        : `<blockquote ${cls}><p><strong>${title}</strong></p>${body}</blockquote>`
    }
    case 'quote': {
      const kind = NOTES[/^\*\*(.+?)\.\*\*/.exec(block.text)?.[1]]
      return `<blockquote${kind ? ` class="${kind}"` : ''}><p>${inline(block.text, ctx)}</p></blockquote>`
    }
    case 'table':
      return renderTable(block, ctx)
    case 'list':
      return renderList(block, ctx)
    case 'code':
      return renderCode(block, ctx, topic)
  }
}

// How tall a section will be, roughly, so that the page is about the right
// length before its sections are laid out (shared/reader/document-reader.js sets
// it; see .sec in shared/reader/document-reader.css). Two sizes, measured against
// both pages: in the 840px column (data-h) and on a 375px phone
// (data-h-narrow), where prose and tables wrap sooner and code wraps under
// its indent. Text counts as it reads, without link targets or markup, and
// a diagram by its drawn height. Each page comes within a few percent of
// its real length at either size.
const WIDE = {
  line: 27.2,
  chars: 88,
  itemChars: 84,
  row: 17,
  rowLine: 21.75,
  rowChars: 100,
  headChars: 100,
  code: 86,
  codeLine: 21,
  codeChars: Infinity,
  figure: 95,
  tocChars: 110,
}
const NARROW = {
  line: 25.6,
  chars: 48,
  itemChars: 44,
  row: 17,
  rowLine: 20.3,
  rowChars: 35,
  headChars: 30,
  code: 83,
  codeLine: 20,
  codeChars: 44,
  figure: 115,
  tocChars: 45,
}

const linesOf = (text, chars) => Math.max(1, Math.ceil(text.length / chars))

function estimate(blocks, size, toc) {
  let h = toc.length ? 20 + 26 * linesOf(toc, size.tocChars) : 0
  for (const block of blocks) {
    if (block.type === 'heading') h += block.level === 2 ? 45 : block.level === 3 ? 57 : 40
    else if (block.type === 'paragraph' || block.type === 'quote')
      h += 16 + size.line * linesOf(stripInline(block.text), size.chars)
    else if (block.type === 'list') {
      h += 10 + block.items.reduce((sum, item) => sum + 6 + size.line * linesOf(stripInline(item), size.itemChars), 0)
    } else if (block.type === 'table') {
      const head = block.header.some(Boolean) ? 9 + 16 * linesOf(block.header.join(' '), size.headChars) : 0
      h +=
        24 +
        head +
        block.rows.reduce(
          (sum, row) => sum + size.row + size.rowLine * linesOf(row.map(stripInline).join(''), size.rowChars),
          0,
        )
    } else if (block.type === 'callout') h += block.folded ? 64 : 72 + estimate(block.blocks, size, '')
    else if (block.type === 'code' && block.height) h += block.height + size.figure
    else if (block.type === 'code') {
      h +=
        size.code +
        size.codeLine * block.lines.reduce((sum, line) => sum + (wraps(block) ? linesOf(line, size.codeChars) : 1), 0)
    }
  }
  return Math.round(h)
}

// A long section opens on the list of what is in it. The part of a heading
// before its dash is its name ("Min Stack — Constant-time getMin"). Its
// text comes back too, for the section's estimate.
const SUB_TOC_MIN = 3
function subToc(blocks, title, ctx) {
  const subs = blocks.filter(b => b.type === 'heading' && b.level === 3)
  if (subs.length < SUB_TOC_MIN) return { html: '', text: '' }
  const names = subs.map(b => [b.id, stripInline(ctx.rename(b.text)).split(' — ')[0]])
  const items = names.map(([id, name]) => `<li><a href="#${id}">${escapeHtml(name)}</a></li>`).join('')
  return {
    html: `<nav class="sub-toc" aria-label="In ${escapeHtml(title)}"><ul>${items}</ul></nav>`,
    text: names.map(([, name]) => name).join(' · '),
  }
}

// One document: a <section class="doc"> holding its intro, its table of
// contents and a <section class="sec"> for each second-level heading.
// Headings step down one, under the page's h1.
function renderDoc(doc, ctx) {
  ctx.doc = doc
  const html = []
  const groups = []
  let current = null
  // A section's estimate comes after its blocks, since drawing a diagram
  // is what gives its height. A diagram is named for the heading above it,
  // with its section's in front under a subheading: several sections can
  // share a subheading such as "Roles and UML".
  const flush = () => {
    if (!current) return
    const [heading, ...body] = current
    const title = stripInline(ctx.rename(heading.text))
    groups.push({ id: heading.id, title })
    const toc = subToc(body, title, ctx)
    const parts = []
    let topic = title
    for (const block of body) {
      if (block.type === 'heading') {
        topic = `${title}: ${stripInline(ctx.rename(block.text))}`
        const tag = `h${Math.min(block.level + 1, 6)}`
        parts.push(`<${tag} id="${block.id}">${inline(block.text, ctx)}</${tag}>`)
      } else {
        parts.push(renderBlock(block, ctx, topic))
      }
    }
    const h = estimate(current, WIDE, toc.text)
    const narrow = estimate(current, NARROW, toc.text)
    html.push(
      `<section class="sec" data-id="${heading.id}" data-h="${h}" data-h-narrow="${narrow}"><h3 id="${heading.id}">${inline(heading.text, ctx)}</h3>${toc.html}`,
      ...parts,
      '</section>',
    )
    current = null
  }
  html.push(`<section class="doc${doc.part ? ' part' : ''}" data-id="${doc.id}" data-name="${escapeHtml(doc.name)}">`)
  for (let i = 0; i < doc.blocks.length; i++) {
    const block = doc.blocks[i]
    if (block.type === 'heading' && block.level === 1) {
      html.push(`<h2 id="${doc.id}">${inline(doc.title ?? block.text, ctx)}</h2>`)
    } else if (isContents(block)) {
      flush()
      const list = doc.blocks[++i]
      html.push(
        `<nav class="contents" aria-label="${escapeHtml(doc.name)} contents"><h3 class="label" id="${block.id}">${inline(block.text, ctx)}</h3>${renderList(list, ctx, 'toc')}</nav>`,
      )
    } else if (block.type === 'heading' && block.level === 2) {
      flush()
      current = [block]
    } else if (current) {
      current.push(block)
    } else {
      html.push(
        block.type === 'heading'
          ? `<h3 id="${block.id}">${inline(block.text, ctx)}</h3>`
          : renderBlock(block, ctx, doc.name),
      )
    }
  }
  flush()
  html.push('</section>')
  return { html: html.join('\n'), groups }
}

// The bar's Sections sheet, and on wide screens the rail beside the page. A
// chapter with a reading time shows it under its name.
function renderSections(docs) {
  return docs
    .map(({ doc, groups }) => {
      const items = groups.map(({ id, title }) => `<li><a href="#${id}">${escapeHtml(title)}</a></li>`).join('')
      const list = items && `<ol>${items}</ol>`
      const time = doc.minutes
        ? ` data-time="${doc.minutes} min" aria-label="${escapeHtml(doc.name)}, ${doc.minutes} ${doc.minutes === 1 ? 'minute' : 'minutes'}"`
        : ''
      return `<section${doc.part ? ' class="part"' : ''}><h2><a href="#${doc.id}"${time}>${escapeHtml(doc.name)}</a></h2>${list}</section>`
    })
    .join('\n')
}

/* ---------- Reading time ----------
   Prose, lists and tables at 240 words a minute, an unhurried reader's
   pace. Code and diagrams are left out: nobody reads those by the word. */
const WORDS_A_MINUTE = 240

const textOf = block => {
  if (block.type === 'list') return block.items.join(' ')
  if (block.type === 'table') return [block.header, ...block.rows].flat().join(' ')
  if (block.type === 'callout') return [block.title, ...block.blocks.map(textOf)].join(' ')
  return block.text ?? ''
}

const wordsIn = blocks =>
  blocks.reduce(
    (sum, block) =>
      sum +
      stripInline(textOf(block))
        .split(/\s+/)
        .filter(word => /[\p{L}\p{N}]/u.test(word)).length,
    0,
  )

const minutes = words => Math.max(1, Math.round(words / WORDS_A_MINUTE))

// "25 min", or from an hour up, to the nearest half: "3½ hours".
function readingTime(words) {
  const halves = Math.round(words / WORDS_A_MINUTE / 30)
  if (halves < 2) return { time: `${minutes(words)} min`, minutes: minutes(words) }
  const time = `${Math.floor(halves / 2)}${halves % 2 ? '½' : ''} ${halves === 2 ? 'hour' : 'hours'}`
  return { time, minutes: halves * 30 }
}

/* ---------- The page ---------- */
export function renderReferences(docs, { warn, rename, renderDiagram }) {
  assignIds(docs, rename)
  const ctx = { byFile: new Map(docs.map(doc => [doc.file, doc])), docs, doc: null, warn, rename, renderDiagram }
  const rendered = docs.map(doc => ({ doc, ...renderDoc(doc, ctx) }))
  return { html: rendered.map(r => r.html).join('\n'), sections: renderSections(rendered) }
}

// A note's blocks, without its front matter.
const noteBlocks = source =>
  parseBlocks(
    source
      .replace(/\r\n?/g, '\n')
      .replace(/^\uFEFF?---\n[\s\S]*?\n---(?=\n|$)/, '')
      .split('\n'),
  )

export const noteTime = source => readingTime(wordsIn(noteBlocks(source))).time

// Keep the library's duration filters aligned with the rounded byline.
export function noteDetails(source) {
  const blocks = noteBlocks(source)
  const words = wordsIn(blocks)
  const chapters = blocks.filter(block => block.type === 'heading' && block.level === 1)
  return {
    ...readingTime(words),
    topics: chapters.map(block => stripInline(block.text)).join(' '),
  }
}

// A book's parts are top-level headings like its chapters, and divide
// them: "Part One: …" and the like, or a heading with no name for itself
// that leads straight into a numbered chapter ("The 1st Law: Make It
// Obvious", then "4. …"). Either way it has no topics of its own, and
// what opens a book, such as its introduction, is not a part of it.
const NUMBERED = /^\d/
const PART = /^(?:Part|Section|Week) \S+:/
const OPENING = /^(?:Author's Note|Foreword|Introduction|Manifesto|Preface|Prologue|The Beginning)\b/
const isPart = (doc, next) =>
  !doc.blocks.some(block => block.type === 'heading' && block.level === 2) &&
  (PART.test(doc.name) || (NUMBERED.test(next?.name ?? '') && !NUMBERED.test(doc.name) && !OPENING.test(doc.name)))

// In one note, each top-level heading is a module. Its topics use the
// same layout as the sections of a /code document.
export function renderNotebook(source, { file, warn = () => {}, renderDiagram }) {
  const docs = []
  for (const block of noteBlocks(source)) {
    if (block.type === 'heading' && block.level === 1) {
      docs.push({ file, id: slug(block.raw), name: stripInline(block.text), blocks: [] })
    }
    if (!docs.length) throw new Error(`${file}: the note must begin with a module heading`)
    docs.at(-1).blocks.push(block)
  }
  docs.forEach((doc, i) => {
    doc.part = isPart(doc, docs[i + 1])
    if (!doc.part) doc.minutes = minutes(wordsIn(doc.blocks))
  })
  const page = renderReferences(docs, { warn, rename: s => s, renderDiagram })
  const items = docs.map(doc =>
    doc.part
      ? `<li class="part"><a href="#${doc.id}">${escapeHtml(doc.name)}</a></li>`
      : `<li><a href="#${doc.id}">${escapeHtml(doc.name)} <span class="minutes">${doc.minutes} min</span></a></li>`,
  )
  return { ...page, contents: `<ul class="toc">${items.join('')}</ul>` }
}
