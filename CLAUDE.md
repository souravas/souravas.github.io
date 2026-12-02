# souravas.com

Sourav's site, <https://souravas.com>: a portfolio in five designs, plus personal pages (a start page, a Kannada course, Python interview and system design notes, a quote collection, chess ratings, workout videos, a Pomodoro timer, and three pages that each open a set of sites). Vanilla HTML / CSS / JS built with Vite — no framework, no router. Each page is a folder with one `index.html`, usually with its own `main.js` and `style.css`, and the comments in each module describe its behaviour in detail.

```bash
npm install
npm run dev       # dev server on http://localhost:5173
npm run build     # production build → dist/
npm run preview   # the production build on http://localhost:4173
npm test          # the *.test.js files beside the modules they test (node --test)
```

`dev` and `preview` open a browser tab (`server.open` in vite.config.js); add `-- --open false` when only checking something. [.claude/launch.json](.claude/launch.json) starts both that way for Claude's browser pane.

## Pages

| Route | Source | What it is |
|---|---|---|
| `/` | [`v1/`](v1/CLAUDE.md) | the default design; the `root-default` plugin copies built `v1/index.html` to `dist/index.html` (`DEFAULT_PAGES`) |
| `/v1`, `/v2`, `/v3` | [`v1/`](v1/CLAUDE.md), [`v2/`](v2/CLAUDE.md), [`v3/`](v3/CLAUDE.md) | portfolio designs: Editorial, Systems Ledger, Control Room |
| `/v4`, `/v5` | [`v4/`](v4/CLAUDE.md), [`v5/`](v5/CLAUDE.md) | portfolio designs: Postmark and Sunday |
| `/start` | [`start/`](start/CLAUDE.md) | bookmarks dashboard, the browser homepage, *Keypad*: every bookmark a key |
| `/kannada` | [`kannada/`](kannada/CLAUDE.md) | *Spoken Kannada*, a course rendered from `kannada/note.md` with an Anki export at `/kannada/anki.txt` |
| `/code` | [`code/`](code/CLAUDE.md) | Python interview references rendered from the Markdown in `code/` |
| `/systemdesign` | [`systemdesign/`](systemdesign/CLAUDE.md) | *System Design Mastery*, a reference rendered from `systemdesign/note.md` |
| `/quotes` | [`quotes/`](quotes/CLAUDE.md) | a quote a day from the collection in `quotes/note.md`, another at a tap, and every quote by section |
| `/chess` | [`chess/`](chess/CLAUDE.md) | the Chess.com rapid rating on its way to 1000, with its trend, the other ratings, the checks before every move and the Lichess puzzle of the day |
| `/fit` | [`fit/`](fit/CLAUDE.md) | daily workout checklist and warm-up video, with exercise references in a disclosure |
| `/pomodoro` | [`pomodoro/`](pomodoro/CLAUDE.md) | focus and break timers on a dial |
| `/cloud` | [`cloud/`](cloud/CLAUDE.md) | opens the cloud drives, all at once: the first in this tab, the rest in new ones (once souravas.com is allowed pop-ups); the list is in its `index.html` |
| `/invest` | [`invest/`](invest/CLAUDE.md) | the same for Kite, Coin, Kite beta, the IPO trackers and the Cashflow sheet; it shares /cloud's script and styles (`shared/opener.*`) |
| `/downloads` | [`downloads/`](downloads/CLAUDE.md) | the same for the Downloads sites, but its list is kept in the browser (`localStorage`), never in the repository; it shows an editor when there is none |
| `/cv`, `/resume` | `public/cv.html`, `public/resume.html` | 301 to `/assets/resume.pdf` from a Cloudflare redirect rule; the stubs meta-refresh there if the rule is gone |
| any unknown route | `public/404.html` | self-contained static 404 |
| `/sitemap.xml`, `/.well-known/security.txt` | build output | see Build |

