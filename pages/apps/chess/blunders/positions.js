/* The positions of /chess/blunders, "Is this move safe?", for chapters 1, 4 and 6 of
"How to Win at Chess, Next Level" (Levy Rozman). They are not from the book. They come
from the Lichess puzzle database (https://database.lichess.org/#puzzles), free to reuse
under CC0. The page reads this file as it is.

Each set has a picture (`target`, with `marks` and `arrows` on it), a line for the list
(`tag`) and what to look for (`look`). Under it are the positions, easiest first. All start
with the Lichess ID and the rating of the puzzle the position comes from:

  mistake(id, rating, position, moves, better, why, kind)
    moves   the move offered to you, and then how the other side punishes it
    better  a move that keeps what the mistake loses
  safe(id, rating, position, moves, why, kind)
    moves   the move offered to you, and if there is one, the reply you might be afraid
            of with your answer to it

`why` is the sentence shown after the answer. In the mixed set `kind` names what the
position is about. Changed words need nothing else. After adding or changing positions,
run tools/build.js (see CLAUDE.md). */
export const SETS = []
const set = o => SETS.push({ marks: [], arrows: [], side: 'w', ...o, lines: [] })
const add = (id, rating, fen, moves, o) => {
  const { lines } = SETS.at(-1)
  lines.push({ id, name: `Position ${lines.length + 1}`, rating, fen, moves: moves.split(' '), ...o })
}
const mistake = (id, rating, fen, moves, better, why, kind) =>
  add(id, rating, fen, moves, { safe: false, better, why, kind })
const safe = (id, rating, fen, moves, why, kind) => add(id, rating, fen, moves, { safe: true, why, kind })

// ───────────────────────── A piece with a job ─────────────────────────

set({
  id: 'guard',
  group: 'leave',
  name: 'A piece with a job',
  tag: 'Is the piece you want to move guarding something?',
  look: 'Before a piece moves, ask what it is guarding: another piece, or a square next to your king. If it is guarding nothing, or something else guards the same thing, it can go.',
  target: '6k1/5ppp/2n5/8/3B4/5N2/5PPP/6K1 w - - 0 1',
  marks: ['f3', 'd4'],
  arrows: [['c6', 'd4']],
})
safe(
  '2j7U4',
  702,
  'r3r1k1/pp3pp1/2p4p/8/4R3/1PqP1Q2/P4PPP/3R2K1 w - - 2 20',
  'f3e2 e8e4 d3e4',
  'Your queen was guarding the rook, but your pawn guards it too and would take back.',
)
safe(
  'erwHq',
  747,
  '2r3k1/1p2ppbp/3pb1p1/8/1Q5P/P3qP2/1PPR2P1/2K2B1R w - - 5 19',
  'c1d1 e3d2 b4d2',
  'Your king was guarding the rook, but your queen guards it too and would take back.',
)
mistake(
  'ERbiQ',
  790,
  'r4bk1/5pp1/p2R3p/7N/3Q1B2/7P/b4PPK/4q3 b - - 3 31',
  'f8d6 d4g7',
  'e1e2',
  "Your bishop was guarding the pawn in front of your king, and now White's queen takes it with mate.",
)
mistake(
  'BBn6L',
  823,
  '8/5p1p/8/6pk/8/3P1qPP/2Q2n1K/3R4 w - - 1 40',
  'd1d2 f3h1',
  'd1f1',
  "Your rook was guarding the back row, where Black's queen now gives mate.",
)
mistake(
  '1nXzq',
  875,
  'r1bqkb1r/pp1pnppp/4p3/2p5/2PnP3/2NP4/PP2NPPP/R1BQKB1R w KQkq - 3 6',
  'g2g3 d4f3',
  'e2d4',
  "Your pawn was guarding the square where Black's knight now gives mate.",
)
safe(
  'p5y8v',
  1035,
  '2rqr1k1/1pp2ppp/1n2p3/pb2P3/Pb2P3/1B2B3/1P2QPPP/2RR2K1 w - - 0 18',
  'e2b5 d8d1 b3d1',
  'Your queen was guarding the rook, but your other bishop guards it too and would take back.',
)
mistake(
  'EuMgD',
  1055,
  'r1bqk2r/pp3pp1/2n4p/2bpp3/4n2B/P1N4P/1PP1PPP1/R2QKBNR w KQkq - 2 10',
  'h4d8 c5f2',
  'c3e4',
  "Your bishop won the queen but stopped guarding the pawn beside your king, and Black's bishop gives mate there.",
)
safe(
  '5Q0gh',
  1153,
  '2k5/ppp2pp1/2prb3/4Q3/2N1PBp1/2P3P1/PP2B1qr/R3KR2 w Q - 0 18',
  'e2g4 g2f1 e1f1',
  'Your bishop was guarding the rook, but your king guards it too and would take back.',
)
mistake(
  'g7svz',
  1170,
  '5rk1/4bpp1/2Bp2bp/4p3/1r2P3/q4N1P/4QPP1/1RR3K1 w - - 0 30',
  'b1b4 a3c1 e2f1 c1c6',
  'g1h2',
  "Your two rooks were guarding each other, and now that one has left, Black's queen takes the other for free.",
)
mistake(
  '94Rdd',
  1207,
  '2k1q2r/1b1r3p/1Q3p2/p7/P2n4/B1Np2P1/5P1P/1R3RK1 w - - 2 24',
  'c3b5 d4e2',
  'f1c1',
  "Your knight was guarding the square where Black's knight now gives mate.",
)
mistake(
  'zDbZ4',
  1231,
  '5rk1/2pp4/8/4Pppp/6nQ/2P2R1P/3q2P1/4R1K1 w - - 0 29',
  'h4h5 d2e1 f3f1 e1e3',
  'h4g3',
  "Your queen was the only piece guarding the rook on your back row, and now Black's queen takes it for free.",
)
safe(
  'DMcUh',
  1253,
  'r1b3k1/ppp2ppp/3p4/2q1r3/3N2n1/2PB1Q2/P4PPP/R3R1K1 b - - 1 16',
  'g4f6 e1e5 c5e5',
  'Your knight was guarding the rook, but your queen guards it too and would take back.',
)
safe(
  'TkdCl',
  1307,
  'r1b1kb1r/ppp1qppp/2n2n2/6B1/3p4/2NP1N2/PPP1QPPP/R3KB1R w KQkq - 0 9',
  'c3b5 e7e2 f1e2',
  'Your knight was guarding the queen, but your bishop guards her too, so taking her is only a trade of queens.',
)
safe(
  'LRj3G',
  1376,
  'r4rk1/1p2bp1p/1qn1p1pQ/6P1/pP1PBB2/2P5/P4P1P/R3K2R b KQ - 0 19',
  'e7b4 h6f8 a8f8',
  'Your bishop was guarding the rook, but your other rook guards it too and would take back.',
)

