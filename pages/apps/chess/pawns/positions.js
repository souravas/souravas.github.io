/* The positions of /chess/pawns, for chapters 2 and 3 of "How to Win at Chess, Next Level"
(Levy Rozman). They are not from the book. They come from real games in the Lichess puzzle
database (https://database.lichess.org/#puzzles), free to reuse under CC0. The page reads this
file as it is.

Each set has a picture (`target`, with `marks` and `arrows` on it), a line for the list (`tag`)
and what to look for (`look`). Its ID is the kind of question, see words.js. Under it are the
positions, those with the fewest pieces first:

  position(id, position, whose)
    id     the Lichess puzzle the position comes from
    whose  'yours' or 'theirs': whose pawns the question is about. You are the side to move.

There are no answers here, because structure.js works them out. Changed words need nothing else.
After adding or changing positions, run tools/build.js (see CLAUDE.md). */
export const SETS = []
const set = o => SETS.push({ marks: [], arrows: [], side: 'w', ...o, lines: [] })
const position = (id, fen, whose) => {
  const { lines } = SETS.at(-1)
  const you = fen.split(' ')[1]
  const yours = whose === 'yours'
  lines.push({ id, name: `Position ${lines.length + 1}`, fen, yours, side: yours ? you : you === 'w' ? 'b' : 'w' })
}

set({
  id: 'isolated',
  group: 'weak',
  name: 'Isolated pawn',
  tag: 'No pawn of its own side stands on either file beside it.',
  look: 'Look at the two files beside each pawn. Is there no pawn of the same side on either of them, however far away? Then only pieces can guard it.',
  target: '6k1/5ppp/8/3p4/8/5N2/5PPP/6K1 w - - 0 1',
  marks: ['d5'],
  arrows: [],
})
position('1Hozt', '1r4k1/5r1p/p2pp1pP/6P1/2BQp3/2N5/1qPK4/8 b - - 3 29', 'theirs')
position('0JLQD', '2r3k1/5pp1/r4n2/1pB1p3/4P3/P1P2P2/5KP1/3R3R b - - 0 31', 'yours')
position('0kcXg', '1kn5/pppr4/5p2/r3P3/2Pb1BQ1/1P4P1/5PKP/8 b - - 2 32', 'yours')
position('15Ijz', '5r1k/ppp3pp/2n5/8/3PR3/2P2Qb1/PP2K1Pq/7R b - - 3 22', 'theirs')
position('0MnbL', 'r3rqk1/1R3ppp/2p5/p1Np1Q2/8/P3P2P/5PP1/1R5K b - - 0 29', 'yours')
position('1HtOJ', '2rq1k1r/4np1p/p5p1/1p1B1pP1/3Q4/2NP4/PPP5/2K1R3 b - - 3 24', 'theirs')
position('0XTz0', 'r4bk1/1b2Rp1p/p1q2Pp1/1p1p2Q1/3B4/2P2B1P/1P4P1/7K b - - 4 29', 'yours')
position('0tTw0', 'r1b1r3/pp2q1kp/2p1pRp1/8/3P2Q1/2PB2N1/PP4PP/6K1 b - - 0 21', 'yours')
position('05u06', '4r1k1/4rpp1/2pq3p/ppNp4/3P4/P1P1R2b/1PQ2P2/1B2R1K1 b - - 1 31', 'theirs')
position('0mSL6', 'r3nrk1/2qn1ppp/8/p1bp1NPP/1p6/4B3/PPPQB3/1NK4R b - - 0 21', 'yours')
position('0FWfC', 'r1b2rk1/1pqn1ppp/p1p2n2/5N2/P2BP1PP/2Q5/1PP5/R3KB1R b KQ - 0 15', 'theirs')
position('0XT41', 'r2qkb2/pp1np1pr/2p1pn2/3p2P1/3P4/3Q4/PPP2P2/RNB1K1NR b KQq - 0 11', 'yours')
position('0sCrm', 'r2q1rk1/2p1nppn/p2p3p/4pNb1/4P1QP/2PP4/P1B2PP1/R1B1R1K1 b - - 0 18', 'theirs')
position('0drDW', '2brn1k1/1pn3pr/p1p1p3/2PpNpRB/3P1P1q/P1N1P3/1P4QP/6RK b - - 8 26', 'theirs')

