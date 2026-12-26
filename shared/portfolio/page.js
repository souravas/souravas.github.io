// What the four portfolio designs do in the browser, in one place. Each
// design's main.js imports it and calls the helpers it exports for its
// scroll state and counters (and, on v1 and v2, the menu). Loading it runs
// what every design has: the theme switch, the footer's year and India
// time, the contact form, the résumé prefetch and the focus fix for links
// that open a new tab.

const root = document.documentElement
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The static homepage reads this preference before first paint.
;(() => {
  const control = document.getElementById('home-design')
  if (!control) return
  const restore = () => {
    try {
      const saved = document.cookie.match(/(?:^|;\s*)homeDesign=([^;]*)/)?.[1]
      control.value = saved || ''
      if (control.selectedIndex < 0) control.value = ''
      control.parentElement.hidden = false
    } catch {
      control.parentElement.hidden = true
    }
  }
  control.addEventListener('change', () => {
    const value = control.value
    try {
      document.cookie = `homeDesign=${value}; Max-Age=${value ? 31536000 : 0}; Path=/; SameSite=Lax; Secure`
    } catch {
      /* Check whether the choice was saved below. */
    }
    restore()
    control.parentElement.querySelector('[role=status]').textContent =
      control.value === value ? 'Saved' : 'Cookies unavailable'
  })
  restore()
  addEventListener('pageshow', restore)

  const menu = document.getElementById('design-menu')
  const trigger = document.querySelector('.design-trigger')
  menu.addEventListener('beforetoggle', event => {
    if (event.newState !== 'open') return
    const rect = trigger.getBoundingClientRect()
    menu.style.top = rect.bottom + 4 + 'px'
    menu.style.right = 'clamp(12px, ' + (innerWidth - rect.right) + 'px, 100% - 12rem - 12px)'
  })
  addEventListener('resize', () => {
    if (menu.matches(':popover-open')) menu.hidePopover()
  })
})()

/* ---------- Theme switch ---------- */
// The button with id themeToggle switches light and dark. The choice is
// saved as "theme", which every design reads before it paints
// (theme-head.js), and the browser's theme-color follows the meta tag's
// data-light and data-dark. A design may animate the switch with view
// transitions: --vt-x, --vt-y and --vt-r give the button's centre and the
// distance to the farthest corner, for a wipe that grows from it.
//
// The button is named for what a press does: "Switch to dark theme", in
// the word it shows where it shows one (a .theme-word inside it, whose
// data-light and data-dark give the word for each theme: v2's "Night"
// makes "Switch to night theme"), so a voice command can use the word on
// screen. A title, where the button has one, says the same.
;(() => {
  const btn = document.getElementById('themeToggle')
  if (!btn) return
  const meta = document.querySelector('meta[name="theme-color"]')
  const word = btn.querySelector('.theme-word')
  const show = () => {
    const theme = root.dataset.theme === 'light' ? 'light' : 'dark'
    const next = word?.dataset[theme] || (theme === 'light' ? 'dark' : 'light')
    const label = `Switch to ${next.toLowerCase()} theme`
    btn.setAttribute('aria-label', label)
    if (btn.title) btn.title = label
  }
  show()

  btn.addEventListener('click', event => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light'
    const run = () => {
      root.dataset.theme = next
      root.style.colorScheme = next
      if (meta && meta.dataset[next]) meta.content = meta.dataset[next]
      show()
      // Storage can be blocked (site data off, some private modes); the
      // theme still switches, it just isn't remembered.
      try {
        localStorage.setItem('theme', next)
      } catch {}
    }
    if (document.startViewTransition && !reduceMotion) {
      const r = btn.getBoundingClientRect()
      const x = r.left + r.width / 2
      const y = r.top + r.height / 2
      root.style.setProperty('--vt-x', `${x}px`)
      root.style.setProperty('--vt-y', `${y}px`)
      root.style.setProperty(
        '--vt-r',
        `${Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)))}px`,
      )
      // A wipe cut short before it starts (another press, or the tab
      // hidden) rejects `ready`, while the theme still switches: expected,
      // so it stays out of the console as an uncaught error.
      document.startViewTransition(run).ready.catch(() => {})
    } else {
      run()
    }
    // A click or tap lets go of the focus. Enter or Space (a click with
    // no count) keeps it, so a keyboard carries on from the button.
    if (event.detail > 0) setTimeout(() => btn.blur(), 150)
  })
})()

