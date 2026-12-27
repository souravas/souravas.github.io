import { collection } from './collections.js'
import { notice } from '../components/notice.js'

const enabled = import.meta.env.PROD && 'serviceWorker' in navigator && 'caches' in window
const savedBook = /^books\/[\w-]+$/
const recordings = 'kannada-clips-v1'
const nameOf = path => path.slice(1, -1)

async function removeBook(path) {
  const worker = await navigator.serviceWorker.getRegistration(path)
  if (worker && new URL(worker.scope).pathname === path) await worker.unregister()
  await caches.delete(nameOf(path))
}
async function saveBook(path) {
  const held = () => caches.match(path, { cacheName: nameOf(path) })
  // A trailing slash avoids matching another title with the same prefix.
  const worker = await navigator.serviceWorker.register('/sw.js', { scope: path })
  const installing = worker.installing || worker.waiting
  if (installing)
    await new Promise((resolve, reject) => {
      installing.onstatechange = () => {
        if (installing.state === 'activated') resolve()
        if (installing.state === 'redundant') reject(new Error('Offline installation failed'))
      }
    })
  // Chrome keeps a removed worker until its page closes. Saving again brings
  // that one back without installing it, so ask it for the copy.
  if (worker.active && !(await held()))
    await new Promise(resolve => {
      const { port1, port2 } = new MessageChannel()
      port1.onmessage = resolve
      setTimeout(resolve, 20_000)
      worker.active.postMessage('save', [port2])
    })
  if (!(await held())) {
    await removeBook(path)
    throw new Error('Incomplete download')
  }
}

export async function manageBooks(books) {
  const list = collection('Offline books')
  list.textContent = 'Open a book and choose Save offline in Reading tools.'
  if (!enabled) {
    list.textContent = 'Offline storage unavailable.'
    return
  }
  try {
    for (const key of await caches.keys()) {
      if (!savedBook.test(key)) continue
      const path = '/' + key + '/'
      const response = await caches.match(path, { cacheName: key })
      if (!response) continue
      const row = document.createElement('div')
      row.className = 'entry-row'
      const size = (await response.blob()).size
      const title = books.get(path)?.title || key.split('/')[1]
      const link = Object.assign(document.createElement('a'), {
        href: path,
        textContent: title + ' · ' + Math.ceil(size / 1024) + ' KB text',
      })
      const button = Object.assign(document.createElement('button'), { className: 'tool', textContent: 'Remove' })
      button.onclick = async () => {
        try {
          await removeBook(path)
          row.remove()
          notice('Offline copy removed')
        } catch {
          notice('Could not remove the offline copy')
        }
      }
      row.append(link, button)
      list.append(row)
    }
  } catch {
    list.textContent = 'Cannot read offline storage.'
  }
}

export function offlineControl(panel, path) {
  const book = path.startsWith('/books/')
  if (!enabled || (!book && path !== '/kannada/')) return
  const button = document.createElement('button')
  button.className = 'tool'
  const audio = [...document.querySelectorAll('audio')].map(a => a.src)
  const key = book ? nameOf(path) : recordings
  let saved = false
  const paint = () => {
    button.textContent = book
      ? saved
        ? 'Remove offline copy'
        : 'Save offline'
      : saved
        ? 'Remove downloaded audio'
        : 'Download audio · 5.4 MB'
    button.disabled = false
  }
  async function restore() {
    try {
      saved = !!(await caches.match(book ? path : audio[0], { cacheName: key }))
      paint()
    } catch {
      button.hidden = true
    }
  }
  button.disabled = true
  button.textContent = 'Checking offline storage…'
  panel.querySelector('.read-options').append(button)
  restore()
  button.onclick = async () => {
    button.disabled = true
    button.textContent = saved ? 'Removing…' : 'Saving…'
    try {
      if (book) {
        if (saved) await removeBook(path)
        else await saveBook(path)
      } else if (saved) await caches.delete(key)
      else await (await caches.open(key)).addAll(audio)
      saved = !saved
      notice(saved ? 'Available offline' : 'Offline copy removed')
    } catch {
      notice('Offline storage could not be updated. Check your connection and free space.')
    }
    paint()
  }
}
