# /chess/pawns

Short board quizzes on pawn structure, for chapters 2 and 3 of *How to Win at Chess, Next Level* by Levy Rozman: tap the isolated, backward, doubled or passed pawn, count the islands, tap the outpost, play the pawn break. After each answer comes what makes it one, and one sentence on what to do about it. The positions are from real games in the Lichess puzzle database (CC0), with pieces on the board, never from the book. Keep gambits, "best plan" questions and the book's own text out. The reader doesn't read move notation easily, so explain in plain words and show it on the board.

## The code works out every answer

- [structure.js](structure.js) defines each term exactly. Nobody writes an answer down. [Tests](structure.test.js) check every definition on small boards, for both colors.
- [positions.js](positions.js) holds the sets and the positions, each with the side it asks about. Its first comment explains the format.
- [words.js](words.js) has the questions, why a wrong tap is wrong, and the advice. It depends on whose pawn it is: you attack their isolated pawn, but you guard your own.
- [pick.js](tools/pick.js) finds new positions in the [database](https://database.lichess.org/#puzzles), about 300 MB. Keep it out of the repository. It takes only positions with one answer, and leaves out pawns that are nearly backward, because that is a matter of opinion.
- [build.js](tools/build.js) checks that each question has one answer, and with Stockfish that each pawn break is a good move. Its results are in [analysis.json](tools/analysis.json).

```sh
node pages/apps/chess/pawns/tools/pick.js <lichess_db_puzzle.csv.zst> <stockfish.exe> <output.js>    # about a quarter of an hour
node pages/apps/chess/pawns/tools/build.js path/to/stockfish.exe                                     # after adding or changing positions
```

Two definitions go further than the words on the page. A pawn is backward only when an enemy *pawn* guards the square in front. Pieces alone don't count, since they can leave. And an outpost is safe from pawns that step forward. A pawn can still change files by taking something, and no square would be an outpost if that counted.

## Page

- [main.js](main.js) extends the [shared puzzle page](../practice/CLAUDE.md) with taps, numbers and pawn pushes. A tap on something that can't be an answer, such as a pawn of the other side, isn't a mistake.
- Scores and missed positions stay in `chess-pawns` in the browser, by set and Lichess ID.