set({
  id: 'backward',
  group: 'weak',
  name: 'Backward pawn',
  tag: 'Its neighbors went ahead, and it can no longer follow.',
  look: 'Find a pawn that is behind its neighbors, so none of them can guard it. If an enemy pawn guards the square in front of it, it is stuck there.',
  target: '6k1/5ppp/3p4/2p1p3/2P1P3/8/5PPP/6K1 w - - 0 1',
  marks: ['d6', 'd5'],
  arrows: [],
})
position('C2R7J', '4r3/5p1p/1r1k2p1/3p1nR1/pN6/P4P2/1P3K1P/R7 b - - 3 31', 'theirs')
position('6Wk91', '4k3/5r2/3Pn2p/4pP2/1PP1Bp2/5P1q/1B3P2/2R3K1 w - - 0 34', 'theirs')
position('7zEuS', '5r1k/p5pp/4N3/2pQ4/3p4/1P2q1PP/P3b2K/5R2 b - - 6 30', 'yours')
position('9dvpL', '7r/p3k3/1p2p1p1/3p3p/P2PnrpK/N1P5/2R5/5R2 w - - 0 32', 'yours')
position('9j7FL', 'r1b2rk1/2b2p1p/2Np1Pp1/1p6/2p1P3/4BN2/6PP/2R4K b - - 1 29', 'theirs')
position('643dG', '3r1r2/1p4pk/pn3b2/2p1pn2/4P2p/2NPB2K/PP6/R2B1R2 w - - 0 30', 'yours')
position('69aOL', 'r1b3k1/1p1q1rb1/pQ1p2Np/P2P4/5p1P/2P2p2/2BB1P2/R3R1K1 w - - 2 27', 'theirs')
position('Ad43Z', '6r1/2q1r1pk/p2b1p1p/3PnP1B/Pp2Q3/7P/PBP3RP/R6K w - - 3 26', 'yours')
position('1SNrD', 'r4rk1/pp3ppp/3pb3/2p1n3/2P1P2q/3B2RP/PP3P2/R1BQ2K1 b - - 1 18', 'yours')
position('B1adJ', '1rb3k1/6pp/1b5r/p3pnq1/P4p2/2BP1B2/1PPN1PPP/R2Q1RK1 w - - 3 26', 'theirs')
position('1nvpf', 'r1b2r1k/pp1nq1pp/2p1p3/2P5/2BPQp2/5N2/PP3PPP/R3K2R w KQ - 4 15', 'yours')
position('8mrXo', 'r1bk1bnr/ppp5/2n4p/3N3Q/2BqPp1P/8/PPPP2P1/R1B2R1K b - - 2 13', 'theirs')
position('4HopG', 'r4rk1/ppp1p1b1/6p1/1PP1pq1p/P3N1nP/B2P2p1/2Q1PP2/R4RK1 w - - 0 22', 'theirs')
position('A88QU', 'r1bq1r2/pppn2bk/3p2p1/3Pp2p/6PP/2NBQP2/PPP5/2KR2NR w - - 0 14', 'yours')

set({
  id: 'doubled',
  group: 'weak',
  name: 'Doubled pawns',
  tag: 'Two pawns of one side on the same file.',
  look: 'Two pawns on one file. The one in front blocks the other. They are weak when they have no neighbor, and often fine when they have one.',
  target: '6k1/2p2ppp/2p5/8/8/8/5PPP/6K1 w - - 0 1',
  marks: ['c6', 'c7'],
  arrows: [],
})
position('0gEh7', '5r1k/2p3qp/2p2N1R/p3P1QP/3Pb3/2P5/P5PK/8 w - - 1 42', 'theirs')
position('1bjxt', '3r2k1/1p2rpp1/p1p4p/8/2PN4/2PB4/P2K2PP/7R w - - 2 25', 'yours')
position('26cVl', '6rk/ppp1nQ1p/5N1r/6q1/8/2P5/P1P3PP/4RR1K w - - 3 23', 'yours')
position('0Pc7c', '4r3/pb3p1R/1p3kp1/5p2/1n3Pq1/2N1P3/PP1K1QP1/7R w - - 3 25', 'theirs')
position('0zJjw', 'r2r2k1/1p2b2p/p1n1p2p/3p2BQ/8/P1qB3P/2P3P1/R4R1K b - - 0 20', 'yours')
position('1l5qA', '2r2rk1/5p1p/p3bpp1/qp6/4P3/1P3PQ1/P1P1B1PP/1K1R3R w - - 1 19', 'theirs')
position('0QmnX', 'r3qnk1/ppp2p2/3p1p1p/3P1b2/2P2P2/1PN3PP/P5B1/R2Q2K1 w - - 0 21', 'theirs')
position('06K84', '1r1k1b1r/2q2ppp/p3p3/n3P1N1/Q1BP2b1/4P3/PP4PP/2R1K2R b K - 3 15', 'theirs')
position('0TBcF', 'r4rk1/p2pbppp/q1p5/4P3/N2QPn2/1PP5/PB4PP/R3K2R w KQ - 3 16', 'yours')
position('08KQW', '2r2k1r/2qpn1pp/2n1pp2/p7/1pN1P3/4P3/PPPQ2PP/1K1R1B1R w - - 0 19', 'yours')
position('1NjsJ', 'r2q1rk1/2pb1ppp/p1pb1n2/3pN3/Q2P4/2P1BN2/PP3PPP/R4RK1 w - - 7 14', 'theirs')
position('0kNRo', 'r1bq1rk1/pppnbppp/4p3/3p4/2PP4/2N1PNP1/PPQ2PP1/R3KB1R b KQ - 0 9', 'theirs')
position('1Xrqf', 'r3kb1r/ppp2ppp/3pp3/8/2B1PPnq/2NPB3/PPP1RPbP/R2Q2K1 w kq - 5 12', 'yours')
position('1bWVi', '1r1qr1k1/1p2ppbp/3p1np1/pPpP4/1nP1P3/3BBP2/1P1QN1PP/R4RK1 w - - 1 16', 'yours')

