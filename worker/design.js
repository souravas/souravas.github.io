// How / picks its design, shared by the Worker's script (index.js) and
// the dev and preview servers (build/routes.js → html-routes). A module of
// its own because Wrangler takes every named export of the script itself
// for an entrypoint.

// The designs / picks from: shared/portfolio/designs.js's pages, written
// out so the Worker imports nothing else (index.test.js checks they agree).
export const DESIGNS = ['v1', 'v2', 'v3', 'v4']

// How long a visitor keeps their design, renewed on each visit to /.
export const KEEP_SECONDS = 10 * 60

// public/_headers doesn't reach a response the script returns, so / sends
// what it would get there itself: the same HSTS (index.test.js compares
// them), and a lifetime that keeps it out of shared caches and has the
// browser ask each time, since the answer depends on the visitor.
export const HEADERS = {
  'Strict-Transport-Security': 'max-age=31556952; includeSubDomains',
  'Cache-Control': 'private, max-age=0, must-revalidate',
}

// The design for a request: the one its cookie names while that is still
// a design, or else a new pick.
export const preferred = (cookies) => {
  const choice = /(?:^|;\s*)homeDesign=([^;]*)/.exec(cookies ?? '')?.[1]
  return DESIGNS.includes(choice) ? choice : null
}

export const pick = (cookies, random = Math.random) => {
  const home = preferred(cookies)
  if (home) return home
  const kept = /(?:^|;\s*)design=([^;]*)/.exec(cookies ?? '')?.[1]
  return DESIGNS.includes(kept) ? kept : DESIGNS[Math.floor(random() * DESIGNS.length)]
}

// The cookie that keeps a visitor on their design. It holds only the
// design's folder name.
export const designCookie = (design) => `design=${design}; Max-Age=${KEEP_SECONDS}; Path=/; Secure; HttpOnly; SameSite=Lax`