**Page notes.** Each linked folder has a `CLAUDE.md` with the notes that concern only that page: where its content lives, its conventions, its modules. Claude Code loads it only after reading a file in that folder, so open it before changing the page from outside (its plugin in vite.config.js, say). This file holds only what spans pages.

**Portfolio (v1–v5).** Five designs of one résumé, which lives once, in [shared/portfolio/resume.js](shared/portfolio/resume.js): **edit a bullet, a date or a contact there, never in a page.** The `portfolio` plugin renders it into each design's `index.html` at its `<!--portfolio:…-->` markers, in dev and in the build. [render.js](shared/portfolio/render.js) makes what the five share: the head's metadata and structured data, the saved theme, the design switcher, the contact form, the headline and lead. [editorial.js](shared/portfolio/editorial.js) makes the sections of v1, v4 and v5, whose markup is the same; `v2/render.js` and `v3/render.js` make the other two's. [designs.js](shared/portfolio/designs.js) lists the designs in the switcher's order with their renderers, so a new design is a line there, its name in `PAGES`, and an `index.html` with the markers. Each hero is its design's own markup, around markers for the headline, lead and contact links; every design leads with the role and gives the name at reading size in the lead ("I'm Sourav — …"), not as a wordmark. The browser code they share is [shared/portfolio/page.js](shared/portfolio/page.js): the theme switch, the footer's year and India time (any `data-ist` element), the Formspree form with its mail-app fallback (which the CSP allows in `connect-src` and `form-action`), the résumé prefetch, and the menu, scroll state and count-up that v1–v3's `main.js` call. All five have light and dark. The choice is saved as `theme` and applied before the first paint by [theme-head.js](shared/portfolio/theme-head.js), so it carries from one design to the next; the `theme-color` meta gives each theme's colour as `data-light` and `data-dark`. All five share the social card and name `/` as their canonical, so search engines index one copy of the résumé, while `og:url` stays per version; the switcher links the default (`DEFAULT_PAGES`) as `/`. Fonts: v1 uses `public/fonts/`, v2 and v3 bundle their own, and Postmark and Sunday use Inter Tight from v1 and the Newsreader and IBM Plex Mono files from v2. [shared/portfolio-type.css](shared/portfolio-type.css) defines those last two faces and their measured fallbacks for v2, v4 and v5; [shared/portfolio-paper.css](shared/portfolio-paper.css) holds what v4 and v5 share (sections, form, footer, theme switch, Inter Tight's stand-in). The portfolio stylesheets define **stand-ins** for their web fonts (the `… Fallback` families: local fonts scaled to the real font's width, with its ascent and descent), so nothing moves when a font swaps in on a first visit; the comment above them says which local fonts, and why. A stand-in's `unicode-range` is exactly what the font's files cover and its sizes were measured against them, so a new or re-subset font needs both redone. **No design animates by itself**, on purpose: no entrance animations (fading the hero in held LCP back by the animation's length) and nothing that loops (the aurora, grain, marquees, pulsing dots and blinking cursors went in December 2026: they kept the page drawing as long as it was open). Hover effects and the theme switch's wipe remain.

**Personal pages** (every page but the portfolio) are `noindex` and left out of the sitemap. What they share lives in [shared/](shared/), and each page's `style.css` imports it first:

