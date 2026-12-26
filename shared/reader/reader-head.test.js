import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { readerPage } from './template.js'

test('readers start with the compact outline and release it if modules fail', () => {
  const page = readerPage({ title: 'Note', description: 'A note.', above: ['start'] })
  assert.ok(page.split('</head>')[0].includes('<!--reader-head-->'))
  const root = new EventTarget()
  const classes = new Set()
  root.documentElement = { classList: { add: name => classes.add(name), remove: name => classes.delete(name) } }
  runInNewContext(readFileSync(new URL('./reader-head.js', import.meta.url), 'utf8'), { document: root })
  assert.ok(classes.has('has-outline'))
  root.dispatchEvent(new Event('DOMContentLoaded'))
  assert.ok(!classes.has('has-outline'))
})