// ───────────────────────── The back row ─────────────────────────

set({
  id: 'backRank',
  group: 'leave',
  name: 'The back row',
  tag: 'Does anyone still guard the row your king stands on?',
  look: 'Your king stands behind its own pawns. Before a rook or the queen leaves, or takes something far away, ask who guards the back row now, and whether the king has a way out.',
  target: '3r2k1/5ppp/8/8/8/8/p4PPP/R5K1 w - - 0 1',
  marks: ['a1', 'g1'],
  arrows: [['d8', 'd1']],
})
mistake(
  'Sgvux',
  743,
  '3q2k1/5ppp/pnQ5/2p1r3/6B1/1P6/P4PPP/R5K1 w - - 0 26',
  'a1d1 d8d1 g4d1 e5e1',
  'g2g3',
  'Black gives up the queen for the rook on your back row and then mates there, because your king is shut in by its own pawns.',
)
safe(
  'xXRnT',
  811,
  '1r2r1k1/5p1p/R7/3P4/3Q2pq/2P5/6PP/3R2K1 w - - 2 31',
  'a6a1 e8e1 d1e1',
  "Black's rook can check on your back row, but your rook still guards it and simply takes the rook.",
)
mistake(
  'Cthe3',
  836,
  '2rr4/kp1P4/p4Q2/4pP2/4P3/3R4/PP4PP/7K w - - 1 32',
  'f6d8 c8c1 d3d1 c1d1',
  'd7c8q',
  "Your queen won a rook, but Black's other rook mates on your back row, because your king is shut in by its own pawns.",
)
safe(
  'eOztW',
  873,
  '3Q4/1br2pk1/2p4p/2R3p1/8/6P1/1r2qPBP/2R3K1 w - - 2 34',
  'c5f5 e2e1 c1e1',
  "Black's queen can check on your back row, but your rook still guards it and simply takes the queen.",
)
safe(
  'qxXdX',
  987,
  '2r3k1/p4pp1/1p2q1rp/3p4/1PP1pQ2/P6P/6B1/2R2RK1 b - - 0 33',
  'c8c4 f4b8 g8h7',
  "White's queen can check on your back row, but your king isn't shut in and just steps up.",
)
safe(
  'Bh4u2',
  1015,
  '1r4k1/p1pq1pbp/1p1p2pB/n2N4/2PP4/PP4PP/5P1K/2R1Q3 b - - 0 21',
  'a5b3 e1e8 d7e8',
  "White's queen can check on your back row, but your queen still guards it and simply takes the queen.",
)
mistake(
  '4SI8L',
  1037,
  '2r5/7k/5Q2/6p1/3Pp2p/4PbP1/5P1P/2r2BK1 w - - 2 40',
  'g3h4 c1f1 g1f1 c8c1',
  'f6f7',
  "It forgets the back row: Black gives up one rook there and mates with the other, while the bishop covers your king's way out.",
)
mistake(
  'GFiDn',
  1143,
  '6k1/5ppb/2B4p/1q2QP2/p5P1/7P/8/K7 b - - 1 39',
  'b5c6 e5b8 c6c8 b8c8',
  'b5e5',
  "Your queen was guarding the back row, and now White's queen mates there, because your king is shut in by its own pawns.",
)
safe(
  '9AlPu',
  1143,
  '6k1/5p1p/1b3pp1/8/1P6/3q1N1P/1Q3PP1/6K1 w - - 4 34',
  'b2f6 d3d1 g1h2',
  "Black's queen can check on your back row, but your king isn't shut in and just steps up.",
)
mistake(
  'l24P8',
  1247,
  '3r2k1/ppp1qp2/4b2p/6p1/1n6/2Q2P2/PPP2BPP/2K2B1R w - - 3 19',
  'c1b1 d8d1',
  'f1c4',
  "Your king was guarding the back row, and now Black's rook mates there, because the king is shut in by its own pawns.",
)
safe(
  'AVVZG',
  1276,
  '1r2k2r/p2b3p/1q2ppp1/3p4/2P1nB2/2P2QP1/P3PP1P/R3KB1R w KQk - 1 16',
  'f4b8 b6b1 a1b1',
  "Black's queen can check on your back row, but your rook still guards it and simply takes the queen.",
)
mistake(
  'xINYT',
  1304,
  '5rk1/pR3Rpp/4Q3/8/8/3p2nP/P4qPK/8 b - - 0 29',
  'f8f7 b7b8',
  'g3f1',
  "Your rook was guarding the back row, and now White's other rook mates there, because your king is shut in by its own pawns.",
)
safe(
  '5ggOZ',
  1382,
  '5rk1/2p1n1pp/p3p3/1p1pbq2/3P2Q1/P1N1B2P/1P3PP1/R4K2 w - - 0 22',
  'd4e5 f5b1 c3b1',
  "Black's queen can check on your back row, but your knight still guards it and simply takes the queen.",
)
mistake(
  'brdjL',
  1414,
  '5rr1/4k1p1/pp1p3p/1b1P3q/1P1QP3/2N1B3/P5PP/3R2K1 w - - 2 26',
  'd4b6 h5d1 c3d1 f8f1',
  'a2a4',
  'Your queen was guarding the back row, and now Black gives up the queen there and mates with the rook, because your king is shut in by its own pawns.',
)

