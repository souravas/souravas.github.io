/* The rook endings of the lesson "Trade the rooks or not?" in /chess/endgames, for chapter 8
of "How to Win at Chess, Next Level" (Levy Rozman). They are not from the book. They come
from games in the Lichess puzzle database (https://database.lichess.org/#puzzles), free to
reuse under CC0, turned round where needed so that you are always White.

  trade(position, result, moves, why)
    result  what the pawn ending after the trade is worth for you
    moves   the trade, and then how the pawn ending goes

tools/trades.py finds new ones. After any change, run tools/verify.py: it compares the results
and every move with the tablebases. */
import { read } from './endings.js'

const RESULTS = ['win', 'draw', 'loss']
export const TRADES = []
const trade = (fen, result, moves, why) => {
  const shown = moves.split(' ')
  // The kings decide it, so they are marked when the answer is out.
  const { wk, bk } = read(fen)
  TRADES.push({ fen, answer: RESULTS.indexOf(result), shown, text: why, zone: [wk, bk] })
}

// ───────────────────────── win ─────────────────────────

trade(
  '8/5K2/7P/8/5p2/R6r/6k1/8 w - - 0 1',
  'win',
  'a3h3 g2h3 h6h7 h3g2 h7h8q',
  "Your pawn needs two more steps, and the black king can't catch it.",
)
trade(
  '8/8/4p3/8/P1k5/1r2RK2/8/8 w - - 0 1',
  'win',
  'e3b3 c4b3 a4a5 b3c4 a5a6 c4b5 a6a7 b5c6 a7a8q',
  'To take your rook the black king steps away from your pawn, and then it is one step too late.',
)
trade(
  '8/1k6/2r2R2/1p4P1/8/5K2/8/8 w - - 0 1',
  'win',
  'f6c6 b7c6 g5g6 c6d7 g6g7 b5b4 g7g8q',
  'Your pawn needs three steps, and the black king is one step too late to catch it.',
)
trade(
  '8/8/6Kp/1P4p1/8/2R4r/6k1/8 w - - 0 1',
  'win',
  'c3h3 g2h3 b5b6 g5g4 b6b7 g4g3 b7b8q',
  'You have one pawn against two, but yours needs three steps and theirs four.',
)
trade(
  '8/8/8/1P6/6p1/1K4k1/2R2rP1/8 w - - 0 1',
  'win',
  'c2f2 g3f2 b5b6 g4g3 b6b7 f2g2 b7b8q',
  'Your b-pawn needs three steps. Black can take the other pawn, but that takes too long.',
)
trade(
  '8/8/1K4p1/5k1p/1R2r3/P7/8/8 w - - 0 1',
  'win',
  'b4e4 f5e4 a3a4 g6g5 a4a5 e4e3 a5a6 g5g4 a6a7 g4g3 a7a8q',
  'You are a pawn down, but yours has a free road, and the black king is too far away.',
)
trade(
  '8/7R/8/pP4p1/6k1/7r/5K2/8 w - - 0 1',
  'win',
  'h7h3 g4h3 b5b6 g5g4 b6b7 g4g3 f2f3 g3g2 b7b8q',
  "Your pawn needs three steps, and your king stops Black's on the way.",
)
trade(
  '8/8/6k1/1R3r2/P5p1/8/3K4/8 w - - 0 1',
  'win',
  'b5f5 g6f5 a4a5 f5e6 a5a6 e6d7 a6a7 d7c7 a7a8q',
  "Your king is close enough to stop Black's pawn, and Black's king is too far away to stop yours.",
)
trade(
  '8/8/2rR4/1k4P1/3p4/8/8/6K1 w - - 0 1',
  'win',
  'd6c6 b5c6 g5g6 d4d3 g1f2 c6d7 g6g7 d3d2 f2e2 d7e7 g7g8q',
  "Your king gets to Black's pawn in time, and the black king comes too late for yours.",
)
trade(
  '8/1R6/p7/k7/1r6/3K4/7P/8 w - - 0 1',
  'win',
  'b7b4 a5b4 h2h4 b4c5 h4h5 a6a5 h5h6 c5b5 h6h7 b5c5 h7h8q',
  "Your king can hold Black's pawn, and the black king is on the other side of the board from yours.",
)

// ───────────────────────── draw ─────────────────────────

