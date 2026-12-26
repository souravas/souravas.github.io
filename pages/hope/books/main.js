import '../../../shared/appearance/theme-dialog.js'
import { readJSON } from '../../../shared/components/storage.js'
import { READING_KEY } from '../../../shared/reader/reading-progress.js'
import { durationLabel, matches, normalize, progress, searchTerms, sortBooks } from './library.js'

const byId = id => document.getElementById(id)
const sort = byId('sort')
const catalog = byId('catalog')
const results = byId('results')
const query = byId('query')
const category = byId('category')
const duration = byId('duration')
const buttons = [...document.querySelectorAll('[data-status]')]
const reading = byId('reading')
const clear = byId('clear')
const categoryButtons = document.querySelectorAll('#categories button')
let status = ''

// Each book has one link. It moves between its subject and the full, sorted list.
const books = [...document.querySelectorAll('#results li')]
  .map(row => ({
    row,
    shelf: row.parentElement,
    title: row.querySelector('h3').textContent,
    path: row.querySelector('a').getAttribute('href'),
    category: row.dataset.category,
    minutes: Number(row.dataset.minutes),
    rank: Number(row.dataset.rank),
    author: normalize(row.dataset.author),
    text: normalize([row.textContent, row.title, row.dataset.topics].join(' ')),
  }))
  .sort((a, b) => a.title.localeCompare(b.title))

function setupShelf(section) {
  const list = section.querySelector('ul')
  const tools = section.querySelector('.shelf-tools')
  const expand = section.querySelector('.expand')
  const previous = section.querySelector('.previous')
  const next = section.querySelector('.next')
  let expanded = false

  function arrows() {
    previous.disabled = list.scrollLeft < 1
    next.disabled = list.scrollLeft + list.clientWidth >= list.scrollWidth - 1
  }
  function measure() {
    if (!list.clientWidth) return
    tools.hidden = Boolean(category.value) || (!expanded && list.scrollWidth <= list.clientWidth + 1)
    arrows()
  }
  function showAll(value) {
    expanded = value
    section.classList.toggle('expanded', expanded || Boolean(category.value))
    expand.textContent = expanded ? 'Show less' : 'See all'
    expand.setAttribute('aria-expanded', expanded)
  }
  expand.onclick = () => {
    showAll(!expanded)
    list.scrollLeft = 0
    measure()
  }
  previous.onclick = () => list.scrollBy(-list.clientWidth, 0)
  next.onclick = () => list.scrollBy(list.clientWidth, 0)
  list.addEventListener('scroll', arrows)
  new ResizeObserver(measure).observe(list)
  return {
    section,
    measure,
    update(count, reset) {
      section.hidden = !count
      section.querySelector('.total').textContent = count
      if (reset) {
        showAll(false)
        list.scrollLeft = 0
      }
    },
  }
}
const shelves = [...document.querySelectorAll('.subject')].map(setupShelf)

function filter(reset = true) {
  const terms = searchTerms(query.value, books)
  const filters = { terms, status, duration: duration.value }
  // The rail counts matches in each category even when another is selected.
  const counts = new Map()
  let count = 0
  for (const book of books) {
    const match = matches(book, filters)
    if (match) counts.set(book.category, (counts.get(book.category) ?? 0) + 1)
    book.row.hidden = !match || (category.value !== '' && book.category !== category.value)
    if (!book.row.hidden) count++
  }
  const total = [...counts.values()].reduce((sum, n) => sum + n, 0)
  for (const button of categoryButtons) {
    const key = button.dataset.category
    button.setAttribute('aria-pressed', key === category.value)
    button.querySelector('span').textContent = key ? (counts.get(key) ?? 0) : total
  }
  for (const shelf of shelves) {
    const key = shelf.section.dataset.shelf
    shelf.update(category.value && key !== category.value ? 0 : (counts.get(key) ?? 0), reset)
  }
  for (const button of buttons) button.setAttribute('aria-pressed', button.dataset.status === status)
  const active = Boolean(query.value || status || category.value || duration.value)
  clear.hidden = !active && sort.value === 'title'
  const chips = []
  function chip(text, reset) {
    const button = document.createElement('button')
    button.textContent = text + ' ×'
    button.setAttribute('aria-label', 'Remove ' + text)
    button.onclick = () => {
      reset()
      change()
      byId('filter-button').focus({ preventScroll: true })
    }
    chips.push(button)
  }
  if (status)
    chip(buttons.find(b => b.dataset.status === status).textContent, () => {
      status = ''
    })
  for (const field of [sort, category, duration]) {
    if (field.selectedIndex > 0)
      chip(field.selectedOptions[0].textContent, () => {
        field.selectedIndex = 0
        if (field === sort) reorder()
      })
  }
  byId('applied').classList.remove('pending')
  byId('applied').replaceChildren(...chips)
  byId('all-title').textContent = active ? 'Results' : sort.value === 'recent' ? 'Recently added' : 'All books'
  reading.hidden = active || !reading.querySelector('li')
  results.hidden = false
  byId('empty').hidden = count > 0
  byId('count').textContent = active ? `${count} of ${books.length}` : String(count)
  if (catalog.classList.contains('shelf')) for (const shelf of shelves) shelf.measure()
}