- [shared/base.css](shared/base.css), for all of them: the fonts (`public/fonts/`, Inter Tight and JetBrains Mono), pure black with its greys and lavender accent as tokens, and `.back`, the "‹ Start" link every page but /start has. /fit, /pomodoro, /quotes, /chess, /cloud, /invest and /downloads set that link in a left gutter on wider screens; /kannada, /code and /systemdesign keep it above the title. **Change a shared colour or font there, not in a page.**
- /start, /pomodoro, /fit, /code, /systemdesign, /kannada, /quotes and /chess share the [palettes](shared/themes.js), [appearance settings and colour calculations](shared/appearance.js), and [picker](shared/theme-picker.js). Light palettes set `scheme: 'light'` for the picker and native controls. Each page saves its choices to `<page>-settings` and updates other tabs of the same page. Pomodoro embeds the picker in its timer settings. The other seven use the [Settings dialog](shared/theme-dialog.js).
- [shared/reader.css](shared/reader.css), for /kannada, /code and /systemdesign: masthead, sticky bar, text, tables, the sheet of places to jump to, footer. It imports base.css.
- [shared/document-reader.css](shared/document-reader.css) and [shared/document-reader.js](shared/document-reader.js), for /code and /systemdesign: the wide-screen rail, search, section tracking, the reader's place across a reload, and code blocks. The stylesheet imports reader.css.
- [shared/opener.js](shared/opener.js) and [shared/opener.css](shared/opener.css), for /cloud, /invest and /downloads, which are the same page for different sets of sites: each page's `main.js` and `style.css` only import them (/downloads adds its list's editor). opener.css imports base.css.

The build inlines the imports into each page with the rest of its CSS, so sharing costs no request.

To add the appearance dialog to another page, follow /fit. Set `data-appearance` on `<html>` to the page name and place `<!--theme-head-->` before the stylesheet. Vite fills that marker with [the saved colour restore](shared/theme-head.js) in dev and production. Use the inline-script CSP below. Include the Settings button and dialog, import [appearance.css](shared/appearance.css) after the base styles and import [theme-dialog.js](shared/theme-dialog.js) from the page script. Readers already get the picker styles through reader.css.

**Offline**: [public/sw.js](public/sw.js) is one service worker that /start, /pomodoro, /kannada, /code, /systemdesign and /quotes each register with their own scope (production only). Each registration keeps one page, with its script and fonts, in a cache named after it. /start opens from its cache at once and refreshes behind, so a deploy shows there on the second open; the others ask the network first and fall back to the cache when it fails or takes over three seconds, so they are always current when online. /fit is left out: its thumbnails and videos are YouTube's. So is /chess, whose ratings and puzzle come from Chess.com and Lichess, and so are /cloud, /invest and /downloads, which only open other sites.

**`public/`** is copied verbatim into the build: `CNAME`, the favicons and app icons, the portfolio's manifest, /pomodoro's and /kannada's (`pomodoro.webmanifest` and `kannada.webmanifest`, with their `icon-pomodoro-*` and `icon-kannada-*` icons), `robots.txt`, `404.html`, the redirect stubs, `sw.js`, `fonts/` and `assets/` (images, the `og-cover` social card, `resume.pdf`). Fonts and `.webp` images are cached for a year, so a changed one needs a new file name (see Cloudflare → Caching).

### Adding a page

1. Create `<name>/index.html`, `main.js` and `style.css`, copying the head (CSP meta, favicons with the current `?v=`, font preloads, `noindex`) and the Cloudflare Web Analytics script before `</body>` from a sibling page. Start `style.css` with `@import '../shared/base.css';` and give the page its "‹ Start" link. If it should open offline, register `/sw.js` with the page's scope at the foot of `main.js`, as a sibling does. A page that only opens a set of sites needs far less: see the end of [cloud/CLAUDE.md](cloud/CLAUDE.md).
2. In [vite.config.js](vite.config.js), add its name to `PAGES`. That one list is the build's inputs and the routes the dev and preview servers answer.
3. Create `<name>/CLAUDE.md` with the notes that concern only the new page (where its content lives, its conventions, its modules, anything easy to break). Every page gets one, however short; page-specific notes never go in this file.
4. Add a row to the Pages table above, its folder linked to that `CLAUDE.md`, and name the page wherever this file lists pages of its kind (the gutter pages, the shared files' users, Offline, the CSP's inline-script pages). Leave [README.md](README.md) alone: it is kept to two lines on purpose and names no page.
5. A key for it on /start is a change to that page's layout, which counts on the sizes of its groups: read [start/CLAUDE.md](start/CLAUDE.md) first.

