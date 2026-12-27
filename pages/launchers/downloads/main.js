/* ============================================================
   /downloads: opens a list of sites as /cloud and /invest
   do (../../../shared/openers/opener.js), but the list is kept in this
   browser's localStorage, never in the page or the repository.

   With a list, the page writes it into .sites and loads the
   opener, which opens the first in this tab and the rest in new
   ones. Without one, or at #edit, it shows the editor instead: a
   box of addresses, one per line, which Save stores (dropping
   #edit from the address, so a reload opens them), and an
   import that fills the box from a browser's bookmarks export,
   taking the links in its folder named Downloads. The file is
   read here and goes nowhere.

   Only http and https addresses are kept, and only from the box
   or the file: nothing in the page's URL ever adds one, so no
   souravas.com link can send a visitor elsewhere. One typed
   without its scheme (example.com/files) is taken as https.
   ============================================================ */

import '../../../shared/appearance/theme-dialog.js'
import { readJSON, writeJSON } from '../../../shared/components/storage.js'

const KEY = 'downloads:sites'

const list = document.getElementById('sites')
const blocked = document.getElementById('blocked')
const form = document.getElementById('edit')
const box = document.getElementById('urls')
const status = document.getElementById('status')
const file = document.getElementById('import')

// A host with no scheme, and perhaps a port and a path: dotted names
// ending in a top-level domain of letters, so a stray word or a
// "mailto:" line is not mistaken for one.
const BARE = /^(?:[\p{L}\p{N}_-]+\.)+\p{L}{2,}(?::\d+)?(?:[/?#]\S*)?$/u

// The web addresses among some lines, normalised; the rest are dropped.
const clean = lines =>
  lines.flatMap(line => {
    const text = String(line).trim()
    try {
      const url = new URL(BARE.test(text) ? `https://${text}` : text)
      return url.protocol === 'https:' || url.protocol === 'http:' ? [url.href] : []
    } catch {
      return []
    }
  })

const load = () => {
  const sites = readJSON(KEY, [])
  return Array.isArray(sites) ? clean(sites) : []
}

const plural = n => `${n} site${n === 1 ? '' : 's'}`

// Each site a link named by its host, as on the other opener pages.
const render = sites => {
  list.replaceChildren(
    ...sites.map(href => {
      const li = document.createElement('li')
      const a = document.createElement('a')
      a.href = href
      a.target = '_blank'
      a.textContent = new URL(href).host
      li.append(a)
      return li
    }),
  )
}

const edit = () => {
  if (!form.hidden) return
  list.hidden = true
  blocked.hidden = true
  box.value = load().join('\n')
  form.hidden = false
  validate()
}

const preview = document.createElement('ol')
preview.className = 'preview'
box.after(preview)
function validate() {
  const rows = box.value
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
  let errors = 0
  const seen = new Map()
  preview.replaceChildren(
    ...rows.map((line, i) => {
      const li = document.createElement('li')
      const [href] = clean([line])
      const duplicate = seen.get(href)
      if (!href || duplicate) errors++
      if (href && !duplicate) seen.set(href, i + 1)
      const number = document.createElement('span')
      number.textContent = i + 1
      number.setAttribute('aria-hidden', 'true')
      const name = document.createElement('span')
      name.textContent = duplicate
        ? 'Duplicate of row ' + duplicate
        : href
          ? new URL(href).host
          : 'Invalid address · use a web address or https:// URL'
      li.classList.toggle('invalid', !href || !!duplicate)
      li.append(number, name)
      for (const step of [-1, 1]) {
        const button = document.createElement('button')
        button.className = 'tool'
        button.type = 'button'
        button.disabled = !rows[i + step]
        button.textContent = step === 1 ? '↓' : '↑'
        button.setAttribute('aria-label', 'Move row ' + (i + 1) + (step === 1 ? ' down' : ' up'))
        button.onclick = () => {
          rows.splice(i, 1)
          rows.splice(i + step, 0, line)
          box.value = rows.join('\n')
          validate()
          preview.children[i + step].querySelector('button:enabled').focus()
        }
        li.append(button)
      }
      return li
    }),
  )
  document.getElementById('export').disabled = errors > 0 || rows.length === 0
  box.setAttribute('aria-invalid', String(errors > 0))
  status.textContent = errors
    ? errors +
      (errors === 1 ? ' invalid or duplicate address.' : ' invalid or duplicate addresses.') +
      ' Check the numbered rows before saving.'
    : plural(rows.length) + ' ready to save.'
  return !errors
}
box.addEventListener('input', validate)
document.getElementById('export').onclick = () => {
  if (!validate()) return
  const rows = clean(box.value.split('\n')).map(href => {
    const link = document.createElement('a')
    link.href = href
    link.textContent = new URL(href).host
    return '<DT>' + link.outerHTML
  })
  const html = [
    '<!DOCTYPE NETSCAPE-Bookmark-file-1>',
    '<meta charset="utf-8"><title>Bookmarks</title>',
    '<DL><DT><H3>Downloads</H3><DL>',
    ...rows,
    '</DL></DL>',
  ].join('\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
  a.download = 'downloads-bookmarks.html'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10000)
}

form.addEventListener('submit', event => {
  event.preventDefault()
  if (!validate()) return box.focus()
  const lines = box.value.split('\n').filter(line => line.trim())
  const sites = clean(lines)
  box.value = sites.join('\n')
  if (!writeJSON(KEY, sites)) {
    status.textContent =
      'This browser would not keep the list: a private window, or site data blocked for souravas.com.'
    return
  }
  // Saved from #edit, the address would open the editor again; without
  // it, a reload opens the sites, as the line below says.
  if (location.hash === '#edit') history.replaceState(null, '', location.pathname + location.search)
  status.textContent = sites.length
    ? `Saved ${plural(sites.length)}. They open the next time this page loads.`
    : 'Saved an empty list.'
})

// A bookmarks export (the Netscape format every browser writes): a
// folder is an <h3> followed by the <dl> of its links and subfolders.
file.addEventListener('change', async () => {
  const chosen = file.files[0]
  file.value = ''
  if (!chosen) return
  let html
  try {
    html = await chosen.text()
  } catch {
    status.textContent = 'Unable to read the bookmarks file. Your list is unchanged.'
    return
  }
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const folder = [...doc.querySelectorAll('h3')].find(h3 => h3.textContent.trim().toLowerCase() === 'downloads')
  let links = folder?.nextElementSibling
  while (links && links.tagName !== 'DL') links = links.nextElementSibling
  if (!links) {
    status.textContent = 'That file has no folder named Downloads.'
    return
  }
  const found = clean([...links.querySelectorAll('a[href]')].map(a => a.getAttribute('href')))
  const sites = [...new Set(found)]
  if (!sites.length) {
    status.textContent = 'No web addresses found in Downloads. Your list is unchanged.'
    return
  }
  box.value = sites.join('\n')
  validate()
  const repeats = found.length - sites.length
  const left = repeats ? `, leaving out ${repeats} ${repeats === 1 ? 'duplicate' : 'duplicates'}` : ''
  status.textContent = `Found ${plural(sites.length)} in Downloads${left}. Save keeps them.`
})

addEventListener('hashchange', () => {
  if (location.hash === '#edit') edit()
})

const sites = load()
render(sites)
if (location.hash === '#edit' || !sites.length) edit()
else import('../../../shared/openers/opener.js')
