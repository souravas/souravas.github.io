let timer
let warned = false
export function notice(text, persistent = false) {
  if (typeof document === 'undefined') return
  let box = document.getElementById('site-notice')
  if (!box) {
    box = document.createElement('div')
    box.id = 'site-notice'
    box.innerHTML = '<span role="status"></span><button type="button" aria-label="Dismiss notice">×</button>'
    box.lastElementChild.onclick = () => {
      if (box.dataset.important) warned = true
      box.remove()
    }
  }
  if (!persistent && box.dataset.important) return
  clearTimeout(timer)
  box.firstElementChild.textContent = text
  const modal = document.querySelector('dialog[open]')
  if (modal && box.parentElement !== modal) {
    modal.addEventListener(
      'close',
      () => {
        if (box.parentElement === modal) document.body.append(box)
      },
      { once: true },
    )
  }
  ;(modal ?? document.body).append(box)
  if (persistent) box.dataset.important = 'true'
  else timer = setTimeout(() => box.remove(), 2500)
}

// Once dismissed, it stays away until the page is loaded again.
export function storageWarning() {
  if (!warned) notice('Browser storage unavailable. Changes may be lost when you leave.', true)
}
