/* ---------- Search ----------
   The page is its own index: everything searchable is already in the DOM,
   so idle time indexes it and nothing else is downloaded. A query is
   words that must all appear, in a line or in the headings above it, with
   at least one in the line. Underscores and hyphens count as spaces, so
   "two sum" finds two_sum. Results come back headings first, then the names
   of things (a def, a class, the comment that titles a snippet), then code,
   then prose; within those, a whole match before a match at the start,
   before the words together at a word's start, before the words apart, in
   page order, with a line that explains itself in a comment ahead of a line
   that only uses the same call. A heading also matches on its initials, so
   "lis" finds Longest Increasing Subsequence. A diagram is found by the
   labels drawn in it, as one result that ranks with prose, and never by its
   Mermaid source, whose syntax would crowd out the text that explains the
   same names. */

const LIMIT = 20
const MINOR = new Set(['a', 'an', 'and', 'the', 'of', 'on', 'in', 'to', 'for', 'with', 'from', 'across', 'by'])
const KIND = { heading: 4, name: 3, code: 2, prose: 1, diagram: 1 }

const normalize = s => s.toLowerCase().replace(/[_-]/g, ' ')

const initialsOf = title =>
  normalize(title.split(' — ')[0])
    .split(/[^\p{L}\p{N}]+/u)
    .filter(word => word && !MINOR.has(word))
    .map(word => word[0])
    .join('')

