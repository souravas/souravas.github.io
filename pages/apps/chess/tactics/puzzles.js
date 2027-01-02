/* The puzzles of /chess/tactics, for chapters 5, 7 and 14 of "How to Win at
Chess" and chapters 5 and 6 of its sequel, "Next Level" (Levy Rozman). The
positions are not from the books. They come from the Lichess puzzle database
(https://database.lichess.org/#puzzles), free to reuse under CC0. The page reads
this file as it is.

Each theme has a picture (`target`, with `marks` and `arrows` on it), a line for
the list (`tag`) and what to look for (`look`). A puzzle under it has its Lichess
ID, its rating, a position, the moves and a sentence on why the solution works.
The first move is the opponent's. Yours comes after it. Changed words need
nothing else. After adding or changing puzzles, run tools/build.js (see CLAUDE.md).

A defensive move is made with `defend`, which also has the move that the other side
threatened, shown once the puzzle is solved. In the mixed set the last entry names
the theme, shown then too. */
export const THEMES = []
const theme = o => THEMES.push({ marks: [], arrows: [], ...o, lines: [] })
const puzzle = (id, rating, fen, moves, why, kind) => {
  const { lines } = THEMES.at(-1)
  lines.push({ id, name: `Puzzle ${lines.length + 1}`, rating, fen, moves: moves.split(' '), why, kind })
}

// The same for a defensive move, with what the other side threatened as its own move
const defend = (id, rating, fen, moves, threat, why, kind) => {
  puzzle(id, rating, fen, moves, why, kind)
  THEMES.at(-1).lines.at(-1).threat = threat
}

// ───────────────────────── Checkmates ─────────────────────────

theme({
  id: 'backRankMate',
  group: 'mates',
  name: 'Back-rank mate',
  tag: 'A rook or queen checks along the last row, and the king is shut in by its own pawns.',
  look: 'Is the king still behind its own pawns? Then look for a way to get a rook or queen onto its back row. Count what guards that row, and attack it once more than that.',
  target: '3R2k1/5ppp/8/8/8/8/8/6K1 b - - 0 1',
  marks: ['g8', 'd8'],
  arrows: [['d1', 'd8']],
})
puzzle(
  'RQgJV',
  639,
  'r4rk1/6pp/pp5q/2p5/P1Q2R2/8/1P4P1/5RK1 b - - 5 28',
  'g8h8 f4f8 a8f8 f1f8',
  "First the rook takes the rook with check. The rook has to take it. Then the rook checks along the back row, and the king's own pawns shut it in.",
)
puzzle(
  'XXRB9',
  684,
  '2kr1bnr/1ppq2pp/2n1bp2/1P1pp3/3P4/2N1P1B1/1PP2PPP/R2QK1NR b KQ - 0 10',
  'c6b4 a1a8',
  'The rook checks along the back row, and the king is shut in by its own pawns.',
)
puzzle(
  'cJhLi',
  734,
  'r7/3RP3/6pk/1p5p/2p5/2P5/5PPP/6K1 w - - 0 46',
  'd7d8 a8a1 d8d1 a1d1',
  "First the rook gives check. The rook steps in between. Then the rook checks along the back row, and the king's own pawns shut it in.",
)
puzzle(
  '0NTOl',
  751,
  '4r1k1/4rq1p/p1p3pQ/1bPp4/1P3p2/2P4P/3R1PPB/R5K1 w - - 0 31',
  'h6f4 e7e1 a1e1 e8e1',
  "First the rook gives check. The rook has to take it. Then the rook checks along the back row, and the king's own pawns shut it in.",
)
puzzle(
  'gf9Wp',
  792,
  '4r3/1p5k/p6p/2PQRn2/2P5/5N2/5PPP/2q3K1 w - - 1 32',
  'f3e1 c1e1 e5e1 e8e1',
  "First the queen takes the knight with check. The rook has to take it. Then the rook checks along the back row, and the king's own pawns shut it in.",
)
puzzle(
  'LANFh',
  857,
  'rn3k1r/p1q1ppbp/4b1p1/2pnP3/1pB2B2/1N3P2/PPPQ2PP/1K1R2NR b - - 8 15',
  'd5f4 d2d8 c7d8 d1d8',
  "First the queen gives check. The queen has to take it. Then the rook checks along the back row, and the king's own pawns shut it in.",
)
puzzle(
  'A1oZG',
  879,
  'r1b2rk1/1pb2ppp/p1n3q1/2B5/1P6/P4N2/5PPP/RN1QR1K1 b - - 0 17',
  'f8d8 d1d8 c6d8 e1e8',
  "First the queen takes the rook with check. The knight takes it. Then the rook checks along the back row, and the king's own pawns shut it in.",
)
puzzle(
  '2oqW0',
  923,
  '5r2/pQR2ppk/3p4/8/8/8/4q1PP/5R1K w - - 2 28',
  'c7f7 e2f1 f7f1 f8f1',
  "First the queen takes the rook with check. The rook has to take it. Then the rook checks along the back row, and the king's own pawns shut it in.",
)
puzzle(
  'PsYcB',
  940,
  '1k2N3/1b1Q4/p6p/1p1pP3/2p5/q1P5/2PB1rPP/2R4K w - - 0 26',
  'd2e3 a3c1 e3c1 f2f1',
  "First the queen takes the rook with check. The bishop has to take it. Then the rook checks along the back row, and the king's own pawns shut it in.",
)
puzzle(
  'qYguA',
  974,
  'r1b3k1/1p1q2pp/pB1p2p1/3Np3/4P3/6PB/PPP4P/5RK1 b - - 2 19',
  'd7h3 d5e7 g8h8 f1f8',
  "First the knight gives check. The king has only one square. Then the rook checks along the back row, and the king's own pawns shut it in.",
)
puzzle(
  '5QmzH',
  1014,
  '7k/6pp/8/pQ6/5n1q/7R/P4PPK/3r4 b - - 1 34',
  'f4h3 b5e8',
  'The queen checks along the back row, and the king is shut in by its own pawns.',
)
puzzle(
  'aoJ5P',
  1088,
  '8/2R5/1p1kb2p/6p1/4q3/2Q5/PP3PPP/6K1 w - - 12 32',
  'c7a7 e4b1 c3c1 b1c1',
  "First the queen gives check. The queen steps in between. Then the queen checks along the back row, and the king's own pawns shut it in.",
)
puzzle(
  'i1HDP',
  1138,
  '2r3k1/1p4pp/5p1q/8/4p1Q1/BP4PP/P4P1K/5b2 b - - 2 33',
  'c8c2 g4e6 g8h8 e6e8',
  "First the queen gives check. The king has only one square. Then the queen checks along the back row, and the king's own pawns shut it in.",
)
puzzle(
  'GGN2D',
  1161,
  'r1bq1rk1/1np2ppp/p1N2b2/1p1P1n2/1P2Q3/P7/B4PPP/RNB1R1K1 b - - 6 19',
  'f8e8 e4e8 d8e8 e1e8',
  "First the queen takes the rook with check. The queen has to take it. Then the rook checks along the back row, and the king's own pawns shut it in.",
)
puzzle(
  'Q9tLj',
  1208,
  '5r2/5pkp/3R1Npb/qp2p3/4P3/1P3Q2/1P3PPP/2rR2K1 w - - 1 24',
  'f6g4 a5e1 d1e1 c1e1',
  "First the queen gives check. The rook has to take it. Then the rook checks along the back row, and the king's own pawns shut it in.",
)
puzzle(
  '64qEg',
  1245,
  '2k1r3/ppp2ppp/2n5/1B6/8/2qb4/PR1B1PPP/2Q2K1R w - - 3 17',
  'f1g1 c3c1 d2c1 e8e1',
  "First the queen takes the queen with check. The bishop takes it. Then the rook checks along the back row, and the king's own pawns shut it in.",
)
puzzle(
  'e7m0X',
  1293,
  '4r1k1/5pp1/8/8/6n1/4B1Q1/P1r2PPP/b5K1 w - - 0 24',
  'g3g4 c2c1 e3c1 e8e1',
  "First the rook gives check. The bishop takes it. Then the rook checks along the back row, and the king's own pawns shut it in.",
)
puzzle(
  'KLvXc',
  1321,
  '1R3rk1/q1P2ppp/8/3Q4/8/5P1P/5P2/6K1 b - - 2 31',
  'f8b8 d5d8 b8d8 c7d8q',
  "First the queen gives check. The rook has to take it. Then the new queen checks along the back row, and the king's own pawns shut it in.",
)
puzzle(
  '0VwT4',
  1367,
  '4brk1/7p/p2Qp1p1/3p4/3q4/7R/PPP1B1PP/6K1 w - - 1 29',
  'g1h1 d4d1 e2d1 f8f1',
  "First the queen gives check. The bishop takes it. Then the rook checks along the back row, and the king's own pawns shut it in.",
)
puzzle(
  'CA1J9',
  1411,
  'rnb2k1r/pp1p1ppp/5b2/8/2q2P2/2B5/PP4PP/RN1QR1K1 b - - 0 13',
  'f6c3 d1d6 f8g8 e1e8',
  "First the queen gives check. The king has only one square. Then the rook checks along the back row, and the king's own pawns shut it in.",
)

theme({
  id: 'smotheredMate',
  group: 'mates',
  name: 'Smothered mate',
  tag: 'A knight checks a king that is boxed in by its own pieces.',
  look: "Is the king crowded by its own pieces? Nothing can block a knight, so look for a square where it checks and can't be taken. Often a sacrifice fills the last free square first.",
  target: '6rk/5Npp/8/8/8/8/8/6K1 b - - 0 1',
  marks: ['h8', 'f7'],
  arrows: [],
})
puzzle(
  'yvjq5',
  710,
  '2rr2Qk/6pp/6n1/p1qB2N1/3p4/1P4P1/P4P1P/5RK1 b - - 2 28',
  'd8g8 g5f7',
  'The knight jumps in with check, and the king is boxed in by its own pieces.',
)
puzzle(
  'RIYGi',
  776,
  'r1bqkb1r/pp1pnppp/2n1p3/1Np1P3/8/5N2/PPPP1PPP/R1BQKB1R b KQkq - 2 5',
  'a7a6 b5d6',
  'The knight jumps in with check, and the king is boxed in by its own pieces.',
)
puzzle(
  'RK65Z',
  782,
  '1Qb1kb1r/3ppppp/8/1N2P3/1p6/5Nn1/PP3PPP/R4qKR w k - 6 17',
  'a1f1 g3e2',
  'The knight jumps in with check, and the king is boxed in by its own pieces.',
)
puzzle(
  'P2fUb',
  820,
  'r1b2kr1/pp3p2/4p2p/2P5/5Qn1/P7/1P3PBq/R5RK w - - 0 31',
  'f4h2 g4f2',
  'The knight jumps in with check, and the king is boxed in by its own pieces.',
)
puzzle(
  'yqurd',
  878,
  '6rk/pp4pp/8/4N3/3Q4/1q1P3P/1P1K4/8 b - - 2 43',
  'b3b5 e5f7',
  'The knight jumps in with check, and the king is boxed in by its own pieces.',
)
puzzle(
  'odUP9',
  899,
  '2r3k1/pp2b1pp/1q6/8/2P3n1/3P1N2/PP3PPP/R1B1Q1K1 w - - 1 22',
  'e1e7 b6f2 g1h1 f2f1 f3g1 g4f2',
  'First the queen takes the pawn with check. The king has only one square. Then the queen checks again, and the knight has to step in between. Now the knight mates a king that is boxed in by its own pieces.',
)
puzzle(
  'SccKt',
  953,
  '4Rr1k/pp4pp/7n/2p2pNQ/6n1/1P1P2q1/P1P5/5R1K b - - 0 25',
  'f8e8 h5e8 h6g8 g5f7',
  'First the queen takes the rook with check. The knight steps in between. Then the knight jumps in with check, and the king is boxed in by its own pieces.',
)
puzzle(
  'qwZs6',
  968,
  '3n1k2/p5pp/1p6/8/2N2n2/1QP5/P3qPPP/6KR w - - 0 22',
  'c4e3 e2e1 e3f1 f4e2',
  'First the queen gives check. The knight steps in between. Then the knight jumps in with check, and the king is boxed in by its own pieces.',
)
puzzle(
  'YPGC5',
  999,
  'rn3rk1/p1p2Bpp/2b2n2/6N1/3q1b2/1QN5/PPP3PP/R3K2R b KQ - 0 15',
  'f8f7 b3f7 g8h8 f7f8 f6g8 g5f7',
  'First the queen takes the rook with check. The king has only one square. Then the queen checks again, and the knight has to step in between. Now the knight mates a king that is boxed in by its own pieces.',
)
puzzle(
  '6jDe0',
  1053,
  'r4rk1/pp3qb1/3p2p1/4p3/3BQNn1/2P5/PP4PP/R4R1K w - - 0 28',
  'f4g6 f7f1 a1f1 f8f1 d4g1 g4f2',
  'First the queen takes the rook with check. The rook takes it. Then the rook checks again, and the bishop has to step in between. Now the knight mates a king that is boxed in by its own pieces.',
)
puzzle(
  'nTAi8',
  1079,
  'r1b2rk1/ppp2ppp/4p3/q2n4/1n1P4/2N2N2/1PPBQPPP/2KR1B1R w - - 0 11',
  'e2b5 a5a1 c3b1 b4a2',
  'First the queen gives check. The knight steps in between. Then the knight jumps in with check, and the king is boxed in by its own pieces.',
)
puzzle(
  'j8HdX',
  1085,
  '1k1r3r/1ppqb3/n3p3/1N1p1p2/P4Ppp/2PP2P1/1P1BPQKP/R4R2 b - - 1 20',
  'h4g3 f2a7 b8c8 a7a8 a6b8 b5a7',
  'First the queen gives check. The king has only one square. Then the queen checks again, and the knight has to step in between. Now the knight mates a king that is boxed in by its own pieces.',
)
puzzle(
  'towMs',
  1136,
  'r2qk3/1b1p2b1/p3ppp1/r7/1n2PB1P/2N2P2/1PPQ4/2KR1B1R w q - 2 18',
  'f4d6 a5a1 c3b1 b4a2',
  'First the rook gives check. The knight steps in between. Then the knight jumps in with check, and the king is boxed in by its own pieces.',
)
puzzle(
  'DjYv2',
  1198,
  '6k1/1p3ppp/2p2n2/4N3/3P1q2/1Q5P/6P1/7K b - - 3 27',
  'f4d4 b3f7 g8h8 f7f8 f6g8 e5f7',
  'First the queen takes the pawn with check. The king has only one square. Then the queen checks again, and the knight has to step in between. Now the knight mates a king that is boxed in by its own pieces.',
)
puzzle(
  'mFZ2B',
  1217,
  'r1bqr2k/pppppQbp/2n2np1/6N1/8/1B1P4/PPP2PPP/R1B2RK1 b - - 2 12',
  'c6a5 f7g8 f6g8 g5f7',
  'First the queen gives check. The knight takes it. Then the knight jumps in with check, and the king is boxed in by its own pieces.',
)
puzzle(
  'kYWqE',
  1244,
  '6rk/1b2Q1pp/5N2/5P2/p2p4/7n/P4qPP/5RRK w - - 5 40',
  'e7b7 f2g1 f1g1 h3f2',
  'First the queen takes the rook with check. The rook has to take it. Then the knight jumps in with check, and the king is boxed in by its own pieces.',
)
puzzle(
  'HhLwZ',
  1305,
  '7k/7p/Q7/8/3q4/8/PP3nPP/5R1K w - - 2 34',
  'h1g1 f2h3 g1h1 d4g1 f1g1 h3f2',
  'First the knight gives check. The king has only one square. Then the queen gives itself up right next to the king, and the rook that takes it blocks the last way out. Now the knight mates a king that is boxed in by its own pieces.',
)
puzzle(
  'OI84p',
  1312,
  'rnbqr2k/pp3Qpp/2pp4/4p1N1/2B1P3/2N3nP/PPPP2P1/R1B1K3 b Q - 2 13',
  'b8d7 f7g8 e8g8 g5f7',
  'First the queen gives check. The rook has to take it. Then the knight jumps in with check, and the king is boxed in by its own pieces.',
)
puzzle(
  'B4ZTM',
  1355,
  '5rk1/1q4b1/p2p2pp/2pPp3/N1P1n1b1/1P2B3/4Q1PP/R1N4K w - - 2 29',
  'e2g4 f8f1 e3g1 e4f2',
  'First the rook gives check. The bishop steps in between. Then the knight jumps in with check, and the king is boxed in by its own pieces.',
)
puzzle(
  'XqLHu',
  1401,
  '1r4rk/p5pb/2p2nq1/2P3N1/4BP2/P1P4Q/1P3P1P/R5K1 b - - 6 28',
  'f6e4 h3h7 g6h7 g5f7',
  'First the queen takes the bishop with check. The queen has to take it. Then the knight jumps in with check, and the king is boxed in by its own pieces.',
)

theme({
  id: 'mateIn1',
  group: 'mates',
  name: 'Mate in one',
  tag: 'The mate is on the board right now. Find it.',
  look: "Go through every check. Can the king step away? Can something block it, or take the piece? If all three answers are no, it's mate.",
  target: '5rk1/5pQp/5P2/8/8/8/8/6K1 b - - 0 1',
  marks: ['g8', 'g7'],
  arrows: [],
})
puzzle(
  'yd6eW',
  602,
  '3r2k1/pb4p1/4pr1p/1B1qNp1n/3P3P/P7/3Q1PP1/2R1R1K1 w - - 7 26',
  'b5c4 d5g2',
  'The queen lands right next to the king, and your bishop protects it.',
)
puzzle(
  'frxdM',
  653,
  'r4b1r/R4Pp1/kp6/n6p/2P1p1N1/4B3/P4PPP/1R4K1 b - - 0 22',
  'a8a7 b1b6',
  'The rook lands right next to the king, and your bishop protects it.',
)
puzzle(
  'g2jQG',
  696,
  'r4rk1/ppp2ppp/2nq4/8/4P1n1/2NP4/PPP1N1PP/R2Q1RK1 w - - 5 13',
  'd1e1 d6h2',
  'The queen lands right next to the king, and your knight protects it.',
)
puzzle(
  'fcCiC',
  697,
  '8/8/1R4pk/4KP1p/7r/8/8/8 b - - 1 57',
  'h6g5 b6g6',
  'The rook lands right next to the king, and your pawn protects it, while your king covers the way out.',
)
puzzle(
  '8NsrL',
  771,
  'rn1qk2r/1pp1n1p1/3p3p/p1bPp3/2P1P3/3B1pPb/PP3P1P/RNBQ1RNK w kq - 2 11',
  'f1e1 h3g2',
  'The bishop lands right next to the king, and your pawn protects it.',
)
puzzle(
  'tZrEm',
  821,
  '5rk1/pp6/2pq2n1/3p1pPQ/3P1P2/6P1/PPP3K1/4R3 b - - 0 26',
  'g8f7 h5h7',
  "The queen gives check, and your pawn and your rook cover the king's way out.",
)
puzzle(
  'zG7G6',
  862,
  'r1bq1r1k/pp2np1n/2pp1P1Q/2b1p3/2B1P3/2NP1N2/PPP3PP/R4R1K b - - 0 14',
  'e7g8 h6g7',
  'The queen lands right next to the king, and your pawn protects it.',
)
puzzle(
  '5XnPN',
  904,
  '1k6/7p/6p1/1N1r2K1/5P1P/6P1/Rb6/8 w - - 1 49',
  'g5h6 d5h5',
  'The rook lands right next to the king, and your pawn protects it, while your bishop covers the way out.',
)
puzzle(
  'QMva9',
  915,
  '6r1/8/5k2/4N2K/5PP1/8/8/8 w - - 3 55',
  'e5f3 g8h8',
  "The rook gives check, and your king covers the king's way out.",
)
puzzle(
  'COr8l',
  962,
  '8/p6p/6bk/1p5p/4PQ2/2KR4/2P5/6q1 b - - 3 33',
  'g1g5 f4f8',
  "The queen gives check, and the king's own pieces stand in its way.",
)
puzzle(
  'H3Jff',
  1005,
  '8/8/7Q/3q1p2/5k2/8/4K3/8 b - - 5 74',
  'f4e4 h6e3',
  'The queen lands right next to the king, and your king protects it.',
)
puzzle(
  'WSjXa',
  1044,
  'r1b1r1k1/ppp3bp/3p2p1/4q3/2P1n2P/3p2P1/PP1NR3/RN1QKB2 w Q - 0 17',
  'e2e4 e5g3',
  "The queen gives check, and your pawn covers the king's way out.",
)
puzzle(
  '1ZpcX',
  1099,
  '3r4/1pp2k1p/p4n1Q/5p2/3q1P2/P7/6RP/4R2K b - - 3 41',
  'd4d5 h6g7',
  'The queen lands right next to the king, and your rook protects it.',
)
puzzle(
  'dMDfg',
  1164,
  'r1bBk2r/ppp2pp1/3p3p/2b1p3/2P1n3/3P1n1P/PP2NPP1/R2QKBNR w KQkq - 1 10',
  'g1f3 c5f2',
  'The bishop lands right next to the king, and your knight protects it.',
)
puzzle(
  '1xw1T',
  1165,
  '1k5r/1p3ppp/p3qb2/2Q1p3/1P4b1/P3BN2/5PPP/2R3K1 b - - 3 25',
  'h8c8 c5a7',
  'The queen lands right next to the king, and your bishop protects it, while your rook covers the way out.',
)
puzzle(
  'JdWoL',
  1206,
  '5R2/8/6B1/5n2/8/5pk1/7r/5K2 w - - 8 60',
  'f8f5 h2h1',
  "The rook gives check, and your king and your pawn cover the king's way out.",
)
puzzle(
  'Ol4Dx',
  1296,
  '8/R7/5pk1/7R/3b4/5nP1/2r2P2/5K2 w - - 1 44',
  'a7h7 c2f2',
  'The rook lands right next to the king, and your bishop protects it, while your knight covers the way out.',
)
puzzle(
  'vMzMA',
  1339,
  'R7/1r2kr1p/3b4/3q1pB1/3P4/7P/P1Q2PP1/6K1 b - - 6 33',
  'e7d7 c2c8',
  'The queen lands right next to the king, and your rook protects it, while your bishop covers the way out.',
)
puzzle(
  'BtwgY',
  1356,
  'r1bq1b1r/pppk1Q1p/2np1p2/3Np3/2B1P3/P7/1PP2PPP/R3K1NR b KQ - 3 11',
  'f8e7 d5f6',
  "The knight gives check, and your bishop covers the king's way out.",
)
puzzle(
  '2VcD2',
  1420,
  '6k1/p4p1p/1p2p1p1/6QP/2P1r3/1P1r1KR1/P1R3P1/6q1 w - - 2 27',
  'f3e4 g1d4',
  'The queen lands right next to the king, and your rook protects it, while your pawn covers the way out.',
)