// ───────────────────────── Free pawn or trap? ─────────────────────────

set({
  id: 'pawn',
  group: 'leave',
  name: 'Free pawn or trap?',
  tag: 'Nobody guards the pawn. Why not?',
  look: "Look at the pawn from the other side. Once you have taken it, can they give check, attack your piece so that it can't get out, or use what it was guarding? If not, the pawn is free.",
  target: '2k5/pp3ppp/8/8/8/4B3/PP3PPP/6K1 w - - 0 1',
  marks: ['e3', 'a7'],
  arrows: [['b7', 'b6']],
})
safe(
  'K91Fs',
  704,
  '5rk1/p1p3p1/2p5/5PQ1/3P3K/6R1/PP3q2/8 b - - 0 40',
  'f2d4 g5g4 d4e5',
  "The pawn really is free: White's queen can attack yours, but she has a safe way out.",
)
mistake(
  'I7uv8',
  726,
  '4r1k1/1p2n1p1/p1p1p1p1/2B3P1/2PP4/6K1/PP6/4R3 w - - 1 25',
  'e1e6 e7f5 g3f2 e8e6',
  'c5e7',
  "The pawn was bait: Black's knight jumps away with check, and the rook behind it takes your rook.",
)
mistake(
  'JUTw3',
  871,
  '2kr3r/ppq1n3/2p1Rpp1/8/2P5/P4QP1/1P3PP1/R1B3K1 w - - 1 19',
  'f3f6 d8d1 e6e1 d1e1',
  'c1f4',
  "The pawn was bait: your queen was guarding the back row, and now Black's rook mates there.",
)
safe(
  'tyLtg',
  926,
  'r2q3k/1b3pp1/3p1b2/ppp2P2/4PB2/P2P4/BPP4P/R1Q3K1 w - - 0 25',
  'a2f7 f6d4 g1h1',
  "The pawn really is free: Black's bishop can give check, but your king just steps aside.",
)
mistake(
  'x7xBM',
  958,
  'r2qkb1r/p2nppp1/8/3p2B1/2BP4/8/PP3PPP/R2QK2R w KQkq - 0 13',
  'c4d5 d8a5 d1d2 a5d5',
  'c4b3',
  "The pawn was bait: Black's queen checks your king and attacks your bishop at the same time, and you lose the bishop.",
)
safe(
  'o3hgw',
  984,
  'rnb1kbnr/pp3ppp/2p5/8/Q1B1q3/8/PP1PNPPP/RNB1K2R b KQkq - 3 7',
  'e4g2 c4f7 e8f7',
  "The pawn really is free: White's bishop can take a pawn with check, but your king just takes the bishop.",
)
safe(
  'mybl4',
  1087,
  'r2qk1nr/pp3ppp/2np4/1B6/3pP1b1/P1P2N2/5PPP/R1BQK2R w KQkq - 0 10',
  'd1d4',
  'The pawn looks guarded by the knight, but that knight is pinned to its king, so the pawn is free.',
)
mistake(
  'Z2PVU',
  1122,
  '3r4/6p1/1pR3p1/4k3/1P2N2r/P4P1n/5PKP/7R w - - 5 32',
  'c6g6 h3f4 g2g3 f4g6',
  'g2g3',
  "The pawn was bait: Black's knight checks your king and attacks your rook at the same time, and you lose the rook.",
)
safe(
  'lHXRE',
  1137,
  'r3kb1r/1ppbqp1p/p1n1pp2/8/B2P1B2/5N2/PPP2PPP/R2QK2R w KQkq - 2 10',
  'f4c7 e7b4 c2c3',
  "The pawn really is free: Black's queen can give check, but your pawn steps in between.",
)
mistake(
  'OZ9hr',
  1142,
  'r4rk1/p4ppp/1p1b1q2/8/3P4/1Q1B1P2/PP3P1P/R3R1K1 b - - 0 17',
  'f6f3 d3h7 g8h7 b3f3',
  'f6h4',
  "The pawn was bait: your queen now stands on the same line as White's queen, and the bishop in between moves away with check.",
)
safe(
  'jtmlB',
  1194,
  'r1bqk2r/pppp1ppp/5nn1/3Pp3/1bP1P3/2N2N2/PP2BPPP/R1BQK2R b KQkq - 4 7',
  'f6e4',
  'The pawn looks guarded by the knight, but that knight is pinned to its king, so the pawn is free.',
)
mistake(
  '78hHo',
  1237,
  'rnb4r/pp1kq1pp/2p2b2/3p3Q/3P4/7N/PP2BPPP/RN2K2R b KQ - 1 11',
  'f6d4 h5g4 d7c7 g4d4',
  'e7b4',
  "The pawn was bait: White's queen checks your king and attacks your bishop at the same time, and you lose the bishop.",
)
mistake(
  'SWPPL',
  1317,
  '3rr1k1/pQp2ppp/8/8/8/P2q4/1P3PPP/2R2RK1 w - - 0 19',
  'c1c7 d3f1 g1f1 d8d1',
  'b7a7',
  'The pawn was bait: your rook was guarding the back row, and now Black gives up the queen there and mates with the rook.',
)
safe(
  'QY2uY',
  1338,
  'r1bq1rk1/pp3pb1/3p2p1/4p2n/2BnP2P/2N1N1Q1/PPP2P2/R1B1K2R w KQ - 6 15',
  'g3g6',
  'The pawn looks guarded by the pawn, but that pawn is pinned to its king, so the pawn is free.',
)

