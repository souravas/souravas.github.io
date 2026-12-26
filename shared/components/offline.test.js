import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

const worker = readFileSync(new URL('../../public/sw.js', import.meta.url), 'utf8')

test('offline installation caches nested entry scripts and local dependencies only', async () => {
  const scope = 'https://souravas.com/code/python'
  const html = `<script src="/assets/code/python-abc.js"></script>
    <link rel="modulepreload" href="/assets/offline-def.js">
    <style>@font-face{src:url(/fonts/inter-tight.woff2)}</style>
    <link rel="icon" href="/favicon.svg?v=4">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=4">
    <a href="https://example.com/assets/bookmark">Practice</a>`
  const events = {}
  const saved = []
  const cache = {
    keys: () => [],
    addAll: paths => saved.push(...paths),
    put: path => saved.push(path),
  }
  runInNewContext(worker, {
    URL,
    self: {
      registration: { scope },
      skipWaiting() {},
      addEventListener(name, handler) {
        events[name] = handler
      },
    },
    caches: { open: async () => cache },
    fetch: async () => new Response(html),
  })
  let installed
  events.install({
    waitUntil(promise) {
      installed = promise
    },
  })
  await installed
  assert.deepEqual(saved, [
    '/assets/code/python-abc.js',
    '/assets/offline-def.js',
    '/fonts/inter-tight.woff2',
    '/favicon.svg?v=4',
    '/apple-touch-icon.png?v=4',
    '/code/python/',
  ])
})
