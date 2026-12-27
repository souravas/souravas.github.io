import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fold, normalize } from './search-text.js'

test('a plain spelling finds an accented name and a curly apostrophe', () => {
  assert.equal(normalize('Don’t ask Brené!'), 'dont ask brene')
  assert.equal(fold('Don’t ask “Brené”'), 'don\'t ask "brene"')
  assert.equal(fold('two_sum = x - 1'), 'two sum = x   1')
})

test('folded text keeps the length of the original, so a match can be marked in it', () => {
  for (const text of ['Chödrön’s café', 'İstanbul, Łódź, Đà Nẵng', '“×÷ß” ≤ 1,000 — naïve', 'fiancée 😀 déjà-vu'])
    assert.equal(fold(text).length, text.length, text)
})
