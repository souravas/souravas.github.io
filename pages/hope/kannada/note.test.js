// The lessons in note.md: their numbers, their links and their recordings.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { READERS } from '../../../build/readers.js'
import { renderNotebook } from '../../../shared/reader/markdown.js'

const file = 'pages/hope/kannada/note.md'
const source = readFileSync(new URL('./note.md', import.meta.url), 'utf8')
const page = renderNotebook(source, { file, warn: assert.fail })
const lessons = page.html.split('<section class="sec"').filter(section => /<h3 id="lesson-\d/.test(section))

test('lessons are numbered in order and each has one recording to answer, with its transcript folded', () => {
  assert.deepEqual(
    lessons.map(section => Number(/<h3[^>]*>Lesson (\d+) — /.exec(section)[1])),
    lessons.map((_, i) => i + 1),
  )
  for (const [i, section] of lessons.entries()) {
    const clips = section.match(/<blockquote class="callout callout-listen">[\s\S]*?<audio [\s\S]*?<details/g)
    assert.equal(clips?.length, 1, 'Lesson ' + (i + 1))
    assert.equal(section.match(/<audio /g).length, 1, 'Lesson ' + (i + 1))
  }
})

test('every recording is used once', () => {
  const used = [...page.html.matchAll(/<audio [^>]*src="\/kannada\/audio\/([^"]+)"/g)].map(m => m[1])
  assert.deepEqual(used.sort(), readdirSync(new URL('../../../public/kannada/audio/', import.meta.url)).sort())
})

test('the page counts its lessons', () => {
  const { description, byline } = READERS.find(reader => reader.route === 'kannada').page()
  for (const text of [description, byline]) assert.equal(Number(/(\d+) lessons/.exec(text)[1]), lessons.length)
})
