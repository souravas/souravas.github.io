import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { DESIGNS } from './designs.js'

const source = readFileSync(new URL('./theme-head.js', import.meta.url), 'utf8')
function visit(cookie, pathname = '/', random = 0) {
  const document = {
    cookie,
    documentElement: { classList: { add() {} }, dataset: {}, style: {} },
    addEventListener() {},
    querySelector() {},
  }
  let destination
  runInNewContext(source, {
    document,
    Math: { ...Math, floor: Math.floor, random: () => random },
    location: {
      pathname,
      search: '?ref=local',
      hash: '#about',
      replace: path => {
        destination = path
      },
    },
    window: { matchMedia: () => ({ matches: true }) },
  })
  return { destination, cookie: document.cookie }
}

test('Sunday is static, direct links win and unknown preferences are ignored', () => {
  for (const cookie of [
    '',
    'design=v1',
    'homeDesign=v4',
    'homeDesign=unknown',
    'homeDesign=//example.org',
    'otherhomeDesign=v1',
  ]) {
    assert.deepEqual(visit(cookie), { destination: undefined, cookie })
  }
  for (const { page } of DESIGNS) {
    const cookie = 'another=1; homeDesign=' + page + '; test=1'
    assert.equal(visit(cookie).destination, page === 'v4' ? undefined : '/' + page + '/?ref=local#about')
    assert.equal(visit(cookie, '/v2/').destination, undefined)
  }
})
test('random is explicit, draws from all designs and reuses one choice for 24 hours', () => {
  DESIGNS.forEach(({ page }, i) => {
    const result = visit('homeDesign=random', '/', (i + 0.5) / DESIGNS.length)
    assert.ok(result.cookie.startsWith('dailyDesign=' + page + '; Max-Age=86400;'))
    assert.equal(visit('homeDesign=random; dailyDesign=' + page).destination, result.destination)
  })
})
