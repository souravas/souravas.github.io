import { defineConfig } from 'vite'
import { PAGES, pageSource, htmlRoutes, openerSites, openerTabs } from './build/routes.js'
import { portfolio, quotesNote, readers } from './build/documents.js'
import { inlineCss, cspInlineHashes, inlineScript, jsonLdMinify, htmlMinify } from './build/html.js'
import { buildStamps, securityTxt, sitemap } from './build/metadata.js'
import { pageHtml } from './shared/components/page-html.js'
import { fillPageNav } from './shared/components/page-nav.js'

export default defineConfig({
  base: '/',
  // Separate pages, one for each name in PAGES, with no SPA fallback; /
  // is built from Sunday.
  appType: 'mpa',
  define: openerTabs(),
  build: {
    outDir: 'dist',
    sourcemap: false,
    target: 'es2022',
    // Each page has its own stylesheet — keep them split so the pages' CSS
    // doesn't merge into one bundle.
    cssCodeSplit: true,
    // Let browsers that support modulepreload fetch shared chunks early.
    // Browsers without it can follow the imports from the entry module.
    modulePreload: { polyfill: false },
    rolldownOptions: {
      input: Object.fromEntries([...PAGES.keys()].map(route => [route, pageSource(route)])),
      output: {
        assetFileNames: 'assets/[name]-[hash][extname]',
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
        // Keep the licence notices of borrowed code, which its authors ask for.
        comments: { legal: true, annotation: false, jsdoc: false },
      },
    },
  },
  server: {
    open: true,
  },
  plugins: [
    htmlRoutes(),
    readers(),
    { name: 'page-html', transformIndexHtml: { order: 'pre', handler: pageHtml } },
    { name: 'page-nav', transformIndexHtml: { order: 'pre', handler: fillPageNav } },
    inlineScript('appearance', 'theme-head'),
    inlineScript('reader', 'reader-head'),
    inlineScript('reader', 'resume'),
    portfolio(),
    buildStamps(),
    quotesNote(),
    openerSites(),
    jsonLdMinify(),
    inlineCss(),
    cspInlineHashes(),
    htmlMinify(),
    sitemap(),
    securityTxt(),
  ],
})
