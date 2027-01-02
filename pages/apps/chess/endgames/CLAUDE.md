# /chess/endgames

Practice for chapters 4 and 13 of *How to Win at Chess* by Levy Rozman, in reworded form, with the cases the book leaves out. Keep gambits, strategy and other books out unless asked. The reader doesn't read move notation easily, so explain in plain words and show moves with arrows and colored squares. Never put the book's own text in the repository.

## Changing the lessons

- [lessons.js](lessons.js) holds the lessons, their exercises and the quiz questions. Its first comment explains the format. Changed wording needs nothing else.
- [coach.js](coach.js) picks the move to teach and says why. It follows the book's method, not the fastest win, and every move it gives must keep the result. `step` is the line of the lesson's plan to highlight.
- [game.js](game.js) deals positions, plays the other side and explains wrong moves by what they cause. A slower win is never a mistake: it gets a blue note and the game goes on.
- [Tests](endgames.test.js) play every exercise with the coach and ask every quiz. Run them after any change to `make`, `fits`, `ask` or the coach.

## Where the answers come from

[solver.js](solver.js) solves each ending in the browser when a lesson needs it, in under a second. So any position can come up and nothing has to be downloaded. [endings.js](endings.js) says which tables an ending needs and what a position is worth. Five pieces are too many for that, so the Philidor lesson has its game tree in [philidor.json](philidor.json), which [philidor.js](philidor.js) explains.

Decide every result with the Syzygy tablebases, never from memory. The files are at <https://tablebase.lichess.ovh/tables/standard/>, in `3-4-5-wdl` and `3-4-5-dtz`. Keep them out of the repository, and don't query the online tablebase in a loop, because it blocks you.

```sh
# after changing solver.js or what endings.js solves, about a quarter of an hour, writes tools/checked.json
uv run --no-project --with chess python pages/apps/chess/endgames/tools/verify.py <Syzygy folder>
# after changing tools/philidor.py, about three minutes, writes philidor.json
uv run --no-project --with chess python pages/apps/chess/endgames/tools/philidor.py <Syzygy folder>
```

[verify.py](tools/verify.py) needs the tables for every ending the solver meets, including after captures and promotions. Its first comment lists the differences it expects. The tests compare the solver with the fingerprints in [checked.json](tools/checked.json), so a change to it fails until it is checked again.

## Page

- Scores and missed positions stay in `chess-endgames` in the browser, by lesson and exercise ID, so renaming an ID loses its score. Missed Philidor positions aren't kept, because their numbers change when the file is built again.
- One walk-through is one position. A test run is as many as `rounds` says, and it scores only when all of them are clean.
- The prefetch link in [index.html](index.html) names the Philidor file, so the offline worker keeps it.
- The board, scores and layout are [shared](../practice/CLAUDE.md).
