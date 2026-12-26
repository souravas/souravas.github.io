import '../../../shared/appearance/theme-dialog.js'
import { readJSON } from '../../../shared/components/storage.js'
import { READING_KEY } from '../../../shared/reader/reading-progress.js'
import { durationLabel, matches, normalize, progress, searchTerms, sortBooks } from './library.js'

const byId = id => document.getElementById(id)
const sort = byId('sort')
const results = byId('results')
const query = byId('query')
const category = byId('category')
const duration = byId('duration')
const buttons = [...document.querySelectorAll('[data-status]')]
const reading = byId('reading')
const clear = byId('clear')
let status = ''

const books = [...document.querySelectorAll('#results li')].map(row => ({
  row,
  path: row.querySelector('a').getAttribute('href'),
  category: row.dataset.category,
  minutes: Number(row.dataset.minutes),
  rank: Number(row.dataset.rank),
  author: normalize(row.querySelector('.byline').textContent),
  text: normalize(row.textContent + ' ' + row.dataset.topics),
}))

function filter() {
  const terms = searchTerms(query.value, books)
  const filters = { terms, status, category: category.value, duration: duration.value }
  let count = 0
  for (const book of books) {
    book.row.hidden = !matches(book, filters)
    if (!book.row.hidden) count++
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
}

function reorder() {
  const sorted = sortBooks(books, sort.value)
  results.append(...sorted.map(book => book.row))
}
function change(event) {
  if (event?.target === sort) reorder()
  filter()
  if (byId('catalog').getBoundingClientRect().top < 0) {
    byId('catalog').scrollIntoView()
  }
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

function refresh() {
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
  if (sort.value === 'progress') reorder()
  byId('finished').textContent = stats.completed
  byId('estimate').textContent = durationLabel(stats.minutes)
  for (const stat of document.querySelectorAll('.stats span')) stat.hidden = false
  const cards = stats.reading.slice(0, 3).map(({ book, place }) => {
    const item = document.createElement('li')
    const link = document.createElement('a')
    link.href = book.path
    const title = document.createElement('h3')
    title.textContent = book.row.querySelector('h3').textContent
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
  filter()
}

if (books.length) {
  // Filter chips can change the height of the sticky toolbar. When tabbing
  // backwards the browser may consider an obscured row already visible.
  const toolbar = document.querySelector('.catalog-tools')
  results.addEventListener('focusin', ({ target }) => {
    if (getComputedStyle(toolbar).position !== 'sticky') return
    const top = target.closest('li').getBoundingClientRect().top
    const inset = toolbar.getBoundingClientRect().height + 6
    if (top < inset) window.scrollBy(0, top - inset)
  })
  const search = document.querySelector('.search')
  document.querySelector('.library-top').prepend(search)
  search.hidden = false
  document.querySelector('.views').hidden = false
  const viewButtons = document.querySelectorAll('[data-view]')
  function layout(view) {
    results.classList.toggle('shelf', view === 'shelf')
    for (const button of viewButtons) button.setAttribute('aria-pressed', String(button.dataset.view === view))
  }
  function restoreLayout() {
    try {
      layout(localStorage.getItem('library-layout') === 'shelf' ? 'shelf' : 'index')
    } catch {
      layout('index')
    }
  }
  restoreLayout()
  for (const button of viewButtons)
    button.onclick = () => {
      layout(button.dataset.view)
      if (byId('catalog').getBoundingClientRect().top < 0) byId('catalog').scrollIntoView()
      try {
        localStorage.setItem('library-layout', button.dataset.view)
      } catch {}
    }
  sort.addEventListener('change', change)
  const sheet = byId('filter-sheet')
  const open = byId('filter-button')
  open.hidden = false
  open.onclick = () => sheet.showModal()
  byId('filter-done').onclick = () => sheet.close()
  restoreFilters()
  if (sort.value !== 'title' && sort.value !== 'progress') reorder()
  refresh()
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
      restoreLayout()
      refresh()
    }
  })
  addEventListener('hashchange', () => {
    restoreFilters()
    reorder()
    filter()
  })
  addEventListener('storage', event => {
    if (event.key === 'library-layout' || event.key === null) restoreLayout()
    if (event.key === READING_KEY || event.key === null) refresh()
  })
}
