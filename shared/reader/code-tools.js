/* ---------- Copy ----------
   Keep controls outside the source text for copying and search. A saved
   highlight counts its place in all of a section's text, these headers'
   too, so document-reader.js imports this ahead of reading-tools.js,
   which draws the highlights as it loads. */
import { notice } from '../components/notice.js'

// Clone the source into a larger viewer so selection and copying stay exact.
const viewer = document.createElement('dialog')
viewer.className = 'code-viewer'
viewer.setAttribute('aria-label', 'Expanded code')
viewer.innerHTML = '<button type="button" class="tool" autofocus>Close</button>'
viewer.firstChild.onclick = () => viewer.close()
document.body.append(viewer)
for (const block of document.querySelectorAll('.code')) {
  const head = document.createElement('div')
  head.className = 'code-tools'
  head.textContent = block.closest('.diagram-source')
    ? 'Mermaid'
    : block.matches('.py')
      ? 'Python'
      : block.matches('.plain')
        ? 'Text'
        : 'Console'
  block.prepend(head)
  if (block.matches('.py')) {
    const expand = document.createElement('button')
    expand.type = 'button'
    expand.className = 'code-action'
    expand.setAttribute('aria-label', 'Expand code')
    expand.onclick = () => {
      const copy = block.querySelector('pre').cloneNode(true)
      copy.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'))
      copy.tabIndex = 0
      viewer.append(copy)
      viewer.onclose = () => copy.remove()
      viewer.showModal()
    }
    head.append(expand)
    const reveal = document.createElement('button')
    reveal.type = 'button'
    reveal.className = 'code-action reveal'
    reveal.setAttribute('aria-label', 'Reveal code')
    reveal.setAttribute('aria-pressed', 'false')
    reveal.onclick = () => {
      const show = reveal.getAttribute('aria-pressed') !== 'true'
      reveal.setAttribute('aria-pressed', String(show))
      block.querySelectorAll('.l').forEach(line => line.classList.toggle('is-shown', show))
    }
    head.append(reveal)
  }
  if (!navigator.clipboard) continue
  const button = document.createElement('button')
  button.className = 'copy'
  button.type = 'button'
  button.textContent = 'Copy'
  button.setAttribute('aria-label', 'Copy this code')
  // Keep the text node stable. Saved highlights count it in their offsets.
  let timer
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(block.querySelector('code').textContent.replace(/\n$/, ''))
      button.dataset.feedback = 'Copied'
    } catch {
      button.dataset.feedback = 'Not copied'
    }
    notice(button.dataset.feedback)
    clearTimeout(timer)
    timer = setTimeout(() => {
      delete button.dataset.feedback
    }, 1400)
  })
  head.append(button)
}

/* ---------- Cover ----------
   Reading a template is not knowing it. Cover hides the code and keeps
   the comments, which say what each line is for, so you can write it from
   them and then check. Nothing moves. A tap shows a line that has its own
   comment, and otherwise the whole snippet, the lines up to a blank line
   before something unindented; another tap hides it. Turning Cover off
   shows them all. Without JS the button stays hidden. */
;(() => {
  const toggle = document.getElementById('cover')
  if (!toggle || !document.querySelector('.py')) return
  toggle.hidden = false

  const isBlank = line => !line.textContent.trim()
  const isTop = line => !line.querySelector('.w')

  const snippet = line => {
    const lines = [...line.parentElement.children]
    const at = lines.indexOf(line)
    let from = at
    let to = at
    while (from > 0 && !(isBlank(lines[from - 1]) && isTop(lines[from]))) from--
    while (to < lines.length - 1 && !(isBlank(lines[to + 1]) && (to + 2 >= lines.length || isTop(lines[to + 2])))) to++
    return lines.slice(from, to + 1)
  }

  toggle.addEventListener('click', () => {
    const on = toggle.getAttribute('aria-pressed') !== 'true'
    toggle.setAttribute('aria-pressed', String(on))
    document.body.classList.toggle('is-covering', on)
    if (!on) for (const button of document.querySelectorAll('.reveal')) button.setAttribute('aria-pressed', 'false')
    if (!on) for (const line of document.querySelectorAll('.l.is-shown')) line.classList.remove('is-shown')
  })

  document.addEventListener('click', e => {
    if (!document.body.classList.contains('is-covering') || e.target.closest('a, button')) return
    const line = e.target.closest('.py .l')
    if (!line) return
    const show = !line.classList.contains('is-shown')
    for (const each of line.querySelector('.t') ? [line] : snippet(line)) each.classList.toggle('is-shown', show)
  })
})()
