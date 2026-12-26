import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8')

test('Keypad has six visible keys in each group, Daily first', () => {
  const groups = [...html.matchAll(/<section class="group group-([\w-]+)"[^>]*>([\s\S]*?)<\/section>/g)]
  assert.deepEqual(
    groups.map(m => m[1]),
    ['daily', 'misc'],
  )
  for (const [, name, group] of groups) assert.equal(group.match(/<li>\s*<a\b/g)?.length, 6, name)
})

test('each multi-tab legend counts the link and all its extra destinations', () => {
  for (const [link] of html.matchAll(/<a\b[^>]*>/g)) {
    const extra =
      link
        .match(/data-also="([^"]*)"/)?.[1]
        .split(/\s+/)
        .filter(Boolean) ?? []
    const tabs = link.match(/data-tabs="([^"]*)"/)?.[1]
    assert.equal(tabs, extra.length ? String(extra.length + 1) : undefined, link)
  }
})
