/* ============================================================
   /start's prompt, imported by its main.js. It works on the page's
   markup (index.html): the .prompt with #q and #hint, and .group
   sections, each an h2 over a ul.links of links whose names are in
   .name.
   ============================================================ */

import { recent } from '../../../shared/components/navigation.js'
import { readJSON } from '../../../shared/components/storage.js'
import { openTabs, visitCandidate } from './launch.js'

/* ---------- Quick launch ----------
   Type or paste anywhere (or press /) to fill the prompt. The links
   filter in place: matches stay lit with the typed text highlighted,
   the rest dim. A link matches on an alias (its data-alias: "t" finds
   Tasks), then on its name, where the start of a word ("Music"
   in YouTube Music) beats the name's initials ("ym" finds
   YouTube Music) or the starts of its words in order ("sys des" finds
   System Design), which beat the inside of a word, then on its addresses,
   where the query has to start a word: its site's name ("gemini" finds
   AI) or another word in the address, including the sites a page
   opens ("kite" finds Invest). The hidden list after the groups
   keeps Books, Quotes, Kannada, Code, System Design and Courses
   searchable.
   An alias, a space and a query ("y lofi") opens that link's
   data-search, a URL with %s where the query goes. A data-search-<alias>
   attribute can supply a URL for a specific alias. Candidates are that
   search, then the matching bookmarks (best match first), then
   "open all" for a group whose name
   the query starts, then "visit" when the query looks like an
   address, then a Google search. ↑/↓ cycle through
   them, the prompt shows what Enter will open, Esc clears (wherever
   the focus is, as typing fills it from anywhere). Links and
   Enter open in this tab, since /start is the browser's homepage; a
   link with data-also opens its href and
   those URLs in new tabs, on a click or a middle click, and clicking a
   group's Open all button opens all of its links in new tabs.
   Set https://souravas.com/start/?q=%s as a search engine and the
   address bar takes the same queries: the page opens what Enter would,
   except an address, which waits in the prompt for Enter. */