set({
  id: 'islands',
  group: 'weak',
  name: 'Pawn islands',
  tag: 'Groups of pawns with an empty file between them.',
  look: 'Walk along the files from left to right. Each time a file has no pawn of that side, a new island starts after it. Fewer islands are better.',
  target: '6k1/p1p2ppp/8/8/8/8/PPP2PPP/6K1 w - - 0 1',
  marks: ['a7', 'c7', 'f7', 'g7', 'h7'],
  arrows: [],
})
position('0Lx8t', '6k1/5pp1/3q3p/2b1p3/R1Q1P3/2P5/3rBPPP/5K2 w - - 4 32', 'theirs')
position('04YWG', 'r4rk1/p2p1p2/5BBp/pP6/2P5/4P2q/2Q2PR1/5K2 b - - 0 23', 'yours')
position('0FSCV', '3r2k1/5pp1/3q3p/p7/1p1p2N1/1P1Q4/P4PPP/3R2K1 w - - 0 30', 'yours')
position('02wdz', '3k1r2/1p2qr2/p2pR3/2PP4/4p1QP/2b5/P1P2P2/2K3R1 b - - 3 33', 'theirs')
position('0GV3j', 'r5k1/5ppp/p7/1p6/4Rp2/2b2N1P/P1P1RPPK/3r4 b - - 5 25', 'theirs')
position('0EZPS', '2k3r1/1ppq2r1/p2pR2p/3P4/2P2p2/1P4PQ/P3RP2/6K1 b - - 1 28', 'yours')
position('0CRzD', 'r1br3k/1p2Np1p/p5p1/4n1B1/3nP3/5B2/2P3PP/1R3RK1 b - - 3 24', 'theirs')
position('0a5lY', 'r5r1/p1p2k1p/2p2p2/3p1P1q/3BbR2/2Q5/PPP3PP/5RK1 w - - 6 22', 'theirs')
position('0N6sO', 'r1bqr1k1/ppp2pPp/7B/7Q/2pb4/8/PP3PPP/RN3RK1 b - - 1 13', 'theirs')
position('0597O', 'rn5r/p1p2kpp/2b1p3/3q4/1BpPn3/2P1PB2/2Q2PPP/R4RK1 b - - 7 16', 'yours')
position('0X9JJ', '2k3r1/pppr4/2n1bPqb/6B1/2Pp3P/1P3Q2/P3PPBN/3R1RK1 w - - 13 27', 'yours')
position('0cQCO', 'r1b2knr/pp2q1p1/1bp4p/3BPPBQ/3P4/2P5/PP4PP/RN3R1K b - - 0 15', 'theirs')
position('0X0Zv', 'r2q1r1k/pb3pbp/1p1ppNp1/3nP1P1/2BP3N/7Q/PP5P/2R1R1K1 b - - 1 22', 'yours')
position('0CwuK', 'rn2qr2/1p1b1pk1/p2p2pp/2pp4/P1P1P1N1/2P4P/3QBPP1/R4RK1 b - - 2 16', 'yours')