theme({
  id: 'mateIn2',
  group: 'mates',
  name: 'Mate in two',
  tag: 'One forcing move first, then the mate.',
  look: 'Begin with the checks that leave the fewest answers, even when they give up a piece. After each answer, look for the mate again.',
  target: '1r4k1/5ppp/8/8/8/8/3R4/3R2K1 w - - 0 1',
  marks: ['g8'],
  arrows: [['d2', 'd8']],
})
puzzle(
  '8otry',
  627,
  'r4b1r/p1RR3p/kp3p2/1P2p1p1/2P5/P3P3/6PP/2K5 b - - 0 22',
  'a6a5 c7a7 a8a7 d7a7',
  "First the rook takes the pawn with check. The rook has to take it. Then the rook gives check, and your pawn covers the king's way out.",
)
puzzle(
  'vCaCU',
  664,
  '5R2/1pr5/p7/4N1pk/1Pb1p3/P4P2/5P2/4K3 b - - 1 49',
  'e4f3 f8h8 c7h7 h8h7',
  "First the rook gives check. The rook steps in between. Then the rook gives check, and your knight covers the king's way out.",
)
puzzle(
  'xjcSF',
  691,
  '8/8/4B3/6PK/2P2k2/8/8/2r5 w - - 1 71',
  'g5g6 c1h1 e6h3 h1h3',
  "First the rook gives check. The bishop steps in between. Then the rook gives check, and your king covers the king's way out.",
)
puzzle(
  'In3vh',
  744,
  'r4rk1/pp3ppp/8/2bpn3/6b1/1P2P3/PB3PPP/R3KB1R w KQ - 0 13',
  'b2e5 c5b4 e5c3 b4c3',
  "First the bishop gives check. The bishop steps in between. Then the bishop gives check, and your bishop covers the king's way out.",
)
puzzle(
  'RejBm',
  777,
  'r2q1rk1/pp2npp1/3p1n1p/3P4/1bP1N1b1/3Q1N2/PPB2PPP/R1B1R1K1 b - - 0 14',
  'b4e1 e4f6 g7f6 d3h7',
  'First the knight takes the knight with check. The pawn takes it. Then the queen lands right next to the king, and your bishop protects it.',
)
puzzle(
  'qgE65',
  839,
  'r4r1k/ppP3pp/2n1R3/8/2Bp4/1Qb2qP1/P4P1P/1RB3K1 w - - 2 19',
  'c4d5 f3f2 g1h1 f2f1',
  "First the queen takes the pawn with check. The king has only one square. Then the queen gives check, and the king's own pieces stand in its way.",
)
puzzle(
  'Pi7Jy',
  887,
  'R7/6pk/7p/3Np3/P5P1/5PKP/6r1/4n3 w - - 1 43',
  'g3h4 e1f3 h4h5 g7g6',
  'First the knight takes the pawn with check. The king has only one square. Then the pawn lands right next to the king, and your king protects it, while your knight covers the way out.',
)
puzzle(
  'XEUcU',
  895,
  '6k1/4Qpp1/1P2p2p/p7/P2q4/7P/3r1PP1/2R3K1 w - - 5 32',
  'b6b7 d4f2 g1h2 f2g2',
  'First the queen takes the pawn with check. The king runs. Then the queen lands right next to the king, and your rook protects it.',
)
puzzle(
  'bchVE',
  963,
  'r1bqk1nr/pp1pp1bp/2n2p2/2p1P1N1/2BP4/8/PPP2PPP/RNBQK2R b KQkq - 0 6',
  'f6g5 d1h5 e8f8 h5f7',
  'First the queen gives check. The king has only one square. Then the queen lands right next to the king, and your bishop protects it.',
)
puzzle(
  'tepX0',
  965,
  'r5r1/ppq2pkn/3p2p1/2pPpN2/4P3/2P4R/PP3PPP/R1Q3K1 b - - 1 20',
  'g6f5 c1h6 g7h8 h6h7',
  'First the queen gives check. The king has only one square. Then the queen lands right next to the king, and your rook protects it.',
)
puzzle(
  'gZDbR',
  1004,
  '8/P7/8/8/8/8/1P3kpK/8 w - - 1 58',
  'a7a8q g2g1q h2h3 g1g3',
  'First the pawn queens with check. The king has only one square. Then the queen lands right next to the king, and your king protects it.',
)
puzzle(
  'a20pS',
  1056,
  '3k4/1p4p1/2nQPbp1/5r1p/8/4K3/8/8 b - - 19 61',
  'd8e8 d6d7 e8f8 d7f7',
  'First the queen gives check. The king has only one square. Then the queen lands right next to the king, and your pawn protects it.',
)
puzzle(
  'cgozN',
  1111,
  '7k/2r3p1/p4p2/4pN2/P3P1K1/6P1/Q2R4/5r1q b - - 2 41',
  'g7g6 d2d8 h8h7 a2g8',
  'First the rook gives check. The king has only one square. Then the queen lands right next to the king, and your rook protects it, while your knight covers the way out.',
)
puzzle(
  'sm7EE',
  1121,
  'r2qkbnr/2pb3p/p2p1pN1/1p3P1Q/4P3/1nN5/PPPP2PP/R1B1K2R b KQkq - 0 11',
  'h7g6 h5g6 e8e7 c3d5',
  "First the queen takes the pawn with check. The king has only one square. Then the knight gives check, and your pawn and your queen cover the king's way out.",
)
puzzle(
  'qtMCu',
  1178,
  '6k1/7p/2p1r3/2P3P1/p1P1Q3/3p3q/P2R3P/6K1 w - - 0 41',
  'e4g2 e6e1 g1f2 h3e3',
  'First the rook gives check. The king runs. Then the queen lands right next to the king, and your rook protects it.',
)
puzzle(
  'ZztCo',
  1244,
  '1r4k1/p1p1bppp/b2p4/6P1/n2NPP1P/2B5/1N1Q3R/q1KR4 w - - 10 27',
  'c1c2 b8b2 c3b2 a1b2',
  'First the rook takes the knight with check. The bishop has to take it. Then the queen lands right next to the king, and your knight protects it, while your bishop covers the way out.',
)
puzzle(
  'AKLn2',
  1304,
  '8/R6k/7P/5K2/6P1/4r3/5p2/8 b - - 2 51',
  'h7h6 g4g5 h6h5 a7h7',
  "First the pawn gives check. The king has only one square. Then the rook gives check, and your king covers the king's way out.",
)
puzzle(
  'HnjTy',
  1316,
  '2q3k1/7p/4RQp1/2PpP1K1/3r3P/8/6P1/8 w - - 0 45',
  'e6e7 c8g4 g5h6 g4h5',
  'First the queen gives check. The king has only one square. Then the queen lands right next to the king, and your pawn protects it, while your king covers the way out.',
)
puzzle(
  '4UfGF',
  1335,
  '8/8/6r1/5rk1/3Q4/7K/8/8 b - - 0 56',
  'g5h6 d4h8 h6g5 h8h4',
  'First the queen gives check. The king has only one square. Then the queen lands right next to the king, and your king protects it.',
)
puzzle(
  'OYQU7',
  1387,
  'r6N/ppp1k1pp/3p4/2b1p3/4nqb1/1B3P2/PPPPn1PP/RNB1QR1K w - - 1 13',
  'f3e4 e2g3 h2g3 f4h6',
  "First the knight gives check. The pawn takes it. Then the queen gives check, and your bishop covers the king's way out.",
)

// ───────────────────────── Basic tactics ─────────────────────────

theme({
  id: 'hangingPiece',
  group: 'basic',
  name: 'Loose pieces',
  tag: 'Something has no protection. Take it.',
  look: 'Before anything else, look at every enemy piece and ask what protects it. Their last move often leaves something behind.',
  target: '6k1/5ppp/8/3n4/8/8/3R4/6K1 w - - 0 1',
  marks: ['d5'],
  arrows: [['d2', 'd5']],
})
puzzle(
  'mDxnD',
  711,
  '3br3/1p3pkp/pnr3p1/n1p5/P3P1N1/2P1BP2/4B1PP/1R1R2K1 w - - 8 26',
  'e3c5 c6c5 d1d8 e8d8',
  'The bishop just moved to a square that nothing protects. Take it.',
)
puzzle(
  'LfQzN',
  790,
  '2rr3k/1p2q1pp/p7/4pb2/2BN4/7P/PP1Q1PP1/4RRK1 b - - 0 22',
  'c8c4 d4f5 d8d2 f5e7',
  'Nothing protects the bishop. Your knight takes it for free.',
)
puzzle(
  'L6hTv',
  825,
  'r2q1rk1/ppp1ppbp/3p2pB/5b2/2PPN3/5N1P/nP1QPPP1/1K1R1B1R b - - 1 11',
  'f5e4 b1a2 g7h6 d2h6',
  'Nothing protects the knight. Your king takes it for free.',
)
puzzle(
  'TI9MI',
  854,
  '1R6/1P3p1k/8/6p1/7p/7P/1r4P1/6K1 w - - 0 37',
  'b8h8 h7h8 b7b8q b2b8',
  'The rook just moved to a square that nothing protects. Take it.',
)
puzzle(
  '8oWde',
  892,
  '4K3/1Bk5/P7/8/8/8/7p/8 w - - 0 67',
  'a6a7 c7b7 a7a8q b7a8',
  'Nothing protects the bishop. Your king takes it for free.',
)
puzzle(
  'Rtjif',
  922,
  '3r2k1/pp2Rn2/5r1p/4B1p1/4K3/P4PP1/1P5P/8 b - - 1 40',
  'g8f8 e5f6 f7d6 e4e5',
  'Nothing protects the rook. Your bishop takes it for free.',
)
puzzle(
  'hQ1Gm',
  954,
  '2b2k2/1N6/B6P/P2Pp3/1b2P3/8/6P1/6K1 w - - 1 39',
  'b7c5 b4c5 g1h2 c8a6',
  'The knight just moved to a square that nothing protects. Take it.',
)
puzzle(
  'vYgCN',
  959,
  'R3n1k1/rb3pp1/p1R4p/1p1p4/3q4/P3P1B1/1P2BPPP/6K1 b - - 0 24',
  'd4b2 a8e8 g8h7 e2d3',
  'Nothing protects the knight. Your rook takes it for free.',
)
puzzle(
  '5D1WZ',
  1025,
  '8/1p3kpp/4pp2/2Np4/2nPP1P1/7P/1rn2P2/R3R1K1 w - - 1 30',
  'e1e2 c2a1 e2b2 c4b2',
  'Nothing protects the rook. Your knight takes it for free.',
)
puzzle(
  'IrgYE',
  1038,
  '8/3R1K2/2k1P3/8/8/8/8/4r3 w - - 15 70',
  'e6e7 c6d7 e7e8b e1e8',
  'Nothing protects the rook. Your king takes it for free.',
)
puzzle(
  'Ma3Sh',
  1103,
  'rn2kb1r/pbpq1ppp/1p1ppn2/4N3/2P5/2N3P1/PP1PPPBP/R1BQ1RK1 b kq - 4 7',
  'd6e5 g2b7 c7c6 b7a8',
  'Nothing protects the bishop. Your bishop takes it for free.',
)
puzzle(
  'eJtv3',
  1122,
  '8/8/3n4/5N1p/4pK1P/8/4kP2/8 b - - 1 58',
  'e2f2 f5d6 e4e3 d6e4',
  'Nothing protects the knight. Your knight takes it for free.',
)
puzzle(
  'k6fCE',
  1170,
  '7k/1bp1r1pp/pn3b2/1p3p2/3N4/P7/1P2QPPP/R1B3K1 w - - 3 26',
  'f2f3 f6d4 g1f1 e7e2',
  'Nothing protects the knight. Your bishop takes it for free.',
)
puzzle(
  'EJnww',
  1178,
  'r1bqk2r/p1pp1ppp/1pn5/8/1b1Pn3/2N5/PP1BQPPP/R3KBNR b KQkq - 1 8',
  'b4c3 e2e4 d8e7 e4e7',
  'Nothing protects the knight. Your queen takes it for free.',
)
puzzle(
  'yeNOQ',
  1203,
  '8/8/8/4kp2/6Q1/1K6/8/8 w - - 0 58',
  'b3c4 f5g4 c4d3 e5f4',
  'Nothing protects the queen. Your pawn takes it for free.',
)
puzzle(
  'oakRB',
  1256,
  'rnb2k2/4rppB/p3p3/1p1R4/1P3q2/P6Q/2P3P1/1K5R b - - 0 25',
  'e6d5 h3c8 e7e8 c8c5',
  'Nothing protects the bishop. Your queen takes it for free.',
)
puzzle(
  'gzgah',
  1267,
  'r6r/pp1knppp/1q1N4/3p4/3p1P2/4B2P/PPP1Q1P1/R4RK1 w - - 0 16',
  'e3d4 b6d4 g1h1 d7d6',
  'Nothing protects the bishop, and it is the best of the loose pieces, so you take it.',
)
puzzle(
  'NKAMv',
  1347,
  '5k2/8/1P2K3/2P5/8/5bR1/1r4p1/8 b - - 3 54',
  'b2b5 g3f3 f8g7 f3g3',
  'Nothing protects the bishop. Your rook takes it for free.',
)
puzzle(
  'I5tIM',
  1376,
  '6r1/ppk4p/6p1/8/2Q5/3rp2P/PPn3P1/2b4K b - - 1 30',
  'c7b8 c4g8 b8c7 g8c4',
  'Nothing protects the rook, and it is the best of the loose pieces, so you take it.',
)
puzzle(
  'LYvvu',
  1385,
  '8/2kr1Q2/1pp3Pp/p3n3/2P5/4P3/PP6/5K2 w - - 2 43',
  'f7d7 e5d7 g6g7 d7f6',
  'The queen just moved to a square that nothing protects. Take it.',
)

theme({
  id: 'fork',
  group: 'basic',
  name: 'Fork',
  tag: 'One piece attacks two things at once.',
  look: 'Look for a square from which one piece attacks two things. Knights and queens are best at it. If one of the two is the king, even better, because a check has to be answered first.',
  target: 'r3k3/2N5/8/8/8/8/8/4K3 b - - 0 1',
  marks: ['a8', 'e8'],
  arrows: [
    ['c7', 'a8'],
    ['c7', 'e8'],
  ],
})
puzzle(
  'Md9P3',
  654,
  '8/8/3k4/1KpP4/2P1n1B1/8/8/8 w - - 2 70',
  'g4e2 e4c3 b5a5 c3e2',
  'Your knight attacks the king and the bishop at once. The king has to move, and you take the bishop.',
)
puzzle(
  'aPtao',
  682,
  '4r3/p5pp/k4p2/2p5/3pN3/1P1K1BP1/5P1P/8 b - - 0 32',
  'a6b5 e4d6 b5b4 d6e8',
  'Your knight attacks the king and the rook at once. The king has to move, and you take the rook.',
)
puzzle(
  'feC8w',
  700,
  'rn2kbnr/ppp1qppp/8/4p3/2B1P3/5QP1/PPPP3P/RNB1K2R w KQkq - 1 8',
  'e1g1 e7c5 g1h1 c5c4',
  'Your queen attacks the king and the bishop at once. The king has to move, and you take the bishop.',
)
puzzle(
  '18SQC',
  754,
  '2kr2nr/Bp1q2pp/2nb1p2/3Npb2/8/3P1N2/PPP1BPPP/R2Q1RK1 b - - 0 11',
  'c6a7 d5b6 c8b8 b6d7',
  'Your knight attacks the king and the queen at once. The king has to move, and you take the queen.',
)
puzzle(
  'rUEH7',
  814,
  '8/4Nk2/p7/7p/5r2/8/8/3KR3 w - - 0 49',
  'e7d5 f4d4 d1e2 d4d5',
  'Your rook attacks the king and the knight at once. The king has to move, and you take the knight.',
)
puzzle(
  '6lW1M',
  851,
  '6k1/4rpp1/pQp4p/P2p4/8/2P4P/1P2qPP1/R5K1 b - - 2 28',
  'e2b5 b6d8 g8h7 d8e7',
  'Your queen attacks the king and the rook at once. The king has to move, and you take the rook.',
)
puzzle(
  'RS8D3',
  892,
  '8/8/2bk4/8/5R2/6p1/P7/3K4 w - - 0 42',
  'f4g4 c6f3 d1d2 f3g4',
  'Your bishop attacks the king and the rook at once. The king has to move, and you take the rook.',
)
puzzle(
  'rRpT1',
  920,
  '7B/3K3p/3P2p1/pk6/7R/1p6/8/5r2 w - - 0 49',
  'd7c8 f1f8 c8c7 f8h8',
  'Your rook attacks the king and the bishop at once. The king has to move, and you take the bishop.',
)
puzzle(
  'SH6wp',
  945,
  '5rk1/ppr2pbp/1qn1p1p1/3BPn2/3P4/P1N1B3/1P1Q1PPP/2RR2K1 b - - 0 16',
  'e6d5 c3d5 b6b3 d5c7',
  'Your knight attacks the queen and the rook at once. Black can only save one, and you take the rook.',
)
puzzle(
  'FTAtt',
  969,
  'rn1qk2r/pp3ppp/2p1p3/4Nb2/Qb1PP3/4nP2/PP1B2PP/RN2KB1R w KQkq - 0 10',
  'a4b4 e3c2 e1e2 c2b4',
  'Your knight attacks the king, the queen and the rook at once. The king has to move, and you take the queen.',
)
puzzle(
  '1yOk1',
  1048,
  'r1bqk2r/pp1n1ppp/4p3/2Pp4/1b2n3/1PNQPN2/PBP2PPP/R3KB1R b KQkq - 0 8',
  'd7c5 d3b5 c8d7 b5b4',
  'Your queen attacks the king and the bishop at once. Black has to answer the check, and you take the bishop.',
)
puzzle(
  'Fgu7g',
  1103,
  '2kr3r/pp3p2/2p2n1p/3pR1b1/3P2P1/1P1B4/PBP2P2/1K5R b - - 1 20',
  'f6g4 d3f5 c8c7 f5g4',
  'Your bishop attacks the king and the knight at once. The king has to move, and you take the knight.',
)
puzzle(
  'y9lJS',
  1130,
  '2r5/1p2Q1p1/1q4kp/1P1p2pn/3P4/B1P2P2/6PP/4R1K1 b - - 6 29',
  'b6b5 e7e6 h5f6 e6c8',
  'Your queen attacks the king and the rook at once. Black has to answer the check, and you take the rook.',
)
puzzle(
  'pPwDl',
  1152,
  '8/5p2/1k1r4/R4PK1/8/8/8/8 w - - 9 67',
  'a5e5 f7f6 g5f4 f6e5',
  'Your pawn attacks the king and the rook at once. The king has to move, and you take the rook.',
)
puzzle(
  'asjF2',
  1185,
  'rnb1kb1r/p3pppp/2p2n2/3q4/B7/8/PPPP1PPP/RNBQK1NR w KQkq - 2 6',
  'g1f3 d5e4 d1e2 e4a4',
  'Your queen attacks the king and the bishop at once. White has to answer the check, and you take the bishop.',
)
puzzle(
  'baqcz',
  1250,
  '3R2k1/5p2/2b3p1/2B5/1pP5/7P/1r4P1/7K b - - 3 38',
  'g8g7 c5d4 f7f6 d4b2',
  'Your bishop attacks the king and the rook at once. Black has to answer the check, and you take the rook.',
)
puzzle(
  'p0Q6W',
  1267,
  '4r1k1/p4rp1/8/7q/6R1/5p1P/PQ3P1K/R7 w - - 5 35',
  'b2b3 h5e5 g4g3 e5a1',
  'Your queen attacks the king and the rook at once. White has to answer the check, and you take the rook.',
)
puzzle(
  'm7lzv',
  1313,
  'r4rk1/pp1n1pbp/1q1pp1p1/8/4P3/1N2N3/PPP2PPP/R2QR1K1 b - - 3 14',
  'g7b2 e3c4 b6c7 c4b2',
  'Your knight attacks the queen and the bishop at once. Black can only save one, and you take the bishop.',
)
puzzle(
  'riEab',
  1376,
  'r1bq1rk1/2pp1ppp/2pb4/p7/4p1Q1/P1N1P3/1PPP1PPP/R1B1K2R w KQ - 1 10',
  'c3e4 f7f5 g4f3 f5e4',
  'Your pawn attacks the queen and the knight at once. White can only save one, and you take the knight.',
)
puzzle(
  'NkaK5',
  1418,
  '6k1/2p1qpp1/Qp3n1p/p3p3/4P3/2P4P/P1P2PP1/3B2K1 b - - 1 24',
  'f6e4 a6a8 g8h7 a8e4',
  'Your queen attacks the king and the knight at once. The king has to move, and you take the knight.',
)

