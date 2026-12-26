/* ---------- Wide tables ----------
   A table wider than the column scrolls sideways (.table in reader.css),
   and a keyboard can scroll only what takes focus. So while a table
   overflows its box, the box is a named stop in the tab order, as a
   diagram is; a table that fits is not. A ResizeObserver hears of a table
   once it is laid out, which for one in a skipped section is when that
   comes on screen, so nothing off screen is laid out for this. */
;(() => {
  const observer = new ResizeObserver(entries => {
    // The scroll hint changes the observed height. Batch all reads
    // before adding hints and write outside ResizeObserver delivery.
    const boxes = new Set(entries.filter(e => e.contentRect.width > 0).map(({ target }) => target.closest('.table')))
    const updates = []
    for (const box of boxes) {
      if (!box) continue
      const sideways = box.scrollWidth > box.clientWidth + 1
      const wide = sideways || box.scrollHeight > box.clientHeight
      updates.push({ box, wide, sideways })
    }
    if (updates.length)
      requestAnimationFrame(() => {
        for (const { box, sideways, wide } of updates) {
          box.classList.toggle('sideways', sideways)
          if (!wide && !box.hasAttribute('tabindex')) continue
          if (wide) {
            const topic = box.closest('.sec')?.querySelector('h3, h2')?.textContent.trim()
            box.tabIndex = 0
            box.setAttribute('role', 'group')
            box.setAttribute(
              'aria-label',
              (topic ? `Table in ${topic}` : 'Table') + (sideways ? ', scroll horizontally' : ''),
            )
          } else {
            for (const name of ['tabindex', 'role', 'aria-label']) box.removeAttribute(name)
          }
        }
      })
  })
  for (const table of document.querySelectorAll('.table > table')) {
    // A fixed-width table may stay the same size when its container shrinks.
    observer.observe(table)
    observer.observe(table.parentElement)
  }
})()