// ───────────────────────── Fork ─────────────────────────

set({
  id: 'fork',
  group: 'allow',
  name: 'Fork',
  tag: 'Can one of their pieces attack two of yours at once?',
  look: 'Find the squares where their knight could jump next, and the checks of their queen. Do two of your pieces stand in reach from one square, and does anything of yours guard it?',
  target: '6k1/5ppp/8/8/5n2/8/5PPP/2Q3K1 w - - 0 1',
  marks: ['c1', 'g1'],
  arrows: [['f4', 'e2']],
})
mistake(
  'cXn4M',
  665,
  '4r3/pp1k3r/3B1R2/3pP3/7p/6nP/PP4P1/4R1K1 w - - 0 30',
  'e1c1 g3e2 g1f2 e2c1',
  'e1d1',
  "Your rook was guarding the square that Black's knight needs, and from there it attacks your king and your rook at once.",
)
mistake(
  'SQQvl',
  765,
  '3q2k1/pp4b1/3p2p1/2pPn3/2P1B3/1P1p2P1/P2Q1P2/4B1K1 w - - 2 27',
  'e4d3 e5f3 g1f1 f3d2',
  'd2e3',
  "Your bishop was guarding the square that Black's knight needs, and from there it attacks your king and queen at once.",
)
safe(
  'YyTob',
  792,
  'r2qk2r/1p3ppp/p4n2/4p1B1/1bNnP3/2PB1P2/P2Q1P1P/R3K2R w KQkq - 1 16',
  'd3e2 d4f3 e2f3',
  "Black's knight can attack your king and queen at once, but your bishop simply takes it.",
)
safe(
  'mWdS1',
  837,
  '5bk1/1p1q1p1p/2n3p1/2BNp3/1P2P3/7P/2P1NPP1/4R1K1 b - - 2 25',
  'd7c8 d5e7 f8e7',
  "White's knight can attack your king and queen at once, but your bishop simply takes it.",
)
mistake(
  '6p2CD',
  850,
  'r1bqkbnr/pp3ppp/4p3/3pP3/1n3Q2/8/PPP2PPP/RNB1KBNR w KQkq - 2 7',
  'a2a3 b4c2 e1d1 c2a1',
  'b1a3',
  "It lets Black's knight jump in with check and attack your rook in the corner at the same time.",
)
safe(
  'SGwzM',
  911,
  '4rb1r/ppp1qkpp/5n2/8/2Pn4/2N5/PP1PBPPP/R1BQK2R w KQ - 5 11',
  'd2d3 d4c2 d1c2',
  "Black's knight can attack your king and rook at once, but your queen simply takes it.",
)
mistake(
  'bn0qI',
  993,
  'r6r/2qbkpb1/p7/1p1pPp2/1n1P4/P1N5/1PB3PP/R2Q1RK1 b - - 0 19',
  'b4c2 c3d5 e7d8 d5c7',
  'g7e5',
  "Your knight won a bishop, but it was guarding the square that White's knight needs to attack your king and queen at once.",
)
mistake(
  'ITuV3',
  1051,
  'r2qk1nr/pp2bppp/2n5/1Bp1p3/3pP3/3P1bNP/PPP2PP1/R1BQK2R w KQkq - 0 10',
  'd1f3 d8a5 c1d2 a5b5',
  'b5c6',
  "It lets Black's queen check your king and attack your bishop at the same time, and you lose the bishop.",
)
safe(
  'HRhRd',
  1109,
  'r1bqkb1r/pp2pppp/2n5/1B1p4/8/5Q2/PPPP1PPP/R1B1K1NR w KQkq - 2 7',
  'g1e2',
  "Black's knight would love to attack your queen and bishop at once, but it is pinned to its own king and can't move.",
)
safe(
  'WYNlz',
  1182,
  '1r6/5p2/R1K1n1kp/4Ppp1/8/2B3P1/1P3P1P/8 w - - 14 38',
  'c6d5',
  "Black's knight would love to attack your king and rook at once, but it is pinned to its own king and can't move.",
)
mistake(
  'surlQ',
  1214,
  'r4r2/pp1nqpk1/2p2np1/3p2Qp/3N2bP/2NP4/PPP1BP2/2KR3R b - - 1 17',
  'g4e2 d4f5 g7g8 f5e7',
  'e7e5',
  "Your bishop was guarding the square that White's knight needs, and from there it attacks your king and queen at once.",
)
safe(
  'QpCa2',
  1269,
  'r1bqkb1r/pp1p1ppp/2n2n2/4pN2/2B1P3/8/PPP2PPP/RNBQK2R b KQkq - 3 6',
  'f6e4 f5d6 e4d6',
  "White's knight can attack your king and knight at once, but your knight simply takes it.",
)
mistake(
  'b67Or',
  1346,
  '1r3rk1/2p2ppp/2Bb4/2nNpb2/7q/6Q1/PP3PPP/R1B2RK1 b - - 4 19',
  'h4h5 d5f6 g8h8 f6h5',
  'h4g3',
  "Your queen was guarding the square that White's knight needs, and from there it checks your king and attacks her at once.",
)
safe(
  'CgzPo',
  1379,
  'r1bqk2r/pppn1pp1/5B1p/3p4/1b1PP3/2N2P2/PP4PP/R2QKBNR b KQkq - 0 8',
  'd8f6',
  "White's knight would love to attack your queen and bishop at once, but it is pinned to its own king and can't move.",
)