theme({
  id: 'pin',
  group: 'basic',
  name: 'Pin',
  tag: "A piece can't move, because its king stands behind it.",
  look: "Look along the lines of your rooks, bishops and queen. A piece in front of its own king can't leave the line. Attack it, or take what it only seems to guard.",
  target: '4k3/8/2n5/1B6/8/8/8/4K3 b - - 0 1',
  marks: ['c6', 'e8'],
  arrows: [['b5', 'e8']],
})
puzzle(
  'fhYkQ',
  768,
  '8/5k2/2p2n1p/5p2/1PP5/8/K2p4/2qB2Q1 b - - 0 48',
  'c1c4 d1b3 c4b3 a2b3',
  'Your bishop pins the queen to its king. It can only take your bishop, and you take back.',
)
puzzle(
  'k7XW2',
  820,
  'r1b1kb1r/pp1q1ppp/5n2/3pp3/P7/3BBP2/1PP3PP/RNQ2RK1 b kq - 0 12',
  'f8d6 d3b5 e8g8 b5d7',
  "Your bishop pins the queen to its king. It can't move away, and you take it next.",
)
puzzle(
  'QnZ99',
  835,
  '8/1n5R/r1p2k2/1p1p1P2/1p1P4/3B2K1/5P2/8 w - - 1 37',
  'h7b7 a6a3 b7c7 a3d3',
  "Your rook pins the bishop to its king. It can't move away, and you take it next.",
)
puzzle(
  'N4450',
  896,
  'Q4k2/p2q4/1p1pr1p1/5p1p/5P2/P7/6PP/2R3K1 b - - 9 37',
  'd7e8 c1c8 e8c8 a8c8',
  'Your rook pins the queen to its king. It can only take your rook, and you take back.',
)
puzzle(
  'F1Ury',
  914,
  '8/1p6/2n3R1/pk6/8/2K5/8/8 b - - 3 61',
  'c6e5 g6g5 b5c6 g5e5',
  "Your rook pins the knight to its king. It can't move away, and you take it next.",
)
puzzle(
  'nqYf6',
  932,
  '4rqk1/2p1r1n1/1p6/pP3Pp1/P2R2P1/8/6QK/2BR4 w - - 1 41',
  'c1g5 e7e2 h2h3 e2g2',
  "Your rook pins the queen to its king. It can't move away, and you take it next.",
)
puzzle(
  'LIsZi',
  945,
  '7r/p2k1pb1/3p3p/1p1P1p2/2N1P3/1P3P2/P1r3PP/1R3RK1 w - - 0 21',
  'c4e3 g7d4 g1h1 d4e3',
  "Your bishop pins the knight to its king. It can't move away, and you take it next.",
)
puzzle(
  'n4Gvq',
  990,
  'rn2kb1r/ppp2ppp/1n1pq1b1/6B1/2PP2P1/3B1N1P/PP3P2/RN1QK2R w KQkq - 3 11',
  'd1e2 g6d3 e2e6 f7e6',
  'The queen looks like it guards the bishop, but it is pinned to its king by your queen. So you take for free.',
)
puzzle(
  'xCTKd',
  1026,
  'r3k2r/1pq1bppp/p3p3/2pnR3/3P4/2N5/PPP2PPP/R1BQ2K1 b kq - 0 13',
  'e7f6 c3d5 f6e5 d5c7',
  'The pawn looks like it guards the knight, but it is pinned to its king by your rook. So you take for free.',
)
puzzle(
  '2qyfD',
  1092,
  '5k2/4r3/p1p4p/1p2RBp1/8/P1P4P/1P1r1K2/4R3 w - - 1 40',
  'e1e2 e7e5 e2d2 e5f5',
  'The rook looks like it guards the rook, but it is pinned to its king by your rook. So you take for free.',
)
puzzle(
  'ZKr1N',
  1125,
  'r2q1r2/1p3p1k/2pp1pbp/p1b1p3/2BnP1PN/2PP2BP/PP1Q1P2/R3K2R w KQ - 0 16',
  'c3d4 c5b4 d2b4 a5b4',
  'Your bishop pins the queen to its king. It can only take your bishop, and you take back.',
)
puzzle(
  'aDSyL',
  1144,
  '8/8/8/8/1p3R2/1Pb2Kp1/2k5/8 w - - 1 79',
  'f3g3 c3e5 g3f3 e5f4',
  "Your bishop pins the rook to its king. It can't move away, and you take it next.",
)
puzzle(
  'rfHHr',
  1167,
  '3k4/4R3/8/8/8/PPK5/2P1p1r1/8 w - - 8 48',
  'e7e3 g2g3 c3d2 g3e3',
  "Your rook pins the rook to its king. It can't move away, and you take it next.",
)
puzzle(
  'or9az',
  1191,
  'r3r1k1/ppq2ppp/2nb1n2/2pp4/4pPbP/PP2P1Q1/1BPPB3/RN2K1NR b KQ - 1 13',
  'g4e2 b2f6 e2g4 g3g4',
  'The pawn looks like it guards the knight, but it is pinned to its king by your queen. So you take for free.',
)
puzzle(
  'nO8CX',
  1264,
  'r2q1r1k/pppn3n/4p3/5pbQ/3P4/2P3R1/PPBN2PP/R5K1 b - - 1 17',
  'd8e8 g3g5 e8h5 g5h5',
  'The knight looks like it guards the bishop, but it is pinned to its king by your queen. So you take for free.',
)
puzzle(
  'owH3p',
  1276,
  '3r4/1pRr2p1/p4pk1/2Rb3p/PP1PpK1P/4B3/5PP1/8 b - - 0 30',
  'g6f7 c5d5 d7c7 d5d8',
  'The rook looks like it guards the bishop, but it is pinned to its king by your rook. So you take for free.',
)
puzzle(
  'RJcOi',
  1304,
  'r2q1r2/pp2ppkp/2npb1p1/8/1PP1n3/P3PN2/R2NBPPP/3Q1RK1 b - - 1 13',
  'e4c3 d1a1 f7f6 a1c3',
  "Your queen pins the knight to its king. It can't move away, and you take it next.",
)
puzzle(
  'BFgXo',
  1344,
  '8/4K3/3Qp3/3p4/2r5/2k5/8/8 w - - 2 58',
  'd6e6 c4e4 e7d6 e4e6',
  "Your rook pins the queen to its king. It can't move away, and you take it next.",
)
puzzle(
  'fXY1m',
  1396,
  '8/6k1/3q1b1p/1P6/5Q2/3p3P/7K/2B5 b - - 0 46',
  'f6e5 c1b2 g7g8 b2e5',
  "Your bishop pins the bishop to its king. It can't move away, and you take it next.",
)
puzzle(
  'GwBqp',
  1417,
  'rn4rk/pp3p1p/2pp3Q/4Pq2/2P5/5B1P/P1P2PP1/R4RK1 w - - 1 18',
  'f1e1 f5f3 h6f6 f3f6',
  'The pawn looks like it guards the bishop, but it is pinned to its king by your rook. So you take for free.',
)

theme({
  id: 'skewer',
  group: 'basic',
  name: 'Skewer',
  tag: 'A pin turned round: the valuable piece stands in front and has to move.',
  look: 'Look for a king or queen with something behind it on the same line. Attack the one in front. When it moves, you take the other.',
  target: '4q3/8/8/4k3/8/8/8/4R1K1 b - - 0 1',
  marks: ['e5', 'e8'],
  arrows: [['e1', 'e8']],
})
puzzle(
  '7ASS7',
  669,
  '8/k1p5/p4Q2/6p1/Pp6/4b1KP/1P4P1/1r6 w - - 3 35',
  'g3f3 b1f1 f3e3 f1f6',
  'Your rook checks the king, and the queen stands right behind it. The king has to step aside, and you take the queen.',
)
puzzle(
  '078kF',
  697,
  'r7/5ppp/8/1pk5/2b5/5P2/P2R2PP/K1R5 w - - 2 32',
  'a1b2 a8a2 b2b1 a2d2',
  'Your rook checks the king, and the rook stands right behind it. The king has to step aside, and you take the rook.',
)
puzzle(
  'IBY1Z',
  715,
  '6Q1/8/2p1kp2/1p2p3/8/6PP/P2q1P1K/8 b - - 2 46',
  'e6d6 g8d8 d6c5 d8d2',
  'Your queen checks the king, and the queen stands right behind it. The king has to step aside, and you take the queen.',
)
puzzle(
  '2FeK5',
  795,
  '4R3/8/5k2/3bp3/8/8/6p1/6K1 b - - 9 52',
  'd5f3 e8f8 f6e6 f8f3',
  'Your rook checks the king, and the bishop stands right behind it. The king has to step aside, and you take the bishop.',
)
puzzle(
  'dsZvI',
  821,
  '2k1r3/7R/2p1p3/bpP1Pp2/5K2/1B5P/1P6/8 w - - 0 36',
  'h7h6 a5d2 f4f3 d2h6',
  'Your bishop checks the king, and the rook stands right behind it. The king has to step aside, and you take the rook.',
)
puzzle(
  '43RQr',
  872,
  'rnb1k2r/pp2n1pp/2p1p3/4qp2/4B3/2PQB3/P1P2PPP/2KR2NR b kq - 1 11',
  'e5e4 d3d8 e8f7 d8h8',
  'Your queen checks the king, and the rook stands right behind it. The king has to step aside, and you take the rook.',
)
puzzle(
  'vJscm',
  899,
  'rb1q1rk1/1p1b2p1/p3p1N1/3pp2Q/1P5P/P1p5/5PP1/R3R1K1 b - - 3 21',
  'f8f5 h5h8 g8f7 h8d8',
  'Your queen checks the king, and the queen stands right behind it. The king has to step aside, and you take the queen.',
)
puzzle(
  'eBzgz',
  963,
  'r1bqkb1r/ppp2ppp/3p1n2/4p3/2B1P3/2P2Q2/PP1P1PPP/RNB2RK1 w kq - 0 7',
  'f1d1 c8g4 f3e3 g4d1',
  'Your bishop attacks the queen, and the rook stands right behind it. The queen moves away, and you take the rook.',
)
puzzle(
  'Kwl0p',
  973,
  'r2q3r/ppp1k1pp/3p3n/2bB4/4P1b1/1QPp1P2/PP3P1P/RNB2RK1 b - - 0 12',
  'g4f3 c1g5 e7f8 g5d8',
  'Your bishop checks the king, and the queen stands right behind it. The king has to step aside, and you take the queen.',
)
puzzle(
  'TY6w8',
  1008,
  '8/7p/6p1/B7/2k3P1/7P/2K2b2/8 b - - 2 50',
  'c4d4 a5b6 d4e4 b6f2',
  'Your bishop checks the king, and the bishop stands right behind it. The king has to step aside, and you take the bishop.',
)
puzzle(
  '5aaZY',
  1049,
  '3b4/5pp1/k3p2p/1pp1P3/4PP2/1PK2NP1/6P1/8 w - - 5 39',
  'f3e1 d8a5 c3c2 a5e1',
  'Your bishop checks the king, and the knight stands right behind it. The king has to step aside, and you take the knight.',
)
puzzle(
  'Gc0eR',
  1086,
  'rn2k2r/pp1q1ppp/2p1b3/3np3/1b6/2N2QPP/PPPPNPB1/R1B1K2R w KQkq - 1 9',
  'c3d5 e6d5 f3e3 d5g2',
  'Your bishop attacks the queen, and the bishop stands right behind it. The queen moves away, and you take the bishop.',
)
puzzle(
  'D2goU',
  1145,
  '8/R3k1p1/6P1/1K6/8/5r2/8/8 b - - 5 48',
  'e7f6 a7f7 f6g6 f7f3',
  'Your rook checks the king, and the rook stands right behind it. The king has to step aside, and you take the rook.',
)
puzzle(
  '2P083',
  1168,
  '8/ppp2k2/6bp/3P4/2Pr4/1P5N/P4K1P/6R1 w - - 15 37',
  'f2e3 d4d3 e3e2 d3h3',
  'Your rook checks the king, and the knight stands right behind it. The king has to step aside, and you take the knight.',
)
puzzle(
  'N1469',
  1213,
  'r2q1rk1/3n1pbp/2Q1p1p1/p2p4/3P4/2N1P3/PP3PPP/R1B1R1K1 w - - 3 16',
  'b2b3 a8c8 c6b5 c8c3',
  'Your rook attacks the queen, and the knight stands right behind it. The queen moves away, and you take the knight.',
)
puzzle(
  'zJKLG',
  1248,
  'Q7/4n2p/2k4P/7r/1P6/2Pb4/5K2/8 b - - 0 44',
  'c6d6 a8d8 d6e6 d8d3',
  'Your queen checks the king, and the bishop stands right behind it. The king has to step aside, and you take the bishop.',
)
puzzle(
  'sT4vh',
  1276,
  'r1q1kb1r/ppp2ppp/4bn2/4p3/2B1P3/2P2Q2/PP3PPP/RNBR2K1 w kq - 4 10',
  'b1d2 e6g4 f3g3 g4d1',
  'Your bishop attacks the queen, and the rook stands right behind it. The queen moves away, and you take the rook.',
)
puzzle(
  'wNL12',
  1333,
  'r1b2rk1/ppppnppp/5q2/2b5/3pP3/1B3N2/PPP2PPP/R1BQ1RK1 b - - 0 10',
  'd7d6 c1g5 f6g6 g5e7',
  'Your bishop attacks the queen, and the knight stands right behind it. The queen moves away, and you take the knight.',
)
puzzle(
  'stHFO',
  1349,
  '2k3r1/1p3R2/pb4p1/3pp1B1/PP6/2PP3P/3K4/8 w - - 2 30',
  'f7f6 b6d8 f6e6 d8g5',
  'Your bishop attacks the rook, and the bishop stands right behind it. The rook moves away, and you take the bishop.',
)
puzzle(
  '8J4Bg',
  1400,
  '2b4r/3nr1kp/p2QBbp1/1pp2p2/5P2/2P5/PP1B2PP/R5K1 w - - 4 23',
  'e6d7 e7d7 d6c5 d7d2',
  'Your rook attacks the queen, and the bishop stands right behind it. The queen moves away, and you take the bishop.',
)