;(() => {
  const input = document.getElementById('q')
  const hint = document.getElementById('hint')
  const blocked = document.getElementById('blocked-tabs')
  const retry = document.getElementById('retry-tabs')
  const inDialog = () => document.querySelector('dialog[open]')
  if (!input || !hint) return
  // Leave room for Settings even in a narrow desktop window.
  const compact = matchMedia('(hover: none), (max-width: 440px)')
  const hintText = input.placeholder
  const fitHint = () => {
    input.placeholder = compact.matches ? 'search' : hintText
  }
  compact.addEventListener('change', fitHint)
  fitHint()

  // Where a word starts in a label: after a space or hyphen, or at a
  // capital inside a word ("YouTube" has words at 0 and 3). Each match
  // is the character before the start, if any; lookahead rather than
  // lookbehind, which Safari only reads from 16.4 on.
  const WORD_START = /(?:^|[^\p{L}\p{N}])(?=[\p{L}\p{N}])|\p{Ll}(?=\p{Lu})/gu

  const links = [...document.querySelectorAll('.links a')].map(a => {
    const name = a.querySelector('.name')
    const label = name.textContent.trim()
    // The label left of the TLD: "docs.google.com" → "google". A link
    // that opens an app names it in its scheme: "obsidian://…". A page
    // on this site has none, or "sou" would find them all; its path
    // names it instead (words, below).
    const tabs = Number(a.dataset.tabs)
    const description =
      tabs > 1 ? label + ' · ' + tabs + ' tabs' : a.dataset.opens === '' ? label + ' · saved sites' : label
    if (description !== label) a.setAttribute('aria-label', description)
    const site =
      a.origin === location.origin
        ? ''
        : a.protocol.startsWith('http')
          ? (a.hostname.split('.').at(-2) ?? '')
          : a.protocol.slice(0, -1)
    const aliases = (a.dataset.alias ?? '').toLowerCase().split(/\s+/).filter(Boolean)
    const starts = [...label.matchAll(WORD_START)].map(m => m.index + m[0].length)
    // The first letter of each word: "sd" for System Design.
    const initials = starts
      .map(i => label[i])
      .join('')
      .toLowerCase()
    // Everything the link opens, in order: its href, then data-also.
    const hrefs = [a.href, ...(a.dataset.also ?? '').split(/\s+/).filter(Boolean)]
    // The sites a page of this site opens in turn (/invest opens Kite),
    // whose hosts the build writes into data-opens (opener-sites in
    // build/routes.js). Matched as addresses are, never opened from here.
    const opens = (a.dataset.opens ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .map(host => `https://${host}/`)
    // The other words in all of those addresses, which a query has to
    // start, so "gle" doesn't find Mail: each host's labels but the TLD
    // ("docs" in docs.google.com, "chatgpt" from AI's data-also, "kite"
    // from Invest's data-opens), and for a page on this site the first
    // segment of its path ("kannada"). www, app and web name no site.
    const words = [...hrefs, ...opens].flatMap(href => {
      const url = new URL(href, location.href)
      if (!url.protocol.startsWith('http')) return []
      if (url.origin === location.origin) return url.pathname.split('/').filter(Boolean).slice(0, 1)
      return url.hostname
        .split('.')
        .slice(0, -1)
        .filter(part => !['www', 'app', 'web'].includes(part))
    })
    const searches = new Map()
    for (const alias of aliases) {
      const template = a.getAttribute(`data-search-${alias}`) ?? a.dataset.search
      if (!template) continue
      const url = new URL(template.replace('%s', ''), location.href)
      const host = url.origin === location.origin ? label : url.hostname.replace(/^www\./, '')
      searches.set(alias, { template, host })
    }
    return {
      a,
      name,
      label,
      description,
      key: label.toLowerCase(),
      site,
      words,
      aliases,
      starts,
      initials,
      hrefs,
      searches,
      marks: [],
    }
  })

  // The [from, to) ranges of a link's name where each word of a query
  // of several starts a word, in order ("sys des" in System Design), or
  // null.
  const wordStarts = (link, words) => {
    const marks = []
    let from = 0
    for (const word of words) {
      const at = link.starts.find(i => i >= from && link.key.startsWith(word, i))
      if (at === undefined) return null
      marks.push([at, at + word.length])
      from = at + word.length
    }
    return marks
  }

  // How well a link matches the lowercased query, and the [from, to)
  // ranges of its name to mark. Rank 0 is an alias, 1 the start of a word
  // in the name, 2 its initials or its words' starts, 3 the inside of a
  // word, 4 its addresses (the start of the site's name or of another
  // word in them); no match is Infinity.
  const match = (link, needle) => {
    const first = link.key.indexOf(needle)
    let at = first
    while (at !== -1 && !link.starts.includes(at)) at = link.key.indexOf(needle, at + 1)
    const words = needle.split(/\s+/)
    const starts = words.length > 1 ? wordStarts(link, words) : null
    let rank = Infinity
    let marks = []
    if (at !== -1) {
      rank = 1
      marks = [[at, at + needle.length]]
    } else if (link.initials.startsWith(needle)) {
      rank = 2
      marks = link.starts.slice(0, needle.length).map(i => [i, i + 1])
    } else if (starts) {
      rank = 2
      marks = starts
    } else if (first !== -1) {
      rank = 3
      marks = [[first, first + needle.length]]
    } else if (link.site.startsWith(needle) || link.words.some(word => word.startsWith(needle))) {
      rank = 4
    }
    // An alias outranks the rest, but its name is still marked.
    if (link.aliases.includes(needle)) rank = 0
    return { rank, marks }
  }
  let candidates = []
  let selected = 0

  const say = (mark, text) => {
    const kbd = document.createElement('kbd')
    kbd.textContent = mark
    hint.replaceChildren(kbd, text)
  }

  let pendingTabs
  const openAll = hrefs => {
    if (hrefs.length > 1 && pendingTabs?.hrefs !== hrefs && readJSON('launch-v1').confirm === true) {
      const preview = hrefs.map(href => {
        const a = links.find(link => link.a.href === href)?.a
        return (
          a?.dataset.opens?.split(' ').join(', ') ||
          (a?.dataset.opens === ''
            ? 'Downloads (local list)'
            : new URL(href).host === location.host
              ? new URL(href).pathname
              : new URL(href).hostname)
        )
      })
      if (!confirm('Open these destinations?\n' + preview.join('\n'))) return
    }
    pendingTabs = openTabs(hrefs, pendingTabs)
    blocked.hidden = !pendingTabs
    if (pendingTabs) {
      const count = pendingTabs.blocked.length
      retry.textContent = `Open remaining ${count} ${count === 1 ? 'tab' : 'tabs'}`
    }
  }
  retry.addEventListener('click', () => openAll(pendingTabs.hrefs))

  const groups = [...document.querySelectorAll('.group')].map(section => {
    const heading = section.querySelector('h2')
    const title = heading.textContent.trim()
    const members = links.filter(({ a }) => section.contains(a))
    const hrefs = members.flatMap(link => link.hrefs)
    const count = members.reduce((sum, { a, hrefs }) => sum + (Number(a.dataset.tabs) || hrefs.length), 0)
    const variable = members.some(({ a }) => a.dataset.opens === '')
    const tabs = count + (variable ? '+' : '') + ' tabs'
    // Update in place so a blocked launch can still retry the same group.
    section.addEventListener('keyorder', () => {
      links.sort((x, y) => (x.a.compareDocumentPosition(y.a) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
      hrefs.splice(0, hrefs.length, ...links.filter(({ a }) => section.contains(a)).flatMap(link => link.hrefs))
      if (input.value) update()
    })
    const button = document.createElement('button')
    button.type = 'button'
    button.title = variable ? 'Total depends on your saved Downloads list' : `Open ${tabs}`
    const glyph = document.createElement('span')
    glyph.setAttribute('aria-hidden', 'true')
    glyph.innerHTML = `<svg><use href="#${{ Daily: 'icon-sun', Misc: 'icon-star' }[title]}"/></svg>`
    button.textContent = 'Open ' + tabs + ' ↗\uFE0E'
    button.setAttribute('aria-label', 'Open ' + tabs + ' in ' + title)
    button.addEventListener('click', () => openAll(hrefs))
    heading.prepend(glyph)
    heading.append(button)
    return { section, title, key: title.toLowerCase(), hrefs, tabs }
  })

  // Marks each [from, to) range of a link's name.
  const highlight = (link, marks) => {
    const previous = link.marks
    if (
      marks.length === previous.length &&
      marks.every(([from, to], i) => from === previous[i][0] && to === previous[i][1])
    )
      return

    const parts = []
    let end = 0
    for (const [from, to] of marks) {
      const mark = document.createElement('mark')
      mark.textContent = link.label.slice(from, to)
      parts.push(link.label.slice(end, from), mark)
      end = to
    }
    link.name.replaceChildren(...parts, link.label.slice(end))
    link.marks = marks
  }

  const menu = document.createElement('div')
  menu.id = 'matches'
  menu.setAttribute('role', 'listbox')
  menu.setAttribute('aria-label', 'Launch results')
  menu.hidden = true
  input.parentElement.append(menu)
  input.setAttribute('role', 'combobox')
  input.setAttribute('aria-controls', menu.id)
  input.setAttribute('aria-expanded', 'false')
  const paint = () => {
    menu.hidden = !candidates.length
    input.setAttribute('aria-expanded', String(!menu.hidden))
    menu.replaceChildren(
      ...candidates.map((item, i) => {
        const option = document.createElement('div')
        option.id = 'match-' + i
        option.setAttribute('role', 'option')
        option.setAttribute('aria-selected', String(i === selected))
        const hint = document.createElement('kbd')
        hint.textContent = (item.link?.aliases[0] || '') + (i === selected ? ' ↵' : '')
        option.append(item.label, hint)
        option.onmousedown = e => e.preventDefault()
        option.onclick = e => launch(i, e)
        return option
      }),
    )
    if (menu.hidden) input.removeAttribute('aria-activedescendant')
    else {
      const active = menu.children[selected]
      input.setAttribute('aria-activedescendant', active.id)
      active.scrollIntoView({ block: 'nearest' })
    }
    const current = candidates[selected]
    for (const link of links) link.a.classList.toggle('is-selected', current?.link === link)
    for (const group of groups) group.section.classList.toggle('is-selected', current?.group === group)
    if (current) say(current.hrefs.length ? '↵' : '!', current.label)
    else hint.replaceChildren()
  }

  const update = () => {
    const q = input.value.trim()
    const needle = q.toLowerCase()
    // "y lofi": the alias of a link with a search, then the query.
    const [, word = '', query = ''] = /^(\S+)\s+(.+)$/.exec(q) ?? []
    const alias = word.toLowerCase()
    const owner = query && links.find(link => link.searches.has(alias))
    const hits = []
    for (const link of links) {
      const { rank, marks } = q ? match(link, needle) : { rank: Infinity, marks: [] }
      link.a.classList.toggle('is-dim', q !== '' && rank === Infinity && link !== owner)
      highlight(link, marks)
      if (rank !== Infinity) hits.push({ link, rank, at: marks[0]?.[0] ?? -1 })
    }
    // Best rank first, then earliest in the name (Array#sort is stable,
    // so equally good matches keep page order).
    candidates = hits
      .sort((x, y) => x.rank - y.rank || x.at - y.at)
      .map(({ link }) => ({ link, hrefs: link.hrefs, label: `open ${link.description}` }))
    if (owner) {
      const { template, host } = owner.searches.get(alias)
      const href = template.replace('%s', encodeURIComponent(query))
      candidates.unshift({ link: owner, hrefs: [href], label: `search ${host}` })
    }
    // A group's name is one word, so only its start counts: "mi" offers
    // Misc, "isc" nothing.
    for (const group of groups) {
      if (q && group.key.startsWith(needle)) {
        candidates.push({ group, hrefs: group.hrefs, label: `open ${group.tabs} in ${group.title}` })
      }
    }
    const address = visitCandidate(q)
    if (address?.sure) candidates.push(address)
    if (q) {
      candidates.push({ hrefs: [`https://www.google.com/search?q=${encodeURIComponent(q)}`], label: 'search Google' })
    }
    if (address && !address.sure) candidates.push(address)
    selected = 0
    paint()
  }

  // Focus the empty prompt to revisit a page without changing the grid.
  input.addEventListener('focus', () => {
    if (input.value) return
    candidates = recent()
      .slice(0, 4)
      .map(p => ({ hrefs: ['/' + p.path + '/'], label: 'Recent · ' + p.name }))
    selected = 0
    paint()
  })
  input.addEventListener('blur', () => {
    if (!input.value) update()
  })
  const reset = () => {
    input.value = ''
    update()
    input.blur()
  }

  function launch(i, e) {
    const { hrefs } = candidates[i]
    if (!hrefs.length) return
    reset()
    if (hrefs.length === 1 && !e.ctrlKey && !e.metaKey) location.assign(hrefs[0])
    else openAll(hrefs)
  }
  document.addEventListener('pointerdown', e => {
    if (candidates.length && !input.parentElement.contains(e.target)) reset()
  })
  document.addEventListener('keydown', e => {
    if (inDialog() || e.target === input || e.defaultPrevented || e.isComposing) return
    // A click on the page takes the prompt's focus but leaves its query
    // and the dimmed links, so Esc clears those from anywhere too.
    if (e.key === 'Escape' && input.value) {
      reset()
      return
    }
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.key === ' ') return
    e.preventDefault()
    input.focus()
    // Focus alone shows the recent pages.
    if (e.key === '/') return
    input.value += e.key
    update()
  })

  // Pasting anywhere fills the prompt too, as one line: a pasted address
  // or "y lofi" is then an Enter away.
  document.addEventListener('paste', e => {
    if (inDialog() || e.target === input) return
    const text = e.clipboardData?.getData('text').replace(/\s+/g, ' ').trim()
    if (!text) return
    e.preventDefault()
    input.focus()
    input.value += text
    update()
  })

  input.addEventListener('input', update)
  input.addEventListener('keydown', e => {
    if (e.key === 'Tab' && candidates.length) {
      input.value = ''
      update()
    }
  })
  input.addEventListener('keydown', e => {
    if (e.isComposing) return
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && candidates.length) {
      e.preventDefault()
      selected = (selected + (e.key === 'ArrowDown' ? 1 : -1) + candidates.length) % candidates.length
      paint()
    } else if (e.key === 'Enter' && candidates.length) {
      e.preventDefault()
      launch(selected, e)
    } else if (e.key === 'Escape') {
      if (input.value) {
        input.value = ''
        update()
      } else {
        input.blur()
      }
    }
  })

  // Opening a link with the mouse, by a click or a middle click, returns
  // the page to rest mid-search. A link to several places opens them all
  // in new tabs; the browser alone would open only its href. The link is
  // found before reset() redraws the names, which detaches a <mark> that
  // was clicked.
  const openLink = e => {
    const a = e.target.closest('.links a')
    if (!a) return
    if (input.value) reset()
    const { hrefs } = links.find(link => link.a === a)
    if (hrefs.length > 1) {
      e.preventDefault()
      openAll(hrefs)
    }
  }
  document.addEventListener('click', openLink)
  document.addEventListener('auxclick', e => {
    if (e.button === 1) openLink(e)
  })

  // With the prompt empty, pointing at a link or tabbing to it names its
  // alias in the hint, so the short codes can be learned from the page.
  // Moving away clears the alias.
  let naming = false
  const nameAlias = target => {
    if (input.value) return
    const link = links.find(({ a }) => a.contains(target))
    if (link?.aliases.length) {
      const hosts = new Set([...link.searches.values()].map(({ host }) => host))
      const description = hosts.size ? `+ query searches ${[...hosts].join(' or ')}` : `opens ${link.label}`
      say(link.aliases.join(' '), description)
    } else if (naming) {
      hint.replaceChildren()
    }
    naming = Boolean(link?.aliases.length)
  }
  document.addEventListener('pointerover', e => {
    if (e.pointerType === 'mouse') nameAlias(e.target)
  })
  // The pointer leaving the window, as it does from the top row of links
  // up to the tab strip, enters nothing here, so clear what it named.
  document.addEventListener('pointerout', e => {
    if (e.pointerType === 'mouse' && !e.relatedTarget) nameAlias(null)
  })
  document.addEventListener('focusin', e => nameAlias(e.target))
  // Focus leaving for nothing, as a click on the page leaves it.
  document.addEventListener('focusout', e => {
    if (!e.relatedTarget) nameAlias(null)
  })

  // The address bar: /start/?q=y+lofi opens what Enter would, in
  // place of this page, so Back skips it. Opening several tabs takes a
  // click or a key press, which loading a page isn't, so a candidate
  // that opens more than one waits in the prompt for Enter. So does an
  // address in the query: opening it unasked would let anyone write a
  // link to this site that lands on a page of theirs, and the address
  // bar opens addresses itself, never sending one here. The query
  // leaves the address either way, so a reload doesn't repeat it.
  const asked = new URLSearchParams(location.search).get('q')?.trim()
  if (asked) {
    history.replaceState(null, '', location.pathname + location.hash)
    input.value = asked
    update()
    const [first] = candidates
    if (first.hrefs.length === 1 && !first.typed && !first.link?.a.hasAttribute('data-opens'))
      location.replace(first.hrefs[0])
    else input.focus()
  }
})()