/* ---------- Footer year and the time in India ---------- */
// Every element with data-ist shows the time in India (where Sourav is),
// after the prefix its data-ist gives, and the footer's year stays current
// past the build's.
;(() => {
  const year = document.getElementById('footer-year')
  if (year) year.textContent = new Date().getFullYear()

  const clocks = document.querySelectorAll('[data-ist]')
  if (!clocks.length || typeof Intl === 'undefined') return
  const fmt = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Kolkata',
  })
  const tick = () => {
    const time = fmt.format(new Date())
    for (const el of clocks) el.textContent = `${el.dataset.ist}${time} IST`
  }
  tick()
  setInterval(() => {
    if (!document.hidden) tick()
  }, 30000)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick()
  })
})()

/* ---------- Contact form (Formspree, mail app fallback) ---------- */
// Posts to Formspree and offers a manual fallback. A design can word the button's progress with data-sending
// and data-sent.
;(() => {
  const form = document.getElementById('contact-form')
  if (!form) return

  const button = form.querySelector('button[type="submit"]')
  const label = button ? button.querySelector('span') : null
  const labelText = label ? label.textContent : ''
  const words = { sending: 'Sending…', sent: 'Message sent ✓', ...form.dataset }
  let labelTimer = 0

  const setLabel = (text, revertAfter) => {
    if (!label) return
    clearTimeout(labelTimer)
    label.textContent = text
    if (revertAfter) labelTimer = setTimeout(() => (label.textContent = labelText), revertAfter)
  }

  const recovery = document.createElement('p')
  recovery.setAttribute('role', 'status')
  recovery.hidden = true
  form.append(recovery)

  const mailLink = (name, email, msg) => {
    const subject = encodeURIComponent(`Website contact from ${name}`)
    const body = encodeURIComponent(`From: ${name} <${email}>\n\n${msg}`)
    const a = document.createElement('a')
    a.href = `mailto:${form.dataset.email}?subject=${subject}&body=${body}`
    a.rel = 'noopener'
    a.textContent = 'Open your mail app'
    return a
  }

  form.addEventListener('submit', async e => {
    e.preventDefault()
    if (button?.disabled || !form.reportValidity()) return

    const data = new FormData(form)
    const name = (data.get('name') || '').toString().trim()
    const email = (data.get('email') || '').toString().trim()
    const msg = (data.get('message') || '').toString().trim()
    data.set('_subject', `Website contact from ${name}`)

    if (button) button.disabled = true
    recovery.hidden = true
    setLabel(words.sending)
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(15000),
      })
      if (!res.ok) throw new Error(`Formspree responded ${res.status}`)
      // A slow response must not clear changes made after submission.
      const current = new FormData(form)
      const edited = ['name', 'email', 'message'].some(key => data.get(key) !== current.get(key))
      if (!edited) form.reset()
      setLabel(edited ? 'Sent · new edits unsent' : words.sent, 4000)
    } catch (error) {
      const link = mailLink(name, email, msg)
      setLabel(labelText)
      recovery.replaceChildren(
        error.name === 'TimeoutError' ? 'Delivery unconfirmed. ' : 'Could not confirm delivery. ',
        'Your draft is still here. Retry or ',
        link,
        '.',
      )
      recovery.hidden = false
    } finally {
      if (button) button.disabled = false
    }
  })
})()

/* ---------- Résumé prefetch on intent ---------- */
;(() => {
  const targets = document.querySelectorAll('a[href$="resume.pdf"]')
  if (!targets.length) return
  let done = false
  const prefetch = () => {
    if (done) return
    done = true
    const link = document.createElement('link')
    link.rel = 'prefetch'
    link.as = 'document'
    link.href = targets[0].getAttribute('href')
    document.head.appendChild(link)
  }
  for (const el of targets) {
    el.addEventListener('pointerenter', prefetch, { once: true })
    el.addEventListener('focus', prefetch, { once: true })
    el.addEventListener('touchstart', prefetch, { once: true, passive: true })
  }
})()