// ───────────────────────── Pin ─────────────────────────

set({
  id: 'pin',
  group: 'allow',
  name: 'Pin',
  tag: 'Does your king end up in line with one of your own pieces?',
  look: 'Look along the lines your king stands on. If your queen or another piece is on the same line, one of their bishops or rooks may pin it there. Is that square guarded?',
  target: 'r5k1/5ppp/8/8/4Q3/8/5PPP/4K3 w - - 0 1',
  marks: ['e1', 'e4'],
  arrows: [['a8', 'e8']],
})
mistake(
  'wUieh',
  833,
  '6k1/6b1/1n4p1/pNp5/P1P1P3/5P2/1p6/1K1B4 b - - 0 33',
  'b6c4 d1b3 g8h7 b3c4',
  'g6g5',
  "It puts your knight on the same line as your king, and White's bishop pins it there and wins it.",
)
mistake(
  '1RnuM',
  880,
  'rn1q1rk1/pp4pp/2pb1pn1/3p4/3P2PB/2N2N1P/PPPQ1P2/R3K2R w KQ - 0 13',
  'e1c1 d6f4 d2f4 g6f4',
  'h4g3',
  "Castling puts your king on the same line as your queen, and Black's bishop pins her and wins her.",
)
safe(
  'FGkDs',
  898,
  'r1bqk1nr/1p4bp/p1np1pp1/3Qp1B1/2B1P3/2N2N2/PP3PPP/R4RK1 b kq - 1 11',
  'd8c7 c4b5 f6g5',
  "White's bishop can pin your knight to the king, but your pawn and queen guard it, so nothing is lost.",
)
mistake(
  'JzL5o',
  915,
  '1r1qk2r/p2n1ppp/1pBb4/8/2Pp1P2/PP6/6PP/RN1Q1RK1 w k - 1 17',
  'd1d4 d6c5 d4c5 b6c5',
  'd1g4',
  "It puts your queen on the same line as your king, and Black's bishop pins her and wins her.",
)
safe(
  'heBvT',
  962,
  '1r5k/5p2/4pb1P/8/p3BP2/qPR5/P1Q5/1K6 b - - 0 32',
  'a3f8 c3c8 b8c8',
  "White's rook can pin your queen to the king, but your own rook simply takes it.",
)
mistake(
  'vQyKt',
  976,
  'r2k3r/ppp1ppbp/8/5b2/P7/3P1N2/1P3PPP/R1B2RK1 b - - 0 12',
  'f5d3 f1d1 d8c8 d1d3',
  'd8e8',
  "It puts your bishop on the same line as your king, and White's rook pins it there and wins it.",
)
mistake(
  '1aK4i',
  1039,
  'rn1q2k1/p2p2pp/1p1p1r2/4p3/2P2PQ1/3PB3/PP3P1P/R4RK1 w - - 2 18',
  'f4e5 f6g6 g4g6 h7g6',
  'f4f5',
  "It lets Black's rook pin your queen to the king, and she can't get away.",
)
safe(
  'xLMPS',
  1097,
  'r2qkb1r/ppp2pp1/2n4p/4p3/1PB3b1/1QnP1N2/P2N1PPP/R1B1K2R b KQkq - 1 9',
  'f8b4 c4b5 c3b5',
  "White's bishop can pin your knight to the king, but your knight simply takes the bishop.",
)
safe(
  'ZHzZe',
  1150,
  '1nb3nr/1p1k1N1p/1q2p1p1/3p4/1BP5/8/rb1QPPPP/1R2KBNR w K - 0 14',
  'c4d5 b2c3 d2c3',
  "Black's bishop can pin your queen to the king, but your queen simply takes the bishop.",
)
safe(
  'nv3dl',
  1188,
  '1r2k2r/p1pp1pbp/1pn1pqp1/8/2PP4/1P3PP1/PB1Q1PBP/R3K2R w KQk - 0 13',
  'e1c1 g7h6 d2h6',
  "Castling puts your king behind your queen, and Black's bishop can pin her, but she simply takes the bishop.",
)
mistake(
  'MYrwd',
  1225,
  '1r2r3/pp1R1pkp/2p3pN/8/8/2N5/PPP2KPP/8 w - - 2 22',
  'h6f7 e8f8 f2g1 f8f7',
  'h6g4',
  "It puts your knight on the same line as your king, and Black's rook pins it there and wins it.",
)
safe(
  '5O1lM',
  1304,
  'rn1qkb1r/ppp2ppp/4p3/3pNb2/3PnP2/3BP3/PPPN2PP/R1BQK2R w KQkq - 2 8',
  'd3e4 f8b4 e4f3',
  "Black's bishop can pin your knight to the king, but your bishop and queen guard it, so nothing is lost.",
)
mistake(
  'syYS1',
  1372,
  '8/5pk1/4p1p1/3p2Pp/4r2P/6Q1/5K2/8 w - - 0 56',
  'f2g2 e4g4 g2f3 g4g3',
  'f2f3',
  "It puts your king on the same line as your queen, and Black's rook pins her and wins her.",
)
safe(
  'IS9jn',
  1390,
  'r6k/3b2pB/2p2q1p/1p1pr2P/p7/P1P2P2/1PQ3P1/1K2R2R w - - 2 26',
  'e1e5 d7f5 e5f5',
  "Black's bishop can pin your queen to the king, but your rook simply takes the bishop.",
)