theme({
  id: 'discoveredAttack',
  group: 'basic',
  name: 'Discovered attack',
  tag: 'One piece moves away and the one behind it attacks.',
  look: 'Is one of your own pieces standing in the way of another? Move it with a check or a threat, and both attack at the same time.',
  target: '3q2k1/5ppp/8/8/8/3B4/8/3R2K1 w - - 0 1',
  marks: ['d8', 'h7'],
  arrows: [
    ['d3', 'h7'],
    ['d1', 'd8'],
  ],
})
puzzle(
  'zBVZg',
  656,
  'r5rk/pp4qp/3p1n2/3P4/3p1PP1/7P/PP4BK/R2Q1R2 w - - 0 25',
  'd1d4 f6g4 h3g4 g7d4',
  "Your knight moves with check and opens the line from your queen to their queen. White can't answer both, and you take the queen.",
)
puzzle(
  'I3x5v',
  688,
  'r1b2rk1/p2p1ppp/1p1Npn2/3q4/2P5/3BP3/5PPP/R2Q1RK1 b - - 0 19',
  'd5d6 d3h7 f6h7 d1d6',
  "Your bishop moves with check and opens the line from your queen to their queen. Black can't answer both, and you take the queen.",
)
puzzle(
  'w5uhV',
  733,
  '4r1k1/1bqn1pbp/p2p1Bp1/2pP4/2B1N3/4QN1P/PP3PP1/3R2K1 b - - 0 18',
  'd7f6 e4f6 g7f6 e3e8',
  "Your knight moves with check and opens the line from your queen to their rook. Black can't answer both, and you take the rook.",
)
puzzle(
  'v4B1W',
  762,
  '8/6pp/4kp2/3p1P2/2bP4/6KP/r2N1R2/8 b - - 0 36',
  'e6d6 d2c4 d5c4 f2a2',
  "Your knight moves with check and opens the line from your rook to their rook. Black can't answer both, and you take the rook.",
)
puzzle(
  'NmDLr',
  812,
  'rnb2rk1/ppq2ppp/4pn2/2b5/2Q5/5NP1/PP2PPBP/RNB2RK1 w - - 1 10',
  'b1c3 c5f2 f1f2 c7c4',
  "Your bishop moves with check and opens the line from your queen to their queen. White can't answer both, and you take the queen.",
)
puzzle(
  'ty4FN',
  812,
  '4Q1nk/5p2/2pp1q2/4p2p/4P3/2N2b2/PP6/1K1R4 w - - 0 28',
  'd1f1 f3e4 c3e4 f6f1',
  "Your bishop moves with check and opens the line from your queen to their rook. White can't answer both, and you take the rook.",
)
puzzle(
  '6pKp6',
  907,
  '8/8/1p1p1k2/p2P2p1/4B1P1/P2K1P2/1P6/7r b - - 8 42',
  'f6e5 f3f4 e5f4 e4h1',
  "Your pawn moves with check and opens the line from your bishop to their rook. Black can't answer both, and you take the rook.",
)
puzzle(
  'tDWVz',
  925,
  '7k/4q1p1/4n1Qb/p3p2P/1pP1Rp2/1P3P2/P1K2P2/8 w - - 2 41',
  'e4e5 e6d4 c2d3 e7e5',
  "Your knight moves with check and opens the line from your queen to their rook. White can't answer both, and you take the rook.",
)
puzzle(
  'AoYZS',
  967,
  'rnbqr1k1/ppppbp1p/5np1/4Q3/2B1P3/2NP4/PPP2PPP/R1B1K1NR w KQ - 1 7',
  'c3d5 e7b4 d5b4 e8e5',
  "Your bishop moves with check and opens the line from your rook to their queen. White can't answer both, and you take the queen.",
)
puzzle(
  'hTJ3k',
  1019,
  '4rk1r/ppp2ppp/5n2/6Q1/5P2/2q4P/P1P1BKP1/R1B4R b - - 1 17',
  'c3a1 c1a3 f8g8 h1a1',
  "Your bishop moves with check and opens the line from your rook to their queen. Black can't answer both, and you take the queen.",
)
puzzle(
  'BjT8U',
  1056,
  '1rq1r1k1/1b1n3p/pp1p1ppb/2pPp3/P1P1Pn2/1PNB1NBP/3Q1PP1/RR4K1 w - - 4 25',
  'g3h2 f4h3 g2h3 h6d2',
  "Your knight moves with check and opens the line from your bishop to their queen. White can't answer both, and you take the queen.",
)
puzzle(
  '33zdF',
  1058,
  '8/p4pp1/1kPn3p/7P/8/3p4/1R2B2r/5K2 b - - 1 53',
  'b6c6 e2f3 c6c5 b2h2',
  "Your bishop moves with check and opens the line from your rook to their rook. Black can't answer both, and you take the rook.",
)
puzzle(
  'MterV',
  1119,
  '6k1/8/r5pQ/8/5PK1/8/8/8 w - - 12 61',
  'f4f5 g6f5 g4f5 a6h6',
  "Your pawn moves with check and opens the line from your rook to their queen. White can't answer both, and you take the queen.",
)
puzzle(
  'J5ZSX',
  1181,
  '1r1q1r1k/p2b1p1p/3p4/2p1nP1P/2PpPN2/3P4/P3BK2/R1Q4R b - - 0 23',
  'd8g5 f4g6 f7g6 c1g5',
  "Your knight moves with check and opens the line from your queen to their queen. Black can't answer both, and you take the queen.",
)
puzzle(
  'L3W1l',
  1225,
  'r4rk1/5p1p/p4np1/1p2p3/4P3/P1N2q1N/1P4R1/K6Q b - - 1 32',
  'h7h5 g2g6 f7g6 h1f3',
  "Your rook moves with check and opens the line from your queen to their queen. Black can't answer both, and you take the queen.",
)
puzzle(
  'grPzA',
  1244,
  '5k2/R7/8/p3p1r1/8/5K2/5P2/8 w - - 0 40',
  'a7a5 e5e4 f3e4 g5a5',
  "Your pawn moves with check and opens the line from your rook to their rook. White can't answer both, and you take the rook.",
)
puzzle(
  '2v0JX',
  1268,
  '7R/4k3/5P2/6n1/7P/8/7r/5K2 b - - 0 51',
  'e7f6 h4g5 f6g5 h8h2',
  "Your pawn moves with check and opens the line from your rook to their rook. Black can't answer both, and you take the rook.",
)
puzzle(
  'xy4iT',
  1293,
  '7k/6b1/5q1p/2p5/8/6Q1/1P3PPP/2B2K2 w - - 1 29',
  'g3c3 f6a6 f1e1 g7c3',
  "Your queen moves with check and opens the line from your bishop to their queen. White can't answer both, and you take the queen.",
)
puzzle(
  'wDA6T',
  1371,
  '8/R7/1p1k4/2b5/8/p2K4/8/8 w - - 6 59',
  'd3c4 b6b5 c4b3 c5a7',
  "Your pawn moves with check and opens the line from your bishop to their rook. White can't answer both, and you take the rook.",
)
puzzle(
  'ihpQx',
  1413,
  'rnb1kbnr/pp3ppp/8/3qp3/4N3/6P1/PP1P1PBP/R1BQK1NR b KQkq - 2 7',
  'f7f5 e4f6 g8f6 g2d5',
  "Your knight moves with check and opens the line from your bishop to their queen. Black can't answer both, and you take the queen.",
)

theme({
  id: 'discoveredCheck',
  group: 'basic',
  name: 'Discovered check',
  tag: 'The piece that moves away uncovers a check.',
  look: 'When one of your pieces stands between your rook, bishop or queen and the enemy king, it can go almost anywhere. Send it where it does the most damage.',
  target: '4k3/1q6/8/8/4N3/8/8/4R1K1 w - - 0 1',
  marks: ['e8', 'b7'],
  arrows: [
    ['e4', 'c5'],
    ['e1', 'e8'],
  ],
})
puzzle(
  '6EEAN',
  656,
  'r1b1k1nr/pp1p1ppp/8/qN2p3/1nPp4/1P3N2/P3PPPP/R2QKB1R w KQkq - 2 9',
  'f3e5 b4d3',
  "Your knight moves out of the way, and your queen gives check. The knight checks as well, and the king can't escape both.",
)
puzzle(
  '3Aeva',
  706,
  'r1bq1rk1/5Rpn/p1pp3p/1p2p3/4P2Q/P1NPP3/BPP3PP/5RK1 b - - 0 16',
  'd8h4 f7f8',
  "Your rook moves out of the way, and your bishop gives check. The rook checks as well, and the king can't escape both.",
)
puzzle(
  'CeQIM',
  751,
  '8/5p2/6p1/2B2p1p/p4P1P/P5K1/5Pb1/6k1 b - - 8 63',
  'g2e4 f2f3 g1f1 f3e4',
  'Your pawn moves out of the way, and your bishop gives check. Black has to deal with the check, and your pawn takes the bishop.',
)
puzzle(
  'ZJ2ws',
  761,
  'rnbq1rk1/ppp2pp1/5bQB/3R4/2B1p3/2P4P/PPP2PP1/2K4R b - - 0 13',
  'f7g6 d5d8 g8h7 d8f8',
  'Your rook moves out of the way, and your bishop gives check. Black has to deal with the check, and your rook takes the rook.',
)
puzzle(
  'vRLFb',
  839,
  '4b3/5k1p/3R4/7p/p6K/P7/8/8 w - - 0 48',
  'h4h5 f7e7 h5h6 e7d6',
  'Your king moves out of the way, and your bishop gives check. White has to deal with the check, and your king takes the rook.',
)
puzzle(
  'GYsJ1',
  852,
  'r1r5/6k1/2p3pp/3b4/3NpP2/1PR3PP/P2R3K/8 w - - 1 31',
  'h2g2 e4e3 g2f1 e3d2',
  'Your pawn moves out of the way, and your bishop gives check. White has to deal with the check, and your pawn takes the rook.',
)
puzzle(
  'lUd9x',
  917,
  'r3k2r/4PPR1/2p5/p2pK3/1pp1nR1P/P7/1P6/8 b - - 0 38',
  'e8e7 f7f8q',
  "Your pawn moves out of the way, and your rook gives check. The queen checks as well, and the king can't escape both.",
)
puzzle(
  'ZEEFf',
  938,
  'r1b3k1/ppp1n1p1/2q4p/2bN1r1Q/2B2P2/8/PPP3PP/R1B2R1K b - - 0 17',
  'f5h5 d5e7 g8f8 e7c6',
  'Your knight moves out of the way, and your bishop gives check. Black has to deal with the check, and your knight takes the queen.',
)
puzzle(
  'Ndo4F',
  966,
  'r6r/4k1pp/3Np3/q1p5/Pn2P3/5N2/1b1Q1PPP/3RK2R w K - 3 18',
  'd2b2 b4d3 e1f1 d3b2',
  'Your knight moves out of the way, and your queen gives check. White has to deal with the check, and your knight takes the queen.',
)
puzzle(
  'I0zcI',
  1000,
  'r1b1k2r/pppp1ppp/5q2/2bPp3/2PnP3/2N2N2/PP4PP/R1BQ1BKR w kq - 5 9',
  'h2h3 d4f3',
  "Your knight moves out of the way, and your bishop gives check. The knight checks as well, and the king can't escape both.",
)
puzzle(
  '6rzsw',
  1023,
  'r3kb1r/5bpp/2pp4/p2npqP1/3NN2P/1P6/PBP1QP2/2KR3R b kq - 0 18',
  'e5d4 e4d6 e8d7 d6f5',
  'Your knight moves out of the way, and your queen gives check. Black has to deal with the check, and your knight takes the queen.',
)
puzzle(
  'DeqtF',
  1090,
  '5R2/K7/4k1r1/8/6P1/5P2/8/8 w - - 1 52',
  'a7b6 e6e7 b6b5 e7f8',
  'Your king moves out of the way, and your rook gives check. White has to deal with the check, and your king takes the rook.',
)
puzzle(
  'Pf4h2',
  1142,
  '2krr3/pp1nbpp1/1qp2nbp/3p4/3P2P1/1P1B1NBP/P1P2P2/R2QKN1R w KQ - 3 15',
  'd3g6 e7b4',
  "Your bishop moves out of the way, and your rook gives check. The bishop checks as well, and the king can't escape both.",
)
puzzle(
  '3IzG2',
  1182,
  'r5r1/p2k4/b2pNR1p/8/1p2P1n1/1P1P3Q/P5PP/b1B3K1 b - - 0 27',
  'g4f6 e6c5 d7c7 c5a6',
  'Your knight moves out of the way, and your queen gives check. Black has to deal with the check, and your knight takes the bishop.',
)
puzzle(
  '58fbN',
  1192,
  '4k3/5p2/5Np1/6B1/1b5P/6P1/5PK1/3r4 b - - 2 43',
  'e8e7 f6d5 e7d6 d5b4',
  'Your knight moves out of the way, and your bishop gives check. Black has to deal with the check, and your knight takes the bishop.',
)
puzzle(
  'l1BkY',
  1267,
  '8/ppq3pk/6p1/7p/3B1rPQ/P1P2PK1/1P3R2/8 w - - 3 45',
  'f2e2 f4g4 g3f2 g4h4',
  'Your rook moves out of the way, and your queen gives check. White has to deal with the check, and your rook takes the queen.',
)
puzzle(
  'zkVts',
  1284,
  'r1bqkb1r/pp1p1ppp/4P3/1B1n4/3p4/8/PP1PQPPP/RNB1K2R b KQkq - 0 9',
  'd5f4 e6d7',
  "Your pawn moves out of the way, and your queen gives check. The pawn checks as well, and the king can't escape both.",
)
puzzle(
  '4L9gi',
  1314,
  'r5k1/pp3Bp1/1bpp4/8/1P1Pr1q1/5NPn/P1N3QP/5R1K b - - 0 24',
  'g8f7 f3e5 f7g8 e5g4',
  'Your knight moves out of the way, and your rook gives check. Black has to deal with the check, and your knight takes the queen.',
)
puzzle(
  'oIvMU',
  1370,
  'r1b1kb1r/pp3ppp/3p4/q1pP4/1n2n3/2N2N2/PP3PPP/R1BQKB1R w KQkq - 0 10',
  'c3e4 b4c2 e1e2 c2a1',
  'Your knight moves out of the way, and your queen gives check. White has to deal with the check, and your knight takes the rook.',
)
puzzle(
  'AYRdA',
  1390,
  '8/3r3k/1p3P1p/p1p5/2Pn4/1P4R1/3pK3/6R1 w - - 1 48',
  'e2d2 d4f3 d2e3 f3g1',
  'Your knight moves out of the way, and your rook gives check. White has to deal with the check, and your knight takes the rook.',
)

// ───────────────────────── Next level ─────────────────────────

theme({
  id: 'capturingDefender',
  group: 'next',
  name: 'Removing the defender',
  tag: 'Take the guard first, then what it guarded.',
  look: 'Find something you would like to take, or a mate that just fails. If a single piece prevents it, can you take that piece first?',
  target: '6k1/5ppp/5n2/3b2B1/8/8/3R4/6K1 w - - 0 1',
  marks: ['f6', 'd5'],
  arrows: [
    ['g5', 'f6'],
    ['d2', 'd5'],
  ],
})
puzzle(
  'bHIpR',
  821,
  '5b2/pp3kpQ/4n3/2pq4/3p1B2/P2P4/1PP4R/6K1 w - - 14 34',
  'h7e4 d5e4 d3e4 e6f4',
  'Only the queen guarded the bishop. You take the guard first, and then the bishop falls.',
)
puzzle(
  'yB3mq',
  865,
  '6k1/1p4p1/3p3p/1Pp1p3/r1b1P3/5P1P/3N2P1/1R5K b - - 0 35',
  'a4b4 b1b4 c5b4 d2c4',
  'Only the rook guarded the bishop. You take the guard first, and then the bishop falls.',
)
puzzle(
  'zdY3o',
  904,
  'r4rk1/p1p1bppp/8/np1n2N1/8/3P4/PPP2PPP/RNB2RK1 w - - 0 13',
  'c1e3 d5e3 f2e3 e7g5',
  'Only the bishop guarded the knight. You take the guard first, and then the knight falls.',
)
puzzle(
  'AypHE',
  940,
  'r4rk1/2q2ppp/4p3/p1bpn1B1/Pp1N4/3PQ2P/1PP2PP1/3RR1K1 w - - 2 21',
  'e3e5 c7e5 e1e5 c5d4',
  'Only the queen guarded the knight. You take the guard first, and then the knight falls.',
)
puzzle(
  'MMJDl',
  946,
  '3r2k1/2b2ppp/4p3/p5q1/P7/7R/1P2QPPP/2r1R1K1 b - - 3 32',
  'g5d2 e2d2 d8d2 e1c1',
  'Only the queen guarded the rook. You take the guard first, and then the rook falls.',
)
puzzle(
  'YD7VQ',
  962,
  'rnbq1rk1/pp3ppp/4pn2/3p4/1bPN4/1QN1P3/PP1B1PPP/R3KB1R b KQ - 1 8',
  'b8c6 d4c6 b7c6 b3b4',
  'Only the knight guarded the bishop. You take the guard first, and then the bishop falls.',
)
puzzle(
  'fGUQX',
  1025,
  '3r3r/1ppkb2q/p2p1n2/3Pp2p/PP2P1pP/4B1N1/2PQ1PP1/3R1RK1 w - - 1 21',
  'g3f5 f6e4 d2d3 h7f5',
  'Only the pawn guarded the knight. You take the guard first, and then the knight falls.',
)
puzzle(
  'QTTtr',
  1042,
  'r2qk1nr/pp1b1ppp/2n1p3/1B1pP3/Qb6/5N2/PP3PPP/R1B2KNR b kq - 7 10',
  'd8c7 b5c6 b7c6 a4b4',
  'Only the knight guarded the bishop. You take the guard first, and then the bishop falls.',
)
puzzle(
  'Ax9Uo',
  1077,
  '4q2k/p1p3pp/8/3rN1P1/3P4/4P3/PP4KP/R4R2 w - - 0 23',
  'f1f7 d5e5 d4e5 e8f7',
  'Only the knight guarded the rook. You take the guard first, and then the rook falls.',
)
puzzle(
  'UV1C5',
  1119,
  '8/4kpp1/4p2p/1r2b3/2N5/7P/5PP1/3R2K1 b - - 3 36',
  'b5d5 d1d5 e6d5 c4e5',
  'Only the rook guarded the bishop. You take the guard first, and then the bishop falls.',
)
puzzle(
  'XRhR8',
  1133,
  '7R/4P2k/5Kbp/1p6/7p/4p3/6P1/8 b - - 2 46',
  'h7h8 f6g6 e3e2 e7e8q',
  'The bishop stopped the mate. You take it first, and then the new queen gives mate.',
)
puzzle(
  'BhiSx',
  1150,
  '8/8/6pp/8/4kPPn/6KP/8/8 w - - 0 47',
  'g3h4 e4f4 g4g5 h6g5',
  'The pawn stopped the mate. You take it first, and then the pawn gives mate.',
)
puzzle(
  'wTKmj',
  1186,
  '3rr1k1/pp3ppp/2p2n2/6q1/1PP1p3/P7/3NQPPP/3R1RK1 b - - 2 21',
  'd8d3 d2e4 e8e4 e2d3',
  'Only the pawn guarded the rook. You take the guard first, and then the rook falls.',
)
puzzle(
  'iXPra',
  1243,
  'r1b2rk1/pp2bppp/1qn1p3/3pP3/3PnP2/2N2N2/PP2B1PP/R1BQ1R1K w - - 1 12',
  'a1b1 e4c3 b2c3 b6b1',
  'Only the knight guarded the rook. You take the guard first, and then the rook falls.',
)
puzzle(
  'nH9jV',
  1253,
  '8/8/5Kpp/5p1k/8/6PP/8/8 b - - 0 47',
  'g6g5 f6f5 g5g4 h3g4',
  'The pawn stopped the mate. You take it first, and then the pawn gives mate.',
)
puzzle(
  'O2EtO',
  1278,
  '3r1k2/R7/p1p2pp1/1p1b1N2/6r1/6N1/PPP3P1/5RK1 w - - 0 34',
  'a7a6 g6f5 f1f5 g4g3',
  'Only the knight guarded the knight. You take the guard first, and then the knight falls.',
)
puzzle(
  'hcS0g',
  1288,
  'r2q1rk1/1p1nbppp/p2pbn2/4p1N1/4P3/2N1B3/PPPQBPPP/R4RK1 b - - 9 11',
  'f6g4 g5e6 f7e6 e2g4',
  'Only the bishop guarded the knight. You take the guard first, and then the knight falls.',
)
puzzle(
  'l3bRZ',
  1321,
  'N3r1k1/3R1ppp/p1P1n3/2b1p3/Q7/4BP2/Pq3P1P/2R3K1 w - - 0 22',
  'd7a7 c5e3 f2e3 b2c1',
  'Only the bishop guarded the rook. You take the guard first, and then the rook falls.',
)
puzzle(
  'sO9Ol',
  1390,
  '5n1K/5b2/5k1P/8/2B5/8/8/8 w - - 11 58',
  'c4f7 f6f7 h6h7 f8g6',
  'The bishop stopped the mate. You take it first, and then the knight gives mate.',
)
puzzle(
  'UB8K3',
  1412,
  '8/P7/1R2p3/4p1pk/4P1N1/2Pn1n1p/1P3P2/7K w - - 1 55',
  'a7a8q h5g4 b2b3 d3f2',
  'The knight stopped the mate. You take it first, and then the knight gives mate.',
)

