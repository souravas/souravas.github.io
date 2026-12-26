// Inlined into /hope and the system design hub at <!--resume-->,
// after the cards it fills, so it runs before first paint. A reader notes
// where each of its pages was left as learn-reading (document-reader.js):
// { "/books/platonic/": { title, section, percent, at, … } }. This puts
// how far on each card (data-read), and the latest one left unfinished in
// /hope's Continue.
;(() => {
  const KEY = 'learn-reading'

  function show() {
    let places
    try {
      places = JSON.parse(localStorage.getItem(KEY)) ?? {}
    } catch {
      places = {}
    }
    const left = Object.entries(places).filter(
      ([path, place]) => /^(?:\/[\w-]+){1,2}\/$/.test(path) && Number.isFinite(place?.percent),
    )
    const far = ({ percent }) => (percent >= 100 ? 'Finished' : `${Math.max(1, percent)}% read`)

    const byPath = new Map(left)
    for (const slot of document.querySelectorAll('[data-read]')) {
      const place = byPath.get(slot.dataset.read)
      slot.textContent = place ? ` · ${far(place)}` : ''
      slot.classList.toggle('finished', place?.percent >= 100)
      const card = slot.closest('li')
      card.querySelector('progress').value = place?.percent ?? 0
      card.querySelector('.progress-menu').hidden = !place
    }

    const group = document.getElementById('continue')
    if (!group) return
    // The dashboard and Continue use the same snapshot before first paint.
    const activity = document.getElementById('activity')
    const week = left.filter(([, p]) => Date.now() - p.at < 7 * 86400000).length
    activity.hidden = !week
    activity.textContent = week ? 'Last 7 days · ' + week + (week === 1 ? ' title' : ' titles') + ' visited' : ''
    for (const meta of document.querySelectorAll('.resources [data-progress]')) {
      const path = meta.dataset.progress
      const items = left.filter(([url]) => url.startsWith(path))
      const done = items.filter(([, p]) => p.percent >= 100).length
      meta.textContent = !items.length
        ? ''
        : path === '/kannada/'
          ? far(items[0][1])
          : items.length - done + ' in progress · ' + done + ' finished'
    }

    const [latest] = left.filter(([, { percent }]) => percent < 100).sort((a, b) => b[1].at - a[1].at)
    group.hidden = !latest
    if (!latest) return
    const [path, place] = latest
    group.querySelector('a').href = path
    group.querySelector('progress').value = place.percent
    group.querySelector('h3').textContent = place.title
    group.querySelector('p').textContent = `${place.section} · ${far(place)}`
  }

  show()
  addEventListener('readingreset', show)
  // Coming back from a book brings this page back as it was left.
  addEventListener('pageshow', event => {
    if (event.persisted) show()
  })
  addEventListener('storage', event => {
    if (event.key === KEY || event.key === null) show()
  })
})()
