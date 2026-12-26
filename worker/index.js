// The Worker's only script, and it runs for the address / alone
// (wrangler.jsonc → assets.run_worker_first): every other request is a
// file from dist/, served without it. / shows one of the portfolio's
// designs, by preference or at random. A cookie keeps a random pick for ten
// minutes after their last visit to /, so a reload doesn't swap the design
// under them (design.js).
//
// Each run counts toward the Workers Free plan's 100,000 a day (static
// files never do); past that, / answers 429 until 00:00 UTC while every
// other page keeps working. Only the default export may be exported here:
// Wrangler takes any other for an entrypoint.

import { HEADERS, designCookie, pick, preferred } from './design.js'

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/') return env.ASSETS.fetch(request)
    const cookies = request.headers.get('Cookie')
    const design = pick(cookies)
    // The design's own page, as /vN/ serves it; the request's method and
    // headers go along, so a HEAD or a revalidation is answered in kind.
    const page = await env.ASSETS.fetch(new Request(new URL(`/${design}/`, request.url), request))
    const response = new Response(page.body, page)
    for (const [name, value] of Object.entries(HEADERS)) response.headers.set(name, value)
    response.headers.append(
      'Set-Cookie',
      preferred(cookies)
        ? `homeDesign=${design}; Max-Age=31536000; Path=/; SameSite=Lax; Secure`
        : designCookie(design),
    )
    return response
  },
}