theme({
  id: 'deflection',
  group: 'next',
  name: 'Deflection',
  tag: 'Pull a guard away from its job.',
  look: "An enemy piece guards something important, and you can't take it. Offer it something it has to take. Once it has moved, its job is undone.",
  target: '3q2k1/5ppp/8/8/8/8/Q7/4R1K1 w - - 0 1',
  marks: ['d8', 'e8'],
  arrows: [
    ['a2', 'a5'],
    ['e1', 'e8'],
  ],
})
puzzle(
  'z1FYR',
  832,
  '4rk2/1p3p1p/p2p4/4n1p1/P1P5/1PQ3Pq/5P2/3RR1K1 w - - 0 26',
  'd1d5 e5f3 c3f3 e8e1',
  'The queen was guarding the mating square. Your knight gives itself up to pull it away, and then the rook gives mate.',
)
puzzle(
  'HrusO',
  862,
  '8/5p1k/4p1pp/P2pq3/3r4/1P3P1P/1Q4P1/1R5K w - - 3 37',
  'b3b4 d4d1 b1d1 e5b2',
  'The rook was guarding the queen. Your rook gives itself up to pull it away, and then you take the queen.',
)
puzzle(
  'GasUb',
  912,
  'r1bq3k/ppp4p/3p3b/4n3/4P3/1BNP2Q1/PPP3PP/5RK1 b - - 4 15',
  'd8g5 f1f8 h6f8 g3g5',
  'The bishop was guarding the queen. Your rook gives itself up to pull it away, and then you take the queen.',
)
puzzle(
  'uWUvp',
  923,
  '8/8/8/8/8/5pk1/4p3/4N1K1 w - - 2 83',
  'e1d3 f3f2 d3f2 e2e1q',
  'The knight was guarding the mating square. Your pawn gives itself up to pull it away, and then the new queen gives mate.',
)
puzzle(
  'I8v2R',
  970,
  '8/7k/3q3n/7R/8/5Q1P/1P4PK/2r5 w - - 11 42',
  'f3g3 c1h1 h2h1 d6g3',
  'The king was guarding the queen. Your rook gives itself up to pull it away, and then you take the queen.',
)
puzzle(
  'HtSt3',
  975,
  '3nr1k1/1p6/p1p1r1pQ/3pR3/3P2Np/2P2Pq1/PP4P1/6K1 b - - 0 31',
  'd8f7 g4f6 e6f6 e5e8',
  'The rook was guarding the mating square. Your knight gives itself up to pull it away, and then the rook gives mate.',
)
puzzle(
  '1mzDh',
  992,
  '1Rb3k1/r1q3b1/1Q1p1npp/2pPp3/4Pp2/P2N1P2/4BNPP/6K1 b - - 7 25',
  'f6d7 b8c8 c7c8 b6a7',
  'The queen was guarding the rook. Your rook gives itself up to pull it away, and then you take the rook.',
)
puzzle(
  'xKmgE',
  1065,
  '4r1k1/pp4pp/2p5/3p3b/P7/2PB3P/3K2P1/5R2 b - - 0 26',
  'e8f8 d3h7 g8h7 f1f8',
  'The king was guarding the rook. Your bishop gives itself up to pull it away, and then you take the rook.',
)
puzzle(
  'BeCKY',
  1073,
  'r2qk2r/pp1n1pp1/2p1p1b1/3p1nPp/3P3P/B1PB1P1N/P1P1Q3/R3K2R b KQkq - 3 16',
  'f5g3 e2e6 f7e6 d3g6',
  'The pawn was guarding the mating square. Your queen gives itself up to pull it away, and then the bishop gives mate.',
)
puzzle(
  'GhIuQ',
  1088,
  '8/7p/1p2k1p1/2p2R2/1PKb2P1/8/6P1/8 w - - 0 46',
  'f5d5 b6b5 c4b5 e6d5',
  'The king was guarding the rook. Your pawn gives itself up to pull it away, and then you take the rook.',
)
puzzle(
  'Qn9CY',
  1151,
  '4r3/1b5p/pBq3pk/R4n2/5P2/2P4B/5QPP/6K1 w - - 9 32',
  'h3f5 e8e1 f2e1 c6g2',
  'The queen was guarding the mating square. Your rook gives itself up to pull it away, and then the queen gives mate.',
)
puzzle(
  'HZtEE',
  1171,
  'r1bqkb1r/p3nppp/2pp1n2/4N3/2B1P3/8/PPP2PPP/RNBQK2R b KQkq - 0 8',
  'd6e5 c4f7 e8f7 d1d8',
  'The king was guarding the queen. Your bishop gives itself up to pull it away, and then you take the queen.',
)
puzzle(
  'QlhHO',
  1173,
  '2kr3r/1ppb1ppp/p1p5/2qnPN2/5P2/2P1B3/P1PQ2PP/1R3RK1 b - - 6 15',
  'c5c3 f5e7 d5e7 d2c3',
  'The knight was guarding the queen. Your knight gives itself up to pull it away, and then you take the queen.',
)
puzzle(
  '8NTBQ',
  1239,
  'rn1qkr2/p1ppbpQp/1p2p2B/4P3/3PN2n/2P5/PP3P1P/R4KNR b q - 2 12',
  'h4f5 e4f6 e7f6 g7f8',
  'The bishop was guarding the mating square. Your knight gives itself up to pull it away, and then the queen gives mate.',
)
puzzle(
  'pPM3D',
  1262,
  '8/6p1/4k2p/R4p1P/5PK1/2r3B1/6P1/6b1 w - - 0 50',
  'a5f5 c3g3 g4g3 e6f5',
  'The king was guarding the rook. Your rook gives itself up to pull it away, and then you take the rook.',
)
puzzle(
  'PUxYW',
  1307,
  '5rk1/1p4p1/p5b1/3N3p/1P1P1q2/P3N2P/5PPb/2Q1RK2 w - - 4 28',
  'c1d2 g6d3 d2d3 f4f2',
  'The queen was guarding the mating square. Your bishop gives itself up to pull it away, and then the queen gives mate.',
)
puzzle(
  '4zfP2',
  1322,
  '8/3b2pp/7k/2p5/2B4K/P4r1P/4N3/6R1 w - - 1 38',
  'g1g3 g7g5 g3g5 f3h3',
  'The rook was guarding the mating square. Your pawn gives itself up to pull it away, and then the rook gives mate.',
)
puzzle(
  'TwxGq',
  1362,
  '6rk/pp3r1p/3qN1n1/3P2B1/5p2/2P1pP1Q/PP4P1/2K4R b - - 1 29',
  'e3e2 g5f6 f7f6 h3h7',
  'The rook was guarding the mating square. Your bishop gives itself up to pull it away, and then the queen gives mate.',
)
puzzle(
  'pvbZD',
  1386,
  'r2q1rk1/ppp1bppp/2n2n2/3p4/3P4/2PB3Q/PP3PPP/RNB2RK1 b - - 0 9',
  'd8d7 d3h7 f6h7 h3d7',
  'The knight was guarding the queen. Your bishop gives itself up to pull it away, and then you take the queen.',
)
puzzle(
  'dNcyj',
  1388,
  '6rk/1p4b1/p1nN2Qn/P1p4p/3p1p1q/3P1P2/1PPB3N/6RK b - - 0 32',
  'g7f8 d6f7 h6f7 g6g8',
  'The knight was guarding the mating square. Your knight gives itself up to pull it away, and then the queen gives mate.',
)

theme({
  id: 'attraction',
  group: 'next',
  name: 'Attraction',
  tag: 'Pull the king or queen onto a bad square.',
  look: 'Imagine the king or queen one square further. Would you have a fork or a mate? Then give something up to bring it there.',
  target: 'R7/4k3/8/3q4/6N1/8/8/6K1 w - - 0 1',
  marks: ['e8', 'd5'],
  arrows: [
    ['a8', 'e8'],
    ['g4', 'f6'],
  ],
})
puzzle(
  'Np3Lg',
  951,
  '2kr4/p1P1ppbp/1p2b1p1/rP6/8/4NB1P/5PP1/2R2RK1 b - - 0 23',
  'd8d7 f3b7 c8b7 c7c8q',
  'Your bishop gives itself up to pull the king into the open. The new queen lands right next to the king, and your rook protects it.',
)
puzzle(
  'J2F3g',
  986,
  '1k6/2p4r/p1R1B3/1p2NP2/1P6/P2Pb1Pb/7p/7K w - - 1 40',
  'f5f6 h3g2 h1g2 h2h1q',
  'Your bishop gives itself up to pull the king into the open. The new queen lands right next to the king, and your rook protects it, while your bishop covers the way out.',
)
puzzle(
  'n1NvZ',
  990,
  '7k/pppq2rP/4b2R/4Qp2/4p3/4P3/PPP2PP1/4K3 b - - 3 28',
  'e6f7 e5g7 h8g7 h7h8q',
  'Your queen gives itself up to pull the king into the open. The new queen lands right next to the king, and your rook protects it.',
)
puzzle(
  'fqEZh',
  1006,
  '2kr4/ppp2p2/3p2rp/3P3q/1P2P1n1/P1PQ2PB/3N1PKP/R7 w - - 11 23',
  'f2f3 h5h3 g2h3 g4f2 h3g2 f2d3',
  'Your queen gives itself up to pull the king onto a worse square. There your knight checks it and attacks the queen as well, which you take next.',
)
puzzle(
  'y5E52',
  1066,
  '7k/1p2rpnP/2Pq2p1/p7/8/2Q2B2/PP6/2K4R b - - 0 32',
  'b7c6 c3g7 h8g7 h7h8q',
  'Your queen gives itself up to pull the king into the open. The new queen lands right next to the king, and your rook protects it.',
)
puzzle(
  'A7lan',
  1096,
  '7k/p7/1p3n2/8/8/3Qb1PK/PP1r3P/8 w - - 8 35',
  'd3e3 d2h2 h3h2 f6g4 h2g2 g4e3',
  'Your rook gives itself up to pull the king onto a worse square. There your knight checks it and attacks the queen as well, which you take next.',
)
puzzle(
  'S5a03',
  1109,
  '8/2pN3p/3qQnk1/5p2/8/6P1/5PPK/8 w - - 3 40',
  'd7e5 d6e5 e6e5 f6g4 h2g1 g4e5',
  'Your queen gives itself up to pull the queen onto a worse square. There your knight forks king and queen, and you take the queen next.',
)
puzzle(
  'RPjgA',
  1114,
  '3k2rr/1p3R2/p1q5/P4Q2/2Pp4/3P2p1/6Pp/1R5K w - - 4 33',
  'b1b7 c6g2 h1g2 h2h1q',
  'Your queen gives itself up to pull the king into the open. The new queen lands right next to the king, and your rook protects it, while your pawn covers the way out.',
)
puzzle(
  'MkVLL',
  1167,
  '1kbn3r/pPp3qp/3b4/3p2p1/Q2P4/2PB4/P4PPP/1R2N1K1 b - - 0 20',
  'c8d7 a4a7 b8a7 b7b8q',
  'Your queen gives itself up to pull the king into the open. The new queen lands right next to the king, and your rook protects it, while your bishop covers the way out.',
)
puzzle(
  'DN6VV',
  1176,
  '8/p5p1/Pkb2p1p/4pB2/1K3P1P/2R1P1P1/3r4/8 b - - 0 41',
  'd2g2 c3c6 b6c6 f5e4 c6b6 e4g2',
  'Your rook gives itself up to pull the king onto a worse square. There your bishop checks it and attacks the rook as well, which you take next.',
)
puzzle(
  '4LlJc',
  1185,
  'r2q1bQ1/p1p2Q1R/bpk1p3/2n1P3/5B2/4P3/PPPp1PP1/2K5 w - - 0 26',
  'c1d1 a6e2 d1e2 d2d1q',
  'Your bishop gives itself up to pull the king into the open. The new queen lands right next to the king, and your queen protects it.',
)
puzzle(
  'fveu4',
  1210,
  'rnbq1b1r/pp4kp/4pnp1/2p1N3/3P4/1QP5/PP3PPP/RNB1K2R b KQ - 0 9',
  'h8g8 c1h6 g7h6 e5f7 h6g7 f7d8',
  'Your bishop gives itself up to pull the king onto a worse square. There your knight checks it and attacks the queen as well, which you take next.',
)
puzzle(
  'hhBpJ',
  1262,
  '8/1pp1bR2/p3k2N/8/r7/3PPK2/8/8 b - - 3 39',
  'a4h4 f7e7 e6e7 h6f5 e7d7 f5h4',
  'Your rook gives itself up to pull the king onto a worse square. There your knight checks it and attacks the rook as well, which you take next.',
)
puzzle(
  'DcrJb',
  1267,
  '2rb1rk1/2q3P1/p2p3p/1p2p3/2b5/2P1B3/PPB2P2/R3K1R1 b Q - 0 30',
  'f8f7 c2h7 g8h7 g7g8q',
  'Your bishop gives itself up to pull the king into the open. The new queen lands right next to the king, and your rook protects it.',
)
puzzle(
  'rLGWn',
  1268,
  '8/3r1kp1/2QP1n1p/8/5P2/6P1/7P/2K5 w - - 7 46',
  'c1d2 d7d6 c6d6 f6e4 d2d3 e4d6',
  'Your rook gives itself up to pull the queen onto a worse square. There your knight forks king and queen, and you take the queen next.',
)
puzzle(
  'jjZbv',
  1316,
  'r1r3k1/3N1p1p/1qnb2p1/p2p1p2/QppP1P2/2P3P1/PP1N1P1P/R3R1K1 b - - 5 21',
  'b6d8 e1e8 d8e8 d7f6 g8f8 f6e8',
  'Your rook gives itself up to pull the queen onto a worse square. There your knight forks king and queen, and you take the queen next.',
)
puzzle(
  'gxnS8',
  1352,
  'rn2k2r/p4ppp/qpp1p3/3p1b2/1BPPn3/PQP1P2P/5PP1/R3KBNR w KQkq - 4 12',
  'c4d5 a6f1 e1f1 e4d2 f1e1 d2b3',
  'Your queen gives itself up to pull the king onto a worse square. There your knight checks it and attacks the queen as well, which you take next.',
)
puzzle(
  'IBvGU',
  1358,
  '8/4kp1p/6b1/8/3KP1P1/2P2n1P/1p6/1R6 w - - 0 32',
  'd4d5 g6e4 d5e4 f3d2 e4d3 d2b1',
  'Your bishop gives itself up to pull the king onto a worse square. There your knight checks it and attacks the rook as well, which you take next.',
)
puzzle(
  '9cpvG',
  1369,
  'r1bqrnk1/5p1P/p3p2Q/1p1pP1b1/8/2NB4/PPP2PP1/R3K2R b KQ - 0 18',
  'g8h8 h6g7 h8g7 h7h8q',
  'Your queen gives itself up to pull the king into the open. The new queen lands right next to the king, and your rook protects it, while your bishop covers the way out.',
)
puzzle(
  'yBy2W',
  1419,
  'r1b2rk1/pp2q1pp/4p3/4Q3/2B5/P7/1B3PPP/3R2K1 b - - 0 20',
  'c8d7 d1d7 e7d7 c4e6 g8h8 e6d7',
  'Your rook gives itself up to pull the queen onto a worse square. There your bishop forks king and queen, and you take the queen next.',
)

theme({
  id: 'intermezzo',
  group: 'next',
  name: 'In-between move',
  tag: 'Something stronger comes before the move everyone expects. Also called a zwischenzug.',
  look: 'They took something, and you want to take back. Wait a moment. Is there a check or a bigger threat first? What you wanted to take is still there afterwards.',
  target: '4r1k1/5pp1/7p/8/3q4/5N2/5P2/4R1K1 w - - 0 1',
  marks: ['d4'],
  arrows: [
    ['e1', 'e8'],
    ['f3', 'd4'],
  ],
})
puzzle(
  '1iAlc',
  832,
  'r1bq1k1r/pp3p1p/6p1/1B1pb3/8/2N1P1P1/PP3PP1/R2QK2R w KQ - 2 14',
  'd1d5 e5c3 b2c3 d8d5',
  "You don't take back at once. First your bishop takes the knight with check, which White has to answer. The queen is still there, and you take it next.",
)
puzzle(
  'rOfir',
  882,
  'r2qkb1r/ppp2ppp/2n1pn2/6B1/2pP4/2N2BPP/PP2PP2/R2QK2R b KQkq - 0 9',
  'd8d4 f3c6 b7c6 d1d4',
  "You don't take back at once. First your bishop takes the knight with check, which Black has to answer. The queen is still there, and you take it next.",
)
puzzle(
  'zlTNJ',
  891,
  '6k1/2p4R/2r1r3/3p2N1/3P4/P6P/2P2PP1/6K1 w - - 1 30',
  'h7c7 e6e1 g1h2 c6c7',
  "You don't take back at once. First your rook gives check, which White has to answer. The rook is still there, and you take it next.",
)
puzzle(
  'gOOty',
  906,
  'r5k1/4pp1p/5bp1/8/1NP5/PQ2Pq2/5P2/3R2K1 b - - 2 31',
  'a8a3 d1d8 g8g7 b3a3',
  "You don't take back at once. First your rook gives check, which Black has to answer. The rook is still there, and you take it next.",
)
puzzle(
  'JY3yo',
  969,
  'rnbqk2r/pp3pp1/5b1p/2pp4/8/2NP2P1/PP2PPBP/R2QK1NR w KQkq - 0 9',
  'g2d5 f6c3 b2c3 d8d5',
  "You don't take back at once. First your bishop takes the knight with check, which White has to answer. The bishop is still there, and you take it next.",
)
puzzle(
  's92AG',
  1001,
  'r2qkbnr/1pp2ppp/4b3/p3P3/2Pn4/5N2/PP2PPPP/R1BQKB1R w KQkq - 0 8',
  'f3d4 f8b4 c1d2 d8d4',
  "You don't take back at once. First your bishop gives check, which White has to answer. The knight is still there, and you take it next.",
)
puzzle(
  'BCDJh',
  1008,
  'r2q1rk1/1b3pbp/p2p1np1/3B2N1/Pp2N3/8/1P3PPP/R1BQR1K1 b - - 0 17',
  'b7d5 e4f6 d8f6 d1d5',
  "You don't take back at once. First your knight takes the knight with check, which Black has to answer. The bishop is still there, and you take it next.",
)
puzzle(
  'U5d1j',
  1022,
  '4r1k1/pppN1ppp/5q2/3r4/8/8/P3QPPP/R3R1K1 b - - 3 20',
  'e8e2 d7f6 g7f6 e1e2',
  "You don't take back at once. First your knight takes the queen with check, which Black has to answer. The rook is still there, and you take it next.",
)
puzzle(
  '3RKYF',
  1078,
  'r5k1/5pp1/Pq4p1/R1Q3P1/2p1P2P/1p2P3/1K6/8 b - - 2 38',
  'a8a6 c5c8 g8h7 a5a6',
  "You don't take back at once. First your queen gives check, which Black has to answer. The rook is still there, and you take it next.",
)
puzzle(
  'dtGVQ',
  1104,
  '2rr2k1/Q4ppp/8/3B4/2P5/6P1/b4P1P/6K1 b - - 0 24',
  'a2c4 a7f7 g8h8 d5c4',
  "You don't take back at once. First your queen takes the pawn with check, which Black has to answer. The bishop is still there, and you take it next.",
)
puzzle(
  'iAUeF',
  1148,
  'r1b2rk1/3pnpbp/pq4p1/4p3/3nP3/1BN2NB1/PPP2PPP/R2Q1RK1 w - - 2 13',
  'g3e5 d4f3 d1f3 g7e5',
  "You don't take back at once. First your knight takes the knight with check, which White has to answer. The bishop is still there, and you take it next.",
)
puzzle(
  'dAOZo',
  1158,
  'r4rk1/ppqR2pp/2pp4/3n4/2P5/2PP1QPP/PB4B1/R5K1 b - - 0 18',
  'f8f3 d7c7 d5c7 g2f3',
  "You don't take back at once. First your rook takes the queen, which Black has to answer. The rook is still there, and you take it next.",
)
puzzle(
  'iY0Eu',
  1186,
  '8/5R2/5pp1/4p1k1/6r1/4PK2/5P2/8 w - - 0 42',
  'f7f6 e5e4 f3e2 g5f6',
  "You don't take back at once. First your pawn gives check, which White has to answer. The rook is still there, and you take it next.",
)
puzzle(
  '3kOjo',
  1246,
  '8/p1p1k1p1/1p6/3P1Br1/1PP1p1P1/2K1Rb2/P7/8 b - - 2 32',
  'f3g4 e3e4 e7d8 f5g4',
  "You don't take back at once. First your rook takes the pawn with check, which Black has to answer. The bishop is still there, and you take it next.",
)
puzzle(
  'QXDI1',
  1264,
  '4kb1r/p2n1pp1/np1qp3/3p2Pp/2rQ3P/P3PPB1/1PP5/2KR2NR w k - 0 17',
  'g3d6 c4d4 d1d4 f8d6',
  "You don't take back at once. First your rook takes the queen, which White has to answer. The bishop is still there, and you take it next.",
)
puzzle(
  'RmAtU',
  1277,
  '8/pp4p1/3kn2p/4R3/r2P4/8/3R1KPP/8 b - - 4 33',
  'a4d4 e5e6 d6e6 d2d4',
  "You don't take back at once. First your rook takes the knight with check, which Black has to answer. The rook is still there, and you take it next.",
)
puzzle(
  'tsjhA',
  1282,
  'rnb2rk1/1p4bp/p2p2p1/2pPp1Bn/4P2P/2N1Qq1B/PPP2P2/2KR3R w - - 5 18',
  'h3c8 f3e3 g5e3 f8c8',
  "You don't take back at once. First your queen takes the queen with check, which White has to answer. The bishop is still there, and you take it next.",
)
puzzle(
  'CPu1B',
  1365,
  '8/8/8/5pk1/7R/5P1K/r5P1/8 b - - 0 55',
  'a2g2 f3f4 g5f6 h3g2',
  "You don't take back at once. First your pawn gives check, which Black has to answer. The rook is still there, and you take it next.",
)
puzzle(
  'oXtxC',
  1378,
  '8/k7/ppp5/2r5/8/2K1QP2/PPP3q1/6R1 w - - 2 43',
  'e3c5 g2f3 c3d2 b6c5',
  "You don't take back at once. First your queen takes the pawn with check, which White has to answer. The queen is still there, and you take it next.",
)
puzzle(
  'JAKuT',
  1398,
  '8/8/1p3p2/1n1Nk3/2K3P1/8/8/8 w - - 0 42',
  'd5f6 b5d6 c4b3 e5f6',
  "You don't take back at once. First your knight gives check, which White has to answer. The knight is still there, and you take it next.",
)

