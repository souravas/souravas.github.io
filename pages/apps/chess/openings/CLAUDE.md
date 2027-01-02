# /chess/openings

Practice for the openings in chapters 9 to 11 of *How to Win at Chess* by Levy Rozman, in reworded form. The book often stops after a few moves. Later moves were added, checked with Stockfish 19 and marked on the page as not in the book. Keep gambits and other books out unless asked. Explain ideas in plain words, and never put the book's own text in the repository.

## Changing the lines

- [repertoire.js](repertoire.js) holds the openings, their lines and the note for each move. Its first comment explains the format. Changed wording needs nothing else.
- [mistakes.js](tools/mistakes.js) holds the explanations written by hand for particular wrong moves. All others are worked out from the engine's reply.
- [build.js](tools/build.js) checks every line and writes [answers.json](answers.json), which says what the page tells you about each wrong move. Never edit that file by hand. [Tests](openings.test.js) fail when it is out of date.

```sh
node pages/apps/chess/openings/tools/build.js                          # after changing mistakes.js
node pages/apps/chess/openings/tools/build.js path/to/stockfish.exe    # after adding or changing moves
```

[analysis.json](tools/analysis.json) keeps the engine's results, so only new positions are analysed. Each takes up to half a minute per processor core. `WEAK` in the output lists moves of the lines that the engine rates well below its favourite. The eight there now are the book's choices or follow from them.

## Page

- [main.js](main.js) draws the list, one opening or the trainer from the address after `#`. [board.js](board.js) has the board, and [progress.js](progress.js) the scores and what comes next.
- Scores, missed moves and the chosen openings stay in `chess-openings` in the browser. Lines are stored by their IDs and missed moves by the moves before them, so renaming an ID loses its score.
- The answers are most of the download. The prefetch link in [index.html](index.html) names their file, so the offline worker keeps it and main.js knows its address. Moves never wait for it. A wrong move does, and says so if it can't load.
- Keep the board green and cream with flat grey and white pieces on every theme, like the Chess.com board the games are played on. Everything around it follows the theme.
- Thumbnails use the `-s` pieces in [pieces.js](pieces.js), which draw much faster. The board must fit the window beside the coach from 58rem and above it below that.
- [chess.js](chess.js) is the published library without its PGN code. Keep its licence comment, which the build leaves in the page's script.