// ───────────────────────── Discovered attack on the queen ─────────────────────────

set({
  id: 'discovered',
  group: 'allow',
  name: 'Discovered attack on the queen',
  tag: 'Is your queen in line with one of their pieces, with only one in between?',
  look: 'Find their bishops, rooks and queen that would see your queen if one piece of theirs moved away. If that piece can leave with check, or take something big, your queen is gone.',
  target: '3r2k1/5pp1/3b4/8/8/8/3Q1PPP/6K1 w - - 0 1',
  marks: ['d2', 'd8'],
  arrows: [['d6', 'h2']],
})
mistake(
  'FiWrU',
  727,
  'r1bq3r/5pk1/p2b4/1p1p1Pp1/2p4p/P1P1PQ2/1PBP2PP/R1B2RK1 w - - 0 22',
  'f3d5 d6h2 g1h2 d8d5',
  'f5f6',
  "Your queen now stands on the same line as Black's queen, and when the bishop in between moves away with check, she is lost.",
)
mistake(
  'YZ1Fo',
  811,
  'r1b2rk1/p1q2pp1/4p2p/3p4/5P2/2PB1R2/P1P3PP/R2Q2K1 b - - 2 15',
  'c7c3 d3h7 g8h7 f3c3',
  'e6e5',
  "Your queen now stands on the same line as White's rook, and when the bishop in between moves away with check, she is lost.",
)
safe(
  '3InqU',
  908,
  '1rbr3k/p2qb1pp/1pp1np2/8/2PB4/PP4PP/4NPB1/R2Q1RK1 w - - 2 21',
  'd4c3 d7e8 d1c2',
  "Black's queen can step aside and attack yours with the rook behind her, but without a check or another threat your queen just moves away.",
)
safe(
  'knOgZ',
  927,
  'rn2k2r/ppp2ppp/8/2q1Pb2/4n3/2B5/PPQ1PPPP/3RKBNR w Kkq - 3 10',
  'e2e3 e4c3 c2c3',
  "Black's knight can take your bishop and uncover an attack on your queen, but she simply takes the knight.",
)
mistake(
  '4wOAV',
  930,
  '2r3qb/pp1bpk2/2n3p1/3p1p2/3P4/P1NBPN2/1PQ1KPP1/7R w - - 0 20',
  'c3d5 c6d4 f3d4 c8c2',
  'c2b3',
  "It leaves your queen on the same line as Black's rook, and when the knight in between moves away with check, she is lost.",
)
safe(
  'rWWYW',
  941,
  'rnb1k1nr/pppp1ppp/5q2/2b1p3/P3P1Q1/8/1PPP1PPP/RNB1KBNR w KQkq - 3 4',
  'g1f3 d7d6 g4c8',
  "Black's pawn can step up and uncover the bishop's attack on your queen, but she simply takes the bishop.",
)
safe(
  'pjc6q',
  1022,
  'r1bq1rk1/pp2p2p/4P1pb/3p2n1/3N2P1/2N4P/PPPQB3/R3K2R w KQ - 3 16',
  'e1c1 g5e6 d2h6',
  "Black's knight can jump away and uncover the bishop's attack on your queen, but she simply takes the bishop.",
)
safe(
  'UFzQb',
  1065,
  'r1b2knr/ppp3pp/1bnp1q2/6N1/3PPB2/2P5/PP4PP/RN1Q1RK1 b - - 2 10',
  'f8e7 f4d6 f6d6',
  "White's bishop can give check and uncover the rook's attack on your queen, but she simply takes the bishop.",
)
mistake(
  't1hAq',
  1126,
  '4rkr1/ppp1b3/4Qp2/4p3/5qNp/5P1P/PPPR2P1/3R2K1 w - - 1 22',
  'd2d7 e7c5 g1h1 e8e6',
  'g1h1',
  "It leaves your queen on the same line as Black's rook, and when the bishop in between moves away with check, she is lost.",
)
mistake(
  'cda3u',
  1225,
  'r2qkb1r/pp3ppp/5n2/2npp1B1/1Q2P3/2N2N2/PPP2PPP/R3K2R w KQkq - 0 10',
  'c3d5 c5d3 c2d3 f8b4',
  'b4b5',
  "It leaves your queen on the same line as Black's bishop, and when the knight in between moves away with check, she is lost.",
)
mistake(
  'xpsl0',
  1261,
  '3r2k1/ppp2ppp/8/4n3/2Q1Pq2/6NP/PPP2PP1/5RK1 w - - 0 21',
  'c4c7 e5f3 g2f3 f4c7',
  'c4b4',
  "Your queen now stands on the same line as Black's queen, and when the knight in between moves away with check, she is lost.",
)
safe(
  'DqVRM',
  1304,
  'r5k1/1p4qn/p2p4/2pP1Np1/2P5/3Q3P/Pb4P1/5RK1 b - - 5 26',
  'g7f6 f5e7 f6e7',
  "White's knight can give check and uncover the rook's attack on your queen, but she simply takes the knight.",
)
safe(
  '2YfJU',
  1315,
  '1k1r3r/1p6/pq3p2/4pBp1/2RbP2p/1P5P/P2Q1PP1/2R3K1 w - - 0 30',
  'b3b4 d4f2 d2f2',
  "Black's bishop can take a pawn with check and uncover the rook's attack on your queen, but she simply takes the bishop.",
)
mistake(
  'V8M0d',
  1341,
  '5r1k/2q2p2/pr1p2Q1/Rnp5/2B1P1P1/1P1P3P/2P4K/5R2 w - - 3 33',
  'c4f7 d6d5 h2g2 b6g6',
  'g6h6',
  "It leaves your queen on the same line as Black's rook, and when the pawn in between moves away with check, she is lost.",
)

