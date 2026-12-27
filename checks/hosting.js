import assert from 'node:assert/strict'

// Only public, read-only routes. Run the same checks locally and after deploy.
export async function checkHosting(origin) {
  async function request(path, status, headers) {
    const response = await fetch(origin + path, {
      redirect: 'manual',
      signal: AbortSignal.timeout(12000),
      headers: { 'User-Agent': 'souravas.com deployment checks', ...headers },
    })
    assert.equal(response.status, status, path + ' returned ' + response.status + ', expected ' + status)
    return response
  }
  const root = await request('/', 200)
  assert.match(root.headers.get('strict-transport-security'), /max-age=\d+/)
  const html = await root.text()
  assert.match(html, /id="contact-form"/)
  assert.match(html, /id="home-design"/)
  assert.match(html, /"url":"https:\/\/souravas.com\/v4\/"/)
  const script = /<script[^>]+src="(\/assets\/[^"]+\.js)"/.exec(html)
  assert.ok(script, 'Missing portfolio script')
  const asset = await request(script[1], 200)
  assert.match(asset.headers.get('cache-control'), /immutable/)
  await asset.arrayBuffer()
  for (const [path, target, status] of [
    ['/cv', '/assets/resume.pdf', 301],
    ['/resume', '/assets/resume.pdf', 301],
    ['/learn/books/', '/books/', 301],
    ['/v2', '/v2/', 307],
  ]) {
    const response = await request(path, status)
    assert.equal(new URL(response.headers.get('location'), origin).pathname, target)
    await response.body?.cancel()
  }
  for (const path of ['/start/', '/hope/', '/books/']) {
    assert.match(await (await request(path, 200)).text(), /name="robots" content="noindex, nofollow"/)
  }
  const [, chapters] = /data-chapters="([^"]+)"/.exec(await (await request('/books/', 200)).text())
  const names = await request(chapters, 200)
  assert.match(names.headers.get('cache-control'), /immutable/)
  assert.match(names.headers.get('x-robots-tag'), /noindex/)
  await names.body?.cancel()
  const resume = await request('/assets/resume.pdf', 200)
  assert.match(resume.headers.get('content-type'), /application\/pdf/)
  assert.doesNotMatch(resume.headers.get('cache-control') ?? '', /immutable/)
  await resume.body?.cancel()
  assert.match(await (await request('/.well-known/security.txt', 200)).text(), /^Contact:/)
  assert.match(await (await request('/books/missing-page-check/', 404)).text(), /\/recover\.js/)
  console.log('Routing, redirects and cache headers passed for ' + origin)
}
