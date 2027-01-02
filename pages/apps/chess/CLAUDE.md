# /chess

Set accounts and goal on `.goal` in [index.html](index.html). Keep the Chess.com profile link in sync. The goal is Chess.com rapid. Keep the pre-move checklist aligned with the vault's *Want to Be 1000 in Chess* note. Start opens this page, with practice sites, [Openings](openings/CLAUDE.md), [Endgames](endgames/CLAUDE.md), [Tactics](tactics/CLAUDE.md), [Is this move safe?](blunders/CLAUDE.md) and [Pawns](pawns/CLAUDE.md) under Play.

## Data

- [main.js](main.js) fetches both public APIs from the browser. Keep the `chess` [head variant](../../../shared/components/page-html.js) for API and Lichess frame permissions. Chess.com may challenge curl's default user agent.
- Fetch Chess.com archives sequentially until both time and game windows are covered, up to four months. A month is complete only when fetched at least two days after it ends. Time zones and stale responses can otherwise drop late games.
- [ratings.js](ratings.js) counts rated rapid standard games for either colour and marks provisional Lichess ratings with `?`. Extend [fixtures](ratings.test.js) when changing result handling.
- Cache account, answers and per-month fetch times under `chess`. Show saved stats immediately and retain them with their timestamp on failed refresh. No offline worker.

## Display

Keep dash placeholders for every number, at full size, and the corner loading indicator until requests settle. When both APIs fail, Retry takes the same room. Hide periods without archives. Use the active 7-day, 30-day or 100-game tally for the scorecard and outcome strip. Check slider and pointer inspection.

From 62rem, checks and puzzle sit beside ratings. Tiles wrap to fill rows. Keep Lichess's brown board, follow scheme changes and retain reload and direct links. Solving happens on Lichess.
