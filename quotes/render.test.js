// The quote collection into the page's data. Run with `npm test`.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { renderQuotes } from './render.js'

const NOTE = `# Mantras

> This Too Shall Pass
>
> *Persian adage*

> Not Today
>
> *Syrio Forel, Game of Thrones*

# The Stoics

> Waste no more time arguing what a good man should be. Be one.
>
> *Marcus Aurelius*
`

const render = (source) => {
  const warnings = []
  const result = renderQuotes(source, { warn: (message) => warnings.push(message) })
  return { ...result, warnings }
}

test('reads each quote with its words, who said it and its section, in order', () => {
  const { sections, quotes, warnings } = render(NOTE)
  assert.deepEqual(warnings, [])
  assert.deepEqual(sections, ['Mantras', 'The Stoics'])
  assert.deepEqual(quotes, [
    ['This Too Shall Pass', 'Persian adage', 0],
    ['Not Today', 'Syrio Forel, Game of Thrones', 0],
    ['Waste no more time arguing what a good man should be. Be one.', 'Marcus Aurelius', 1],
  ])
})

test('counts each section in the picker and escapes its name', () => {
  const { options } = render('# Fear & Courage\n\n> Be brave.\n>\n> *Anon*\n')
  assert.equal(options, '<option value="0">Fear &amp; Courage (1)</option>')
})

test('writes data no quote can close the script that holds it with', () => {
  const { json } = render('# Odd\n\n> A </script> in the words\n>\n> *Anon*\n')
  assert.ok(!json.includes('</script>'))
  assert.deepEqual(JSON.parse(json).quotes[0], ['A </script> in the words', 'Anon', 0])
})

test('reads Windows line endings and trailing spaces', () => {
  const { quotes, warnings } = render(NOTE.replaceAll('\n', ' \r\n'))
  assert.deepEqual(warnings, [])
  assert.equal(quotes.length, 3)
})

test('warns about every slip in the format, with its line', () => {
  const { quotes, warnings } = render(`> Before any section
>
> *Anon*

# Mantras

> No attribution

> Not italic
>
> Anon

## Deeper

Loose text

> Not Today
>
> *Syrio Forel*

> not today!
>
> *Someone else*

# Empty
`)
  assert.equal(quotes.length, 1)
  assert.deepEqual(warnings, [
    'quotes/note.md:1: a quote before the first section',
    'quotes/note.md:7: a quote is three lines, its words, a bare ">", then *who said it*',
    'quotes/note.md:9: a quote is three lines, its words, a bare ">", then *who said it*',
    'quotes/note.md:13: "## Deeper" is neither a section heading nor a quote',
    'quotes/note.md:15: "Loose text" is neither a section heading nor a quote',
    'quotes/note.md:21: "not today!" is already the quote at line 17',
    'quotes/note.md: section "Empty" has no quotes',
  ])
})

test('the collection reads without a warning', () => {
  const { sections, quotes, warnings } = render(readFileSync(new URL('./note.md', import.meta.url), 'utf8'))
  assert.deepEqual(warnings, [])
  assert.ok(sections.length > 1)
  assert.ok(quotes.length > sections.length)
})
