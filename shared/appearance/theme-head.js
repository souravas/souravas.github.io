// Inlined before the stylesheet on pages with a theme picker.
;(() => {
  try {
    const root = document.documentElement
    const page = root.dataset.appearance
    const read = key => JSON.parse(localStorage.getItem(key))
    const legacy = read(page + '-settings')
    const scope = globalThis.location?.pathname.replace(/^\/|\/$/g, '') || page
    const choice = read('look:' + scope) || read('personal-look') || legacy
    const light = choice?.system && globalThis.matchMedia?.('(prefers-color-scheme: light)').matches
    const saved = light ? choice.day : choice
    const paint = page === 'pomodoro' ? (saved?.timerPaint ?? saved?.paint) : saved?.paint
    if (page === 'pomodoro') {
      const timer = JSON.parse(localStorage.getItem('pomodoro'))
      if (timer?.mode === 'break' || timer?.mode === 'long') root.dataset.mode = timer.mode
      if (saved?.background === 'tint') root.dataset.bg = 'tint'
    }
    if (page === 'learn' && legacy?.textSize >= 0.5 && legacy.textSize <= 2)
      root.style.setProperty('--text-size', legacy.textSize)
    const tokens =
      /^--(?:bg|deep|line|rule|edge|text|heading|body|muted|accent|second|red|orange|yellow|green|cyan|blue|purple|pink|hover|face|face-hover|face-line|face-lip|icon|legend|code-(?:keyword|string|function|number|type|param|operator|comment)|base-bg|base-line|base-rule|base-muted|focus|break)$/
    for (const [key, value] of Object.entries(paint ?? {})) {
      const valid =
        key === '--scheme'
          ? value === 'light' || value === 'dark'
          : tokens.test(key) && typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
      if (valid) root.style.setProperty(key, value)
    }
    const bg = root.style.getPropertyValue('--bg') || root.style.getPropertyValue('--base-bg')
    if (bg) document.querySelector('meta[name="theme-color"]').content = bg
  } catch {}
})()
