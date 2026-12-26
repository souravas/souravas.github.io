// The lessons note into the page and its cards. Run with `npm test`.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { renderNote } from './render.js'

const NOTE = `# Beginner

## Lesson 1 — Greetings

Say \`namaskaara\` to anyone. See [[#Lesson 2 — Thanks|the next lesson]], or Lesson 2.

|English|Kannada|
|---|---|
|hello|namaskaara|
|how are you?|hEgiddIra?|
|thanks|dhanyavaada|

> [!later]- For later
> |English|Kannada|
> |---|---|
> |good morning|shubhOdaya|
> |good night|shubha raatri|
> |see you|sigONa|

> [!say] Say it today
> |English|Kannada|
> |---|---|
> |hello|namaskaara|

## Lesson 2 — Thanks

|Level|Verb|Example|
|---|---|---|
|casual|*bare stem*|baa|
`

const render = markdown => {
  const warnings = []
  return { ...renderNote(markdown, { warn: message => warnings.push(message) }), warnings }
}

test('a lesson is a section with its number as its id', () => {
  const { html, jump, warnings } = render(NOTE)
  assert.match(html, /<section class="lesson">\n<h3 id="lesson-1"><span class="num">Lesson 1<\/span>/)
  assert.match(jump, /<a href="#lesson-2" title="Thanks">2<\/a>/)
  assert.deepEqual(warnings, [])
})

test('wiki-links and lesson numbers in the text link to the lesson', () => {
  const { html } = render(NOTE)
  assert.match(html, /See <a href="#lesson-2">the next lesson<\/a>, or <a href="#lesson-2">Lesson 2<\/a>\./)
})

test('a wiki-link to a heading that is not there warns', () => {
  const { warnings } = render(`${NOTE}\nSee [[#Lesson 9 — Gone]].\n`)
  assert.deepEqual(warnings, ['[[#Lesson 9 — Gone]] names no heading'])
})

test('Kannada columns are set as Kannada and covered; English ones are not', () => {
  const { html } = render(NOTE)
  assert.match(html, /<tr><td>hello<\/td><td class="kn c">namaskaara<\/td><\/tr>/)
})

test('a cell all in italics is English in a Kannada column', () => {
  const { html } = render(NOTE)
  assert.match(html, /<td>casual<\/td><td><em>bare stem<\/em><\/td><td class="kn c">baa<\/td>/)
})

// The review keeps each card's place by its id, so an id that changed
// would lose that card's history in every browser.
test("a card's id is the start of the SHA-1 of its English and Kannada", () => {
  const { cards } = render(NOTE)
  assert.deepEqual(cards.cards['37ec14b940'], ['hello', 'namaskaara', '', 1, 0])
})

test("a lesson's cards are its own tables', its For later ones only drills", () => {
  const { cards, html } = render(NOTE)
  assert.deepEqual(cards.decks, { 1.1: ['37ec14b940', 'f44f407b61', '979934ae67'], 1.3: ['37ec14b940'] })
  assert.deepEqual(cards.drills, { 1.2: ['fccb994f1e', 'bfb079c5fa', '78a3a4790d'] })
  assert.deepEqual(cards.say, { 1: ['37ec14b940'] })
  assert.match(html, /data-quiz="1" data-size="3"/)
  // Lesson 2's only table has no English to ask from, so no quiz.
  assert.doesNotMatch(html, /data-quiz="2"/)
})

test('the note itself renders with nothing to warn about', () => {
  const { cards, warnings } = render(readFileSync(new URL('./note.md', import.meta.url), 'utf8'))
  assert.deepEqual(warnings, [])
  assert.ok(Object.keys(cards.cards).length > 1000)
})

