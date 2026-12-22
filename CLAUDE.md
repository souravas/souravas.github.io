# souravas.com

Vanilla HTML, CSS and JavaScript. Vite builds a separate HTML entry for each public route. [vite.config.js](vite.config.js) maps routes to source folders in `PAGES` for development, preview and production.

**Before editing a page**, read its guide below, including when a shared file or Vite plugin affects it. Read the relevant shared guide for work on the [portfolio](shared/portfolio/CLAUDE.md), [appearance settings](shared/appearance/CLAUDE.md), [document readers](shared/reader/CLAUDE.md) or [multi-site openers](shared/openers/CLAUDE.md). For hosting changes, see [Deployment](#deployment).

## Development

Use the Node major in [.nvmrc](.nvmrc). CI runs lint, tests and the production build in that order.

```sh
npm install
npm run dev -- --open false       # localhost:5173
npm run lint                      # Oxlint, warnings fail
npm test                          # node --test, *.test.js beside the code
npm run build                     # writes dist/
npm run preview -- --open false   # localhost:4173, serves dist/
```

Omit `-- --open false` to open a browser. The [launch configurations](.claude/launch.json) also include `cloudflare` for production routing and headers on port 8787. Run `npm ci --prefix deploy` once and build first.

## Pages

| Route | Source and guide |
|---|---|
| `/` | [Worker](worker/CLAUDE.md) chooses a portfolio design and renews a ten-minute cookie. There is no root HTML file. |
| `/v1`, `/v2` | [Editorial](pages/portfolio/v1/CLAUDE.md), [Systems Ledger](pages/portfolio/v2/CLAUDE.md) |
| `/v3`, `/v4` | [Postmark](pages/portfolio/v3/CLAUDE.md), [Sunday](pages/portfolio/v4/CLAUDE.md) |
| `/start` | [Keypad bookmarks and search](pages/launchers/start/CLAUDE.md) |
| `/hope` | [Study hub](pages/hope/hub/CLAUDE.md) |
| `/books`, `/books/<book>` | [Library and summaries](pages/hope/books/CLAUDE.md) |
| `/code`, `/code/python` | [Code hub and Python reference](pages/hope/code/CLAUDE.md) |
| `/systemdesign`, `/systemdesign/<course>` | [System design hub and courses](pages/hope/systemdesign/CLAUDE.md) |
| `/courses` | [Online courses](pages/hope/courses/CLAUDE.md) |
| `/kannada` | [Kannada lessons and review](pages/hope/kannada/CLAUDE.md) |
| `/quotes` | [Quote collection](pages/hope/quotes/CLAUDE.md) |
| `/chess` | [Chess ratings and puzzle](pages/apps/chess/CLAUDE.md) |
| `/fit` | [Workout checklist](pages/apps/fit/CLAUDE.md) |
| `/pomodoro` | [Focus timer](pages/apps/pomodoro/CLAUDE.md) |
| `/cloud`, `/invest`, `/ipo` | [Cloud drives](pages/launchers/cloud/CLAUDE.md), [Investments](pages/launchers/invest/CLAUDE.md), [IPO trackers](pages/launchers/ipo/CLAUDE.md) |
| `/downloads` | [Downloads](pages/launchers/downloads/CLAUDE.md) keeps its addresses in the browser only. Never commit them. |
| `/cv`, `/resume` | Cloudflare redirects to `/assets/resume.pdf`. [CV](public/cv.html) and [résumé](public/resume.html) stubs provide a fallback. |
| Unknown routes | [Static 404](public/404.html) |

## Shared conventions

- Edit résumé facts, dates and contacts only in [resume.js](shared/portfolio/resume.js). Use build tokens such as `__YEARS__` for experience counts. All designs use `/` as their canonical URL and `og:url`. Only `/` appears in the sitemap.
- Personal pages use `noindex`. [Response headers](public/_headers) cover System Design downloads and Kannada cards and audio. Keep shared colours, typography, navigation and buttons in [base.css](shared/base/base.css). Use Inter Tight for labels at 13px or larger, Instrument Serif for titles and JetBrains Mono for code, Kannada pronunciation and typed addresses.
- The breadcrumb and Settings row spans `--frame` (70rem). Use `--frame` for wide content and `--column` (46rem) for narrow content. Kannada uses 840px. Keep the stable scrollbar gutter so pages line up.
- Offline pages register [sw.js](public/sw.js) in production with a separate scope per route. Start serves cached HTML and refreshes in the background, so changes appear on the second open. Other registrations try the network first and fall back on failure or after three seconds.

## Adding a page

1. Follow a sibling in `pages/<group>/<name>/`. Copy its head, current favicon versions, font preloads and analytics beacon. For a personal page, include `noindex` and follow [appearance setup](shared/appearance/CLAUDE.md). Use the [opener template](shared/openers/CLAUDE.md) for multi-site launchers. [New books](pages/hope/books/CLAUDE.md) are discovered automatically and skip this checklist.
2. For personal pages, start `style.css` with [app-frame.css](shared/components/app-frame.css), [hub.css](pages/hope/hub.css) or [base.css](shared/base/base.css) as appropriate. Add a `main` with an `h1` and the matching `.app-mark` icon. Books and course readers omit the icon.
3. Personal pages except Start get one [breadcrumb](shared/components/page-nav.js). Begin the body with `<!--page-nav:start-->` or `<!--page-nav:start hope-->` for a child of Hope. Reader templates supply their own. Register offline support in `main.js` if needed.
4. Add the route and folder to `PAGES`, add a local `CLAUDE.md` and link it in the table above. Keep guidance where it applies. Record decisions and pitfalls once, and link to code for lists that change. Keep [README.md](README.md) at two lines.
5. Before adding a Start key, check [Keypad's group sizes](pages/launchers/start/CLAUDE.md).

## Build

- [Vite](vite.config.js) renders HTML markers in dev and production. Unresolved portfolio markers, broken heading links and invalid quote formats warn in dev and fail the build. Dev and preview also follow [redirects](public/_redirects) and use the Worker's design picker for `/`.
- Every Vite page needs a CSP meta tag. Keep the literal `style-src 'self' 'unsafe-inline'` and, for inline scripts, `script-src 'self' 'unsafe-inline'` prefixes. Append extra sources after them. Without inline scripts use `script-src 'self'`. The build inlines CSS and replaces `'unsafe-inline'` with SHA-256 hashes. Any remaining allowance fails the build.
- Load the Cloudflare Web Analytics beacon before `</body>`. Allow `https://static.cloudflareinsights.com` in `script-src` and `https://cloudflareinsights.com` in `connect-src`. Static files in `public/` bypass Vite transforms.
- When changing [the favicon](public/favicon.svg), regenerate the PNGs, ICO and maskable icon. Bump `?v=` in page heads, [portfolio head](shared/portfolio/render.js), [404](public/404.html) and [manifest](public/manifest.webmanifest). Preserve the separate Pomodoro and Kannada icons.

## Deployment

Read [worker/CLAUDE.md](worker/CLAUDE.md) before changing `worker/`, `wrangler.jsonc`, `deploy/`, workflows, headers, redirects, DNS, caching or Cloudflare settings. Pushes to `main` deploy. Pull requests only run checks. A monthly rebuild refreshes build dates, experience counts and `/.well-known/security.txt`.

- Cloudflare must serve HTML unchanged for CSP hashes to match.
- Give changed files in `/fonts/` and changed `/assets/*.webp` images new names because browsers cache them for a year. Keep `og-cover.webp` and `resume.pdf` at their stable URLs.
