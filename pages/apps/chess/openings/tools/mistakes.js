/* Hand-written explanations for particular wrong moves, by opening and position.
Anything not listed gets an explanation worked out from the engine's reply.
End one with "=> Qxf5 Qxb2" to choose the moves shown on the board.
Build the answers again after changing this file (see CLAUDE.md). */
export default {
  caro: {
    e4: {
      d5: "That's the Scandinavian, also a good opening, but a different one. In the Caro-Kann you prepare d5 with c6 first.",
    },
    'e4 c6 d4': {
      e6: 'Now your d5 push has lost its purpose and your light-squared bishop is shut in. The point of c6 was to play d5 at once.',
    },
    'e4 c6 d4 d5 e5': {
      Bf5: "This is the other main reply and it's perfectly good. The book picks a sharper move that hits White's center at once and that fewer opponents know.",
      e6: "This locks your own bishop on c8 behind the pawns. The Caro-Kann's advantage over the French is that you don't have to do that.",
    },
    'e4 c6 d4 d5 exd5': {
      Qxd5: 'You can, but then Nc3 chases your queen for free. You played c6 so a pawn could take back.',
    },
    'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Nxf6+': {
      gxf6: "The book allows this one too. It's sharper, because it opens the g-file but also exposes your king. Learn the e-pawn recapture first.",
    },
  },

  scandi: {
    e4: { c6: "That's the Caro-Kann. Also recommended in the book, but pick one. Here you hit e4 at once." },
    'e4 d5 exd5': {
      Nf6: 'A real alternative: you plan to take back with the knight. The book keeps it simple with the queen.',
    },
    'e4 d5 exd5 Qxd5 Nc3': {
      Qd8: 'Safe, but it undoes your queen move and White is simply ahead. She can stay active on a better square.',
      'Qe5+': 'The check looks tempting, but Be2 blocks it and then Nf3 or d4 chases her again.',
      Qd6: "Playable, and some strong players like it. The book's square is harder to attack and watches c3.",
    },
    'e4 d5 exd5 Qxd5 Nc3 Qa5 Nf3 c6 Bc4 Nf6 d3': {
      e6: 'This locks your light-squared bishop in. Get it out first, then play e6.',
    },
  },

  qgd: {
    'd4 d5 c4': {
      dxc4: "That's the Queen's Gambit Accepted. It gives White the center for a pawn you can't easily keep. The book's advice is to decline.",
      Nf6: 'This lets White take on d5 and then play e4 with tempo on your knight. Protect d5 with a pawn first.',
    },
    'd4 d5 Bf4 Nf6 e3 c5 c3 Qb6 Qb3 c4 Qc2': {
      Bf5: 'The famous London trap. White simply takes the bishop, and if you grab b2 in return, Qc8 is checkmate. => Qxf5 Qxb2 Qc8#',
    },
    'd4 d5 c4 e6 cxd5': { Qxd5: 'Your queen comes out and Nc3 chases her with a free move. Take with the e-pawn.' },
  },

  kid: {
    e4: {
      Nf6: "White pushes e5 and your knight has to run. That's why d6 comes first against 1.e4.",
      g6: "Very close. That's the Modern, and it often ends up in the same place. This line starts with d6 so you're ready for Nf6.",
    },
    'd4 Nf6 c4 g6 Nc3 Bg7 e4': {
      'O-O': 'Playable, but now White can push e5 and hit your knight. d6 is the move you never skip here.',
    },
    'e4 d6 Bc4 Nf6 d3 g6 Nf3 Bg7 Ng5': {
      d5: 'Brave, but it opens the center while your king is still there. Castling defends f7 and finishes your setup.',
    },
  },

  dutch: {
    'd4 f5 c4 Nf6 g3': {
      e6: "This is a proper Dutch too (the Classical). The book's two versions are g6 against g3, and e6 with Bb4 against Nc3.",
    },
    'd4 f5 c4 Nf6 Nc3': {
      g6: "That's the Leningrad and it's playable. This line practices the other version, with your bishop coming out to b4.",
    },
  },

  london: {
    'd4 d5': {
      e3: 'This locks your dark-squared bishop behind its own pawns. In the London the bishop comes out first, then e3.',
      Nf3: "A good move, and you'll play it soon. Get used to playing Bf4 first, so you always know what comes next.",
      c4: "That's the Queen's Gambit. A fine opening, but not the one you're practicing.",
    },
    'd4 d5 Bf4 Nf6 e3 e6 Nf3 c5': {
      Nc3: 'The knight blocks your c-pawn. In the London, the pawn needs c3 to hold the pyramid.',
      Nbd2: 'The right square for that knight, but Black is hitting d4 now. Support it first.',
    },
    'd4 e5 dxe5 Nc6 Nf3 Qe7': {
      Bf4: 'This is the reflex the Englund is built to catch. Qb4+ attacks your king, your bishop and b2 at once. After Bd2 Qxb2 the natural Bc3 even loses to Bb4. You can survive it, but why walk in? => Qb4+ Bd2 Qxb2 Bc3 Bb4',
    },
    'd4 d5 Bf4 Nf6 e3 c5 c3 Qb6 Qb3 c4 Qc2 Bf5': {
      Qc1: 'Safe, but look again. Who is protecting that bishop?',
      Qd1: 'Safe, but look again. Who is protecting that bishop?',
    },
  },

  vienna: {
    'e4 e5': {
      Nf3: "The most popular move in chess, but it enters the Italian and Spanish, where your opponents are prepared. You're practicing the Vienna.",
    },
    'e4 e5 Nc3 Nf6': {
      Bc4: 'Also a good Vienna move. Black has a tricky reply in Nxe4, though. The book goes straight for the gambit.',
      Nf3: 'Fine, but it blocks your f-pawn. The whole idea of Nc3 was to keep f4 available.',
    },
    'e4 e5 Nc3 Nf6 f4 exf4': {
      Nf3: 'Good move, wrong moment. Black gets d5 in and the knight never has to go home. Chase it first.',
      d3: 'Too slow. You gave up a pawn for speed, so use it.',
    },
    'e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8': {
      Bc4: 'Development is right, but it allows Qh4+ and your king gets dragged out.',
      d4: 'The right plan, one move early. Qh4+ is strong here because nothing covers h4.',
    },
    'e4 e5 Nc3 Nf6 f4 d5': {
      exd5: "Black then takes f4 and your center has disappeared. There's a better pawn to take.",
    },
    'e4 e5 Nc3 Nc6': { f4: "This works better when Black's knight is on f6. Here Black can take and play Qh4+." },
  },

  alapin: {
    'e4 c5': {
      Nc3: "This is the Closed Sicilian, and your Vienna tricks don't work against c5. The book's answer is to prepare d4 with a pawn.",
      Nf3: 'The main line, with a mountain of theory. The Alapin avoids nearly all of it.',
      d4: 'Right idea, but Black just takes and you have to recapture with the queen or give up a pawn. Prepare it first.',
    },
    'e4 c5 c3 Nc6 d4 cxd4 cxd4 d5 exd5 Qxd5': {
      Nc3: "Tempting, because it attacks the queen. But she just takes d4 and you've lost a pawn. Protect d4 first.",
    },
    'e4 c5 c3 Nf6': { d3: 'Passive. You gave up your plan. Pushing e5 wins time on the knight.' },
  },

  frenchw: {
    'e4 e6 d4 d5': {
      exd5: "The Exchange. It's fine, but it frees Black's locked-in bishop. The book wants you to keep that piece buried.",
      Nc3: 'A strong main line, with much more to learn. The book keeps it simple by pushing.',
    },
    'e4 e6 d4 d5 e5 c5': {
      dxc5: 'This gives up the base of your own chain. Bxc5 and Black has a great game. Support d4 instead.',
      Nf3: "Playable, but after cxd4 you can't recapture with a pawn and e5 gets weak.",
    },
    'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6': {
      Bd3: "A famous gambit, or a blunder if you don't know it: d4 has three attackers and not enough defenders.",
    },
  },

  carow: {
    'e4 c6 d4 d5': {
      exd5: 'The Exchange is solid, but it gives Black an easy game. The book prefers to take space.',
      Nc3: "The Classical. It's good, but Black takes on e4 and gets the comfortable game you'd want with Black yourself.",
    },
  },

  otherw: {
    'e4 d5': {
      e5: "This lets Black develop the c8 bishop and hit you with c5. It's a French where Black has no problems.",
      Nc3: 'Black can push d4 and chase the knight. Taking is stronger.',
    },
  },
}