theme({
  id: 'sacrifice',
  group: 'next',
  name: 'Sacrifice',
  tag: 'Give something up now and get more back.',
  look: "Don't skip the checks and captures that seem to lose a piece. Play each one out in your head to the end. Some of them lead to mate.",
  target: '5r1k/4N1pp/8/8/2R5/3Q4/8/6K1 w - - 0 1',
  marks: ['h7', 'h8'],
  arrows: [
    ['d3', 'h7'],
    ['c4', 'h4'],
  ],
})
puzzle(
  '9Ricp',
  719,
  '6k1/p3pp1p/2n3p1/1q6/1r6/2QR4/5PPP/3R2K1 b - - 1 27',
  'b4c4 d3d8 c6d8 d1d8 b5e8 d8e8',
  "You give up the rook to open the way to the king. One more check, and then the rook gives check, and your queen covers the king's way out.",
)
puzzle(
  '0z0dc',
  767,
  'r5kb/p1q2p1p/1p2b1pB/2p5/4N3/5P1P/PP2R1P1/4Q1K1 b - - 3 27',
  'e6c4 e4f6 h8f6 e2e8 a8e8 e1e8',
  "You give up the knight to open the way to the king. One more check, and then the queen gives check, and your bishop covers the king's way out.",
)
puzzle(
  'zYpg6',
  796,
  '3rq3/p6k/5Rpn/6Q1/3r4/1P3B2/P4PPP/R5K1 w - - 4 35',
  'f6f4 d4d1 a1d1 d8d1 f3d1 e8e1',
  "You give up the rook to open the way to the king. One more check, and then the queen gives check, and the king's own pieces stand in its way.",
)
puzzle(
  'Ti2bP',
  808,
  '1k1rr3/p3q1b1/1ppN2pp/8/2n3P1/Q6P/PPPR1P2/2K4R w - - 1 26',
  'd6c4 e7e1 h1e1 e8e1 d2d1 e1d1',
  'You give up the queen to open the way to the king. One more check, and then the rook lands right next to the king, and your rook protects it.',
)
puzzle(
  't79k2',
  873,
  '6k1/3q2pp/5p1r/1pb1Pb2/2p2P1P/2P2BP1/7Q/2B2R1K w - - 0 35',
  'f1d1 d7d1 f3d1 f5e4 h2g2 e4g2',
  'You give up the queen for a moment. Two moves later your bishop takes the queen, and you are ahead.',
)
puzzle(
  'ZeJQo',
  902,
  '3r1rk1/pbpq1pp1/1p1bp2p/3n4/P2PN3/2PQ1N2/1PB2PPP/R3R1K1 b - - 8 22',
  'd5f4 e4f6 g7f6 d3h7',
  'You give up the knight. Once the pawn has taken it, there is mate: the queen lands right next to the king, and your bishop protects it.',
)
puzzle(
  'RovUT',
  951,
  '5rk1/p1p1nqpp/Pp1p1r2/1P2p3/2PPQ1n1/4PNPb/3B3P/R3R1KB w - - 3 23',
  'f3g5 f6f1 e1f1 f7f1 a1f1 f8f1',
  'You give up the rook to open the way to the king. One more check, and then the rook lands right next to the king, and your bishop protects it.',
)
puzzle(
  'YLsnk',
  954,
  '5rk1/1pP2qp1/8/6r1/8/PQ6/6PB/R6K w - - 2 37',
  'b3b7 f7f1 a1f1 f8f1 h2g1 g5h5',
  "You give up the queen to open the way to the king. One more check, and then the rook gives check, and the king's own pieces stand in its way.",
)
puzzle(
  '3Sw2k',
  991,
  '1r4k1/5p1p/2p1p1p1/p7/PqPQ4/1P1R1P2/1K4PP/8 b - - 8 30',
  'b4a4 d4d8 b8d8 d3d8 g8g7 b3a4',
  'You give up the queen for a moment. Two moves later your pawn takes the queen, and you are ahead.',
)
puzzle(
  '718nx',
  1043,
  'rn1q1b1r/pppb1Q2/2k1p2p/2Ppp1p1/P2P4/4P1P1/1P1N1PP1/R3KB1R b KQ - 0 14',
  'a7a6 f1b5 a6b5 a4b5 c6b5 a1a8',
  'You give up the bishop for a moment. Two moves later your rook takes the rook, and you are ahead.',
)
puzzle(
  'd7Uc2',
  1096,
  '2r1k2r/p4ppp/1p1bp3/3p4/3P1q2/1PP4Q/PB3PPP/4RRK1 b k - 1 21',
  'f4d2 e1e6 f7e6 h3e6 d6e7 e6c8',
  'You give up the rook for a moment. Two moves later your queen takes the rook, and you are ahead.',
)
puzzle(
  'Xv2Iw',
  1131,
  '2r1qrk1/pb4pp/1p2pb2/3pNp2/2pPnP2/2P1PN2/PPB1Q1PP/R4R1K w - - 2 18',
  'f1g1 e4g3 h2g3 e8h5 f3h2 h5e2',
  'You give up the knight for a moment. Two moves later your queen takes the queen, and you are ahead.',
)
puzzle(
  'NUYQX',
  1146,
  'r5k1/8/3R1BP1/5p2/2N1bP2/3n4/r7/4RK2 w - - 1 47',
  'e1e2 a2a1 f6a1 a8a1 e2e1 a1e1',
  'You give up the rook to open the way to the king. One more check, and then the rook lands right next to the king, and your knight protects it, while your bishop covers the way out.',
)
puzzle(
  'dvvDX',
  1171,
  '5rbk/1pp1r1pp/p2p4/4qP2/P2RP3/2P2Q1P/2B3P1/3R3K b - - 6 33',
  'f8f6 d4d5 g8d5 d1d5 e5d5 e4d5',
  'You give up the rook for a moment. Two moves later your pawn takes the queen, and you are ahead.',
)
puzzle(
  'YkV2L',
  1229,
  '2kr1r2/p7/1p2q2p/2p3p1/Q7/2P1p3/P1P1R1PP/4R1K1 w - - 0 27',
  'e2e3 e6e3 e1e3 d8d1 e3e1 d1e1',
  "You give up the queen to open the way to the king. One more check, and then the rook gives check, and your rook covers the king's way out.",
)
puzzle(
  'D2OQo',
  1269,
  '5rk1/p4p2/3p1QpK/2p5/2P1q3/6R1/7P/8 b - - 1 33',
  'e4e5 g3g6 f7g6 f6g6 e5g7 g6g7',
  'You give up the rook to open the way to the king. One more check, and then the queen lands right next to the king, and your king protects it.',
)
puzzle(
  'PHpm3',
  1310,
  '8/1p5r/k1p2RRP/3r4/2K5/8/8/8 b - - 5 55',
  'h7e7 f6c6 b7c6 g6c6 a6a5 c4d5',
  'You give up the rook for a moment. Two moves later your king takes the rook, and you are ahead.',
)
puzzle(
  'KZm3x',
  1323,
  '4r1k1/1r2pp1p/4b1pB/2q1P3/4N2Q/1n5P/1P3PP1/3BR1K1 b - - 6 31',
  'c5b4 e4f6 e7f6 h4f6 b4f8 h6f8',
  'You give up the knight for a moment. Two moves later your bishop takes the queen, and you are ahead.',
)
puzzle(
  '6GoAL',
  1359,
  'r1b1rnk1/p7/2PP3b/1N2p3/4P1pq/6p1/P1Q1B1P1/2RR1NK1 w - - 3 27',
  'd6d7 h6e3 f1e3 h4h2 g1f1 h2h1',
  "You give up the bishop to open the way to the king. One more check, and then the queen gives check, and your pawn covers the king's way out.",
)
puzzle(
  'c1qcJ',
  1420,
  'Q7/6K1/6R1/4q3/2k5/8/8/5r2 w - - 19 66',
  'g7h6 f1h1 a8h1 e5h8 h6g5 h8h1',
  'You give up the rook for a moment. Two moves later your queen takes the queen, and you are ahead.',
)

// ───────────────────────── Attack and defense ─────────────────────────

theme({
  id: 'kingsideAttack',
  group: 'attack',
  name: 'Attack on the king',
  tag: 'More of your pieces near the king than it has defenders.',
  look: 'Count the pieces that reach a square next to the king, first yours and then theirs. With at least two more, an attack usually works. Then start with the checks.',
  target: '5rk1/5ppp/8/6N1/8/3B4/2Q2PPP/6K1 w - - 0 1',
  marks: ['g8', 'h7'],
  arrows: [['c2', 'h7']],
})
puzzle(
  'wVO93',
  765,
  '6k1/4rpNp/3N2pB/p7/1p4q1/1P1P3b/P1P2Q1P/4n2K b - - 4 37',
  'e7e2 f2f7 g8h8 f7f8',
  "First the queen takes the pawn with check. The king has only one square. Then the queen gives check, and the king's own pieces stand in its way.",
)
puzzle(
  '00gNl',
  820,
  '6k1/5R2/pp4p1/2p4p/7P/1P1r4/P3r1PK/5R2 b - - 0 38',
  'd3d2 f7f8 g8h7 f1f7 h7h6 f8h8',
  "First the rook gives check. The king runs. One more check, and then the rook gives check, and your pawn and your rook cover the king's way out.",
)
puzzle(
  'UrcqI',
  853,
  '2r3k1/5ppp/b3p3/p3N3/P2PBP1q/B3P3/2Q3PP/1R2b1K1 w - - 1 28',
  'c2d1 h4f2 g1h1 f2f1',
  "First the queen gives check. The king has only one square. Then the queen gives check, and the king's own pieces stand in its way.",
)
puzzle(
  'Iab9D',
  898,
  'r4rk1/pp2p1bp/1qp3p1/3bp3/4N3/3P4/PPP2PPP/R1BQR1K1 w - - 3 15',
  'e4c3 b6f2 g1h1 f2g2',
  'First the queen takes the pawn with check. The king has only one square. Then the queen lands right next to the king, and your bishop protects it.',
)
puzzle(
  'jeuFS',
  926,
  'rn2r2k/p4ppB/2pbq3/6N1/3P2b1/3Qn3/PPP3PP/R2N1RK1 b - - 1 16',
  'e6d5 g5f7 d5f7 f1f7',
  'First the knight takes the pawn with check. The queen has to take it. After that your rook takes the queen.',
)
puzzle(
  'fXai3',
  945,
  '5rk1/1QRn2p1/p2pp1Bp/P2p4/3P2nq/4P3/1P3PPP/R5K1 w - - 3 24',
  'h2h3 h4f2 g1h1 f2f1 a1f1 f8f1',
  "First the queen takes the pawn with check. The king has only one square. One more check, and then the rook gives check, and your knight covers the king's way out.",
)
puzzle(
  'z6Ibe',
  965,
  '6k1/5p1p/p2p2p1/1p1P4/3QnP2/2N1n2P/PPr3P1/R3q1K1 w - - 2 32',
  'a1e1 c2g2 g1h1 e4f2',
  "First the rook takes the pawn with check. The king has only one square. Then the knight gives check, and your knight and your rook cover the king's way out.",
)
puzzle(
  'vwXs4',
  978,
  '8/4Rk2/p5r1/1p5p/7B/1Pn3PP/P1q2PK1/4R3 b - - 3 41',
  'f7f8 e7e8 f8g7 e1e7 g7h6 e8h8',
  "First the rook gives check. The king runs. One more check, and then the rook gives check, and your bishop and your rook cover the king's way out.",
)
puzzle(
  '9sRY3',
  1050,
  '8/4Rpk1/Bp6/8/5np1/2N5/PP3b1K/8 w - - 0 34',
  'a6c4 g4g3 h2h1 g3g2 h1h2 g2g1q',
  'First the pawn gives check. The king has only one square. One more check, and then the new queen lands right next to the king, and your bishop protects it, while your knight covers the way out.',
)
puzzle(
  'n5rrU',
  1096,
  '8/8/4k3/p6p/2P3rK/3p4/P2Qb3/8 w - - 14 52',
  'h4h3 e2f1 h3h2 g4g2 d2g2 f1g2',
  'First the bishop gives check. The king runs. After that your bishop takes the queen.',
)
puzzle(
  'FDvoq',
  1124,
  'r3B3/1b2p1k1/p2p2p1/2p3Np/5PnP/2Q5/PPP1K3/q7 b - - 1 31',
  'g7g8 e8f7 g8f8 c3h8',
  "First the bishop gives check. The king has only one square. Then the queen gives check, and your knight covers the king's way out.",
)
puzzle(
  'mTclJ',
  1156,
  '8/3k1Qp1/4p3/pN1p4/r7/4q2P/6PK/8 b - - 0 36',
  'd7d8 f7c7 d8e8 b5d6 e8f8 c7f7',
  'First the queen gives check. The king has only one square. One more check, and then the queen lands right next to the king, and your knight protects it.',
)
puzzle(
  'kTW1z',
  1177,
  '8/8/5kp1/7p/3n1B1P/3Q1bP1/P3rK2/8 w - - 2 43',
  'f2f1 f3g2 f1g1 d4f3 d3f3 g2f3',
  'First the bishop gives check. The king has only one square. After that your bishop takes the queen.',
)
puzzle(
  'dlR74',
  1224,
  '2q1r1k1/ppp2pp1/2n3Q1/7p/3Pr3/1BP4P/PP4P1/4RRK1 b - - 0 27',
  'e4e1 g6f7 g8h8 f7h5',
  "First the queen takes the pawn with check. The king runs. Then the queen gives check, and your bishop covers the king's way out.",
)
puzzle(
  '8vnx6',
  1246,
  '3r1r1k/bB4p1/7p/p3n3/4Q3/P7/1P4PP/R1B2K2 w - - 2 23',
  'f1e2 f8f2 e2e1 e5d3 e4d3 d8d3',
  'First the rook gives check. The king has only one square. After that your rook takes the queen.',
)
puzzle(
  'Bs9vX',
  1271,
  'r5nr/ppNk1ppp/3p4/2b1p3/2B1P2q/P1PP1P1b/1P3P1P/R1BQR1K1 w - - 1 13',
  'c7a8 h4f2 g1h1 h3g2',
  'First the queen takes the pawn with check. The king has only one square. Then the bishop lands right next to the king, and your queen protects it.',
)
puzzle(
  'BRzls',
  1328,
  '5r2/ppp1k3/2n5/2b1p1P1/4P1n1/2PP4/PP3PP1/R1B2RK1 w - - 1 23',
  'b2b4 c5f2 f1f2 f8f2',
  'First the bishop takes the pawn with check. The rook takes it. After that your rook takes the rook.',
)
puzzle(
  '9PWGI',
  1356,
  '8/6R1/1r3p1k/4p3/3p4/2rP2RP/6PK/1q6 b - - 5 48',
  'c3d3 g3g6 h6h5 g2g4 h5h4 g6h6',
  "First the rook gives check. The king has only one square. One more check, and then the rook gives check, and your king, your pawn and your rook cover the king's way out.",
)
puzzle(
  '5tmpT',
  1373,
  '3k4/4RK2/8/2B2P2/8/8/8/4q3 b - - 14 71',
  'e1c3 c5b6 d8c8 e7c7 c3c7 b6c7',
  'First the bishop gives check. The king runs. After that your bishop takes the queen.',
)
puzzle(
  '0uXIy',
  1412,
  '1k1r4/8/pB2p3/4Pp2/2p2b1q/1P3Q2/P6r/1K4R1 b - - 0 40',
  'd8d3 g1g8 h4d8 g8d8 d3d8 b6d8',
  'First the rook gives check. The queen steps in between. After that your bishop takes the rook.',
)

