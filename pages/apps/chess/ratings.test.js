// What /chess keeps of the Chess.com and Lichess answers. Run with
// `npm test`. The shapes follow real answers from both APIs.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  chartPoints,
  chessComStats,
  complete,
  lichessPerfs,
  monthOf,
  outcome,
  rapidGames,
  recentGames,
  tally,
} from './ratings.js'

const game = (end, white, black, extra = {}) => ({
  end_time: end,
  rated: true,
  rules: 'chess',
  time_class: 'rapid',
  white,
  black,
  ...extra,
})

test('reads a month as the player’s rated rapid games, oldest first, from either side', () => {
  const archive = {
    games: [
      game(
        300,
        { username: 'Someone', rating: 900, result: 'win' },
        { username: 'Sourav_AS', rating: 835, result: 'checkmated' },
      ),
      game(
        100,
        { username: 'sourav_as', rating: 843, result: 'win' },
        { username: 'x', rating: 850, result: 'resigned' },
      ),
      game(
        200,
        { username: 'sourav_as', rating: 840, result: 'stalemate' },
        { username: 'x', rating: 850, result: 'stalemate' },
      ),
      game(
        150,
        { username: 'sourav_as', rating: 700, result: 'win' },
        { username: 'x', rating: 700, result: 'timeout' },
        { time_class: 'blitz' },
      ),
      game(
        160,
        { username: 'sourav_as', rating: 700, result: 'win' },
        { username: 'x', rating: 700, result: 'timeout' },
        { rated: false },
      ),
      game(
        170,
        { username: 'sourav_as', rating: 1500, result: 'win' },
        { username: 'x', rating: 700, result: 'timeout' },
        { rules: 'chess960' },
      ),
      game(180, { username: 'not me', rating: 1500, result: 'win' }, { username: 'x', rating: 700, result: 'timeout' }),
    ],
  }
  assert.deepEqual(rapidGames(archive, 'sourav_as'), [
    [100, 843, 'win'],
    [200, 840, 'draw'],
    [300, 835, 'loss'],
  ])
  assert.deepEqual(rapidGames({ games: [] }, 'sourav_as'), [])
  assert.deepEqual(rapidGames(undefined, 'sourav_as'), [])
})

test('counts each result code as a win, a draw or a loss', () => {
  assert.equal(outcome('win'), 'win')
  for (const code of ['agreed', 'repetition', 'stalemate', 'insufficient', '50move', 'timevsinsufficient'])
    assert.equal(outcome(code), 'draw')
  for (const code of ['checkmated', 'resigned', 'timeout', 'abandoned', 'lose', undefined])
    assert.equal(outcome(code), 'loss')
  assert.deepEqual(
    tally([
      [1, 800, 'win'],
      [2, 790, 'loss'],
      [3, 790, 'draw'],
      [4, 800, 'win'],
    ]),
    { win: 2, loss: 1, draw: 1 },
  )
})

test('names an archive by its month', () => {
  assert.equal(monthOf('https://api.chess.com/pub/player/sourav_as/games/2026/11'), '2026/11')
  assert.equal(monthOf('https://api.chess.com/pub/player/sourav_as/games/archives'), null)
})

// A copy saved on 28 November, before the month's last games, was used
// for good once December had games, so those games never showed.
test('takes a saved month as whole only once it was read two days after it ended', () => {
  const day = 24 * 60 * 60 * 1000
  const end = Date.UTC(2026, 11, 1)
  assert.equal(complete('2026/11', Date.UTC(2026, 10, 28)), false, 'read while games were still coming')
  assert.equal(complete('2026/11', end + day), false, 'read the day after it ended')
  assert.equal(complete('2026/11', end + 2 * day), true)
  assert.equal(complete('2026/12', Date.UTC(2027, 0, 2)), false, 'December ends with the year')
  assert.equal(complete('2026/12', Date.UTC(2027, 0, 3)), true)
  assert.equal(complete('2026/11', undefined), false, 'a copy saved without the time it was read')
  assert.equal(complete(null, end + 9 * day), false)
})

test('keeps the current ratings, the best rapid and the best puzzle rating', () => {
  const stats = {
    chess_rapid: {
      last: { rating: 843, date: 1795803269, rd: 45 },
      best: { rating: 1362, date: 1586873364, game: 'https://…' },
      record: { win: 109, loss: 43, draw: 4 },
    },
    chess_blitz: { last: { rating: 676 }, best: { rating: 1307 } },
    chess_bullet: { last: { rating: 652 } },
    fide: 0,
    tactics: { highest: { rating: 1635, date: 1793364806 }, lowest: { rating: 1409 } },
    puzzle_rush: {},
  }
  assert.deepEqual(chessComStats(stats), {
    rapid: 843,
    best: 1362,
    bestAt: 1586873364,
    blitz: 676,
    bullet: 652,
    puzzles: 1635,
  })
  assert.deepEqual(chessComStats({}), {
    rapid: null,
    best: null,
    bestAt: null,
    blitz: null,
    bullet: null,
    puzzles: null,
  })
})

test('keeps the Lichess time controls that have games, and whether each is provisional', () => {
  const user = {
    perfs: {
      bullet: { games: 0, rating: 1500, rd: 500, prog: 0, prov: true },
      rapid: { games: 2, rating: 1187, rd: 238, prog: 0, prov: true },
      classical: { games: 31, rating: 1402, rd: 60, prog: 12 },
      puzzle: { games: 120, rating: 1650, rd: 80, prog: 3 },
    },
  }
  assert.deepEqual(lichessPerfs(user), [
    { name: 'Rapid', rating: 1187, games: 2, provisional: true },
    { name: 'Classical', rating: 1402, games: 31, provisional: false },
    { name: 'Puzzles', rating: 1650, games: 120, provisional: false },
  ])
  assert.deepEqual(lichessPerfs({}), [])
})

test('keeps the goal inside the chart, above ratings below it and below ratings above it', () => {
  const below = chartPoints([790, 627, 843], 1000, 600, 120)
  assert.ok(below.goal > 0 && below.goal < below.points[2][1], 'the goal sits above every rating')
  assert.deepEqual(
    below.points.map(([x]) => x),
    [8, 300, 592],
  )
  assert.ok(below.points[1][1] < 120 && below.points[1][1] > below.points[0][1], 'the lowest rating is lowest')

  const above = chartPoints([1010, 1050], 1000, 600, 120)
  assert.ok(above.goal < 120 && above.goal > above.points[0][1])

  const one = chartPoints([843], 1000, 600, 120)
  assert.deepEqual(
    one.points.map(([x]) => x),
    [8],
  )
})

test('chart windows span archive boundaries and count games independently of dates', () => {
  const now = Date.UTC(2026, 1, 3)
  const games = [31, 8, 7, 3, 1, 0].map(days => [now / 1000 - days * 86400, 720, 'win'])
  const months = { '2026/02': games.slice(-2), '2026/01': games.slice(0, 4) }
  assert.deepEqual(recentGames(months, 7, 2, now), games.slice(-4))
  assert.deepEqual(recentGames(months, 30, 2, now), games.slice(1))
  assert.deepEqual(recentGames(months, 0, 2, now), games.slice(-2))
  assert.deepEqual(recentGames(undefined, 0, 100, now), [])
})