trade(
  '8/5pk1/6r1/4KP2/8/8/6R1/8 w - - 0 1',
  'draw',
  'g2g6 f7g6 f5g6 g7g6',
  'Every pawn gets traded, and two bare kings are left.',
)
trade(
  '3kr1R1/8/3K4/3P4/6p1/8/8/8 w - - 0 1',
  'draw',
  'g8e8 d8e8 d6c7 g4g3 d5d6 g3g2 d6d7 e8f7 d7d8q g2g1q',
  'Both pawns run, and both queen.',
)
trade(
  '8/1r6/k3p3/2K5/1R6/8/8/8 w - - 0 1',
  'draw',
  'b4b7 a6b7 c5d4 b7c7 d4e5 c7d7 e5e4 d7d6 e4d4 e6e5 d4e4 d6e6 e4e3',
  'You are a pawn down, but your king gets in front of it and can hold.',
)
trade(
  '8/8/8/3krR2/8/4PK2/8/8 w - - 0 1',
  'draw',
  'f5e5 d5e5 e3e4 e5e6 f3f4 e6f6 e4e5 f6f7 f4f5 f7e7 f5e4 e7e6 e4d4',
  "The black king stands right in front of your pawn and faces your king each time. You can't get through.",
)
trade(
  '8/2kr1R2/5P2/8/1p6/8/5K2/8 w - - 0 1',
  'draw',
  'f7d7 c7d7 f2e3 d7e8 e3d3 b4b3 d3c3 e8f7 c3b3 f7f6',
  "Each king wins the other side's pawn, and nothing is left.",
)
trade(
  '8/6R1/7p/4K2P/6r1/6k1/8/8 w - - 0 1',
  'draw',
  'g7g4 g3g4 e5e4 g4h5 e4f4 h5h4 f4f3 h4h3 f3f4 h6h5 f4f3 h5h4 f3f2',
  "You lose your pawn, but Black's is on the edge, and your king gets back in front of it.",
)
trade(
  '8/8/5k2/3R2r1/1PKP3p/8/8/8 w - - 0 1',
  'draw',
  'd5g5 f6g5 b4b5 h4h3 b5b6 h3h2 b6b7 h2h1q b7b8q',
  'Both sides queen, one right after the other.',
)
trade(
  '6R1/8/6r1/5p1k/5K2/8/5P2/8 w - - 0 1',
  'draw',
  'g8g6 h5g6 f4e5 g6g5 f2f3 f5f4 e5e4 g5g6 e4f4 g6f6 f4g4 f6g6 g4h4',
  'You win a pawn, but then the black king faces yours and holds.',
)
trade(
  '8/8/1R1rk3/pK6/8/8/P7/8 w - - 0 1',
  'draw',
  'b6d6 e6d6 b5a5 d6c5 a2a4 c5c6 a5a6 c6c5 a6a5 c5c6 a5a6 c6c7 a6a7',
  'You win a pawn, but it is on the edge, and the black king locks yours in front of it.',
)
trade(
  '8/8/7p/6k1/3KRrP1/8/8/8 w - - 0 1',
  'draw',
  'e4f4 g5f4 d4d3 f4g4 d3e2 g4g3 e2f1 g3f3 f1g1 f3g3 g1h1 g3h3 h1g1',
  'You lose your pawn, but the one that is left is on the edge, and your king reaches the corner.',
)

// ───────────────────────── loss ─────────────────────────

trade(
  '8/8/8/1k3K2/r7/R5P1/p6P/8 w - - 0 1',
  'loss',
  'a3a4 b5a4 h2h4 a4b4 f5g6 b4c5 h4h5 a2a1q',
  "Black's pawn is one step from queening, and only your rook was holding it.",
)
trade(
  '8/8/8/8/1k6/pr3R1P/6PK/8 w - - 0 1',
  'loss',
  'f3b3 b4b3 h3h4 b3c4 h4h5 a3a2 h5h6 a2a1q',
  "You have two pawns, but Black's needs two steps and yours five.",
)
trade(
  '5k2/8/8/2Rp2P1/2r4K/7P/8/8 w - - 0 1',
  'loss',
  'c5c4 d5c4 h4g4 c4c3 h3h4 c3c2 g5g6 c2c1q',
  'Black takes back with the pawn, which then has a free road. Your king is too far away.',
)
trade(
  '8/8/6k1/7p/1KR3r1/1P6/2P5/8 w - - 0 1',
  'loss',
  'c4g4 h5g4 c2c4 g4g3 c4c5 g3g2 c5c6 g2g1q',
  'Black takes back with the pawn, which is then three steps from queening. Yours need five.',
)
trade(
  '5R2/8/8/6k1/5r2/KP3p2/P7/8 w - - 0 1',
  'loss',
  'f8f4 g5f4 b3b4 f3f2 a3b2 f4e4 b2b3 f2f1q',
  "Black's king walks its pawn home, and yours is on the other side of the board.",
)
trade(
  '8/R2r2K1/4k3/P4p2/8/8/8/8 w - - 0 1',
  'loss',
  'a7d7 e6d7 g7g6 f5f4 a5a6 d7c6 g6g5 f4f3 g5f4 f3f2 f4g4 f2f1q',
  "The black king can stop your pawn, but your king can't stop Black's.",
)
trade(
  '8/6k1/1K2R1r1/7p/8/P7/8/8 w - - 0 1',
  'loss',
  'e6g6 g7g6 b6c5 h5h4 c5d4 h4h3 d4e5 h3h2 e5d4 g6f7 a3a4 h2h1q',
  "Black's pawn needs four steps and yours five, and your king is too far away to help.",
)
trade(
  '8/8/8/P7/8/7p/6k1/4KRr1 w - - 0 1',
  'loss',
  'f1g1 g2g1 a5a6 h3h2 a6a7 h2h1q',
  'Black queens first, and from that corner the new queen guards the square your pawn needs.',
)
trade(
  '8/5k2/p7/1r4RK/6P1/8/8/8 w - - 0 1',
  'loss',
  'g5b5 a6b5 h5h4 b5b4 h4g3 f7e6 g3f2 b4b3 f2f1 b3b2 f1f2 b2b1q',
  "The black king is close enough to stop your pawn, and yours is too far from Black's.",
)
trade(
  '8/8/4KR1r/6k1/4P1p1/8/8/8 w - - 0 1',
  'loss',
  'f6h6 g5h6 e4e5 g4g3 e6d7 g3g2 d7d6 h6g7 e5e6 g2g1q',
  "Black's pawn needs three steps and yours four, and your own king stands in its way.",
)