set({
  id: 'passed',
  group: 'strong',
  name: 'Passed pawn',
  tag: 'No enemy pawn can stop it any more.',
  look: 'Look ahead of the pawn, on its own file and on the two beside it. If there is no enemy pawn on any of them, it is passed.',
  target: '6k1/5ppp/8/3P4/8/8/5PPP/6K1 w - - 0 1',
  marks: ['d5'],
  arrows: [],
})
position('0QyOo', '2r3k1/1p1b1p2/3P2p1/p6p/3N4/P1P1Q3/1P4q1/1K2R3 b - - 0 40', 'theirs')
position('0mm5h', '1r4k1/1q2pp1p/3p2p1/8/rP1QP3/6P1/5P1P/1RR3K1 b - - 0 25', 'theirs')
position('0dGny', '5qk1/2p5/npb3r1/8/p7/P2Q1PPp/1PP4N/3R3K b - - 1 33', 'yours')
position('1bEbY', '3Q4/pp3qpk/2p1r2p/8/P7/3npP1P/1P4PN/3R2K1 b - - 1 42', 'yours')
position('2JV5f', '3b2k1/p1q3p1/2p3b1/1p2P2p/4n3/1P2P3/PBP3QP/3R2K1 b - - 2 25', 'theirs')
position('2GKq8', 'r1r3k1/1b3ppp/8/pp4P1/3p2NP/1Pq5/P3Q3/1KR1R3 b - - 1 30', 'yours')
position('0mSUR', 'r4rk1/2q2p2/2N2Qp1/pp1P1nPp/2p5/2P5/PP6/2KR1R2 b - - 3 33', 'theirs')
position('2yjrc', '3r2k1/pp1q1pp1/3n1p1p/P1pP4/2P5/2Q5/5PPP/R2B2K1 b - - 4 23', 'theirs')
position('2SKIo', '2r1r3/1p3p1k/p3p1pp/5n2/3pBQP1/1P5P/Pq3P2/2R1R1K1 b - - 0 30', 'yours')
position('0VsxD', 'r2r2k1/4qp1p/4p1pP/4P3/1pp2Q2/P2bPPP1/6K1/R3B2R b - - 0 27', 'yours')
position('1Q0dI', 'r1bq2k1/pp3pp1/5p1p/2pPb3/2P2Pn1/3B4/PP2Q1P1/R3R2K b - - 0 18', 'theirs')
position('0avTh', '2kr3r/p1p1q1b1/1p2b2n/1P2B2p/2PpP3/PQ1B1N1P/6P1/R3K2R b KQ - 0 20', 'theirs')
position('1yZf8', 'r1b2rk1/p1qn1pbp/6p1/1BpQp3/8/4PN2/PB3PPP/1R3RK1 b - - 0 17', 'yours')
position('0BSRa', '1r3r2/3np1bk/ppq3np/2p1p3/4N1Q1/2P2NPP/PP6/R1B1R1K1 b - - 1 25', 'yours')

set({
  id: 'outpost',
  group: 'strong',
  name: 'Outpost',
  tag: 'A square for your knight that no enemy pawn can ever attack.',
  look: 'Look in their half for a square that a pawn of yours guards. Then look at the files beside it. An enemy pawn that is still ahead there can come and attack it.',
  target: '6k1/pp3ppp/8/3N4/4P3/8/5PPP/6K1 w - - 0 1',
  marks: ['d5'],
  arrows: [['e4', 'd5']],
})
position('2aZNF', '3rr2k/6p1/1R4pp/p7/P5P1/3pQPN1/1P6/6K1 w - - 1 41', 'yours')
position('40FhH', '4b3/1p6/2p4p/2BnN1pk/1P3pN1/b4P2/6PP/6K1 b - - 6 40', 'yours')
position('5A39i', '5rk1/1pp2bp1/1p5B/4nN2/1Pq1p3/2P4P/5PP1/2Q3K1 b - - 0 25', 'yours')
position('18CP1', '7r/1kq3p1/2n1p1p1/1p1p2r1/3P4/RPP2Q1P/6P1/R5K1 b - - 0 25', 'yours')
position('4yA72', '3rk1r1/1pp5/p1p2p2/6Bn/3bP2P/2N5/PPP2P2/R4R1K w - - 0 19', 'yours')
position('37Rbf', 'r6k/p3n2p/2pq2pQ/2ppp3/4P3/3P2N1/PPP2r1P/5RRK b - - 1 21', 'yours')
position('1qHHZ', '1r4qr/5k1p/2b1pp2/p4n2/n1BP4/B1P5/2QN1PPP/RR4K1 w - - 2 27', 'yours')
position('0MehH', '2k3rr/pppn2q1/5p2/1P1p1B1P/3P4/2P2Nb1/P1QN1P2/R1B3K1 w - - 0 20', 'yours')
position('1l8Bq', '4k2r/1p2npp1/1pnp2q1/1B2P3/4P2p/1P3N1b/1BP2PPP/Q4RK1 w k - 1 16', 'yours')
position('0LT5P', 'r1b1k2r/1p1n1ppp/p3p3/3pP3/3q1P1P/2NB4/PPPQ2P1/R3K2R b KQkq - 0 13', 'yours')
position('1tyPT', 'r4b1r/pp1knQpp/1q2p3/3pP3/2b5/P1N5/1PB2PPP/R1B1K2R w KQ - 7 15', 'yours')
position('1Jl2k', 'r2qr1k1/pb1n1pbp/1p1pp1p1/2pP4/2P1N3/4PBP1/PPQ2P1P/1RB1R1K1 w - - 0 15', 'yours')
position('4IhW4', 'r2qkb1r/p4p1p/Bp1p2p1/2pNp1P1/3nP3/BP6/P1PP1PbP/R2QK1R1 b Qkq - 3 13', 'yours')
position('2WR43', '1rq2rk1/1p1b3p/p2bp1p1/P1ppNnN1/3PpP2/2P1P2Q/1P4PP/R1B2RK1 b - - 5 18', 'yours')