test('speaking tasks have lines for beginners, folded models later and a check every fifth lesson', () => {
  const { html, cards } = render(readFileSync(new URL('./note.md', import.meta.url), 'utf8'))
  for (const lesson of html.split('<section class="lesson">').slice(1)) {
    const n = Number(lesson.match(/<h3 id="lesson-(\d+)"/)[1])
    if (n <= 32) assert.ok(cards.say[n]?.length >= 1 && cards.say[n].length <= 2, `Say it today in lesson ${n}`)
    else if (![33, 69, 89].includes(n)) assert.match(lesson, /<summary>Compare your answer<\/summary>/)
    assert.equal(lesson.includes(`id="lesson-${n}-practice"`), n % 5 === 0, `Speaking check in lesson ${n}`)
    if (n % 5 === 0)
      assert.match(lesson, /<details class="callout callout-example"><summary>One possible answer<\/summary>/)
  }
})

test('drills exclude English annotations and name the verb for each tense table', () => {
  const {
    cards: { cards, drills, decks },
  } = render(readFileSync(new URL('./note.md', import.meta.url), 'utf8'))
  for (const [, answer] of Object.values(cards)) {
    assert.doesNotMatch(String(answer), /^(the root verb|the personal pronouns)$/i)
  }
  const lesson = ([key]) => key.startsWith('29.')
  const tables = Object.entries(drills).filter(lesson)
  assert.equal(tables.length, 10)
  const examples = tables.flatMap(([, ids]) => ids.map(id => cards[id]))
  assert.equal(examples.find(([, kn]) => kn === 'tinde')?.[2], 'eat · past')
  for (const [, ids] of tables) {
    for (const id of ids) assert.match(cards[id][2], /^.+ · (past|present|future or habit)$/)
  }
  for (const [, ids] of Object.entries(decks).filter(lesson)) {
    for (const id of ids) assert.notEqual(cards[id][0], 'I')
  }
})

test('the index links to every lesson and listening exercise in its level, in order', () => {
  const { html } = render(readFileSync(new URL('./note.md', import.meta.url), 'utf8'))
  for (const level of ['beginner', 'intermediate', 'advanced']) {
    const index = html.split(`id="${level}-lessons"`)[1].split('</table>')[0]
    const lessons = html.split(`id="${level}"`)[1].split('<section class="part">')[0]
    const targets = [...lessons.matchAll(/id="(lesson-\d+(?:-listen)?)"/g)].map(m => m[1])
    const links = [...index.matchAll(/href="#(lesson-\d+(?:-listen)?)"/g)].map(m => m[1])
    for (const listening of [false, true]) {
      const matches = id => id.endsWith('-listen') === listening
      assert.deepEqual(links.filter(matches), targets.filter(matches), level)
    }
    assert.doesNotMatch(index, /<td class="kn/)
  }
})

test('every lesson has its own local recording and folded transcript', () => {
  const { html } = render(readFileSync(new URL('./note.md', import.meta.url), 'utf8'))
  const files = new Set()
  for (const lesson of html.split('<section class="lesson">').slice(1)) {
    const n = lesson.match(/^\s*<h3 id="lesson-(\d+)"/)[1]
    assert.equal(lesson.match(/class="callout callout-listen"/g)?.length, 1, `listening exercises in lesson ${n}`)
    assert.ok(lesson.includes(`id="lesson-${n}-listen"`), `listening link in lesson ${n}`)
    assert.equal(lesson.match(/<audio /g)?.length, 1, `players in lesson ${n}`)
    const clip = lesson.match(
      /<audio controls preload="none" aria-label="[^"]+" src="\/pages\/hope\/kannada\/(audio\/[a-z0-9-]+\.mp3)"><\/audio>/,
    )
    assert.ok(clip, `missing player in lesson ${n}`)
    assert.ok(!files.has(clip[1]), `reused recording in lesson ${n}`)
    files.add(clip[1])
    assert.ok(readFileSync(new URL(clip[1], import.meta.url)).length > 0)
    assert.match(
      lesson.slice(clip.index + clip[0].length),
      /^\s*<details class="callout callout-example"><summary>Transcript and answer<\/summary>/,
    )
  }
})