/* ---------- Drop the focus ring after opening an external link ---------- */
// Coming back from a link a click or tap opened in a new tab, the link
// would still show its focus ring. A link opened with Enter (a click with
// no count) keeps its focus, then and on the way back, so a keyboard
// carries on from it.
;(() => {
  const isExternal = a => a && (a.hasAttribute('target') || /^https?:\/\//i.test(a.getAttribute('href') || ''))
  let clicked = null
  document.addEventListener('click', e => {
    const link = e.target.closest('a')
    if (!isExternal(link) || e.detail === 0) return
    clicked = link
    setTimeout(() => link.blur(), 150)
  })
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && clicked && document.activeElement === clicked) clicked.blur()
  })
})()

/* ---------- Menu on narrow screens ---------- */
// The links (a selector) fold behind the button with id navToggle while
// `query` matches. Closed, they are inert, so Tab skips them.
export function mobileNav({ links: selector, query }) {
  const toggle = document.getElementById('navToggle')
  const links = document.querySelector(selector)
  if (!toggle || !links) return

  const narrow = window.matchMedia(query)
  root.classList.add('menu-ready')
  toggle.setAttribute('aria-controls', links.id)
  toggle.setAttribute('aria-label', 'Menu')
  const sync = () => {
    links.inert = narrow.matches && !links.classList.contains('open')
  }
  const close = () => {
    links.classList.remove('open')
    toggle.setAttribute('aria-expanded', 'false')
    sync()
  }
  close()
  narrow.addEventListener('change', close)
  document.addEventListener('focusin', event => {
    if (links.classList.contains('open') && !links.contains(event.target) && event.target !== toggle) close()
  })

  toggle.addEventListener('click', e => {
    e.stopPropagation()
    const open = links.classList.toggle('open')
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false')
    sync()
    if (open) {
      links.scrollTop = 0
      links.querySelector('a')?.focus({ preventScroll: true })
    }
  })
  links.addEventListener('click', e => {
    if (e.target.closest('a')) close()
  })
  document.addEventListener('click', e => {
    if (!toggle.contains(e.target) && !links.contains(e.target)) close()
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && links.classList.contains('open')) {
      close()
      toggle.focus({ preventScroll: true })
    }
  })
}