theme({
  id: 'defensiveMove',
  group: 'attack',
  name: 'Defensive move',
  tag: 'Find out what they threaten, then the move that stops it.',
  look: 'What would they play if it were their turn again? Look at their checks and captures. Then find the move that stops it, best of all one that attacks something too.',
  target: '6k1/5ppp/2b5/8/6q1/8/5PPP/3Q2K1 w - - 0 1',
  marks: ['g2'],
  arrows: [['g4', 'g2']],
})
defend(
  'wOrWt',
  1059,
  '8/2B2k2/6pp/1P2K3/r5P1/7P/8/8 b - - 1 48',
  'a4a7 b5b6 a7a5 e5d6 a5b5 d6c6',
  'a7c7',
  "Black's rook threatened to take your bishop. Your pawn guards it.",
)
defend(
  'Lpvas',
  1074,
  '2r3k1/3q1pp1/1B5p/R3P3/1p6/3b1NP1/PP1Q1K1P/8 w - - 4 37',
  'b6d4 c8c2 d2c2 d3c2 a5a8 g8h7',
  'd2d3',
  "White's queen threatened to take your bishop. Your rook attacks the queen first, and the bishop guards the rook.",
)
defend(
  'NMuHp',
  1088,
  '5rk1/3B2p1/3p3p/2pPqp2/P1P5/7P/3Q1PP1/6K1 b - - 1 35',
  'f8f7 d7e6 e5a1 g1h2',
  'f7d7',
  "Black's rook threatened to take your bishop. Your bishop steps to the one square where a pawn guards it.",
)
defend(
  'HB5cD',
  1123,
  '8/6pk/3Qp2q/2p4P/p3PR2/6P1/6K1/2r5 b - - 0 34',
  'h6h5 f4h4 c1c2 g2h3',
  'h5h1',
  'Black threatened mate, starting with a queen check in the corner. Your rook steps in between and attacks her.',
)
defend(
  'p9w3F',
  1160,
  '2k4r/pp2bppp/4n2n/4P3/8/2N1BP1B/PP3P1P/R2K4 w - - 5 17',
  'c3d5 h8d8 a1c1 c8b8 d1e2 d8d5',
  'd5e7',
  "White's knight threatened to take your bishop. Your rook attacks the knight, and it has no time to take.",
)
defend(
  'iGrpi',
  1164,
  '8/8/8/8/R4pk1/7p/5n1K/8 w - - 0 68',
  'h2g1 g4g3 a4a3 f4f3',
  'g1f2',
  "White's king threatened to take your knight. Your king comes to guard it.",
)
defend(
  'TBVTg',
  1176,
  '8/8/8/5p2/4kPp1/R5P1/4r3/6K1 w - - 6 51',
  'g1f1 e2e3 a3a4 e4f3',
  'f1e2',
  "White's king threatened to take your rook. Your rook steps next to your king, which guards it there.",
)
defend(
  'oyJS0',
  1196,
  'r1bqkbnr/ppp3pp/3p4/4pn2/6B1/2NP4/PPP2PPP/R1BQK1NR w KQkq - 0 7',
  'd1f3 f5d4 g4h5 g7g6',
  'g4f5',
  "White's bishop threatened to take your knight. Your knight moves away and attacks the queen, so you lose no time.",
)
defend(
  '4rUcG',
  1199,
  '3n1rk1/p1BP1ppp/1p6/2bR4/8/P1P2P1P/2r3P1/4R2K b - - 0 32',
  'c5f2 e1e8 c2c1 h1h2',
  'f2e1',
  "Black's bishop threatened to take your rook. Your rook moves away and pins theirs to its king.",
)
defend(
  '175Jv',
  1241,
  '8/pp2Q1nk/2p4p/3q1pp1/3P4/6P1/PP1B1P1P/6K1 b - - 3 28',
  'd5d4 d2c3 d4d1 g1g2',
  'd4d2',
  "Black's queen threatened to take your bishop. Your bishop moves away and attacks the knight beside their king, together with your queen.",
)
defend(
  's5TlT',
  1243,
  '2r5/3RP3/5kp1/5p1p/5P2/2p5/6PP/3K4 b - - 0 37',
  'f6e6 d7d8 c3c2 d1c1 e6e7 d8c8',
  'e6d7',
  "Black's king threatened to take your rook. Your rook moves away and attacks theirs.",
)
defend(
  'CBHPv',
  1256,
  '3r1rk1/1pq3bp/2np2p1/p1p1pn2/P1N2P2/2PP2PP/1P2Q1B1/R1B2RK1 w - - 0 16',
  'g3g4 f5g3 g2d5 g8h8 e2g2 g3f1',
  'g4f5',
  "White's pawn threatened to take your knight. Your knight moves away and attacks a rook.",
)
defend(
  'ay5Ir',
  1297,
  'r3r1k1/pppq1pbp/3p1pp1/2nP4/P3P3/2NB1Q1P/1PP2PP1/2KR3R b - - 0 13',
  'c5a4 d3b5 a4c3 b5d7 g7h6 d1d2',
  'a4c3',
  "Black's knight threatened to take your knight. Your bishop attacks the queen, and she is worth more than your knight.",
)
defend(
  'IU1Ub',
  1303,
  '3r2k1/5pp1/7p/1Q6/PR6/4P2P/r1q2PP1/5RK1 w - - 5 29',
  'b5b6 d8d1 b6b8 g8h7 g1h2 d1f1',
  'b6d8',
  "White's queen threatened to take your rook. Your rook moves away and attacks theirs.",
)
defend(
  'qxUFA',
  1312,
  'r1b1kb1r/p1pp1p2/2p4p/6p1/4q3/6B1/PPP1BPPP/R2QK2R b KQkq - 1 11',
  'e4g2 e2f3 f8b4 c2c3',
  'g2h1',
  "Black's queen threatened to take your rook. Your bishop guards the rook and attacks the queen at the same time.",
)
defend(
  '6h0a7',
  1347,
  '2kr3r/ppp2pp1/3b4/4p1Pp/3pP3/3PN2q/PPQ1KP2/2R2B2 b - - 2 20',
  'h3h4 e3f5 h4g4 f2f3 g4f5 e4f5',
  'd4e3',
  "Black's pawn threatened to take your knight. Your knight moves away and attacks the queen.",
)
defend(
  'H66Au',
  1364,
  'r1bqk1nr/pp2bppp/3p4/2p1Q3/4P3/4B3/PPP2PPP/RN2KB1R w KQkq - 0 8',
  'e5g7 e7f6 f1b5 c8d7',
  'g7h8',
  "White's queen threatened to take your rook. Your bishop attacks the queen and guards the rook behind her.",
)
defend(
  'ZEOJ2',
  1391,
  '8/5RPk/8/6K1/8/6p1/8/7r b - - 0 54',
  'h7g8 g5g6 h1h6 g6h6 g8f7 h6h7',
  'g8f7',
  "Black's king threatened to take your rook. Your king comes to guard it.",
)
defend(
  '3cXhq',
  1392,
  'r1bqk2r/pp2ppbp/3p1np1/2pP4/4PB2/2N1Q3/PPP2PPP/R3KB1R w KQkq - 4 9',
  'f4h6 f6g4 f1b5 c8d7 b5d7 d8d7',
  'h6g7',
  "White's bishop threatened to take your bishop. Your knight attacks that bishop, so taking yours only trades them.",
)
defend(
  'bpAph',
  1413,
  '4r1k1/pbp2p1p/1p1p1Pp1/3P4/2P1r1qN/1P6/P2Q2NP/5RK1 b - - 3 25',
  'e4e2 d2h6 g4d4 g1h1 d4f6 f1f6',
  'e2d2',
  "Black's rook threatened to take your queen. Your queen moves away to the square next to the king, and now you threaten mate yourself.",
)

theme({
  id: 'quietMove',
  group: 'attack',
  name: 'Quiet move',
  tag: 'No check and no capture, and still the strongest move.',
  look: "No check or capture works? Look for a move that prepares one. Can another piece join in, line up with the target, or take away the king's last square?",
  target: '5rk1/5p1p/5Pp1/8/8/8/3Q1PPP/6K1 w - - 0 1',
  marks: ['g7'],
  arrows: [['d2', 'h6']],
})
puzzle(
  'zLVSH',
  969,
  'r3k2r/ppp1nppp/8/3pR3/3P1P2/2P5/PP3PPP/R5K1 b kq - 3 15',
  'c7c6 a1e1 e8c8 e5e7',
  "No check and no capture, but your second rook lines up behind the first, and Black can't save the knight.",
)
puzzle(
  'e1PUp',
  989,
  '5rk1/ppp2ppp/2n5/4p3/PP6/2P4P/Q2P2PK/RNq5 b - - 1 17',
  'c6e7 b1a3 c1a1 a2a1',
  'No check and no capture, but your knight opens the line from your rook to the queen, and she has no way out.',
)
puzzle(
  '5r0T9',
  1070,
  '4r1k1/p7/b3P2p/3P1Rp1/1P2p3/4P3/2p3PP/2B3K1 w - - 1 37',
  'f5e5 e8f8 h2h3 f8f1 g1h2 f1c1',
  'No check and no capture, but your rook threatens mate. White has to stop it, and that costs the bishop.',
)
puzzle(
  '3Urs5',
  1093,
  '1k1r3r/Rpp2ppp/5n2/4p3/2P5/1PP1BP2/5P1P/5RK1 b - - 2 18',
  'd8d3 f1a1 b8c8 a7a8 c8d7 a8h8',
  'No check and no capture, but your rook threatens mate. Black has to stop it, and that costs the rook.',
)
puzzle(
  'bY2FQ',
  1115,
  '1k4r1/1pp3pp/8/5R2/1r6/R7/6PP/6K1 b - - 2 26',
  'b4d4 f5a5 c7c6 a5a8 b8c7 a8g8',
  'No check and no capture, but your rook threatens mate. Black has to stop it, and that costs the rook.',
)
puzzle(
  '9NS1h',
  1122,
  '1R6/5ppk/2p1b2p/8/3Pq3/2P1P1P1/P4P1P/2R2BK1 w - - 7 26',
  'a2a4 e6d5 f1d3 e4d3',
  'No check and no capture, but your bishop threatens mate. White has to stop it, and that costs the bishop.',
)
puzzle(
  'ZjDHp',
  1130,
  '2r2rk1/5p2/1q2p1bQ/3p4/3P1B2/2p1P2P/5PP1/R5K1 b - - 0 31',
  'b6d8 f4e5 f7f6 h6g6',
  'No check and no capture, but your bishop threatens mate. Black has to stop it, and that costs the bishop.',
)
puzzle(
  'okEkk',
  1137,
  '7r/8/3Q2qk/3p4/2pPp3/4P3/PP4P1/1R4K1 w - - 4 45',
  'd6d5 h8g8 d5g8 g6g8',
  'No check and no capture, but your rook threatens mate. White has to stop it, and that costs the queen.',
)
puzzle(
  'iX4Ud',
  1187,
  'r4r2/1np2kp1/3p1pR1/3P4/Pp2P2q/1N3p2/1P3P2/R2B1QK1 w - - 2 31',
  'g6g3 f8h8 f1h3 h4h3 g3h3 h8h3',
  'No check and no capture, but your rook threatens mate. White has to stop it, and that costs the rook.',
)
puzzle(
  'Ynk0Y',
  1200,
  'r1b2rk1/pp3p2/1n3PpB/4n3/3p3R/3B4/PPP3PP/R6K b - - 4 23',
  'f8e8 h6g7 g6g5 h4h8',
  "No check and no capture, but your bishop prepares a mate that Black can't stop. The rook lands right next to the king, and your bishop protects it, while your pawn covers the way out.",
)
puzzle(
  'OOU8p',
  1224,
  '8/2R5/4p3/1P2Pn2/8/1kP4P/p7/1K6 w - - 0 42',
  'b1a1 f5e3 c3c4 e3c2',
  "No check and no capture, but your knight prepares a mate that White can't stop. The knight gives check, and your king and your pawn cover the king's way out.",
)
puzzle(
  'zZBLy',
  1229,
  '8/5p1k/7p/3b1p1K/5P1P/5PR1/8/8 w - - 9 57',
  'g3h3 f7f6 h3g3 d5f7 g3g6 f7g6',
  "No check and no capture, but your pawn takes away the king's last free squares. Then the bishop mates.",
)
puzzle(
  'YpmmA',
  1263,
  'r7/p2k1pp1/2p1p1p1/3p4/PPBPn2q/2P1P3/2Q2PPK/R4R2 w - - 1 23',
  'h2g1 a8h8 f2f3 h4h2',
  "No check and no capture, but your rook prepares a mate that White can't stop. The queen lands right next to the king, and your rook protects it, while your knight covers the way out.",
)
puzzle(
  'IyZ3v',
  1293,
  'r1b5/1pp2Rk1/p2p2p1/3P2N1/2P3p1/7P/PP6/2K5 b - - 3 28',
  'g7h6 h3h4 g4g3 f7h7',
  "No check and no capture, but your pawn prepares a mate that Black can't stop. The rook lands right next to the king, and your knight protects it, while your pawn covers the way out.",
)
puzzle(
  '6kCrB',
  1307,
  'r1bq1rk1/1ppn1pp1/p2bpn2/4N3/3P1P1Q/2P2R2/PP4PP/RNB3K1 b - - 5 13',
  'd6e7 f3h3 f6h5 h4h5',
  'No check and no capture, but your rook threatens mate. Black has to stop it, and that costs the knight.',
)
puzzle(
  'Ujn7h',
  1341,
  '6k1/p5P1/1p1p2K1/2p1p3/4p1R1/3r4/P7/8 b - - 1 38',
  'e4e3 g4h4 e3e2 h4h8',
  "No check and no capture, but your rook prepares a mate that Black can't stop. The rook lands right next to the king, and your pawn protects it, while your king covers the way out.",
)
puzzle(
  'MVDnF',
  1344,
  '5k2/5P2/5K2/5P2/2N5/8/8/1r6 b - - 2 85',
  'b1g1 c4e5 g1a1 e5d7',
  "No check and no capture, but your knight prepares a mate that Black can't stop. The knight gives check, and your king and your pawn cover the king's way out.",
)
puzzle(
  'TpxQU',
  1381,
  'r7/2p3p1/p5Np/2P2R2/1P2p3/P5kP/6P1/7K w - - 9 40',
  'f5e5 a8d8 e5e4 d8d1 e4e1 d1e1',
  'No check and no capture, but your rook prepares the attack, and only then come the checks that mate.',
)
puzzle(
  'nrN1h',
  1391,
  'r2qk2r/pb1np1b1/1pp2nQ1/3p3p/2PP1B1P/4PN2/PP1N1PP1/R3K2R b KQkq - 0 11',
  'e8f8 f3g5 d8e8 g5e6 f8g8 g6g7',
  'No check and no capture, but your knight prepares the attack, and only then come the checks that mate.',
)
puzzle(
  'FAIQk',
  1414,
  '8/8/5N1P/8/n7/k7/p7/K7 w - - 1 52',
  'h6h7 a4c5 h7h8q c5b3',
  "No check and no capture, but your knight prepares a mate that White can't stop. The knight gives check, and your king and your pawn cover the king's way out.",
)

theme({
  id: 'trappedPiece',
  group: 'attack',
  name: 'Trapped piece',
  tag: 'It is under attack and has no safe square left.',
  look: 'Which of their pieces has the fewest squares to go to? Attack it with something cheaper, or take away its last way out.',
  target: '6k1/5ppp/p7/1pp5/3p4/1B6/PPP2PPP/6K1 b - - 0 1',
  marks: ['b3'],
  arrows: [['c5', 'c4']],
})
puzzle(
  'OOqxd',
  917,
  '2kR2nr/p4ppp/1bp5/4B3/1P6/5P2/P4P1P/RN4K1 b - - 0 18',
  'c8d8 e5g7 g8e7 g7h8',
  'Your bishop attacks the rook, and it has no safe square to go to. You take it next.',
)
puzzle(
  'LMFwt',
  970,
  'r1b1k1nr/pppp1ppp/8/4nP2/1b3B2/2N3P1/PPP1N2P/R3KB1R b KQkq - 4 11',
  'e5f3 e1f2 b4c5 f2f3',
  'Your king attacks the knight, and it has no safe square to go to. You take it next.',
)
puzzle(
  'y5IJO',
  978,
  '8/7k/6pp/8/3b4/4N1PP/7K/8 w - - 2 52',
  'e3g4 h6h5 g4f6 d4f6',
  'Your pawn attacks the knight, and it has no safe square to go to. You take it next.',
)
puzzle(
  '2QUwp',
  992,
  '8/4kp2/4pRp1/1p2P3/p1pP4/P1P3n1/1P2K3/8 w - - 8 49',
  'e2f3 g3h5 f3g4 h5f6',
  'Your knight attacks the rook, and it has no safe square to go to. You take it next.',
)
puzzle(
  'pVH5O',
  1035,
  'rnbqkb1r/ppp1p1pp/8/3p1p2/3Pn3/6P1/PPPNPPBP/R1BQK1NR w KQkq - 0 5',
  'b2b3 e4c3 c1b2 c3d1',
  'Your knight attacks the queen, and she has no safe square to go to. You take her next.',
)
puzzle(
  'JY6eq',
  1052,
  'r6k/pp2b2p/3p2qr/3Qp3/P3Pp2/1P3PpP/6P1/2R2RNK b - - 3 31',
  'e7d8 d5b7 g6e8 b7a8',
  'Your queen attacks the rook, and it has no safe square to go to. You take it next.',
)
puzzle(
  'LH6m5',
  1097,
  'rn2kb1r/ppq1pppp/5n2/3p1b2/3P4/5NP1/PP1NPP1P/R1BQKB1R w KQkq - 1 7',
  'f1g2 f5c2 e1g1 c2d1',
  'Your bishop attacks the queen, and she has no safe square to go to. You take her next.',
)
puzzle(
  'M98Td',
  1099,
  '3r4/p2P1k2/1p5q/5p2/P1PR4/3RP1PP/1P3P2/6K1 b - - 0 35',
  'h6h3 d4h4 h3g4 h4g4',
  'Your rook attacks the queen, and she has no safe square to go to. You take her next.',
)
puzzle(
  'twe90',
  1126,
  '8/8/8/2k5/2P5/P7/BPK4r/8 w - - 3 48',
  'c2d3 h2b2 a2b1 b2b1',
  'Your rook attacks the bishop, and it has no safe square to go to. You take it next.',
)
puzzle(
  'xzUUR',
  1178,
  '2k1r3/pNp3P1/2P3K1/8/PP6/8/7b/8 b - - 1 49',
  'h2e5 g6f7 e8e7 f7e7',
  'Your king attacks the rook, and it has no safe square to go to. You take it next.',
)
puzzle(
  '4h0GS',
  1180,
  'r1b3kq/1p6/p5p1/3pppN1/3n1Q2/2NB1P2/PP3KP1/R7 w - - 0 24',
  'f4g3 f5f4 g3h3 c8h3',
  'Your pawn attacks the queen, and she has no safe square to go to. You take her next.',
)
puzzle(
  'YZ6bR',
  1205,
  '8/6k1/7p/8/5K2/8/5p1r/5R2 b - - 1 49',
  'h6h5 f4g3 h5h4 g3h2',
  'Your king attacks the rook, and it has no safe square to go to. You take it next.',
)
puzzle(
  'qVzJ3',
  1218,
  '2r1k2r/1b4pp/p2pN1q1/R1pPpp2/1Q6/1P1P3P/1P3PP1/5RK1 w k c6 0 21',
  'd5c6 b7c6 e6f4 e5f4',
  'Your bishop takes away the last way out. The knight is attacked and has nowhere to go.',
)
puzzle(
  'qzkvO',
  1273,
  'rnb1k1nr/1ppp1ppp/p3p3/8/2B1q3/P1P5/1P1P1QPP/RNB1K1NR w KQkq - 0 7',
  'c4e2 e4c2 d2d4 c2c1',
  'Your queen attacks the bishop, and it has no safe square to go to. You take it next.',
)
puzzle(
  'vaNky',
  1276,
  '1b6/pR4p1/4K1k1/P4p1p/1P3P1P/3r2P1/8/8 b - - 3 48',
  'd3d6 e6e7 d6d3 b7b8',
  'Your king takes away the last way out. The bishop is attacked and has nowhere to go.',
)
puzzle(
  'j7KLS',
  1328,
  '8/5k2/p2p3p/1p3pb1/1P1Pp3/P3P1P1/3KN2P/8 b - - 1 40',
  'f7f6 h2h4 f6g6 h4g5',
  'Your pawn attacks the bishop, and it has no safe square to go to. You take it next.',
)
puzzle(
  'Khe7l',
  1351,
  'r3kb1r/4pppp/5n2/3p4/1n1P1B2/Ppp1P3/1P1NRPPP/RB4K1 w kq - 0 17',
  'b2c3 b3b2 a1a2 b4a2',
  'Your pawn attacks the rook, and it has no safe square to go to. You take it next.',
)
puzzle(
  '9EUc8',
  1358,
  '8/7B/3p1kp1/1p1P4/2bK1P1P/1p6/1P6/8 w - - 1 43',
  'd4e4 f6g7 h7g8 g7g8',
  'Your king attacks the bishop, and it has no safe square to go to. You take it next.',
)
puzzle(
  'XX36I',
  1395,
  '2kr2nr/pp3pp1/2pp1qbp/4p3/2BbP1PP/2NP1P1R/PPPB4/R2QK3 b Q - 0 14',
  'h6h5 d2g5 h5g4 g5f6',
  'Your bishop attacks the queen, and she has no safe square to go to. You take her next.',
)
puzzle(
  'VktQa',
  1401,
  '8/5p2/4P1p1/3k1PPn/6K1/1p6/8/B7 b - - 0 44',
  'f7e6 f5g6 h5g7 a1g7',
  'Your pawn takes away the last way out. The knight is attacked and has nowhere to go.',
)

// ───────────────────────── Mixed ─────────────────────────