// The name a code line gives something: a def, a class, or the comment
// that titles the snippet under it, which follows a blank line.
function nameIn(line, text) {
  const def = /^(?:def|class)\s+(\w+)/.exec(text)
  if (def) return def[1]
  const before = line.previousElementSibling
  if (text.startsWith('#') && (!before || !before.textContent.trim())) return text.replace(/^#\s*/, '').split(' — ')[0]
  return null
}

function* buildIndex(root, entries) {
  let processed = 0
  let doc = ''
  let sec = ''
  let sub = ''
  let topic = ''
  let anchor = ''
  let trail = [],
    trailText = ''
  function updateTrail() {
    trail = [doc, sec, sub, topic].filter(Boolean)
    trailText = normalize(trail.join(' '))
  }
  const add = (el, kind, text, name = null) => {
    const path = kind === 'diagram' ? [...trail, 'Diagram'] : trail
    entries.push({
      el,
      kind,
      text,
      name,
      anchor,
      path,
      norm: normalize(text),
      normName: name && normalize(name),
      normPath: kind === 'diagram' ? normalize(path.join(' ')) : trailText,
    })
  }
  for (const el of root.querySelectorAll(
    'h2[id], h3[id], h4[id], h5[id], h6[id], p, li, tbody tr, .l, .plain code, .diagram',
  )) {
    if (++processed % 64 === 0) yield
    if (el.closest('.contents, .sub-toc, .diagram-source')) continue
    if (el.matches('h2, h3, h4, h5, h6')) {
      const title = el.textContent.trim()
      anchor = el.id
      topic = ''
      if (el.matches('h2')) {
        ;[doc, sec, sub] = ['', '', '']
        updateTrail()
        add(el, 'heading', title)
        doc = el.closest('.doc').dataset.name
      } else if (el.matches('h3')) {
        ;[sec, sub] = ['', '']
        updateTrail()
        add(el, 'heading', title)
        sec = title
      } else if (el.matches('h4')) {
        sub = ''
        updateTrail()
        add(el, 'heading', title)
        sub = title.split(' — ')[0]
      } else {
        updateTrail()
        add(el, 'heading', title)
        topic = title
      }
      updateTrail()
      entries.at(-1).initials = initialsOf(title)
    } else if (el.matches('.l')) {
      const text = el.textContent.trim()
      if (!text) continue
      const name = nameIn(el, text)
      add(el, name ? 'name' : 'code', text, name)
      entries.at(-1).explained = Boolean(el.querySelector('.t'))
    } else if (el.matches('.plain code')) {
      for (const line of el.textContent.split('\n')) if (line.trim()) add(el, 'code', line.trim())
    } else if (el.matches('.diagram')) {
      const labels = [...el.querySelectorAll('svg text')].map(label => label.textContent.trim()).filter(Boolean)
      if (labels.length) add(el, 'diagram', labels.join(' · '))
    } else if (el.matches('tr')) {
      add(el, 'prose', [...el.cells].map(cell => cell.textContent.trim()).join(' · '))
    } else {
      add(el, 'prose', el.textContent.trim().replace(/\s+/g, ' '))
    }
  }
}

const startsWord = (text, word) => {
  let at = text.indexOf(word)
  while (at !== -1) {
    if (at === 0 || !/[\p{L}\p{N}]/u.test(text[at - 1])) return true
    at = text.indexOf(word, at + 1)
  }
  return false
}

// How good a match, or 0 for none. Higher kinds always outrank lower ones.
function score(entry, query, words) {
  const inLine = words.filter(word => entry.norm.includes(word))
  if (!inLine.length || !words.every(word => entry.norm.includes(word) || entry.normPath.includes(word))) {
    if (entry.kind === 'heading' && words.length === 1 && words[0].length > 1 && entry.initials === words[0])
      return KIND.heading * 10 + 4
    return 0
  }
  const named = entry.normName ?? entry.norm
  let quality = 0
  if (named === query || entry.norm === query) quality = 5
  else if (named.startsWith(query) || entry.norm.startsWith(query)) quality = 4
  else if (startsWord(entry.norm, query)) quality = 3
  else if (inLine.every(word => startsWord(entry.norm, word))) quality = 2
  else if (entry.norm.includes(query)) quality = 1
  return KIND[entry.kind] * 10 + quality + (entry.explained ? 0.5 : 0)
}

// Long prose shows the stretch around the first match.
const AROUND = 56
function excerpt(text, words) {
  const shown = text.replace(/\s{2,}/g, '  ')
  if (shown.length <= AROUND * 2 + 20) return shown
  const norm = normalize(shown)
  const at = Math.min(...words.map(word => norm.indexOf(word)).filter(i => i !== -1), shown.length)
  const from = at <= AROUND ? 0 : shown.lastIndexOf(' ', at - AROUND) + 1
  const to = shown.indexOf(' ', at + AROUND)
  return `${from ? '…' : ''}${shown.slice(from, to === -1 ? undefined : to)}${to === -1 ? '' : '…'}`
}

// Text with its matches marked, as DOM nodes.
function marked(text, words) {
  const norm = normalize(text)
  const hits = []
  for (const word of words) {
    let at = norm.indexOf(word)
    while (at !== -1) {
      hits.push([at, at + word.length])
      at = norm.indexOf(word, at + word.length)
    }
  }
  hits.sort((a, b) => a[0] - b[0])
  const out = document.createDocumentFragment()
  let last = 0
  for (const [from, to] of hits) {
    if (to <= last) continue
    const start = Math.max(from, last)
    out.append(text.slice(last, start))
    const mark = document.createElement('mark')
    mark.textContent = text.slice(start, to)
    out.append(mark)
    last = to
  }
  out.append(text.slice(last))
  return out
}

export function initSearch({ onJump }) {
  const dialog = document.getElementById('find')
  const input = document.getElementById('find-input')
  const list = document.getElementById('find-results')
  const status = document.getElementById('find-status')
  const open = document.getElementById('search-button')
  const close = document.getElementById('find-close')
  const root = document.getElementById('content')
  if (!dialog || !input || !list || !status || !open || !close || !root || typeof dialog.showModal !== 'function')
    return
  open.hidden = false

  const hint = status.textContent

  const index = []
  const chunks = buildIndex(root, index)
  let complete = false
  const idle = window.requestIdleCallback || (fn => setTimeout(fn, 32))
  function warm() {
    if (complete) return
    const start = performance.now()
    do {
      complete = chunks.next().done
    } while (!complete && performance.now() - start < 6)
    if (!complete) idle(warm)
  }
  idle(warm)
  let results = []
  let active = 0
  let limit = LIMIT
  const more = document.createElement('button')
  more.className = 'tool'
  more.hidden = true
  more.textContent = 'Show more results'
  list.after(more)
  more.onclick = () => {
    const previous = limit
    limit += LIMIT
    update()
    active = previous
    paintActive()
    input.focus()
  }

  const paintActive = () => {
    ;[...list.children].forEach((li, i) => {
      const hit = li.firstElementChild
      hit.setAttribute('aria-selected', String(i === active))
      if (i === active) {
        input.setAttribute('aria-activedescendant', hit.id)
        hit.setAttribute('aria-current', 'true')
        hit.scrollIntoView({ block: 'nearest' })
      } else {
        hit.removeAttribute('aria-current')
      }
    })
  }

  const update = () => {
    const query = normalize(input.value).replace(/\s+/g, ' ').trim()
    list.replaceChildren()
    input.removeAttribute('aria-activedescendant')
    results = []
    active = 0
    more.hidden = true
    if (!query) {
      status.textContent = hint
      return
    }
    // An early query still sees the whole document. Opening with / alone
    // never forces index construction.
    while (!complete) complete = chunks.next().done
    const words = query.split(' ')
    const scored = []
    for (const entry of index) {
      const s = score(entry, query, words)
      if (s) scored.push([s, entry])
    }
    // Array.prototype.sort is stable, so equal scores stay in page order.
    scored.sort((a, b) => b[0] - a[0])
    more.hidden = scored.length <= limit
    results = scored.slice(0, limit).map(([, entry]) => entry)
    const total = scored.length
    status.textContent = !total
      ? `Nothing for "${input.value.trim()}"`
      : total > limit
        ? `First ${limit} of ${total}`
        : `${total} ${total === 1 ? 'result' : 'results'}`
    let group
    for (const entry of results) {
      const li = document.createElement('li')
      const hit = document.createElement('a')
      li.setAttribute('role', 'none')
      hit.setAttribute('role', 'option')
      hit.tabIndex = -1
      hit.id = 'reader-match-' + list.childElementCount
      hit.className = `hit hit-${entry.kind}`
      hit.href = `#${entry.anchor}`
      const text = document.createElement('span')
      text.className = 'hit-text'
      text.append(marked(excerpt(entry.text, words), words))
      hit.append(text)
      if (entry.path.length) {
        const path = document.createElement('span')
        path.className = 'hit-path'
        path.textContent = entry.path.join(' · ')
        hit.append(path)
      }
      const category = { heading: 'Headings', name: 'Definitions', code: 'Code', prose: 'Text', diagram: 'Diagrams' }[
        entry.kind
      ]
      if (group !== category) li.dataset.group = category
      group = category
      li.append(hit)
      list.append(li)
    }
    paintActive()
  }

  const go = entry => {
    dialog.close()
    onJump(entry.el, entry.anchor, entry.kind === 'heading' || entry.kind === 'diagram')
  }

  const show = () => {
    if (!dialog.open) dialog.showModal()
    input.focus()
    input.select()
  }

  open.addEventListener('click', show)
  close.addEventListener('click', () => dialog.close())
  input.addEventListener('input', () => {
    limit = LIMIT
    update()
  })

  input.addEventListener('keydown', e => {
    if (e.isComposing) return
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && results.length) {
      e.preventDefault()
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length
      paintActive()
    } else if (e.key === 'Enter' && !e.isComposing && results.length) {
      e.preventDefault()
      go(results[active])
    }
  })

  list.addEventListener('click', e => {
    const hit = e.target.closest('.hit')
    if (!hit || e.ctrlKey || e.metaKey || e.shiftKey) return
    e.preventDefault()
    go(results[[...list.children].indexOf(hit.parentElement)])
  })

  // Typing anywhere starts a search, as on /start: "/" opens it empty and
  // any other key begins the query. Enter and space keep their usual jobs.
  document.addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]') || e.defaultPrevented || e.isComposing) return
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.key === ' ') return
    if (e.target.closest?.('input, textarea, select, [contenteditable]')) return
    e.preventDefault()
    if (!dialog.open) dialog.showModal()
    input.value = e.key === '/' ? '' : e.key
    limit = LIMIT
    input.focus()
    update()
  })
}
