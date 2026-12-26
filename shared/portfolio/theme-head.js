// Inlined in the head of every portfolio design (at the portfolio
// plugin's "theme" marker), before the first paint: the theme the visitor
// chose on any design ("theme" in localStorage, set by page.js), or else
// the system's. The theme-color meta tag before it carries each theme's
// colour as data-light and data-dark.
;(() => {
  // Sunday at / is complete static HTML. Only an explicit preference
  // for another design needs a navigation. Direct design links always win.
  if (location.pathname === '/') {
    try {
      const choices = ['v1', 'v2', 'v3', 'v4']
      let home = document.cookie.match(/(?:^|;\s*)homeDesign=([^;]*)/)?.[1]
      if (home === 'random') {
        home = document.cookie.match(/(?:^|;\s*)dailyDesign=([^;]*)/)?.[1]
        if (!choices.includes(home)) {
          home = choices[Math.floor(Math.random() * choices.length)]
          document.cookie = 'dailyDesign=' + home + '; Max-Age=86400; Path=/; SameSite=Lax; Secure'
        }
      }
      if (choices.includes(home) && home !== 'v4') location.replace('/' + home + '/' + location.search + location.hash)
    } catch {
      /* Blocked cookies leave Sunday in place. */
    }
  }
  const root = document.documentElement
  // Avoid flashing the expanded fallback before mobileNav takes over.
  root.classList.add('menu-loading')
  document.addEventListener('DOMContentLoaded', () => root.classList.remove('menu-loading'), { once: true })
  let saved = null
  try {
    saved = localStorage.getItem('theme')
  } catch {}
  const theme =
    saved === 'light' || saved === 'dark'
      ? saved
      : window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark'
  root.dataset.theme = theme
  root.style.colorScheme = theme
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta && meta.dataset[theme]) meta.content = meta.dataset[theme]
})()