## Build ([vite.config.js](vite.config.js))

Plugins, in order:

- `html-routes`: the dev and preview servers mirror GitHub Pages' routing for the pages in `PAGES` (`/x` → `/x/index.html`) and the stubs in `STUBS` (`/cv` → `/cv.html`). Dev also serves the default design at `/`, read from `DEFAULT_PAGES`, so a change of default is made only there.
- `portfolio` (dev too): renders the shared résumé into v1–v5 at their `<!--portfolio:…-->` markers (see Portfolio). A marker nothing fills, or an in-page link to no id, warns in dev and **fails the build**. It runs before build-stamps, so the résumé can use its tokens.
- `build-stamps` (dev too): fills `__BUILD_DATE__`, `__BUILD_YEAR__`, and the whole years since `CAREER_START` (June 2019) as `__YEARS__`, `__YEARS_00__`, `__YEARS_WORD__`, `__YEARS_WORD_CAP__` and `__YEARS_ORDINAL_CAP__`. **Write these tokens, never the number**, wherever copy states the years. The one exception is the social card (`public/assets/og-cover.jpg`/`.webp`), which has the count drawn into it ("7 years") and has to be redrawn when the count changes each June.
- `kannada-note`, `code-docs`, `systemdesign-docs` and `quotes-note` (dev too) render the Markdown pages. See [kannada/CLAUDE.md](kannada/CLAUDE.md), [code/CLAUDE.md](code/CLAUDE.md), [systemdesign/CLAUDE.md](systemdesign/CLAUDE.md) and [quotes/CLAUDE.md](quotes/CLAUDE.md). A link that lands nowhere, such as one to a renamed heading, or a quote out of format, warns in dev and **fails the build**.
- `opener-sites` reads the hosts from a linked page's `ol.sites` and adds them as `data-opens` to the link on /start in dev and production. This lets the prompt find Invest by "kite".
- `json-ld-minify`, `inline-css` (each page's CSS bundle is inlined as a `<style>`, so there is no render-blocking stylesheet request), `csp-inline-hashes`, `html-minify`.
- `sitemap` (lists only `/`, with the build date as `lastmod`), `security-txt` (`Expires` 364 days out, since RFC 9116 wants under a year; contact `SECURITY_CONTACT`), `root-default` (copies the default design, v1, to `/`).

**CSP**: every page carries a CSP `<meta>`. At build time `csp-inline-hashes` swaps `'unsafe-inline'` for SHA-256 hashes of the page's inline `<script>`s and `<style>`s; dev keeps `'unsafe-inline'` so HMR works. A page with an inline script (v1–v5 and the eight appearance pickers) has `script-src 'self' 'unsafe-inline'` in its source for that swap; the others have `script-src 'self'`. That literal `'self' 'unsafe-inline'` prefix is what the swap matches, so add other sources after it.

**Analytics**: every built page (the portfolio and the personal pages; not `public/`'s 404 and stubs) loads Cloudflare Web Analytics (`static.cloudflareinsights.com/beacon.min.js`, just before `</body>`). Its CSP allows that host in `script-src` and `https://cloudflareinsights.com`, where the beacon reports, in `connect-src`.

**Tests**: `npm test` runs Node's own test runner over the `*.test.js` files, which sit beside what they test: the Markdown renderers ([kannada/render.js](kannada/render.js), [code/render.js](code/render.js), [quotes/render.js](quotes/render.js)), /kannada's script and its progress (the review schedule, the saved copy), /quotes's quote of the day, /chess's reading of the Chess.com and Lichess answers, [/start's address validation and tab retries](start/launch.test.js), and [the portfolio's rendering](shared/portfolio/render.test.js) (every marker filled, the whole résumé on every design, the switcher and the structured data). They cover the logic a browser check would miss, above all that a card's id stays what it was (the review keeps each card's place by it). CI runs them before the build.

**Favicons** use [Lantern Lotus](public/favicon.svg) across the site. [Wingbud](public/favicon-wingbud.svg) is the saved alternate. When the default changes, regenerate the PNGs, ICO and maskable icon, then bump the icon URLs' `?v=` on every page (the five portfolio designs take theirs from `head()` in shared/portfolio/render.js; also `public/404.html`) and in the portfolio manifest. Pomodoro's and Kannada's app icons are their own and stay as they are. `work/` keeps the logo mockups the two were chosen from (December 2026): HTML fragments for reference, which the build neither reads nor serves.

## Deployment

- [.github/workflows/deploy.yml](.github/workflows/deploy.yml) tests and builds pushes and pull requests to `main`, and deploys pushes (and *Run workflow*) to GitHub Pages with `actions/deploy-pages`. Pull requests only test and build. It runs the Node major in [.nvmrc](.nvmrc), the one the site is built with locally, so moving to a new Node is that one line. The upload sets `include-hidden-files: true`: without it `upload-pages-artifact` drops dot-folders, and `/.well-known/security.txt` never ships.
- [.github/workflows/rebuild.yml](.github/workflows/rebuild.yml) starts that workflow on the 1st of each month, so the build-time values roll over without a push. It is its own file because GitHub switches off a scheduled workflow after 60 days without repository activity, and that must never stop deploys on push.
- Dependabot opens weekly npm and Actions update PRs.

### Cloudflare

The domain is registered at Cloudflare and its DNS is there. The site's records (the apex's four GitHub Pages `A` and four `AAAA` records, and `www` as a `CNAME` to `souravas.github.io`) are proxied, with SSL/TLS on Full (strict). GitHub keeps its own Let's Encrypt certificate behind the proxy; renewals get through because Cloudflare passes `/.well-known/acme-challenge/` to GitHub over plain HTTP. A Cloudflare 526 error means that certificate lapsed: set the records to DNS only until GitHub renews it. Mail runs through SimpleLogin (MX, SPF, DKIM `CNAME`s, and DMARC reporting to Cloudflare's DMARC Management), so Cloudflare Email Routing stays off.

