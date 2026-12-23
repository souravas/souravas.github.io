import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { readerTemplate } from './template.js'

for (const [template, parent, index] of [
  ['books/book.html', '/books/', 'contents'],
  ['systemdesign/reader.html', '/systemdesign/', 'modules'],
  ['code/python/index.html', '/code/', null],
]) {
  test(template + ' keeps navigation, keyboard access and rendering hooks', () => {
    const source = readFileSync(new URL('../../pages/hope/' + template, import.meta.url), 'utf8')
    const html = readerTemplate(source)
    assert.ok(html.includes('href="' + parent + '"'))
    assert.doesNotMatch(html, /<!--reader(?:-|:)(?!head)/)
    for (const id of ['skip-tools', 'content', 'reader-outline', 'jump-button', 'find', 'search-button', 'open-settings', 'settings']) {
      assert.equal(html.split('id="' + id + '"').length, 2, id)
    }
    assert.ok(html.indexOf('id="skip-tools"') < html.indexOf('<!--sections-->'))
    for (const marker of ['<!--sections-->', '<!--docs-->']) assert.ok(html.includes(marker))
    assert.equal(html.includes('id="percent"'), Boolean(index))
    assert.equal(html.includes('data-fold'), Boolean(index))
    assert.equal(html.includes('id="cover"'), !index)
    assert.equal(html.includes('<!--modules-->'), Boolean(index))
    if (index) assert.ok(html.includes('id="' + index + '"'))
    assert.equal(readerTemplate(html), html)
  })
}