function reorder() {
  const sorted = sortBooks(books, sort.value)
  if (catalog.classList.contains('shelf')) {
    for (const book of sorted) book.shelf.append(book.row)
  } else {
    byId('compact-list').append(...sorted.map(book => book.row))
  }
}
function change(event) {
  if (event?.target === sort) reorder()
  filter()
  if (catalog.getBoundingClientRect().top < 0) catalog.scrollIntoView()
  // Keep filters when returning from the reader, including a full reload.
  const url = new URL(location.href)
  url.hash = ''
  for (const [key, value] of Object.entries({
    q: query.value,
    status,
    category: category.value,
    time: duration.value,
    sort: sort.value === 'title' ? '' : sort.value,
  })) {
    if (value) url.searchParams.set(key, value)
    else url.searchParams.delete(key)
  }
  history.replaceState(history.state, '', url)
}

function restoreFilters() {
  const params = new URLSearchParams(location.search)
  query.value = params.get('q') || ''
  status = buttons.find(button => button.dataset.status === params.get('status'))?.dataset.status || ''
  // Older category links and the reader footer use /books/#social, etc.
  category.value = location.hash.slice(1) || params.get('category') || ''
  duration.value = params.get('time') || ''
  for (const select of [category, duration]) if (select.selectedIndex < 0) select.selectedIndex = 0
  sort.value = params.get('sort') || 'title'
  if (!sort.value) sort.value = 'title'
}

function refresh(initial = false) {
  const saved = readJSON(READING_KEY)
  const stats = progress(books, saved)
  for (const book of books) {
    book.percent = Math.min(100, Number(saved?.[book.path]?.percent) || 0)
    book.row.querySelector('.progress').textContent = book.label
    const cover = book.row.querySelector('.cover')
    cover.style.setProperty('--read', book.percent + '%')
    cover.dataset.badge = book.percent >= 100 ? '✓ Finished' : book.percent ? book.percent + '%' : ''
  }
  byId('completion').value = stats.completed
  if (sort.value === 'progress' || (initial && (sort.value !== 'title' || catalog.classList.contains('compact'))))
    reorder()
  byId('finished').textContent = stats.completed
  byId('estimate').textContent = durationLabel(stats.minutes)
  for (const stat of document.querySelectorAll('.stats span')) stat.hidden = false
  const cards = stats.reading.slice(0, 3).map(({ book, place }) => {
    const item = document.createElement('li')
    const link = document.createElement('a')
    link.href = book.path
    const title = document.createElement('h3')
    title.textContent = book.title
    const detail = document.createElement('p')
    detail.textContent = [book.label, place.section].filter(Boolean).join(' · ')
    const bar = document.createElement('progress')
    bar.max = 100
    bar.value = place.percent
    bar.setAttribute('aria-label', title.textContent)
    link.append(book.row.querySelector('.cover').cloneNode(true), title, detail, bar)
    item.append(link)
    return item
  })
  reading.querySelector('ul').replaceChildren(...cards)
  filter(initial)
}

if (books.length) {
  // Filter chips can change the height of the sticky toolbar. When tabbing
  // backwards the browser may consider an obscured row already visible.
  const toolbar = document.querySelector('.catalog-tools')
  toolbar.hidden = false
  new ResizeObserver(() => {
    catalog.style.setProperty('--toolbar', toolbar.offsetHeight + 'px')
  }).observe(toolbar)
  results.addEventListener('focusin', ({ target }) => {
    if (getComputedStyle(toolbar).position !== 'sticky') return
    const top = (target.closest('li') || target).getBoundingClientRect().top
    const inset = toolbar.getBoundingClientRect().height + 6
    if (top < inset) window.scrollBy(0, top - inset)
  })
  const viewButtons = document.querySelectorAll('[data-view]')
  function layout(view) {
    catalog.className = view
    for (const button of viewButtons) button.setAttribute('aria-pressed', String(button.dataset.view === view))
  }
  function savedLayout() {
    try {
      if (localStorage.getItem('library-layout') === 'compact') return 'compact'
    } catch {}
    return 'shelf'
  }
  function switchView(view) {
    if (catalog.classList.contains(view)) return
    layout(view)
    reorder()
    filter(false)
  }
  layout(savedLayout())
  for (const button of viewButtons)
    button.onclick = () => {
      switchView(button.dataset.view)
      if (catalog.getBoundingClientRect().top < 0) catalog.scrollIntoView()
      try {
        localStorage.setItem('library-layout', button.dataset.view)
      } catch {}
    }
  for (const button of categoryButtons)
    button.onclick = () => {
      category.value = button.dataset.category
      change()
    }
  sort.addEventListener('change', change)
  const sheet = byId('filter-sheet')
  const open = byId('filter-button')
  open.onclick = () => sheet.showModal()
  byId('filter-done').onclick = () => sheet.close()
  restoreFilters()
  refresh(true)
  query.addEventListener('input', change)
  category.addEventListener('change', change)
  duration.addEventListener('change', change)
  for (const button of buttons)
    button.addEventListener('click', () => {
      status = button.dataset.status
      change()
    })
  clear.addEventListener('click', () => {
    query.value = category.value = duration.value = status = ''
    sort.value = 'title'
    reorder()
    sheet.close()
    change()
    query.focus()
  })
  addEventListener('keydown', event => {
    if (
      event.key !== '/' ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.target === query ||
      sheet.open ||
      byId('settings').open
    )
      return
    event.preventDefault()
    query.focus()
  })
  addEventListener('pageshow', event => {
    if (event.persisted) {
      switchView(savedLayout())
      refresh()
    }
  })
  addEventListener('hashchange', () => {
    restoreFilters()
    reorder()
    filter()
  })
  addEventListener('storage', event => {
    if (event.key === 'library-layout' || event.key === null) switchView(savedLayout())
    if (event.key === READING_KEY || event.key === null) refresh()
  })
}
