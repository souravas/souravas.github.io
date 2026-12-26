import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { READERS } from '../../build/readers.js'
import { settingsDialog } from '../components/page-html.js'
import { fillPageNav } from '../components/page-nav.js'
import { readerPage } from './template.js'

const root = new URL('../../', import.meta.url)
const styles = ['base/base.css', 'appearance/appearance.css', 'reader/reader.css', 'reader/document-reader.css']
  .map(file => readFileSync(new URL('shared/' + file, root), 'utf8'))
  .join('\n')

// One reader of each kind: how far it is read and its chapters, or Cover and its documents.
for (const [route, parent, index] of [
  [READERS[0].route, '/books/', 'contents'],
  ['systemdesign/beginners', '/systemdesign/', 'modules'],
  ['kannada', '/hope/', 'contents'],
  ['code/python', '/code/', null],
]) {
  test(route + ' keeps navigation, keyboard access and rendering hooks', () => {
    const { page } = READERS.find(reader => reader.route === route)
    const html = fillPageNav(readerPage(page(['# Note', '', '']))).replace('<!--settings-->', settingsDialog)
    assert.ok(html.includes('href="' + parent + '"'))
    assert.doesNotMatch(html, /undefined|\[object/)
    for (const id of [
      'skip-tools',
      'content',
      'reader-outline',
      'jump-button',
      'find',
      'search-button',
      'open-settings',
      'settings',
    ]) {
      assert.equal(html.split('id="' + id + '"').length, 2, id)
    }
    // Renaming a class here without its styles breaks every reader's layout.
    for (const [, names] of html.matchAll(/ class="([^"]+)"/g)) {
      for (const name of names.split(' '))
        assert.match(styles, new RegExp('\\.' + name + '(?![\\w-])'), name + ' has no styles')
    }
    for (const [, file] of html.matchAll(/(?:href|src)="\/((?:shared|pages)\/[^"]+)"/g))
      assert.ok(existsSync(new URL(file, root)), file)
    assert.ok(html.indexOf('id="skip-tools"') < html.indexOf('<!--sections-->'))
    for (const marker of ['<!--sections-->', '<!--docs-->']) assert.ok(html.includes(marker))
    assert.equal(html.includes('id="percent"'), Boolean(index))
    assert.equal(html.includes('data-fold'), Boolean(index))
    assert.equal(html.includes('id="cover"'), !index)
    assert.equal(html.includes('<!--modules-->'), Boolean(index))
    if (index) assert.ok(html.includes('id="' + index + '"'))
  })
}

test('a title or description cannot break out of the page', () => {
  const html = readerPage({ title: 'A "B" <C>', description: 'Say "hi" & go', above: ['start'] })
  assert.ok(html.includes('<title>A &quot;B&quot; &lt;C&gt;</title>'))
  assert.ok(html.includes('content="Say &quot;hi&quot; &amp; go"'))
})
