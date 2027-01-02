# /chess/blunders

"Is this move safe?" shows a position and a natural move, and asks whether it is safe or a mistake. After a mistake you find the reply that punishes it. It practises the question of chapters 1, 4 and 6 of *How to Win at Chess, Next Level* by Levy Rozman: what was this piece guarding, and what does my move allow? The positions are from the Lichess puzzle database (CC0), never from the book. Keep gambits, "best plan" questions and the book's own text out. The reader doesn't read move notation easily, so explain in plain words, in one sentence, and show moves on the board.

## Changing the positions

- [positions.js](positions.js) holds the sets, what to look for and the positions. Its first comment explains the format. Changed wording needs nothing else.
- [pick.py](tools/pick.py) finds new ones in the [database](https://database.lichess.org/#puzzles), about 300 MB. Keep it out of the repository. A mistake is the move that a Lichess puzzle punishes. A safe move is another move in such a position that looks dangerous and isn't. The script writes the sentence for each. Read them all, with the position, before using one.
- [build.js](tools/build.js) checks the positions with Stockfish and writes [answers.json](answers.json), which says what the page tells you about replies that don't punish the mistake. Never edit that file by hand. [Tests](blunders.test.js) fail when it is out of date.

```sh
uv run --no-project --with chess --with zstandard python pages/apps/chess/blunders/tools/pick.py <lichess_db_puzzle.csv.zst> <stockfish.exe> <output.js>
node pages/apps/chess/blunders/tools/build.js                          # after changing practice/tools/answers.js
node pages/apps/chess/blunders/tools/build.js path/to/stockfish.exe    # after adding or changing positions
```

The finder takes about half an hour. [analysis.json](tools/analysis.json) keeps the engine's results, so build.js only analyses new positions.

`WEAK` in the output of build.js, which also fails the tests, means the engine doubts a position. A mistake must cost at least two and a half pawns that another move keeps, and leave you worse. A safe move must be about as good as the best one. Replace what doesn't pass.

## Nothing may give the answer away

About half of each set is safe, in no regular order, and captures are as often safe as not. Tests check this. The page doesn't show the rating, because a safe move has none: the number in positions.js is that of the puzzle the position comes from, and only sets the order.

## Page

- [main.js](main.js) adds the question to the [shared puzzle trainer](../practice/CLAUDE.md). You see the board from your side all the time, also when you move for the other side.
- The mixed set and the missed positions don't say what they are about until you have answered. Castling only comes up in the mixed set.
- Scores and missed positions stay in `chess-blunders` in the browser, by set and Lichess ID.
- The prefetch link in [index.html](index.html) names the answers, so the offline worker keeps them.
