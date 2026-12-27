import '../../../shared/reader/document-reader.js'
import { notice } from '../../../shared/components/notice.js'

const diagramObserver = new ResizeObserver(entries => {
  requestAnimationFrame(() => {
    for (const { target: view } of entries) {
      const hint = view.previousElementSibling
      hint.hidden = view.scrollWidth <= view.clientWidth
    }
  })
})

for (const view of document.querySelectorAll('.diagram-view')) {
  diagramObserver.observe(view)
}

const modal = document.createElement('dialog')
modal.className = 'diagram-modal'
modal.setAttribute('aria-label', 'Diagram viewer')
modal.innerHTML = `<header>
  <button class="tool" aria-label="Zoom out">−</button>
  <button class="tool">Fit</button>
  <button class="tool" aria-label="Zoom in">+</button>
  <button class="tool">Close</button>
</header><div class="diagram-view" tabindex="0"></div>`
document.body.append(modal)
const canvas = modal.lastElementChild
let width, height, scale, source
function zoom(value) {
  const x = (canvas.scrollLeft + canvas.clientWidth / 2) / canvas.scrollWidth
  const y = (canvas.scrollTop + canvas.clientHeight / 2) / canvas.scrollHeight
  scale = Math.max(0.01, Math.min(5, value))
  const svg = canvas.firstElementChild
  svg.style.width = width * scale + 'px'
  svg.style.height = height * scale + 'px'
  canvas.scrollLeft = x * canvas.scrollWidth - canvas.clientWidth / 2
  canvas.scrollTop = y * canvas.scrollHeight - canvas.clientHeight / 2
  reset.textContent = 'Fit · ' + Math.round(scale * 100) + '%'
}
const fitted = () => Math.min((canvas.clientWidth - 8) / width, (canvas.clientHeight - 8) / height, 1.6)
const fit = () => zoom(fitted())
const [minus, reset, plus, close] = modal.querySelectorAll('button')
modal.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey) return
  if (event.key === '+' || event.key === '=') zoom(scale * 1.35)
  else if (event.key === '-') zoom(scale / 1.35)
  else if (event.key === '0') fit()
  else return
  event.preventDefault()
})
canvas.setAttribute('aria-label', 'Diagram. Use plus and minus to zoom, zero to fit and arrow keys to pan.')
minus.onclick = () => zoom(scale / 1.35)
plus.onclick = () => zoom(scale * 1.35)
reset.onclick = fit
close.onclick = () => modal.close()
modal.onclose = () => {
  const svg = canvas.firstElementChild
  svg.style.removeProperty('width')
  svg.style.removeProperty('height')
  source.append(svg)
  source.style.removeProperty('height')
}
addEventListener('resize', () => {
  if (modal.open) fit()
})
canvas.onpointerdown = e => {
  if (e.pointerType !== 'mouse' || e.button) return
  e.preventDefault()
  canvas.setPointerCapture(e.pointerId)
  canvas.onpointermove = event => canvas.scrollBy(-event.movementX, -event.movementY)
}
canvas.onlostpointercapture = () => {
  canvas.onpointermove = null
}
for (const button of document.querySelectorAll('.expand')) {
  const view = button.parentElement.querySelector('.diagram-view')
  const figure = button.closest('.diagram')
  const link = document.createElement('button')
  link.className = 'tool diagram-link'
  link.setAttribute('aria-label', 'Copy diagram link')
  link.onclick = async () => {
    const url = new URL(location.href)
    url.hash = figure.id
    try {
      await navigator.clipboard.writeText(url.href)
      notice('Diagram link copied')
    } catch {
      window.prompt('Diagram link', url.href)
    }
  }
  button.before(link)
  button.onclick = () => {
    source = view
    const svg = view.querySelector('svg')
    width = Number(svg.getAttribute('width'))
    height = Number(svg.getAttribute('height'))
    view.style.height = view.offsetHeight + 'px'
    canvas.append(svg)
    modal.showModal()
    canvas.focus()
    fit()
  }
}

// Double-click goes between the whole diagram and a closer look, which is
// natural size unless the whole of it already shows at about that.
canvas.addEventListener('dblclick', () => {
  const near = Math.max(1, fitted() * 2)
  if (scale < near) zoom(near)
  else fit()
})
// Preserve the center of the viewport while the diagram changes scale.
let pinch
const distance = ([a, b]) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
canvas.addEventListener(
  'touchstart',
  event => {
    if (event.touches.length === 2) pinch = { distance: distance(event.touches), scale }
  },
  { passive: true },
)
canvas.addEventListener(
  'touchmove',
  event => {
    if (!pinch || event.touches.length !== 2) return
    event.preventDefault()
    zoom((pinch.scale * distance(event.touches)) / pinch.distance)
  },
  { passive: false },
)
canvas.addEventListener('touchend', () => {
  pinch = null
})
