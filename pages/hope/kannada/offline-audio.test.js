import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { saveAudio } from './offline-audio.js'

test('an interrupted download resumes without fetching completed recordings again', async () => {
  const urls = Array.from({ length: 9 }, (_, i) => `/assets/lesson-${i}.mp3`)
  const saved = new Set([urls[0]])
  let interrupted = true
  const cache = {
    keys: async () => [...saved].map(url => ({ url })),
    async addAll(batch) {
      if (interrupted && saved.size > 1) throw new Error('Offline')
      for (const url of batch) {
        assert.ok(!saved.has(url))
        saved.add(url)
      }
    },
  }
  const counts = []
  const resume = () => saveAudio(cache, urls, count => counts.push(count))
  await assert.rejects(resume(), /Offline/)
  interrupted = false
  await resume()
  assert.deepEqual([...saved], urls)
  assert.deepEqual(counts, [1, 5, 5, 9])
})

test('install caches the course and cards, keeps current audio and skips missing clips', async () => {
  const origin = 'https://souravas.com'
  const held = new Set(['/assets/kept.mp3', '/assets/obsolete.mp3'])
  const cache = {
    keys: async () => [...held].map(path => ({ url: origin + path })),
    addAll: async paths => paths.forEach(path => held.add(path)),
    put: async path => held.add(path),
    delete: async path => held.delete(path),
  }
  const handlers = {}
  const self = {
    registration: { scope: origin + '/kannada' },
    addEventListener(name, handler) {
      handlers[name] = handler
    },
    skipWaiting() {},
  }
  const html =
    '<audio src="/assets/kept.mp3"></audio><audio src="/assets/new.mp3"></audio>' +
    '<meta name="cards" content="/kannada/cards.abc.json"><script src="/assets/course.js"></script>'
  runInNewContext(readFileSync(new URL('../../../public/sw.js', import.meta.url), 'utf8'), {
    self,
    URL,
    caches: { open: async () => cache },
    fetch: async () => new Response(html),
  })
  let installed
  handlers.install({
    waitUntil(promise) {
      installed = promise
    },
  })
  await installed
  assert.deepEqual(held, new Set(['/kannada/', '/assets/course.js', '/kannada/cards.abc.json', '/assets/kept.mp3']))
})

test('the worker serves a seek into a saved recording without a network request', async () => {
  const origin = 'https://souravas.com'
  const handlers = {}
  const self = {
    location: { origin },
    registration: { scope: origin + '/kannada' },
    addEventListener(name, handler) {
      handlers[name] = handler
    },
  }
  runInNewContext(readFileSync(new URL('../../../public/sw.js', import.meta.url), 'utf8'), {
    self,
    location: self.location,
    URL,
    Response,
    caches: { match: async () => new Response('abcdef') },
  })
  const request = new Request(origin + '/assets/lesson.mp3', { headers: { Range: 'bytes=2-4' } })
  let result
  handlers.fetch({
    request,
    respondWith(promise) {
      result = promise
    },
  })
  const response = await result
  assert.equal(response.status, 206)
  assert.equal(response.headers.get('Content-Range'), 'bytes 2-4/6')
  assert.equal(await response.text(), 'cde')
})
