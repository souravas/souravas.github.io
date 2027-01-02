# Hosting and deployment

## Routing

[wrangler.jsonc](../wrangler.jsonc) serves `dist/` on the apex Custom Domain. Keep `workers.dev` and preview URLs disabled.

- All routes use static assets. [Routes](../build/routes.js) publishes Sunday at both `/` and `/v4/`. Keep the root accessible without JavaScript or a Worker invocation.
- [Portfolio preferences](../shared/portfolio/theme-head.js) read a voluntary one-year homeDesign cookie on the root only. Random uses a separate 24-hour dailyDesign cookie. Preserve queries and fragments. [Preference tests](../shared/portfolio/theme-head.test.js) cover explicit and random choices. [Hosting checks](../checks/hosting.js) verify the static HTML and HSTS.
- Static routing adds a trailing slash to directories (307) and removes explicit index filenames. Unknown paths use [404.html](../public/404.html) with status 404.
- [Redirects](../public/_redirects) run before assets. Never shadow a served path. [Local servers](../build/routes.js) read the same rules. Cloudflare’s *CV to PDF* rule sends `/cv` and `/resume`, including their `.html` forms, to `/assets/resume.pdf` with 301. The same lines in _redirects are its fallback.

## CI and credentials

- [Deploy](../.github/workflows/deploy.yml) checks pushes and PRs to main. Only pushes and manual runs deploy. Browser and routing checks run in the build job without credentials. After deployment a separate job runs the [live checks](../checks/live.js). Use [.nvmrc](../.nvmrc), full history for book ordering and `include-hidden-files: true` for `.well-known/security.txt`.
- Keep lint, tests, build and their dependencies isolated from deployment credentials. Only the deploy job receives `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. It downloads the artifact and checks out only Wrangler config, Node version and deploy files. Scope the Edit Cloudflare Workers token to the account and zone. Rotate immediately on suspected exposure.
- Pin actions by commit with version comments. Pin Wrangler exactly in [deploy](../deploy/package.json), commit the lockfile and use `npm ci --ignore-scripts` in deployment. Update with `npm install --prefix deploy wrangler@<version>` or Dependabot. The `ws` override there patches a version Miniflare pins. Remove it once Wrangler ships 8.23.4 or later. Check the [cloudflare launch](../.claude/launch.json) before merging. PRs never exercise deployment.
- Keep [monthly rebuilds](../.github/workflows/rebuild.yml) separate so GitHub inactivity suspension cannot disable push deploys. Rebuilds refresh experience and security.txt. Sitemap and structured modification dates follow the last portfolio commit or the most recent experience anniversary. Dependabot covers Actions and both npm lockfiles weekly.

## Cloudflare zone

Keep these dashboard choices when changing hosting. Check current settings before operational changes.

- Cloudflare manages registration, DNS and the apex certificate. A competing apex A, AAAA or CNAME blocks Custom Domain attachment (100117). Keep `www` proxied at `AAAA 100::` for *WWW to apex* (301, preserve path and query).
- Keep SimpleLogin mail records including MX, SPF and DKIM. Cloudflare Email Routing stays off. Keep DMARC quarantine and Cloudflare DMARC reporting.
- Retain Always Use HTTPS, TLS 1.2 minimum with TLS 1.3 enabled, Full (strict), 0-RTT off, DNSSEC, transfer lock, Certificate Transparency Monitoring and account two-factor sign-in. Check CAA via public DNS because Cloudflare adds issuers outside the dashboard list.
- Leave search, agent and training crawlers allowed. Keep Cloudflare from rewriting robots.txt.

## HTML and headers

Inline hashes require byte-for-byte HTML. Check browser CSP errors after zone changes.

- Keep Email Address Obfuscation (Security), Automatic HTTPS Rewrites (SSL/TLS), Rocket Loader and Cloudflare Fonts (Speed), Bot Fight Mode JavaScript injection and automatic Web Analytics setup off. Only the portfolio supplies its own beacon.
- **Keep Replace insecure JavaScript libraries on** by user choice. The site does not load polyfill.io. Production HTML may lack ETags even when Wrangler supplies them. This is expected. Do not disable protection to restore ETags.
- HSTS covers subdomains for a year. Every new browser-facing subdomain must serve HTTPS. Reserve unproxied non-HTTPS names for services browsers never open, such as DKIM. Leave preload unset because rollback takes months.
- Keep UTF-8 meta within the first 1024 bytes. Set an explicit Content-Type for non-ASCII plain text. Retain the *Add security headers* Managed Transform for Cloudflare responses too.
- Matching header rules combine values with commas. Match at most one Cache-Control rule per asset. A `! Name` rule also removes defaults, so supply the replacement explicitly.

## Caching

Default to revalidation, including HTML, service worker, manifests, social cover and résumé. Content-hashed JS, CSS, JSON and fonts under `/assets/` are immutable for a year. Rename replaced `/fonts/` files and `/assets/*.webp` images and update all references including JSON-LD. Keep `og-cover.webp` and `resume.pdf` stable.
