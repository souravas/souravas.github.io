// What /chess keeps of each answer from the public APIs of Chess.com and
// Lichess, as plain data: main.js saves it for the next visit, and this
// file can be tested without a network.

// Chess.com's result codes for a drawn game. "win" is a win, and every
// other code (checkmated, resigned, timeout, abandoned, lose, …) a loss.
const DRAWS = new Set(['agreed', 'repetition', 'stalemate', 'insufficient', '50move', 'timevsinsufficient'])

export const outcome = result => (result === 'win' ? 'win' : DRAWS.has(result) ? 'draw' : 'loss')

// A month of games (/pub/player/{name}/games/{yyyy}/{mm}) as the rated
// rapid games of standard chess in it, oldest first, each as [when it
// ended in Unix seconds, the player's rating after it, its outcome].
export function rapidGames(archive, username) {
  const name = username.toLowerCase()
  return (archive?.games ?? [])
    .flatMap(game => {
      if (!game.rated || game.rules !== 'chess' || game.time_class !== 'rapid') return []
      const side = [game.white, game.black].find(player => player?.username?.toLowerCase() === name)
      if (!side || !Number.isFinite(game.end_time) || !Number.isFinite(side.rating)) return []
      return [[game.end_time, side.rating, outcome(side.result)]]
    })
    .sort((a, b) => a[0] - b[0])
}

// The month an archive's address names: ".../games/2026/11" is "2026/11".
export const monthOf = url => /\/games\/(\d{4}\/\d{2})$/.exec(url)?.[1] ?? null

// Whether a copy of a month's games read at readAt (Unix milliseconds)
// holds all of them, so it need not be asked for again: it was read two
// days or more after the month ended. Chess.com files a game under the
// month it ended in, without saying in which time zone, and its answers
// can be a day old, so a copy read sooner may still be missing the
// month's last games.
const SETTLED = 2 * 24 * 60 * 60 * 1000

export function complete(month, readAt) {
  const [, year, number] = /^(\d{4})\/(\d{2})$/.exec(month ?? '') ?? []
  return Boolean(year) && Number.isFinite(readAt) && readAt >= Date.UTC(Number(year), Number(number), 1) + SETTLED
}

// /pub/player/{name}/stats: the current rating in each time control
// played, the best rapid rating and when it was set (Unix seconds), and
// the highest puzzle rating, which is all Chess.com gives of puzzles.
export function chessComStats(stats) {
  const current = key => stats?.[key]?.last?.rating ?? null
  return {
    rapid: current('chess_rapid'),
    best: stats?.chess_rapid?.best?.rating ?? null,
    bestAt: stats?.chess_rapid?.best?.date ?? null,
    blitz: current('chess_blitz'),
    bullet: current('chess_bullet'),
    puzzles: stats?.tactics?.highest?.rating ?? null,
  }
}

// /api/user/{name} on Lichess: each time control with games in it, and
// puzzles, with the rating, the number of games and whether the rating
// is still provisional (Lichess prints those with a "?").
const LICHESS = [
  ['rapid', 'Rapid'],
  ['blitz', 'Blitz'],
  ['bullet', 'Bullet'],
  ['classical', 'Classical'],
  ['puzzle', 'Puzzles'],
]

export function lichessPerfs(user) {
  return LICHESS.flatMap(([key, name]) => {
    const perf = user?.perfs?.[key]
    return perf?.games > 0 ? [{ name, rating: perf.rating, games: perf.games, provisional: Boolean(perf.prov) }] : []
  })
}

export function tally(games) {
  const count = { win: 0, loss: 0, draw: 0 }
  for (const [, , result] of games) count[result]++
  return count
}

// Where the rating line and the goal fall in a chart of a given size:
// one step across for each game, and a scale from a little below the
// lowest of the ratings and the goal to a little above the highest, so
// the goal is always in the chart, however far away.
export function chartPoints(ratings, goal, width, height, pad = 8) {
  const low = Math.min(goal, ...ratings)
  const high = Math.max(goal, ...ratings)
  const margin = Math.max(10, (high - low) * 0.08)
  const top = high + margin
  const bottom = low - margin
  const y = rating => pad + ((top - rating) / (top - bottom)) * (height - 2 * pad)
  const step = ratings.length > 1 ? (width - 2 * pad) / (ratings.length - 1) : 0
  return {
    points: ratings.map((rating, i) => [pad + i * step, y(rating)]),
    goal: y(goal),
  }
}

// A time window includes every game in the window, even when there are
// more games than the default chart shows.
export function recentGames(months = {}, days, count, now = Date.now()) {
  const games = Object.keys(months)
    .sort()
    .flatMap(month => months[month])
  return days ? games.filter(([time]) => time * 1000 >= now - days * 86400000) : games.slice(-count)
}
