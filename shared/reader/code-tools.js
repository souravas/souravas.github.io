/* ---------- Copy ----------
   Keep controls outside the source text for copying and search. A saved
   highlight counts its place in all of a section's text, these headers'
   too, so document-reader.js imports this ahead of reading-tools.js,
   which draws the highlights as it loads. */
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
    clearTimeout(timer)
    timer = setTimeout(() => {
      delete button.dataset.feedback
    }, 1400)
  })
  head.append(button)
}