/* ---------- Scroll state ---------- */
// While the page scrolls: the header gets is-scrolled past the top, the
// progress bar (a selector) fills, the back-to-top button (#back-to-top)
// gets is-visible past `backToTopAfter`, and the nav link (in `links`) of
// the section being read is marked current. Anchors stop below the
// header: its height sets scroll-padding-top.
//
// A sticky header can keep only part of itself in view (`keep`, a
// selector inside it, such as the nav): when that part sits below what
// comes before it, the header gets that height as a negative
// --header-lift, for its sticky `top`, so the part above scrolls away.
// Side by side, nothing is lifted.
export function scrollState({
  header: headerSel,
  progress: progressSel,
  links: linksSel,
  keep: keepSel,
  backToTopAfter = 400,
}) {
  const header = document.querySelector(headerSel)
  const progress = progressSel ? document.querySelector(progressSel) : null
  const backToTop = document.getElementById('back-to-top')
  const navLinks = Array.from(document.querySelectorAll(`${linksSel} a[href^="#"]`))
  const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean)
  const keep = keepSel && header ? header.querySelector(keepSel) : null

  // Measure after layout, including the initial layout and font swaps.
  // Keep all geometry reads ahead of style and class changes.
  const designs = document.querySelectorAll('#design-menu a, .design-switch a')
  let previous
  let headerOffset = 88
  const update = () => {
    const y = window.scrollY
    const max = document.documentElement.scrollHeight - window.innerHeight
    // On tall screens the upper third can span two entire sections. Keep
    // a short section current when its heading lands below the header.
    const threshold = headerOffset + Math.min(300, Math.max(80, (window.innerHeight - headerOffset) / 3))
    let current = ''
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= threshold) current = section.id
    }
    // Several links may reach the same bottom scroll position on a 4K
    // screen. Honour the chosen section when it is fully in view.
    if (max > 0 && y >= max - 1) {
      const target = sections.find(section => '#' + section.id === location.hash)
      current = target && target.getBoundingClientRect().top >= headerOffset - 1 ? target.id : sections.at(-1)?.id
    }
    if (current !== previous) {
      previous = current
      for (const link of designs) link.hash = current || ''
    }
    header?.classList.toggle('is-scrolled', y > 8)
    backToTop?.classList.toggle('is-visible', y > backToTopAfter)
    if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`
    for (const a of navLinks) {
      const active = a.getAttribute('href') === `#${current}`
      a.classList.toggle('is-active', active)
      if (active) a.setAttribute('aria-current', 'true')
      else a.removeAttribute('aria-current')
    }
  }

  const measureHeader = () => {
    const height = header.offsetHeight
    let lift = 0
    const above = keep?.previousElementSibling
    if (above) {
      const top = header.getBoundingClientRect().top
      const bottom = above.getBoundingClientRect().bottom
      if (bottom <= keep.getBoundingClientRect().top + 1) lift = Math.floor(bottom - top)
    }
    headerOffset = height - lift + 24
    update()
    if (above) header.style.setProperty('--header-lift', `${-lift}px`)
    root.style.scrollPaddingTop = `${headerOffset}px`
  }

  let ticking = false
  const onScroll = () => {
    if (ticking) return
    ticking = true
    requestAnimationFrame(() => {
      ticking = false
      update()
    })
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('hashchange', onScroll)
  window.addEventListener('resize', onScroll)
  if (header) new ResizeObserver(measureHeader).observe(header)
  else onScroll()
}

/* ---------- Count-up ---------- */
// Each figure matching `selector` ("−53%", "₹5L/mo") counts up to its
// value as it scrolls into view; whatever is around the number stays.
// It drops to 0 while still a tenth of the window's height short of the
// window, then counts (after `delay`), so it is never seen at its value
// and then falling to 0, as it was when the count waited until the figure
// was mostly in view. A figure in view as the page loads counts at once.
// The element keeps its final width throughout, so no text moves.
export function countUp(selector, { duration = 1000, delay = 0 } = {}) {
  if (reduceMotion || typeof IntersectionObserver === 'undefined') return
  const figures = document.querySelectorAll(selector)
  if (!figures.length) return

  const run = (el, before, target, decimals, after) => {
    const start = performance.now()
    const step = now => {
      const p = Math.min(1, (now - start) / duration)
      el.textContent = before + (target * (1 - Math.pow(1 - p, 3))).toFixed(decimals) + after
      if (p < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }

  const io = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const el = entry.target
        io.unobserve(el)
        const m = el.textContent.match(/^([^0-9]*)(\d+(?:\.\d+)?)(.*)$/)
        if (!m) continue
        const decimals = (m[2].split('.')[1] || '').length
        el.style.minWidth = `${Math.ceil(entry.boundingClientRect.width)}px`
        el.textContent = m[1] + (0).toFixed(decimals) + m[3]
        setTimeout(() => run(el, m[1], parseFloat(m[2]), decimals, m[3]), delay)
      }
    },
    { rootMargin: '10% 0px' },
  )
  figures.forEach(el => io.observe(el))
}

/* ---------- A note for whoever opens the console ---------- */
export function colophon(title, line, { bg, fg }) {
  const idle = window.requestIdleCallback || (cb => setTimeout(cb, 1))
  idle(() => {
    console.log(
      `%c ${title} %c ${line}`,
      `background:${bg};color:${fg};font-weight:700;padding:2px 8px;border-radius:4px;font-family:monospace`,
      'color:inherit;font-family:monospace',
    )
  })
}
