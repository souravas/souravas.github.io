# /chess/tactics

Puzzles for the themes of chapters 5, 7 and 14 of *How to Win at Chess* by Levy Rozman, and of chapters 5 and 6 of *How to Win at Chess, Next Level*: attacks on the king, defensive moves, quiet moves and trapped pieces. The positions are from the Lichess puzzle database, which is free to reuse under CC0, never from the books. Keep gambits, "best plan" questions and the books' own text out. The reader doesn't read move notation easily, so explain in plain words and show moves on the board.

## Changing the puzzles

- [puzzles.js](puzzles.js) holds the themes, what to look for and the puzzles. Its first comment explains the format. Changed wording needs nothing else.
- [pick.py](tools/pick.py) finds new ones in the [database](https://database.lichess.org/#puzzles), about 300 MB. Keep the database out of the repository. Lichess tags every theme that appears in a puzzle, so the script keeps one only when its test shows on the board that the theme is the point. It also writes the sentence on why the move works. Read both before using them.
- [build.js](tools/build.js) checks the puzzles and writes [answers.json](answers.json), which says what the page tells you about wrong moves. Never edit that file by hand. [Tests](tactics.test.js) fail when it is out of date.

```sh
uv run --no-project --with chess --with zstandard python pages/apps/chess/tactics/tools/pick.py <lichess_db_puzzle.csv.zst> <stockfish.exe> <output.js> <theme> [<theme> ...]
node pages/apps/chess/tactics/tools/build.js                          # after changing practice/tools/answers.js
node pages/apps/chess/tactics/tools/build.js path/to/stockfish.exe    # after adding or changing puzzles
```

[analysis.json](tools/analysis.json) keeps the engine's results, so only new positions are analysed. A full run takes a few minutes. `WEAK` in the output lists solutions that the engine rates below another move. Look at those with a deeper search, and replace the puzzle if it still disagrees.

## Page

- For an attack on the king, the page counts the pieces around it. [king.js](king.js) says exactly what counts: every piece that reaches the king's square or one next to it, without kings and pawns. The book's rule asks for two more attackers than defenders, and build.js checks that every puzzle of the theme has them. Lichess's `exposedKing` counts for this theme too.
- A defensive move has the threat in its entry, made with `defend` instead of `puzzle`. The page tells it only after the answer.
- Each puzzle starts one move early, so you see the move you have to answer. Any checkmate counts as right. A good move that isn't the best is not a mistake.
- The mixed set and the missed puzzles don't name the theme until the puzzle is solved.
- Scores and missed puzzles stay in `chess-tactics` in the browser, by theme and Lichess ID.
- The prefetch link in [index.html](index.html) names the answers, so the offline worker keeps them. A wrong move says so if they can't load.
- The list, the trainer, the board and the scores are [shared](../practice/CLAUDE.md).