- **No HTML rewriting.** Pages must reach visitors byte for byte as GitHub serves them, because `csp-inline-hashes` pins every inline script and style. So these stay off: Email Address Obfuscation, Automatic HTTPS Rewrites, Rocket Loader, Bot Fight Mode (its JavaScript Detections inject an inline script the CSP blocks) and Web Analytics' automatic setup (the pages load the beacon themselves). To check, compare `curl -s https://souravas.com/v1/` with `curl -s --resolve souravas.com:443:185.199.108.153 https://souravas.com/v1/`.
- **Headers**: the Managed Transform *Add security headers* adds `x-content-type-options`, `x-frame-options` and `referrer-policy`. GitHub's HSTS passes through.
- **Caching**: Browser Cache TTL respects GitHub's `max-age=600`. The cache rule *Hashed build files* gives `.js`, `.css` and `.woff2` under `/assets/` a year at the edge and in browsers. The cache rule *Fixed-name fonts and images* gives `/fonts/` and the `.webp` files in `/assets/` (except `og-cover`) a year in browsers, while the edge keeps GitHub's 10 minutes. **So never replace one of those files in place**: save the new version under a new name and update every reference, including the `profile.webp` URLs in v1–v5's JSON-LD. `og-cover` and `resume.pdf` keep their names and their 10 minutes.
- **Redirects**: the redirect rule *CV to PDF* sends `/cv`, `/cv.html`, `/resume` and `/resume.html` to `/assets/resume.pdf` with a 301, so the `public/` stubs answer only if the rule is removed.
- Search, agent and training crawlers are all allowed, and Cloudflare leaves `robots.txt` as it is.