theme({
  id: 'mixed',
  group: 'mixed',
  name: 'Mixed set',
  tag: 'All of the themes, and nobody tells you which one.',
  look: 'As in a game: look for checks, captures and attacks, in that order. First yours, then theirs.',
  target: '1r2k2r/4bppp/p2ppn2/q1p1P1B1/1nP3PP/2N2N2/1PPQ1P2/2KR3R w k - 1 17',
  marks: [],
  arrows: [],
})
puzzle(
  'aXAF2',
  702,
  '5R2/8/5p2/4p3/4P2k/4PK2/8/r7 w - - 17 49',
  'f8f6 a1f1 f3e2 f1f6',
  'Your rook checks the king, and the rook stands right behind it. The king has to step aside, and you take the rook.',
  'skewer',
)
puzzle(
  'NQBMO',
  704,
  '7r/1pr1p1n1/p1k1b3/2p4p/2P1NPpP/1P4P1/P1KRB3/3R4 b - - 0 24',
  'e6f5 d2d6 e7d6 d1d6',
  'First the rook gives check. The pawn has to take it. Then the rook lands right next to the king, and your knight protects it, while your pawn covers the way out.',
  'mateIn2',
)
puzzle(
  'MXFHN',
  705,
  '5rk1/5pp1/4pP1p/2Pp3R/2n5/r3B3/2P1BP2/2K4R w - - 1 27',
  'f6g7 a3a1',
  "The rook gives check, and your knight covers the king's way out.",
  'mateIn1',
)
puzzle(
  'J4yoS',
  726,
  '5r1k/pb3rpp/8/2Q5/4q3/P4PP1/1Pp4P/2R2RK1 b - - 0 25',
  'f7f3 c5f8 f3f8 f1f8',
  "First the queen takes the rook with check. The rook has to take it. Then the rook checks along the back row, and the king's own pawns shut it in.",
  'backRankMate',
)
puzzle(
  'QkR08',
  729,
  '8/3r2kp/p2PQ1p1/1p2pp2/1P3q2/P1N5/5p2/3K1R2 b - - 1 39',
  'd7d6 e6d6 f4d4 d6d4',
  'The rook just moved to a square that nothing protects. Take it.',
  'hangingPiece',
)
puzzle(
  'are8w',
  730,
  '2kr3r/2p5/p2p1p2/1p1Bn3/3pP2p/2P5/PP3P2/RN2R1K1 w - - 2 21',
  'c3d4 e5f3 g1h1 f3e1',
  'Your knight attacks the king and the rook at once. The king has to move, and you take the rook.',
  'fork',
)
puzzle(
  '4DSKD',
  731,
  'rnb1kb1r/4pp1p/p5p1/1pp1q3/8/8/PPPPBPPP/R1BQR1K1 b kq - 1 12',
  'c8b7 e2b5 a6b5 e1e5',
  "Your bishop moves with check and opens the line from your rook to their queen. Black can't answer both, and you take the queen.",
  'discoveredAttack',
)
puzzle(
  'RaoKN',
  746,
  '4r1k1/p4p2/1p2q1p1/7p/5b2/1Q3B1P/PP3PP1/3R2K1 w - - 2 32',
  'f3d5 e6e1 d1e1 e8e1',
  "You give up the queen. Once the rook has taken it, there is mate: the rook gives check, and your bishop covers the king's way out.",
  'sacrifice',
)
puzzle(
  'xhzWa',
  765,
  'R3Nk2/6p1/2p1K2p/4p2n/p2p4/5P2/4r3/8 b - - 3 48',
  'f8g8 e8f6',
  "Your knight moves out of the way, and your rook gives check. The knight checks as well, and the king can't escape both.",
  'discoveredCheck',
)
puzzle(
  'D9gwt',
  767,
  '8/4b2k/p6p/1rp1pP2/Np6/1P3P1P/2P4K/4R3 w - - 0 30',
  'e1e5 e7d6 f3f4 d6e5',
  "Your bishop pins the rook to its king. It can't move away, and you take it next.",
  'pin',
)
puzzle(
  'BvSRV',
  777,
  'r1bqkbnr/pp1p1ppp/2n1p3/4P3/2B1N3/5N2/PB3PPP/R2QK2R b KQkq - 4 9',
  'g8e7 e4d6',
  'The knight jumps in with check, and the king is boxed in by its own pieces.',
  'smotheredMate',
)
puzzle(
  'oY7ZK',
  827,
  'r3kbnr/ppp1ppp1/2n4p/3q4/3P1B2/5B2/PPP2PPP/RN1QK2R b KQkq - 0 7',
  'd5d4 f3c6 b7c6 d1d4',
  "You don't take back at once. First your bishop takes the knight with check, which Black has to answer. The queen is still there, and you take it next.",
  'intermezzo',
)
puzzle(
  'UsKaN',
  835,
  '5k2/1n3p2/p1br1p1p/1p3p2/1P6/8/P4PPP/2R1R1K1 b - - 0 30',
  'd6e6 e1e6 f7e6 c1c6',
  'Only the rook guarded the bishop. You take the guard first, and then the bishop falls.',
  'capturingDefender',
)
puzzle(
  'KMdOv',
  860,
  '2kr1b1r/8/1pp1P1R1/3p2N1/4P1p1/2Nb4/PP4P1/R1B3K1 w - - 0 20',
  'g5f7 f8c5 c1e3 c5e3',
  "First the bishop gives check. The bishop steps in between. Then the bishop gives check, and your bishop and your rook cover the king's way out.",
  'kingsideAttack',
)
puzzle(
  'gXZHx',
  895,
  'r2qk2r/pp3ppp/4pn2/2b2b2/3P4/1PPn1PP1/4N1BP/RNBQ1R1K w kq - 1 14',
  'd4c5 d3f2 f1f2 d8d1',
  'The rook was guarding the queen. Your knight gives itself up to pull it away, and then you take the queen.',
  'deflection',
)
puzzle(
  'NrJ43',
  935,
  '7k/q6n/5pp1/2p1p2p/1p2P2P/1P2PR2/rNP3P1/1Q4K1 w - - 5 40',
  'g1h2 a2a1 b1d1 a1d1',
  'Your rook attacks the queen, and she has no safe square to go to. You take her next.',
  'trappedPiece',
)
puzzle(
  '4NZQt',
  948,
  'r6k/4p2p/3p1qp1/3P4/2N1R1P1/1P6/p1P1Q3/K7 w - - 3 31',
  'c4b2 f6b2 a1b2 a2a1q',
  'Your queen gives itself up to pull the king into the open. The new queen lands right next to the king, and your rook protects it.',
  'attraction',
)
puzzle(
  'I8tFC',
  1029,
  'rnq2r2/p1bbnpp1/1p2N1k1/1P1pP3/6Q1/PN6/1BP2PPP/R3K2R b KQ - 0 18',
  'g6h7 g4g7',
  'The queen lands right next to the king, and your knight protects it.',
  'mateIn1',
)
puzzle(
  'FaKFb',
  1036,
  'r5k1/pp5p/2p3p1/3P4/1q2P3/6P1/PbQ1b1BP/1R4K1 w - - 0 24',
  'c2e2 b2d4 g1h1 b4b1',
  "Your bishop moves with check and opens the line from your queen to their rook. White can't answer both, and you take the rook.",
  'discoveredAttack',
)
puzzle(
  'ni5pR',
  1046,
  '7r/1p1R4/p3pkq1/4p3/4Pbpr/6N1/PPP1QPP1/3R2K1 w - - 4 29',
  'g1f1 h4h1 g3h1 h8h1',
  "First the rook gives check. The knight has to take it. Then the rook checks along the back row, and the king's own pawns shut it in.",
  'backRankMate',
)
puzzle(
  'fWuNy',
  1047,
  '2Q3k1/5pp1/1q2p2p/1P6/5P2/6P1/1R4KP/3r4 b - - 2 31',
  'g8h7 c8c2 h7g8 c2d1',
  'Your queen attacks the king and the rook at once. The king has to move, and you take the rook.',
  'fork',
)
puzzle(
  '5sZfD',
  1050,
  '3r1bk1/3P1p1p/5np1/pN6/4P3/P2Q1B2/1P3qPP/2R4K w - - 1 25',
  'c1c2 f2e1 d3f1 e1f1',
  "First the queen gives check. The queen steps in between. Then the queen gives check, and the king's own pieces stand in its way.",
  'mateIn2',
)
puzzle(
  'DfaEZ',
  1065,
  '1r2k2r/4bppp/p2ppn2/q1p1P1B1/1nP3PP/2N2N2/1PPQ1P2/2KR3R w k - 1 17',
  'e5f6 a5a1 c3b1 b4a2',
  'First the queen gives check. The knight steps in between. Then the knight jumps in with check, and the king is boxed in by its own pieces.',
  'smotheredMate',
)
defend(
  'fbIdb',
  1073,
  '6k1/p2pn3/1pnNp1q1/4R3/1P1P4/P4r2/3Q2PP/6K1 b - - 1 26',
  'f3a3 e5g5 g8h7 g5g6 a3a1 g1f2',
  'c6e5',
  "Black's knight threatened to take your rook. Your rook moves away and pins the queen to her king.",
  'defensiveMove',
)
puzzle(
  'bC8bn',
  1077,
  '3rr1k1/p4pp1/bp5p/1QnqN3/5P2/2P1P3/P5PP/3R1RK1 w - - 0 20',
  'd1d5 a6b5 d5d8 e8d8',
  'Nothing protects the queen, and it is the best of the loose pieces, so you take it.',
  'hangingPiece',
)
puzzle(
  'WVdyB',
  1078,
  '2k3r1/p7/2pqp3/1pN4p/3P2rP/1P3QP1/P1P2P2/3R1RK1 w - - 0 27',
  'f3f7 g4g3 f2g3 d6g3 g1h1 g3h4',
  "You give up the rook to open the way to the king. One more check, and then the queen gives check, and your rook covers the king's way out.",
  'sacrifice',
)
puzzle(
  'XaBiQ',
  1083,
  '2k5/1pp5/5q2/Q3pNp1/3pPnP1/P2P1K2/8/8 b - - 7 40',
  'f6h8 a5a8 c8d7 a8h8',
  'Your queen checks the king, and the queen stands right behind it. The king has to step aside, and you take the queen.',
  'skewer',
)
puzzle(
  'Wip8p',
  1091,
  '1k1r3r/ppq2pp1/2p1pn2/4bbBp/3P3P/1BP2P2/PP2Q1P1/R4K1R w - - 0 20',
  'd4e5 f5d3 e2d3 d8d3',
  'Your bishop pins the queen to its king. It can only take your bishop, and you take back.',
  'pin',
)
puzzle(
  'xMIAY',
  1091,
  '5rk1/5p1p/r1p3pP/6q1/p4n2/P1N2P2/1PPQ2P1/2KR3R w - - 3 23',
  'd2d4 f4e2 c1b1 e2d4',
  'Your knight moves out of the way, and your queen gives check. White has to deal with the check, and your knight takes the queen.',
  'discoveredCheck',
)
puzzle(
  'cXXuu',
  1113,
  '8/1pQ2pkp/1p3bp1/4N3/2b5/4R2P/5PPK/2q5 w - - 0 28',
  'c7c4 f6e5 e3e5 c1c4',
  "You don't take back at once. First your bishop takes the knight with check, which White has to answer. The queen is still there, and you take it next.",
  'intermezzo',
)
puzzle(
  'KgKYO',
  1115,
  'r1b1k2r/pp1n1ppp/2n1p3/qB1pP1B1/1b1P4/2N2N1P/PP3PP1/R2QK2R w KQkq - 5 11',
  'g5d2 b4c3 d2c3 a5b5',
  'Only the knight guarded the bishop. You take the guard first, and then the bishop falls.',
  'capturingDefender',
)
puzzle(
  'BitCk',
  1130,
  '4kb1r/p2b1ppp/4p3/8/2p1q3/6P1/PP2PP1P/R1BQ1RK1 w k - 0 13',
  'c1e3 d7c6 f2f3 e4e3',
  'No check and no capture, but your bishop threatens mate. White has to stop it, and that costs the bishop.',
  'quietMove',
)
puzzle(
  'vd86c',
  1144,
  'r3k1nr/1p3pp1/pq2p2p/3pP3/6Q1/1N5P/PP3PP1/R4RK1 b kq - 2 17',
  'b6d8 g4g7 d8g5 g7h8',
  'Your queen attacks the rook, and it has no safe square to go to. You take it next.',
  'trappedPiece',
)
puzzle(
  'iLPHc',
  1154,
  '8/p3pRk1/6p1/6b1/8/2P5/PP2q3/1K3R2 b - - 1 29',
  'g7g8 f7f8 g8h7 f1f7 h7h6 f8h8',
  "First the rook gives check. The king runs. One more check, and then the rook gives check, and your rook covers the king's way out.",
  'kingsideAttack',
)
puzzle(
  'eBUiM',
  1167,
  '3r2k1/5p2/p2P1qpb/7p/1P6/P2Q3P/5PP1/4R1K1 b - - 0 40',
  'f6d6 e1e8 d8e8 d3d6',
  'The rook was guarding the queen. Your rook gives itself up to pull it away, and then you take the queen.',
  'deflection',
)
puzzle(
  'ltfDa',
  1203,
  '6r1/3P1q1k/R7/5p2/2pBpP2/2P1P1bP/P3Q1p1/6K1 w - - 1 49',
  'a6f6 g3h2 g1h2 g2g1q',
  'Your bishop gives itself up to pull the king into the open. The new queen lands right next to the king, and your rook protects it.',
  'attraction',
)
defend(
  'TirkI',
  1259,
  '1r6/6k1/5p2/1P3p1p/1KP3pP/8/7R/8 b - - 1 45',
  'g4g3 h2g2 f5f4 c4c5',
  'g3h2',
  "Black's pawn threatened to take your rook. Your rook steps in front of the pawn and stops it.",
  'defensiveMove',
)
puzzle(
  'rFfkr',
  1264,
  'r6r/2R1kp1p/p3ppb1/3p4/3P2P1/4P2P/P7/5RK1 b - - 2 23',
  'e7d6 f1c1 g6c2 c1c2 a6a5 c2c6',
  'No check and no capture, but your second rook shuts the king in. Then the rooks mate together.',
  'quietMove',
)
puzzle(
  '61rmg',
  1371,
  'r2q1rk1/1p3pb1/p1n1p1pR/3p4/3P4/P1N2BP1/1PPQ1PP1/2K4R b - - 0 16',
  'c6d4 h6h8 g7h8 d2h6 d8g5 h6g5',
  'You give up the rook for a moment. Two moves later your queen takes the queen, and you are ahead.',
  'sacrifice',
)
puzzle(
  'q6uNJ',
  1374,
  '7k/p1p3p1/1qB4p/4PQ2/8/2P5/Pr3nPP/R4RK1 w - - 3 25',
  'c6f3 f2h3 g1h1 b6g1 f1g1 h3f2',
  'First the knight gives check. The king has only one square. Then the queen gives itself up right next to the king, and the rook that takes it blocks the last way out. Now the knight mates a king that is boxed in by its own pieces.',
  'smotheredMate',
)
puzzle(
  'kp69o',
  1374,
  '1R6/3k4/8/3n1N1p/r4P1P/8/5K2/8 w - - 0 50',
  'b8b5 a4f4 f2g2 f4f5',
  'Your rook attacks the king and the knight at once. The king has to move, and you take the knight.',
  'fork',
)
puzzle(
  'qG9z1',
  1377,
  'r1bqr1k1/2pp1pp1/p1n2n1p/8/B2pP2B/1R1P2Q1/P1P2PPP/5RK1 b - - 3 17',
  'e8e5 a4c6 d7c6 g3e5',
  'Only the knight guarded the rook. You take the guard first, and then the rook falls.',
  'capturingDefender',
)
puzzle(
  'HNauN',
  1378,
  '8/1p1k1p1r/1P3Rp1/5p2/1KP2P2/1P6/7P/8 w - - 1 43',
  'b4b5 d7e7 f6c6 b7c6',
  'Your king attacks the rook, and it has no safe square to go to. You take it next.',
  'trappedPiece',
)
puzzle(
  'sraBO',
  1381,
  '2r1k2r/1R3pp1/B3p1p1/2bp2B1/3n2P1/5P2/P1P4P/5RK1 w k - 1 27',
  'c2c3 d4f3 g1g2 f3g5',
  'Your knight moves out of the way, and your bishop gives check. White has to deal with the check, and your knight takes the bishop.',
  'discoveredCheck',
)
puzzle(
  '8MKFN',
  1387,
  '8/kp5Q/pb6/8/8/8/P2p1qPP/1R5K w - - 0 36',
  'h7c2 f2e1 b1e1 d2e1q',
  "First the queen gives check. The rook has to take it. Then the new queen checks along the back row, and the king's own pawns shut it in.",
  'backRankMate',
)
puzzle(
  '5p5nU',
  1395,
  '2rq1rk1/4bppp/p1np1nb1/3Np3/1p2P3/1B3N1P/PPP2PP1/R1BQR1K1 b - - 1 16',
  'g6e4 d5f6 e7f6 e1e4',
  "You don't take back at once. First your knight takes the knight with check, which Black has to answer. The bishop is still there, and you take it next.",
  'intermezzo',
)
defend(
  '4JjrF',
  1396,
  '3r2k1/p1Qbqpp1/1p1N3p/1P2p3/P7/1n1P2P1/4PP1P/R1R3K1 w - - 7 24',
  'd6b7 d8c8 c7c8 d7c8 c1c8 g8h7',
  'c7d8',
  "White's queen threatened to take your rook. Your rook moves over and attacks her, and your bishop guards it.",
  'defensiveMove',
)
puzzle(
  '4Cn5H',
  1397,
  '5rk1/5pp1/p4r1p/1p1Pp3/P6q/3BP2P/1PQ3P1/4RK1R w - - 1 25',
  'f1e2 f6f2 e2d1 f2c2',
  'Your rook checks the king, and the queen stands right behind it. The king has to step aside, and you take the queen.',
  'skewer',
)
puzzle(
  'TozmB',
  1397,
  '7k/1pp4P/6K1/p7/4N3/8/1n6/4b3 b - - 1 47',
  'e1b4 e4g5 a5a4 g5f7',
  "No check and no capture, but your knight prepares a mate that Black can't stop. The knight gives check, and your king and your pawn cover the king's way out.",
  'quietMove',
)
puzzle(
  'SOBdU',
  1401,
  '7k/8/Q4p2/1p6/6P1/7P/PK2q3/8 w - - 19 50',
  'b2a3 b5b4 a3b4 e2a6',
  "Your pawn moves with check and opens the line from your queen to their queen. White can't answer both, and you take the queen.",
  'discoveredAttack',
)
puzzle(
  'HJbdA',
  1407,
  '5q2/p2R1rkp/6p1/8/3Q3P/6P1/7K/8 b - - 12 39',
  'g7g8 d7d8 f8d8 d4d8',
  'Your rook pins the queen to its king. It can only take your rook, and you take back.',
  'pin',
)
puzzle(
  'kY4Jp',
  1407,
  'r1bq2k1/ppp2Rp1/1b4Qp/3pr3/3P4/2P5/PP1N2PP/R5K1 b - - 1 18',
  'd8g5 f7g7 g8h8 g6h7',
  'First the rook takes the pawn with check. The king runs. Then the queen lands right next to the king, and your rook protects it.',
  'kingsideAttack',
)
puzzle(
  'i1kYK',
  1410,
  'r6k/pbppn1rn/1p2p2R/5p2/2PP1N2/4P2R/PP3PP1/2K2B2 b - - 4 21',
  'e7g8 f4g6 g7g6 h6h7',
  'The rook was guarding the mating square. Your knight gives itself up to pull it away, and then the rook gives mate.',
  'deflection',
)
puzzle(
  '1hxbS',
  1411,
  '8/pp1R4/2p4p/4k3/2P5/3N1qP1/P6K/8 b - - 7 36',
  'e5f6 d7f7 f6f7 d3e5 f7f6 e5f3',
  'Your rook gives itself up to pull the king onto a worse square. There your knight checks it and attacks the queen as well, which you take next.',
  'attraction',
)
puzzle(
  'elitp',
  1413,
  '5Q2/6rk/4p2p/3q4/5R2/7P/6PK/8 w - - 4 46',
  'f4f7 d5g2',
  'The queen lands right next to the king, and your rook protects it.',
  'mateIn1',
)
puzzle(
  'X8cEJ',
  1415,
  '8/2N5/3k4/3p2p1/1b1P4/4PK2/8/8 w - - 4 54',
  'c7d5 d6d5 f3g4 b4e7',
  'The knight just moved to a square that nothing protects. Take it.',
  'hangingPiece',
)
puzzle(
  'R81Ui',
  1416,
  '4Q3/6pp/5rk1/3p4/1P1P3K/4P2P/8/6q1 b - - 2 42',
  'g6f5 e8e5 f5g6 e5h5',
  'First the queen gives check. The king has only one square. Then the queen lands right next to the king, and your king protects it.',
  'mateIn2',
)