// ───────────────────────── Mixed set ─────────────────────────

set({
  id: 'mixed',
  group: 'mixed',
  name: 'Mixed set',
  tag: 'Every kind, and nobody says which.',
  look: "Ask two questions. What was this piece guarding? What can they do now that they couldn't before?",
  target: 'r1bq1rk1/ppp2ppp/2n2n2/3p4/3P4/2PB1N2/PP3PPP/R1BQ1RK1 w - - 0 1',
  marks: [],
  arrows: [],
})
mistake(
  'feC8w',
  700,
  'rn2kbnr/ppp1qppp/8/4p3/2B1P3/5QP1/PPPP3P/RNB1K2R w KQkq - 1 8',
  'e1g1 e7c5 g1h1 c5c4',
  'f3b3',
  "Castling puts your king where Black's queen can check it and attack your bishop at the same time.",
  'castling',
)
mistake(
  '7SMQS',
  798,
  'rnbqk2r/ppp1bppp/3pp3/8/3PPQ2/2N5/PPP2PPP/R3KBNR w KQkq - 1 7',
  'e1c1 e7g5 f4g5 d8g5',
  'f4g3',
  "Castling puts your king on the same line as your queen, and Black's bishop pins her and wins her.",
  'castling',
)
safe(
  '2HFl2',
  831,
  '1r2k2r/pQ3ppp/2nqpnb1/1N1p4/3P4/2PB1P2/PP2N1PP/R4RK1 b k - 2 14',
  'd6d7 b7b8 c6b8',
  'Your queen was guarding the rook, but your knight guards it too and would take back.',
  'guard',
)
safe(
  'cKo8R',
  902,
  'r1bqkb1r/p4ppp/1p2pn2/3p4/2pQ4/5PPN/PPP1P1BP/RNB1K2R w KQkq - 0 9',
  'b1c3 f8b4 c1g5',
  "Black's bishop can pin your knight to the king, but your pawn and queen guard it, so nothing is lost.",
  'pin',
)
mistake(
  'q3Vor',
  913,
  '2q2r1k/p2rb1pp/1p2Qp2/1N6/2PB4/P3P1P1/5P1P/2RR2K1 w - - 1 23',
  'd4b2 d7d1 c1d1 c8e6',
  'a3a4',
  "It leaves your queen on the same line as Black's queen, and when the rook in between moves away with check, she is lost.",
  'discovered',
)
safe(
  '9Q2DT',
  946,
  'r1bqk2r/pppn1pp1/5B1p/3p4/1b1P4/2N1P3/PP2NPPP/R2QKB1R b KQkq - 0 8',
  'd8f6',
  "White's knight would love to attack your queen and bishop at once, but it is pinned to its own king and can't move.",
  'fork',
)
safe(
  '7Sy5d',
  969,
  'rn2kb1r/p3np1p/1ppp1q2/1N1Bp1p1/Q3P3/7P/PPPP1PP1/R1B1K2R b KQkq - 1 10',
  'e7d5 b5c7 d5c7',
  "White's knight can attack your king, rook and knight at once, but your knight simply takes it.",
  'fork',
)
mistake(
  'QIWYC',
  983,
  '2kr1b1r/ppp2ppp/3p2n1/3PPb1B/3Q1P1q/2N5/PPP3PP/R1B1R1K1 w - - 6 14',
  'h5g6 h4e1',
  'c1d2',
  "It forgets the back row: Black's queen takes the rook there with mate, because your king is shut in by its own pawns.",
  'backRank',
)
safe(
  '4j403',
  986,
  'rn3rk1/pp2pp1p/1q4p1/3P4/2B3bb/2B2N2/PP3PPP/R2QK2R w KQ - 1 14',
  'e1g1 b6f2 f1f2',
  "Black's queen and bishop already point at your king, but if the queen takes the pawn there, your rook takes her.",
  'castling',
)
safe(
  'ARhv9',
  1071,
  'rnbqkb1r/pp3ppp/5n2/3P4/1P2p3/4P3/1B1P1PPP/RN1QKBNR b KQkq - 0 7',
  'f6d5 f1b5 c8d7',
  "The pawn really is free: White's bishop can give check, but your bishop steps in between.",
  'pawn',
)
safe(
  '1ISD5',
  1103,
  '3rkb1r/1bq2ppp/pN2p3/P1p5/3p4/3P3Q/1PP2PPP/R1B1K2R w KQk - 0 16',
  'e1g1 c7h2 g1h2',
  "Black's queen and bishop already point at your king, but if the queen takes the pawn there, your king takes her.",
  'castling',
)
mistake(
  'jWulp',
  1104,
  'b3r1k1/p1Q2ppp/8/2p5/8/2N1B3/PPq2PPP/1R4K1 w - - 1 24',
  'e3c5 c2b1 c3b1 e8e1',
  'c7c5',
  'The pawn was bait: Black gives up the queen on your back row and mates with the rook, because your king is shut in.',
  'pawn',
)
mistake(
  'x3yKx',
  1133,
  'r5k1/pp2prbp/2pqQ1p1/6B1/2Bp4/7P/PPP2PP1/4R1K1 b - - 2 20',
  'g8f8 e6f7',
  'd6e6',
  "Your king was the only piece guarding the rook beside it, and now White's queen takes that rook with mate.",
  'guard',
)
mistake(
  'biKbG',
  1184,
  '8/1N4pk/N5pp/8/3R4/1P2n3/P3r1PK/8 w - - 1 40',
  'h2g3 e3f5 g3h2 f5d4',
  'a6b4',
  "It puts your king where Black's knight can check it and attack your rook at the same time.",
  'fork',
)
safe(
  'HUrEo',
  1226,
  '5k1r/p1p1qppp/5n2/8/4N3/4PQ2/Pr4PP/3R1RK1 b - - 3 20',
  'h7h5 d1d8 e7d8',
  "White's rook can check on your back row, but your queen still guards it and simply takes the rook.",
  'backRank',
)
safe(
  'UxNs8',
  1263,
  '3rk2r/Q2bqp2/3R2p1/1p2P1Pp/5P1P/B7/P1P5/2K5 b k - 0 31',
  'd7e6 d6d8 e7d8',
  "White's rook can give check and uncover the bishop's attack on your queen, but she simply takes the rook.",
  'discovered',
)
mistake(
  'QWafu',
  1288,
  'r2q1k1r/p2p2p1/1p2p1Q1/4P2p/3n3P/P7/2P2PP1/R1B1K2R w KQ - 1 16',
  'e1g1 d4e2 g1h1 d8h4',
  'g6e4',
  "Your king castles right into the attack: Black's knight gives check, and then the queen mates.",
  'castling',
)
mistake(
  'nArtT',
  1297,
  '1r1qr1k1/pp3p1p/1n1b2p1/PQ1P4/2p5/2P2B1P/1B3PP1/3R1RK1 b - - 2 20',
  'a7a6 b5b6 d8b6 a5b6',
  'd8d7',
  "Your pawn was guarding the knight, and without it White's queen can take there.",
  'guard',
)
mistake(
  'WoAfg',
  1386,
  '1r4k1/2pbq1bN/4p3/5p2/2QP1N2/P2RP1P1/P4PP1/2K5 w - - 9 31',
  'c4c7 b8c8 c7c8 d7c8',
  'h7g5',
  "It puts your queen on the same line as your king, and Black's rook pins her and wins her.",
  'pin',
)
safe(
  'QoYHK',
  1402,
  'r1bqk2r/pp3ppp/4n3/3pN3/1b6/2NQ4/PP1B1PPP/R3K2R b KQkq - 5 14',
  'e8g8 d3h7 g8h7',
  "White's queen and knight already point at your king, but if the queen takes the pawn there, your king takes her.",
  'castling',
)
