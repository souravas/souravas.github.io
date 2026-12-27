/* ============================================================
   The opener pages (/cloud, /invest, /ipo and /downloads): each
   opens the sites in its .sites list. All but the first open in
   new tabs, in order, and then this tab becomes the first with
   location.replace, so typing souravas.com/cloud leaves exactly
   those tabs, and Back from the first skips this page. The list
   is read as this loads: it is written in the page's index.html,
   which loads this itself, except on /downloads, whose main.js
   fills the list from the browser's storage and then imports this.

   A page may open tabs by itself only once its site is allowed
   pop-ups. Until then browsers block every one, and a click lets
   one through. So this tab leaves only after every other site
   has opened: while one is blocked, the page stays up, marks the
   ones that opened, says why, and offers a button that tries
   the rest again, one more per click while pop-ups stay blocked.

   A page that Chrome prerenders while the address is typed waits
   until it is really opened, so typing never opens the tabs.
   ============================================================ */

import { readJSON } from '../components/storage.js'
const [here, ...others] = document.querySelectorAll('.sites a')
const blocked = document.getElementById('blocked')
let waiting = others
const retry = document.getElementById('retry')
const progress = document.createElement('progress')
progress.max = others.length || 1
progress.setAttribute('aria-label', 'New tabs opened')
const summary = document.createElement('strong')
summary.setAttribute('role', 'status')
blocked.prepend(summary, progress)
// Local artwork avoids sending a user's private host list to a favicon service.
const symbols = new Map([
  ['drive.google.com', 'M9 4h6l7 12-3 5H5l-3-5z M9 4l7 12M15 4 5 21M2 16h20'],
  ['photos.google.com', 'M12 12V3a4.5 4.5 0 0 1 0 9h9a4.5 4.5 0 0 1-9 0v9a4.5 4.5 0 0 1 0-9H3a4.5 4.5 0 0 1 9 0Z'],
  ['app.koofr.net', 'M3 6h7l2 3h9v11H3zM3 11h18'],
  ['app.drime.cloud', 'M6 18a4 4 0 1 1 0-8 6 6 0 0 1 12 0 4 4 0 0 1 0 8Z'],
  ['drive.proton.me', 'M12 3 3 7q0 11 9 14 9-3 9-14ZM8 12l3 3 5-6'],
  ['kite.zerodha.com', 'M3 10 12 3l9 7-9 11zM3 10h18M12 3v18'],
  ['kite-beta.zerodha.com', 'M9 3h6M10 3v7l-6 10h16L14 10V3M8 14h8'],
  ['coin.zerodha.com', 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0'],
  ['docs.google.com', 'M4 4h16v16H4zM4 10h16M4 15h16M10 10v10'],
  ['www.chittorgarh.com', 'M3 8l9-5 9 5zM6 11v6m6-6v6m6-6v6M3 20h18'],
  ['www.investorgain.com', 'M3 18l7-7 4 4 7-9M14 6h7v7'],
  ['ipowatch.in', 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2'],
])
for (const link of [here, ...others].filter(Boolean)) {
  const host = new URL(link.href).hostname
  const path = symbols.get(host)
  const icon = document.createElement('span')
  icon.setAttribute('aria-hidden', 'true')
  if (path) icon.innerHTML = `<svg viewBox="0 0 24 24"><path d="${path}"/></svg>`
  else icon.textContent = host.replace(/^(www|app)\./, '')[0].toUpperCase()
  link.prepend(icon)
  link.dataset.state = link === here ? 'This tab' : 'Waiting'
}

// The button that opens them all, while Settings asks for a preview first.
let preview
const label = () => {
  const count = waiting.length + 1
  preview.textContent = 'Open ' + count + (count === 1 ? ' site' : ' sites')
}

const open = only => {
  // window.open only reports a blocked tab (null) without noopener,
  // so drop the opener by hand instead.
  waiting = waiting.filter(a => {
    if (only && only !== a) return true
    const tab = window.open(a.href, '_blank')
    if (!tab) return true
    tab.opener = null
    a.dataset.state = 'Opened ✓'
    return false
  })
  // One site opened from the preview leaves the rest to its button.
  if (preview && only && !waiting.includes(only)) return label()
  preview?.remove()
  preview = null
  if (waiting.length) {
    blocked.hidden = false
    progress.value = others.length - waiting.length
    summary.textContent = progress.value + ' of ' + others.length + ' new tabs opened'
    retry.textContent = waiting.length === 1 ? 'Open last tab' : 'Open remaining tabs (' + waiting.length + ')'
  } else location.replace(here.href)
}

retry.addEventListener('click', () => open())
for (const link of others) {
  link.addEventListener('click', event => {
    if (!waiting.includes(link) || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    open(link)
  })
}

function begin() {
  if (readJSON('launch-v1').confirm !== true) return open()
  preview = document.createElement('button')
  preview.className = 'tool primary'
  label()
  preview.onclick = () => open()
  blocked.before(preview)
  addEventListener('hashchange', () => {
    if (location.hash === '#edit') preview?.remove()
  })
}
if (here) {
  if (document.prerendering) document.addEventListener('prerenderingchange', begin, { once: true })
  else begin()
}