set({
  id: 'break',
  group: 'strong',
  name: 'Pawn break',
  tag: 'A push that offers a trade of pawns and opens lines.',
  look: 'Try each pawn push in your head. After a break, your pawn and one of theirs attack each other, so one of you can take.',
  target: '6k1/pp3ppp/3p4/8/2P5/8/1P3PPP/6K1 w - - 0 1',
  marks: ['d6'],
  arrows: [['c4', 'c5']],
})
position('1qCm8', 'k6r/p4ppp/1bRNp3/3n4/1P6/P6P/5qP1/2R4K b - - 1 24', 'yours')
position('02w7a', '8/p2pr2p/1p1k4/8/2P1n1Q1/5N2/PP4PP/nN2KB2 w - - 2 22', 'yours')
position('0UNli', '2b2rk1/1pp2ppp/2qb4/7Q/2PB4/1P6/2P2PP1/5KR1 b - - 2 19', 'yours')
position('07Kf8', 'r2r2k1/ppp2ppp/8/2P5/2b5/2P5/P4PPP/R1B1R1K1 w - - 0 18', 'yours')
position('0CMsv', 'r1b3k1/p4p1p/2p1p1p1/3pQPq1/P7/3B3P/2P3P1/R4R1K w - - 1 24', 'yours')
position('24K8p', 'r1b2bk1/pp3p1p/3nn1p1/3Np3/4P3/BP3P2/P1K1N1PP/5B1R b - - 4 19', 'yours')
position('1P8Wg', 'r6r/pp3kpp/4pq2/2b1p3/Q1BnPP2/8/PP4PP/R1B2RK1 w - - 1 15', 'yours')
position('0Lhda', '4k1r1/2pq1p1Q/p1p1p1rp/2PpB3/4P3/6Pp/PPP2P1K/R4R2 w - - 1 21', 'yours')
position('0C9bX', '2r2b1r/ppkbq1p1/3R1p1p/2BQp3/1P2P3/P7/2P1BPPP/2K4R w - - 5 19', 'yours')
position('0ILSr', 'r1q2r1k/1pp2p1n/p1b4p/2N1P1p1/2B2p1B/7P/PPP1Q1P1/3R1R1K w - - 0 20', 'yours')
position('12bsh', 'rn3r2/1b2ppkp/p4np1/1pq1N3/8/2NB4/PPPQ1PPP/R3R1K1 w - - 2 15', 'yours')
position('19Wu9', 'r2qr1k1/pp3p1p/1bp2np1/4p3/4P1PQ/1N6/PPP2PP1/R3K1NR b KQ - 0 15', 'yours')
position('0rJ2n', 'r1bq1rk1/pppp1ppp/5nn1/8/4P3/2BB4/PPP2PPP/R2QK1NR b KQ - 0 9', 'yours')
position('22Ar8', 'r1bqk2r/p3ppbp/1p3np1/2pPp3/4P3/P1P4P/1P2BPP1/RNBQ1RK1 b kq - 0 10', 'yours')
