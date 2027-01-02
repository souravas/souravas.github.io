# Chess practice

What [openings](../openings/CLAUDE.md), [endgames](../endgames/CLAUDE.md) and [tactics](../tactics/CLAUDE.md) share. It is not a page itself.

- [board.js](board.js) is the board, with mouse, touch and keyboard, arrows and colored squares, and the small still boards. Keep it green and cream with flat grey and white pieces on every theme, like the Chess.com board the games are played on. Everything around it follows the theme.
- Thumbnails use the `-s` pieces in [pieces.js](pieces.js), which draw much faster.
- [chess.js](chess.js) is the published library without its PGN code. Keep its licence comment, which the build leaves in the script.
- [scores.js](scores.js) keeps scores and missed moves under the page's own key: 1 for two clean runs in a row, ½ for one, 0 after mistakes. Changing what it stores loses saved scores.
- [ui.js](ui.js) builds the lists, the score boxes and the trainer. A page fills in the coach and supplies `ACTIONS` for the buttons.
- [engine.js](tools/engine.js) runs Stockfish for the build scripts of openings and tactics.
- [style.css](style.css) is the stylesheet of these pages. The board must fit the window beside the coach from 58rem and above it below that. The pages are used on a laptop (1536×725) and an 11-inch iPad, so check 1180×745 and 820×1105 in WebKit too. Upright, the board leaves room for the coach's buttons.
