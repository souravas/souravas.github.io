# souravas.com

Vanilla HTML, CSS and JavaScript. Vite builds a separate HTML entry for each public route. [PAGES](build/routes.js) maps routes to source folders for development, preview and production.

**Before editing a page**, read its guide below, including when a shared file or [build plugin](build/) affects it. Read the relevant shared guide for work on the [portfolio](shared/portfolio/CLAUDE.md), [appearance settings](shared/appearance/CLAUDE.md), [document readers](shared/reader/CLAUDE.md) or [multi-site openers](shared/openers/CLAUDE.md). For hosting changes, see [Deployment](#deployment).

## Development

Use the Node major in [.nvmrc](.nvmrc). CI runs lint, formatting checks, tests and the production build before checking sizes and running Chrome, Firefox and WebKit against local Wrangler.

```sh
npm install
npm run dev -- --open false       # localhost:5173
npm run check                     # every check below in CI's order, with a fresh build
npm run lint                      # Oxlint, warnings fail
npm test                          # node --test, *.test.js beside the code
npm run build                     # writes dist/
npm run check:build               # asset budgets and book stylesheet reuse
npm ci --prefix deploy --ignore-scripts  # once, for check:browser
node node_modules/playwright/cli.js install firefox webkit  # once per Playwright update
npm run check:browser             # production build, local Wrangler and installed Chrome, Firefox and WebKit
npm run check:format              # Prettier on every .js and .css file, npm run format fixes them
npm run preview -- --open false   # localhost:4173, serves dist/
```

Omit `-- --open false` to open a browser. The [launch configurations](.claude/launch.json) also include `cloudflare` for production routing and headers on port 8787. Run `npm ci --prefix deploy` once and build first.

## Pages

| Route | Source and guide |
|---|---|
| `/` | [Static Sunday homepage](worker/CLAUDE.md) with optional saved design or daily random choice. |
| `/v1`, `/v2` | [Editorial](pages/portfolio/v1/CLAUDE.md), [Systems Ledger](pages/portfolio/v2/CLAUDE.md) |
| `/v3`, `/v4` | [Postmark](pages/portfolio/v3/CLAUDE.md), [Sunday](pages/portfolio/v4/CLAUDE.md) |
| `/start` | [Keypad bookmarks and search](pages/launchers/start/CLAUDE.md) |
| `/hope` | [Study hub](pages/hope/hub/CLAUDE.md) |
| `/books`, `/books/<book>` | [Library and summaries](pages/hope/books/CLAUDE.md) |
| `/code`, `/code/python` | [Code hub and Python reference](pages/hope/code/CLAUDE.md) |
| `/systemdesign`, `/systemdesign/<course>` | [System design hub and courses](pages/hope/systemdesign/CLAUDE.md) |
| `/courses` | [Online courses](pages/hope/courses/CLAUDE.md) |
| `/kannada` | [Kannada lessons](pages/hope/kannada/CLAUDE.md) |
| `/quotes` | [Quote collection](pages/hope/quotes/CLAUDE.md) |
| `/chess` | [Chess ratings and puzzle](pages/apps/chess/CLAUDE.md) |
| `/chess/openings`, `/chess/endgames`, `/chess/tactics`, `/chess/blunders`, `/chess/pawns` | [Opening](pages/apps/chess/openings/CLAUDE.md), [endgame](pages/apps/chess/endgames/CLAUDE.md), [tactics](pages/apps/chess/tactics/CLAUDE.md), [blunder](pages/apps/chess/blunders/CLAUDE.md) and [pawn](pages/apps/chess/pawns/CLAUDE.md) practice, with [shared parts](pages/apps/chess/practice/CLAUDE.md) |
| `/fit` | [Workout checklist](pages/apps/fit/CLAUDE.md) |
| `/pomodoro` | [Focus timer](pages/apps/pomodoro/CLAUDE.md) |
| `/cloud`, `/invest`, `/ipo` | [Cloud drives](pages/launchers/cloud/CLAUDE.md), [Investments](pages/launchers/invest/CLAUDE.md), [IPO trackers](pages/launchers/ipo/CLAUDE.md) |
| `/downloads` | [Downloads](pages/launchers/downloads/CLAUDE.md) keeps its addresses in the browser only. Never commit them. |
| `/cv`, `/resume` | Redirect to `/assets/resume.pdf`, by a Cloudflare rule with [_redirects](public/_redirects) as the fallback. |
| Unknown routes | [Static 404](public/404.html) |

## Shared conventions

- Edit résumé facts, dates and contacts only in [resume.js](shared/portfolio/resume.js). Use build tokens such as `__YEARS__` for experience counts. All designs use `/` as their canonical URL and `og:url`. Only `/` appears in the sitemap.
- Personal pages use `noindex`. [Response headers](public/_headers) cover System Design downloads and Kannada recordings. Keep shared colours, typography, navigation and buttons in [base.css](shared/base/base.css). Use Inter Tight for labels at 13px or larger, Instrument Serif for titles and JetBrains Mono for code, Kannada pronunciation and typed addresses.
- The breadcrumb and Settings row spans `--frame` (70rem). Use `--frame` for wide content and `--column` (46rem) for narrow content. Keep the stable scrollbar gutter so pages line up.
- Scripts run after the first paint. Give whatever they add its room in the HTML or CSS, or hold it with a small inline script as [the library](pages/hope/books/CLAUDE.md) does. `check:browser` delays the scripts and fails on a layout shift.
- Pass `{ quiet: true }` to [storage.js](shared/components/storage.js) for what a page records by itself. The storage warning is for a change the reader made.
- Phones draw some symbols as emoji. Follow ↗, ▶ and ↔ with U+FE0E (`&#xFE0E;` in HTML), which asks for text. Safari ignores it for ✳ and ☀, so draw those as SVG. [Tests](build/conventions.test.js) find any left bare.
- Reuse [dates.js](shared/components/dates.js) for local days, `escapeHtml` from [page-html.js](shared/components/page-html.js) in build-time renderers and `.tool.primary` from base.css for a page's main button.
- Offline pages use [registerOffline](shared/components/offline.js) to register [sw.js](public/sw.js) in production with a separate scope per route. Start serves cached HTML and refreshes in the background, so changes appear on the second open. Other registrations try the network first and fall back on failure or after three seconds.

## Adding a page

1. Follow a sibling under `pages/<group>/<name>/`. For personal pages follow [appearance setup](shared/appearance/CLAUDE.md) and the [shared HTML conventions](#build). Use [Cloud](shared/openers/CLAUDE.md) for multi-site launchers. [New books](pages/hope/books/CLAUDE.md) need only a note, and [other notes](shared/reader/CLAUDE.md#adding-a-reader) an entry in a list.
2. For personal pages, start `style.css` with [app-frame.css](shared/components/app-frame.css), [hub.css](pages/hope/hub.css) or [base.css](shared/base/base.css) as appropriate. Add a `main` with an `h1` and the matching `.app-mark` icon. Books and course readers omit the icon.
3. Personal pages except Start get one [breadcrumb](shared/components/page-nav.js). Begin the body with `<!--page-nav:start-->`, or for a child of Hope or Chess with `<!--page-nav:start hope-->` or `<!--page-nav:start chess-->`. The readers' template supplies its own. Register offline support in `main.js` if needed.
4. Register the route in [PAGES](build/routes.js) (designs and [readers](build/readers.js) come from their lists), add a local `CLAUDE.md` and link it in the table above. Keep guidance where it applies. Record decisions and pitfalls once, and link to code for lists that change. Keep [README.md](README.md) at two lines.
5. Before adding a Start key, check [Keypad's group sizes](pages/launchers/start/CLAUDE.md).

## Build

- [Vite](vite.config.js) orders the plugins. [Documents](build/documents.js) makes the [readers](build/readers.js) and expands templates before HTML processing, and inserts long reader content afterwards. [Metadata](build/metadata.js) fills date and experience tokens. [HTML processing](build/html.js) keeps cacheable stylesheets for book readers and fixed launchers, inlines other CSS and checks IDs, CSP order and links in assembled pages. [Routes](build/routes.js) resolves internal links against generated pages, fragments, redirects and assets. Reader and portfolio fragment errors, unresolved portfolio markers and invalid quotes also warn in dev.
- Use [shared markers](shared/components/page-html.js) as in [Hope](pages/hope/hub/index.html). Personal pages start with `<!--personal-head-->` (variants for Chess, Fit and openers). Keep title and description local. Follow with `<!--personal-icons-->` for indexing and icons, then list font preloads in `<!--fonts:inter-tight instrument-serif-->`. Keep `<!--analytics-->` before the closing body. The marker emits a beacon on the portfolio only. The build checks CSP, indexing, icons and analytics.
- Static files bypass Vite. When changing the 404 stylesheet, update its CSP hash in [404.html](public/404.html). For favicon changes regenerate PNGs, ICO and maskable icon. Bump `ICON_VERSION` in [page-html.js](shared/components/page-html.js) and match [404](public/404.html) and [manifest](public/manifest.webmanifest). Preserve the Pomodoro icons.

## Deployment

Read [worker/CLAUDE.md](worker/CLAUDE.md) before changing `worker/`, `wrangler.jsonc`, `deploy/`, workflows, headers, redirects, DNS, caching or Cloudflare settings. Pushes to `main` deploy. Pull requests only run checks. The [deployment checks](checks/hosting.js) also run against the public site after deploy. A monthly rebuild refreshes experience counts and `/.well-known/security.txt`.

- Cloudflare must serve HTML unchanged for CSP hashes to match.
- Give changed files in `/fonts/` and changed `/assets/*.webp` images new names because browsers cache them for a year. Keep `og-cover.webp` and `resume.pdf` at their stable URLs.
