/* The opening repertoire, based on chapters 9-11 of "How to Win at Chess" (Levy Rozman).

The page reads this file as it is. After adding or changing moves, build the
answers again (see CLAUDE.md).

Moves are in order, in standard notation. {text} after a move explains that move.
  - after one of YOUR moves: why you play it
  - after an opponent move:  what they are up to (must not give away your reply)
A '|' marks where the book's own moves stop; everything after it was added and engine-checked.
Within one opening, a note only has to be written once per position. */
export const OPENINGS = []

const opening = o => OPENINGS.push({ marks: [], ...o, notes: {}, clashes: [], lines: [] })

// Adds a line to the opening above it.
function line(id, name, when, moves, end, { core = false } = {}) {
  const { notes, clashes, lines } = OPENINGS.at(-1),
    san = []
  let book
  for (const [, note, bar, move] of moves.matchAll(/\{([^}]*)\}|(\|)|(\S+)/g)) {
    if (move) {
      san.push(move)
      continue
    }
    if (bar) {
      book = san.length
      continue
    }
    const key = san.join(' '),
      text = note.trim().replace(/\s+/g, ' ')
    if (notes[key] && notes[key] !== text) clashes.push(key) // reported by the build
    notes[key] = text
  }
  lines.push({ id, name, when, end, core, san, book: book ?? san.length })
}

// ───────────────────────────── BLACK ─────────────────────────────

opening({
  id: 'caro',
  side: 'b',
  group: 'e4',
  name: 'Caro-Kann Defense',
  vs: 'against 1.e4',
  tag: "Put a pawn on d5 with a bodyguard behind it. Solid, and the author's own favorite.",
  target: 'rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3',
  target_note: 'After two moves each. White has to decide what to do about e4, and you have an answer to every choice.',
  plan: [
    'Play c6, then d5. The c-pawn is there so you can recapture with a pawn.',
    'If White pushes e5, hit the center at once with c5.',
    'If White defends e4, take it and bring your knight to f6.',
    'If White trades on d5, take back with the c-pawn and develop normally.',
  ],
})

line(
  'adv',
  'Advance: White grabs the pawn',
  'White plays 3.e5, then takes on c5',
  `e4 {The most common first move. White wants d4 next.}
     c6 {Prepares d5. When the d-pawn lands, it will have a pawn behind it.}
     d4 {White builds the big two-pawn center.}
     d5 {The whole point of c6. You attack e4, and it isn't defended.}
     e5 {The Advance Variation. White gains space and leaves the d-pawn holding the center alone.}
     c5 {Strike at d4 right away. You offer a pawn to drag White's d-pawn off the center.}
     | dxc5 {White takes the offered pawn. The e5 pawn has now lost its support.}
     e6 {Opens your f8 bishop, which now attacks c5. The pawn is coming back.}
     Nf3
     Bxc5 {Pawn recovered, and your bishop is already on a great diagonal.}
     Bd3
     Nc6 {Develops and attacks e5, the pawn White overextended.}
     O-O
     Nge7 {Goes to e7 because e5 covers f6. From here it heads to g6 to hit e5 again.}`,
  "Play Ng6 and keep attacking the e5 pawn. Castle when it's safe. White's center is a target now, not a strength.",
  { core: true },
)

line(
  'advbe3',
  'Advance: White hangs on to the pawn',
  'White takes on c5 and defends it with Be3',
  `e4 c6 d4 d5 e5 c5 | dxc5 e6
     Be3 {White blocks your bishop's view of c5 and tries to stay a pawn up.}
     Nd7 {A second attacker on c5. It also eyes e5.}
     Nf3
     Bxc5 {Two attackers, one defender. Take it back.}
     Bxc5
     Nxc5 {Material is level and White's big center is down to one lonely e-pawn.}`,
  'Develop with Ne7 and Nc6, castle, and lean on e5. Your only long-term job is finding a good square for the c8 bishop.',
)

line(
  'advc3',
  'Advance: White props up d4',
  'White answers c5 with 4.c3',
  `e4 c6 d4 d5 e5 c5 | 
     c3 {White supports d4 so the chain stays intact.}
     Nc6 {A second attacker on d4.}
     Nf3
     cxd4 {Trade first, so d4 becomes a fixed target that no pawn can defend.}
     cxd4
     Bg4 {Pins the knight that guards d4. Get this bishop out before you play e6.}
     Be2
     e6 {Now it's safe to close the door: your light-squared bishop is already outside.}
     O-O
     Nge7 {Heads for f5, where it becomes the next attacker on d4.}`,
  'Play Nf5 and pile up on d4. This is a French Defense for free, with your bad bishop already out.',
  { core: true },
)

line(
  'advnf3',
  'Advance: White just develops',
  'White answers c5 with 4.Nf3',
  `e4 c6 d4 d5 e5 c5 |
     Nf3 {White defends d4 with a piece and carries on.}
     cxd4 {Get rid of the d4 pawn. Without it, e5 has no support.}
     Nxd4
     Nc6 {Develops and attacks both d4 and e5.}
     Bb5 {White pins your knight and threatens to wreck your pawns.}
     Bd7 {Breaks the pin and develops.}
     Nxc6
     bxc6 {Take with the pawn. It supports d5 and hits the b5 bishop.}
     Bd3
     e6 {Supports d5 and opens the f8 bishop. You now have the bigger center.}`,
  'You have two center pawns against one. Play c5, develop, castle, and use them.',
)

line(
  'classic',
  'Classical: knights come off',
  'White defends e4 with 3.Nc3 (or 3.Nd2)',
  `e4 c6 d4 d5
     Nc3 {White defends e4 with a knight. 3.Nd2 leads to the same thing.}
     dxe4 {The rule: whenever White defends e4, take it. White's second center pawn disappears.}
     Nxe4
     Nf6 {Develops and challenges the knight in the middle of the board.}
     | Nxf6+ {White trades, and you have to recapture with a pawn.}
     exf6 {Opens lines for your bishop and clears the e-file for your rook. The king will be very safe.}
     c3
     Bd6 {The natural square, aiming at White's kingside.}
     Bd3
     O-O {King safe before anything else.}
     Ne2
     Re8 {The e-file is open. Put the rook on it.}
     O-O
     Nd7 {Last knight out. It goes to f8 to guard h7, or to b6.}`,
  'Play Nf8 to cover h7, then Be6 and Qc7. Your doubled pawns are a shield in front of the king, not a weakness.',
  { core: true },
)

line(
  'classicng3',
  'Classical: White steps back',
  'White avoids the trade with 5.Ng3',
  `e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 |
     Ng3 {White dodges the trade. The knight is no longer controlling the center.}
     c5 {The knight left the center, so hit d4 immediately.}
     Nf3
     e6 {Supports c5 and opens the f8 bishop.}
     Bd3
     Nc6 {One more attacker on d4. You already have an equal game.}`,
  'Trade on d4 when it helps you, then Be7 and castle. You have no weaknesses and an easy game.',
)

line(
  'exch',
  'Exchange Variation',
  'White trades with 3.exd5',
  `e4 c6 d4 d5
     exd5 {White trades and releases all the tension.}
     cxd5 {Take back with the pawn. That's exactly why c6 came first.}
     | Bd3 {This bishop stops you from putting yours on f5.}
     Nc6 {Natural square, and it attacks d4.}
     c3
     Nf6 {Develop with a grip on e4.}
     Bf4
     Bg4 {f5 is covered, so use g4. The bishop is out before e6 locks it in.}
     Qb3 {White hits b7, which your bishop just stopped guarding.}
     Qd7 {Defends b7 and keeps everything connected.}
     Nd2
     e6 {Supports d5 and opens the dark-squared bishop.}
     Ngf3
     Bxf3 {Trade before it gets stuck on h5. One less attacker near your king.}
     Nxf3
     Bd6 {Challenges White's best piece, the f4 bishop.}`,
  "Castle, then push your b-pawn with b5 and b4 to attack White's c3 pawn. It's called the minority attack.",
  { core: true },
)

line(
  'exchnf3',
  'Exchange with an early pin',
  'White trades, then plays 4.Nf3 and 5.Bb5',
  `e4 c6 d4 d5 exd5 cxd5 |
     Nf3
     Nc6 {Same development as always.}
     Bb5 {White pins the knight. It looks scary but nothing is attacked.}
     Nf6 {Ignore the pin and keep developing.}
     O-O
     Bg4 {Pin their knight right back.}
     h3 {White asks the bishop to make up its mind.}
     Bxf3 {Take. Going back to h5 lets White chase you with g4.}
     Qxf3
     e6 {Solid. Your bishop and king are ready to go.}`,
  "Be7, castle, and you're fully developed with no weaknesses.",
)

line(
  'panov',
  'Exchange, then 4.c4',
  'White attacks d5 with the c-pawn',
  `e4 c6 d4 d5 exd5 cxd5 |
     c4 {The Panov Attack. White wants open lines and a fight over d5.}
     Nf6 {Defend d5 with a developing move.}
     Nc3 {White adds another attacker to d5.}
     e6 {One more defender. d5 is now rock solid.}
     Nf3
     Be7 {Gets ready to castle.}
     cxd5
     Nxd5 {Take with the knight. White is left with a lonely d4 pawn, and your knight sits right in front of it.}
     Bd3
     O-O {Safe king.}
     O-O
     Nc6 {All minor pieces are working against d4.}`,
  "White's d4 pawn has no neighbors to defend it. Keep a piece on d5, trade pieces, and attack d4.",
)

line(
  'fantasy',
  'Fantasy: 3.f3',
  'White defends e4 with the f-pawn',
  `e4 c6 d4 d5
     f3 {White props up e4 with the f-pawn and weakens the king a little.}
     dxe4 {Same rule as before: White defended e4, so take it.}
     fxe4
     | e5 {Hit the center while White's king has no cover on the h4-e1 diagonal.}
     Nf3 {White develops and stops your queen from reaching h4.}
     Bg4 {Pins the knight that holds White's position together.}
     Bc4
     Nd7 {Supports e5. Without this, White has the trick Bxf7+ followed by Nxe5+.}
     c3
     Bd6 {Defends e5 again and prepares to castle.}
     O-O
     Ngf6 {Develops with an attack on e4. Castling comes next.}`,
  "Castle and keep the pressure on e4 and d4. White's king has fewer pawns around it than yours.",
)

line(
  'fantasytrap',
  'Fantasy: White grabs e5',
  'White takes your e5 pawn and gets punished',
  `e4 c6 d4 d5 f3 dxe4 fxe4 e5
     dxe5 {White takes a free pawn. Look at the open diagonal to the white king.}
     Qh4+ {Check. The f-pawn is gone, so nothing protects this diagonal.}
     g3 {The natural block. It opens the long diagonal to the h1 rook.}
     Qxe4+ {Check again, and now the queen also looks at h1.}
     Qe2
     Qxh1 {You won a whole rook.}`,
  "Get your queen back out safely and trade pieces. You're a rook up, so simple chess wins.",
)

line(
  'twoknights',
  'White skips d4',
  'White plays 2.Nf3 and 3.Nc3',
  `e4 c6
     | Nf3 {White develops instead of building the big center.}
     d5 {Same plan. Your setup doesn't depend on d4.}
     Nc3
     dxe4 {White defended e4, so take it.}
     Nxe4
     Nf6 {Challenge the knight again.}
     Nxf6+
     exf6 {Same recapture as the main line. You already know this structure.}
     Bc4
     Bd6 {Same square as always.}
     Qe2+ {An annoying check, but it isn't dangerous.}
     Be7 {Just block. White's queen on e2 is now in the way of its own pieces.}
     O-O
     O-O {Done. You have a normal, safe position.}`,
  "Re8 will make White's queen uncomfortable on the e-file. Then Bd6 and Nd7 as usual.",
)

opening({
  id: 'scandi',
  side: 'b',
  group: 'e4',
  name: 'Scandinavian Defense',
  vs: 'against 1.e4',
  tag: 'Hit e4 on move one and make White play your game. Fewest lines to learn.',
  target: 'r4rk1/pp1nbppp/2p1pn2/q4bB1/2B5/2NP1N1P/PPP2PP1/R2QR1K1 w - - 0 11',
  target_note: 'The setup the book aims for: every piece out, king castled, queen active on a5.',
  plan: [
    'Play d5 on move one and take back with the queen.',
    'When a knight attacks the queen, slide her to a5.',
    'Play c6 early. It gives the queen a way home through c7 or d8.',
    'Bishop to f5 before e6, then Be7, castle and Nbd7.',
  ],
})

line(
  'main',
  'The book setup',
  'White develops with 4.Nf3 and 5.Bc4',
  `e4 {The most common first move.}
     d5 {Attack e4 immediately. White has to react to you.}
     exd5 {What almost everyone plays.}
     Qxd5 {Take back. Bringing the queen out early is normally bad, but here you have a safe square ready.}
     Nc3 {White develops and hits your queen at the same time.}
     Qa5 {The key square. Hard to attack here, and she watches c3.}
     Nf3
     c6 {The escape hatch. If the queen gets attacked she can drop back to c7 or d8.}
     Bc4
     Nf6 {Knight to its best square.}
     d3
     Bf5 {Bishop out first. If you play e6 before this, it gets locked in.}
     O-O
     e6 {Now close the chain. Solid center, and the f8 bishop is free.}
     h3
     Be7 {Ready to castle.}
     Re1
     O-O {King safe.}
     Bg5
     Nbd7 {Last piece out. This is exactly the position the book tells you to aim for.}`,
  'Put a rook on d8 or e8 and look for trades. If the queen feels exposed, bring her back to c7.',
  { core: true },
)

line(
  'd4',
  'White takes the full center',
  'White plays 4.d4 and sets up a discovered attack',
  `e4 d5 exd5 Qxd5 Nc3 Qa5
     | d4
     c6 {Same escape hatch, same reason.}
     Nf3
     Nf6 {Knight out.}
     Bc4
     Bf5 {Bishop out before e6.}
     Bd2 {Careful. This bishop lines up with your queen, and a knight move will uncover the attack.}
     e6 {Solid, and it covers d5.}
     Nd5 {The knight jumps and uncovers the bishop's attack on your queen.}
     Qd8 {This is why you played c6 early: d8 was free for her to return to.}
     Nxf6+
     Qxf6 {Recapture with the queen and keep your pawns healthy.}
     Qe2
     Nd7 {Develops and adds support for the queen on f6. You can castle either way soon.}`,
  'Bd6 and castle. If White takes too long, Bg4 or c5 puts pressure on d4.',
  { core: true },
)

line(
  'b4',
  'White throws a pawn at you',
  'White plays 4.b4 to chase the queen',
  `e4 d5 exd5 Qxd5 Nc3 Qa5
     | b4 {A gambit. White wants to gain time by chasing your queen around.}
     Qxb4 {It's free. Take it.}
     Rb1
     Qd6 {A calm central square where nothing can hit her easily.}
     Nf3
     Nf6 {Catch up on development. You are a pawn up.}
     d4
     c6 {Covers b5 and d5 so White's knight has nowhere to jump.}`,
  'Develop simply with Bg4 or g6 and Bg7, castle, and enjoy the extra pawn.',
)

line(
  'quiet',
  'White leaves the queen alone',
  'White plays 3.Nf3 or 3.d4 instead of 3.Nc3',
  `e4 d5 exd5 Qxd5
     | Nf3 {White doesn't attack the queen, so she can stay in the middle for now.}
     Nf6 {Develop. If Nc3 comes later, you still have a5.}
     d4
     Bg4 {Pins the knight that protects d4.}
     Be2
     Nc6 {Another piece aimed at d4.}
     O-O
     O-O-O {King safe, and your rook now stares straight down the d-file at d4.}`,
  'You have real pressure on d4. Look for Bxf3 followed by Nxd4 or Qxd4. If c4 kicks the queen, go to f5 or h5.',
  { core: true },
)

line(
  'push',
  'White pushes past',
  'White plays 2.e5',
  `e4 d5
     | e5 {White avoids the trade. The pawn on e5 takes f6 away from your knight.}
     Bf5 {Bishop out first, before the pawns close.}
     d4
     e6 {Now lock the structure. Your bishop is on the right side of it.}
     Nf3
     c5 {Attack the base of the chain. Always hit d4.}
     c3
     Nc6 {More pressure on d4.}
     Bd3 {White offers to trade your good bishop.}
     Bxd3 {Accept. The fewer attackers White has, the better.}
     Qxd3
     Nge7 {Heads for f5 to attack d4, since f6 isn't available.}`,
  'Play Nf5 or Ng6 and attack d4 and e5. You have a better version of the French Defense.',
)

line(
  'nc3',
  'White defends with the knight',
  'White plays 2.Nc3',
  `e4 d5
     | Nc3 {White defends e4 with the knight, but pawns can push knights around.}
     d4 {Kick the knight and take space. It has no good square.}
     Nce2 {The knight now blocks White's own bishop and queen.}
     e5 {Two pawns in the center, and with Black!}
     Nf3
     Nc6 {Defend e5 and develop.}
     d3
     Nf6 {Everything is out quickly and you own more space.}`,
  'Be7 or Bd6, castle, and expand. You have more space, which is rare for Black this early.',
)

opening({
  id: 'qgd',
  side: 'b',
  group: 'd4',
  name: "Queen's Gambit Declined",
  vs: 'against 1.d4, 1.c4 and 1.Nf3',
  tag: "One dependable setup against everything that isn't 1.e4.",
  target: 'r2q1rk1/pb1nbppp/1p2pn2/2pp4/8/8/8/8 w - - 0 10',
  target_note: 'Your side of the board when it all works. You can aim for this against almost anything except 1.e4.',
  plan: [
    'Pawns on d5 and e6. If White takes on d5, take back with the e-pawn.',
    'Knight f6, bishop e7, castle.',
    'b6 and Bb7. The e6 pawn blocks the bishop, so it goes the other way.',
    'Nbd7, then c5 to challenge the center.',
  ],
})

line(
  'main',
  'The book setup',
  "White plays the Queen's Gambit with Bf4",
  `d4 {The second most common first move. Slower than 1.e4, with fewer early traps.}
     d5 {Mirror White and stop e4.}
     c4 {The Queen's Gambit. White offers a pawn to pull yours off d5.}
     e6 {Decline. You keep a pawn on d5, and it has support.}
     Nc3
     Nf6 {Another defender of d5, and it stops e4.}
     Nf3
     Be7 {Modest but useful. You can castle next move.}
     Bf4
     O-O {King first.}
     e3
     b6 {Your e6 pawn blocks the light-squared bishop, so make it a new door.}
     Be2
     Bb7 {Supports d5 and waits for the long diagonal to open.}
     O-O
     Nbd7 {Supports c5 and keeps the b7 bishop's view clear.}
     Rc1
     c5 {The break this whole setup prepares. Your c- and d-pawns stand side by side.}`,
  'Put a rook on c8 and decide which center pawns to trade. Once the long diagonal opens, your b7 bishop comes alive.',
  { core: true },
)

line(
  'bg5',
  'White pins your knight',
  'White plays 4.Bg5, then trades on d5',
  `d4 d5 c4 e6 Nc3 Nf6
     | Bg5 {White pins the knight that defends d5.}
     Be7 {Breaks the pin right away.}
     e3
     O-O {King first.}
     Nf3
     b6 {Same plan: open a door for the bishop.}
     cxd5
     exd5 {Take back with the e-pawn and keep a strong pawn on d5.}
     Bd3
     Bb7 {Supports d5.}
     O-O
     Nbd7 {Completes development. c5 comes next.}`,
  "Play c5 or Ne4. The knight jump to e4 is strong because White's g5 bishop gets traded.",
  { core: true },
)

line(
  'exch',
  'Early exchange',
  'White trades on d5 at move three',
  `d4 d5 c4 e6
     cxd5
     exd5 {Always the e-pawn. And look: your c8 bishop is free now.}
     | Nc3
     Nf6 {Same development.}
     Bg5
     Be7 {Same answer to the pin.}
     e3
     O-O {King first.}
     Bd3
     Nbd7 {Supports the f6 knight.}
     Nf3
     Re8 {The e-file is half open. That's the rook's file.}
     O-O
     c6 {Locks d5 in place. You don't need b6 here, since the bishop can use its own diagonal.}`,
  'Bring the knight via f8 to g6 or e6, and look for Ne4. Attack on the kingside while White pushes on the other side.',
)

line(
  'london',
  'White plays the London',
  'White plays 2.Bf4, the setup you may play yourself',
  `d4 d5
     | Bf4 {The London System. White wants the same comfortable setup every game.}
     Nf6 {Develop first.}
     e3
     c5 {The most annoying move for a London player. It pokes d4 and opens your queen's path.}
     c3
     Qb6 {The bishop left c1, so nobody is guarding b2.}
     Qb3 {White defends b2 and offers a queen trade.}
     c4 {Push. White's queen has to move again.}
     Qc2
     g6 {Quietly prepares Bf5 with support. Playing Bf5 at once loses a bishop.}
     Nf3
     Bf5 {Now it works. The queen is attacked, and g6 protects the bishop.}
     Qc1 {An ugly square, but the only good one.}
     Bg7 {Development done on the kingside. White's queen is tied to b2.}`,
  "Nc6, castle, and prepare e5. White's queen is passive and you have more space on the queenside.",
  { core: true },
)

line(
  'colle',
  'White plays quietly',
  'White builds up with Nf3, e3 and Bd3',
  `d4 d5
     | Nf3
     Nf6 {Develop.}
     e3 {White shuts in the dark-squared bishop. No pressure on you at all.}
     e6 {Your normal setup.}
     Bd3
     c5 {No c4 from White, so you get this break right away.}
     c3
     b6 {Door for the bishop.}
     O-O
     Bb7 {It also controls e4, the square White wants to push to.}
     Nbd2
     Be7 {Ready to castle.}
     Ne5
     Nbd7 {Challenge the knight before it gets comfortable.}`,
  'Castle and trade off that e5 knight. Keep control of e4 and White has no attack.',
)

line(
  'english',
  '1.c4, the English',
  'White starts with the c-pawn',
  `c4 {The English. White controls d5 from the side.}
     e6 {Head for the same setup. d5 comes next.}
     | g3
     d5 {Claim the center.}
     Bg2
     Nf6 {Support d5.}
     Nf3
     Be7 {Same squares as always.}
     O-O
     O-O {Safe king.}
     b3
     b6 {Door for the bishop.}
     Bb2
     Bb7 {Faces White's bishop on the long diagonal.}
     e3
     c5 {Full setup reached.}`,
  'Nbd7 or Nc6, then a rook to c8. You got the same position without learning a new opening.',
)

line(
  'reti',
  '1.Nf3, the Reti',
  'White starts with a knight and builds slowly',
  `Nf3 {The Reti. White waits to see what you do.}
     d5 {Take the center, since White didn't.}
     | g3
     Nf6 {Normal development.}
     Bg2
     e6 {Your normal setup.}
     O-O
     Be7 {Same squares.}
     d3
     O-O {Safe king.}
     Nbd2
     b6 {Door for the bishop.}
     e4 {White finally takes some center, aiming at your king later.}
     Bb7 {Supports d5.}
     e5
     Nfd7 {Step back and aim at the e5 pawn.}
     Re1
     c5 {Play on the queenside, where you have more space.}`,
  "Nc6, then b5 and a5. White attacks your king, you run on the other side. Don't be slow.",
)

line(
  'blackmar',
  'White gambits with 2.e4',
  'The Blackmar-Diemer, popular online',
  `d4 d5
     | e4 {A gambit. White wants quick development and an attack.}
     dxe4 {Take it. White doesn't get enough for it.}
     Nc3
     Nf6 {Defend e4 and develop.}
     f3 {White offers a second chance to open lines.}
     exf3 {Take. You're a clean pawn up.}
     Nxf3
     e6 {Solid. Blunt the c4-f7 diagonal before White uses it.}
     Bd3
     Be7 {Ready to castle. Don't get greedy, just develop.}`,
  'Play c5 to break up the center and trade pieces. Every trade makes your extra pawn bigger.',
)

opening({
  id: 'kid',
  side: 'b',
  group: 'any',
  name: "King's Indian / Pirc",
  vs: 'against anything',
  tag: 'Same five moves every game, whatever White plays. Passive at first, then you counterpunch.',
  target: 'rnbq1rk1/ppp1ppbp/3p1np1/8/3PPB2/2N2N2/PPP2PPP/R2QKB1R w KQ - 0 6',
  target_note: 'Your fortress: d6, g6, Bg7, Nf6 and castled. White gets the center first, then you attack it.',
  plan: [
    'd6, Nf6, g6, Bg7, castle. Against 1.e4 start with d6, against 1.d4 start with Nf6.',
    'The d6 pawn matters most. It stops White from chasing your knight with e5.',
    "You let White have the center. That's a loan.",
    "Collect it with e5 (or c5) once you're castled.",
  ],
})

line(
  'e4',
  '1.e4, the Pirc',
  'White takes the center and develops',
  `e4 {White wants the full center. In this opening you allow it.}
     d6 {First, so that e5 never comes with an attack on your knight.}
     d4
     Nf6 {Attacks e4 and makes White defend it.}
     Nc3
     g6 {Room for the bishop.}
     Nf3
     Bg7 {Aims through the center at d4 and b2.}
     Bf4
     O-O {The full setup, and it only took five moves.}
     | Qd2 {White wants Bh6 to trade off your best defender.}
     Bg4 {Put pressure on the knight that holds d4.}`,
  "Nc6 and e5 hit d4. If White plays Bh6, don't panic: let them trade, and keep the center under fire.",
  { core: true },
)

line(
  'classical',
  'White castles quietly',
  'White plays Be2 and castles',
  `e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7
     | Be2
     O-O {Setup complete.}
     O-O
     Bg4 {Pressure on f3, which means pressure on d4.}
     Be3
     Nc6 {Third piece aimed at d4. Now e5 is coming.}`,
  'Play e5 next. If White pushes d5, the knight goes to e7 and you attack with f5.',
)

line(
  'austrian',
  'White goes all in',
  'White plays 4.f4, the most aggressive try',
  `e4 d6 d4 Nf6 Nc3 g6
     | f4 {Three pawns in the center. Looks scary, but big centers need defending.}
     Bg7 {Keep building the same setup.}
     Nf3
     O-O {Castle before the center opens.}
     Bd3
     Nc6 {Pressure on d4.}
     O-O
     Bg4 {Pin the defender of d4.}`,
  "Hit back with e5 or Nd7 and Nxd4 ideas. The more White's center has to be defended, the less it attacks.",
)

line(
  'be3',
  'White aims at your king',
  'White plays Be3, Qd2 and wants Bh6',
  `e4 d6 d4 Nf6 Nc3 g6
     | Be3
     Bg7 {Same setup.}
     Qd2 {The plan is Bh6, a trade of bishops, and then pawns rushing at your king.}
     c6 {Don't castle into it yet. Get your own play going on the queenside first.}
     f3
     b5 {Ready to kick the c3 knight with b4.}
     O-O-O {White castled on the side where your pawns are marching.}
     Nbd7 {Develop, and keep b4 and Qa5 ready.}`,
  'Qa5, Bb7 and b4. This is the one setup where you wait before castling.',
)

line(
  'bc4',
  'White aims at f7',
  'White plays an early Bc4 and Ng5',
  `e4 d6
     | Bc4 {White is eyeing f7, hoping for a quick win.}
     Nf6 {Develop and attack e4.}
     d3
     g6 {Carry on with the setup.}
     Nf3
     Bg7 {Same bishop square.}
     Ng5 {Two attackers on f7. Count your defenders.}
     O-O {The rook now protects f7 as well. White's attack is over.}`,
  "Play h6 or d5 and chase White's pieces back. Early attacks fail when you just finish your setup.",
)

line(
  'd4',
  "1.d4, the King's Indian",
  'White builds a huge center with c4 and e4',
  `d4 {Not 1.e4, so your move order changes slightly.}
     Nf6 {Knight first here. It stops an immediate e4.}
     c4
     g6 {Room for the bishop.}
     Nc3
     Bg7 {On the long diagonal.}
     e4 {White takes the full center.}
     d6 {Essential now. It stops e5 from hitting your knight.}
     Nf3
     O-O {Same fortress as against 1.e4.}
     | Be2
     e5 {Time to collect the loan. Challenge d4.}
     O-O
     Nc6 {More pressure on d4. White has to decide.}
     d5 {White closes the center and hits your knight.}
     Ne7 {The knight heads for the kingside, where your attack will be.}`,
  'Move the f6 knight and push f5. White plays on the queenside, you attack the king.',
  { core: true },
)

line(
  'd4trade',
  'White takes on e5',
  'White trades pawns and queens early',
  `d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O | Be2 e5
     dxe5 {White trades, hoping to win your e5 pawn.}
     dxe5 {Take back.}
     Qxd8
     Rxd8 {Rook on the open file with no effort.}
     Nxe5 {White took your pawn. But what was the e4 pawn relying on?}
     Nxe4 {Your knight moves and the g7 bishop suddenly attacks e5.}
     Nxe4
     Bxe5 {Pawn back, strong bishop, nothing to worry about.}`,
  'Play Nc6 and Be6. The position is level and your bishop on e5 is the best piece on the board.',
)

line(
  'london',
  '1.d4 with Bf4',
  'White plays the London against you',
  `d4 Nf6
     | Bf4
     g6 {Same setup.}
     e3
     Bg7 {Same.}
     Nf3
     d6 {Takes e5 away from White's bishop and knight.}
     h3 {Makes a hiding place on h2 for the bishop.}
     O-O {Done.}
     Be2
     Nbd7 {Supports the e5 push.}
     O-O
     Qe8 {Looks odd, but it backs up e5.}
     c4
     e5 {The break. White's bishop has to move and you've gained space.}`,
  "Play Ne4 or Qe7 and expand with f5. White's London bishop has become a spectator.",
)

line(
  'nf3',
  '1.Nf3 and a slow setup',
  'White copies you with g3 and Bg2',
  `Nf3
     Nf6 {Same start as against 1.d4.}
     | g3
     g6 {Same setup.}
     Bg2
     Bg7 {Same.}
     O-O
     O-O {Same.}
     d3
     d6 {Same.}
     e4
     e5 {White left d4 empty, so you can take your share of the center.}`,
  'Nc6 and then f5 after moving the f6 knight. Symmetrical and comfortable.',
)

line(
  'c4',
  '1.c4, the English',
  'White fianchettoes and holds back d4',
  `c4
     Nf6 {Same start.}
     | Nc3
     g6 {Same setup.}
     g3
     Bg7 {Same.}
     Bg2
     O-O {Castle early, it's always useful.}
     d3
     d6 {Keeps e5 under control.}
     e4
     e5 {Fix the center, then attack with f5 later.}`,
  'Move the f6 knight, push f5, and attack on the kingside.',
)

opening({
  id: 'dutch',
  side: 'b',
  group: 'd4',
  name: 'Dutch Defense',
  vs: 'against anything except 1.e4',
  tag: 'f5 on move one. You take e4 away from White and play for the kingside. The riskiest of the five.',
  target: 'rnbqk2r/ppp1p1bp/3p1np1/5p2/2PP4/2N2NP1/PP2PPBP/R1BQK2R b KQkq - 0 6',
  target_note: "The Leningrad version. Like the King's Indian, but with the f-pawn already on f5.",
  plan: [
    'f5 on move one, then Nf6. Never against 1.e4, which just takes the pawn.',
    'If White plays g3: g6, Bg7, d6, castle (the Leningrad).',
    'If White plays Nc3: e6, Bb4, b6 and Bb7, with both bishops active.',
    'Your king has less cover than usual, so castle quickly.',
  ],
})

line(
  'leningrad',
  'Leningrad: bishop on g7',
  'White plays g3 and Bg2',
  `d4
     f5 {Takes control of e4, so White can't build a second center pawn easily.}
     c4
     Nf6 {One more piece watching e4.}
     g3 {White's bishop heads for g2.}
     g6 {Meet it with the same plan: bishop on the long diagonal.}
     Bg2
     Bg7 {Protects the king's neighborhood too.}
     Nf3
     d6 {Covers e5, and prepares to push there yourself later.}
     Nc3
     O-O {Important here. Your f-pawn moved, so get the king tucked away.}
     | O-O
     Qe8 {Backs up the e5 push, and can swing to h5.}
     d5 {White grabs space and stops e5 for now.}
     Na6 {Heads for c5, a strong square now that no d4 pawn guards it.}`,
  'Nc5 and a5 to hold that square, then look for e5 or an attack with the queen on h5.',
  { core: true },
)

line(
  'nimzo',
  'Bishop on b4',
  'White plays Nc3 and e3',
  `d4 f5 c4 Nf6
     Nc3 {White wants e4. Your job is to stop it.}
     e6 {Opens the diagonal for the f8 bishop.}
     Nf3
     Bb4 {Pins the knight that wants to support e4. Your bishop is active, not stuck behind pawns.}
     e3
     b6 {The other bishop gets the long diagonal.}
     Bd3
     Bb7 {Both bishops now help control e4. This is the book's position.}
     | O-O
     Bxc3 {Trade the bishop to wreck White's pawns and keep e4 under control.}
     bxc3
     O-O {King safe, and White has doubled pawns to worry about.}`,
  "d6 and c5 freeze White's doubled pawns. Ne4 is your dream square.",
  { core: true },
)

line(
  'london',
  'White plays the London',
  'White plays 2.Bf4',
  `d4 f5
     | Bf4
     Nf6 {Control e4.}
     e3
     e6 {Without g3 from White, use the e6 setup.}
     Nf3
     b6 {Bishop to b7 to watch e4.}
     Bd3
     Bb7 {The long diagonal points at White's king.}
     O-O
     Be7 {Get ready to castle.}
     Nbd2
     O-O {Safe, and Ne4 comes next.}`,
  'Play Ne4 and then bring the rook up with Rf6 and Rh6. This is where the Dutch gets fun.',
)

line(
  'staunton',
  'White gambits with 2.e4',
  'The Staunton Gambit',
  `d4 f5
     | e4 {White gives a pawn to open your king.}
     fxe4 {Take it. You have to.}
     Nc3
     Nf6 {Defends e4 and develops.}
     Bg5 {White wants to remove the knight that holds e4.}
     Nc6 {Attacks d4. Don't spend time clinging to the extra pawn.}
     d5
     Ne5 {A great central square.}
     Qd4
     Nf7 {Hits the g5 bishop and keeps your king covered.}`,
  "Finish with c6, e5 or g6 and castle. If White wins the pawn back, that's fine.",
)

line(
  'bg5',
  'White plays 2.Bg5',
  'An annoying anti-Dutch move',
  `d4 f5
     | Bg5 {White wants to take your knight the moment it lands on f6.}
     g6 {So don't put it there yet. Develop the bishop first.}
     Nc3
     Bg7 {Attacks d4.}
     e4 {White opens the center before you're castled.}
     fxe4 {Take.}
     Nxe4
     d5 {Gain time on the knight and claim the center.}`,
  'Nh6 to f5 or f7 is the usual route for the knight. Then castle.',
)

line(
  'nf3',
  '1.Nf3, the Reti',
  'White starts slowly',
  `Nf3
     f5 {Works against this too.}
     | g3
     Nf6 {Control e4.}
     Bg2
     g6 {White chose g3, so play the Leningrad.}
     O-O
     Bg7 {Same.}
     d4
     O-O {Same.}
     c4
     d6 {You've reached your normal setup.}`,
  'Qe8 and e5, exactly like the main line.',
)

line(
  'c4',
  '1.c4, the English',
  'White starts with the c-pawn',
  `c4
     f5 {Still fine. Anything but 1.e4.}
     | Nc3
     Nf6 {Control e4.}
     g3
     g6 {g3 means Leningrad.}
     Bg2
     Bg7 {Same.}
     Nf3
     d6 {Same.}
     O-O
     O-O {Same setup, no new theory.}`,
  'Push e5 when you can, then attack with h6, g5 and Qe8 to h5.',
)

// ───────────────────────────── WHITE ─────────────────────────────

opening({
  id: 'london',
  side: 'w',
  group: 'd4',
  name: 'London System',
  vs: 'with 1.d4',
  tag: 'The same setup against almost everything. Least study, very hard to stop.',
  target: 'rnbqkbnr/ppp1pppp/8/3p4/3P1B2/2PBPN2/PP1N1PPP/R2Q1RK1 w - - 0 1',
  target_note: 'The pyramid: b2, c3, d4, e3, f2. Bishops on f4 and d3, knights on f3 and d2, king castled.',
  marks: ['b2', 'c3', 'd4', 'e3', 'f2'],
  plan: [
    "Bishop to f4 before you play e3. Otherwise it's locked in.",
    'Build the pyramid: e3 and c3 hold d4.',
    "Queen's knight goes to d2, because c3 is for the pawn.",
    "Watch b2. Your bishop left home and Black's queen loves going to b6.",
  ],
})

line(
  'main',
  'The pyramid',
  'Black develops normally',
  `d4 {Claims the center and opens your dark-squared bishop's diagonal.}
     d5 {Black stops you from playing e4.}
     Bf4 {The London move. The bishop comes out before the pawns close, and it controls e5.}
     Nf6
     e3 {Supports d4 and frees the f1 bishop. Only now, because the other bishop is already out.}
     e6
     Nf3 {Develops and adds another piece to e5.}
     c5 {The best plan against the London. Black pokes d4 and opens a path for the queen to b6.}
     c3 {If Black takes on d4 you can take back with a pawn. The pyramid stands.}
     Nc6
     Nbd2 {To d2, not c3. The c-pawn needs that square.}
     Be7
     Bd3 {Your light-squared bishop points at h7, next to Black's king.}
     O-O
     O-O {Setup complete. Every London game should look roughly like this.}
     | b6
     Ne5 {Your outpost. The d4 pawn and f4 bishop hold this knight in place.}`,
  'f4 or Qf3 next, and swing pieces at the king. Bxh7+ becomes a real idea once your queen can reach h5.',
  { core: true },
)

line(
  'qb6',
  'Black goes after b2',
  'Black plays an early Qb6',
  `d4 d5 Bf4 Nf6 e3
     c5 {Black pokes the center early.}
     c3 {Hold the pyramid together.}
     Qb6 {There it is. Nothing protects b2 now that your bishop left c1.}
     | Qb3 {Defend b2 and offer a trade. If Black takes, your a-rook gets an open file.}
     c4
     Qc2 {Step aside. The queen still guards b2.}
     g6
     Nf3 {Carry on developing.}
     Bf5 {This time the bishop is protected, so leave it alone.}
     Qc1 {Looks passive, but b2 stays covered and nothing can chase you here.}
     Bg7
     h3 {A hiding place on h2 for your bishop.}`,
  "Nbd2, Be2 and castle. Then hit Black's pawn chain with b3, or play for e4.",
  { core: true },
)

line(
  'trap',
  'The Qc8 checkmate',
  'Black attacks your queen too early',
  `d4 d5 Bf4 Nf6 e3 c5 c3 Qb6 | Qb3 c4 Qc2
     Bf5 {A very common mistake. Is that bishop protected?}
     Qxf5 {It isn't protected. Take it, and don't worry about b2.}
     Qxb2 {Black thinks your rook is trapped.}
     Qc8# {Checkmate. Black's own pieces block every escape.}`,
  "If Black doesn't take on b2, you're simply a whole bishop up. Learn this one by heart, it happens a lot.",
)

line(
  'cxd4',
  'Black trades on d4',
  'Black takes on d4 early',
  `d4 d5 Bf4 Nf6 e3 c5 c3
     cxd4 {Black releases the tension.}
     exd4 {With the e-pawn. This opens the e-file for your rook and keeps c3 in place.}
     | Nc6
     Nf3 {Develop and guard d4.}
     Bg4
     Nbd2 {Supports the pinned knight.}
     e6
     Qb3 {Black's bishop left c8, so b7 is soft. Hit it.}
     Qc8
     Bd3 {Your bishop takes the best diagonal.}`,
  'Castle, put a rook on e1, and jump into e5 with your knight.',
)

line(
  'c5',
  'Black plays c5 on move one',
  'Black attacks d4 immediately',
  `d4
     c5 {Black attacks your center pawn straight away.}
     c3 {Support it. Taking on c5 would give up your center for nothing.}
     | cxd4
     cxd4 {Here only the c-pawn can take back. That's fine.}
     d5
     Bf4 {London bishop out, as always.}
     Nc6
     e3 {Bishop is out, so close the door.}
     Nf6
     Nc3 {An exception. Your c-pawn is gone, so the knight gets its best square.}
     e6
     Nf3 {Develop.}
     Be7
     Bd3 {Same diagonal as always.}
     O-O
     O-O {Everything is out. You'll play on the open c-file.}`,
  'Rook to c1 and knight to e5. The position is symmetrical, so being quicker matters.',
)

line(
  'englund',
  'Englund Gambit',
  'Black plays 1...e5 to set traps',
  `d4
     e5 {The Englund Gambit. It's bad, but full of traps. It stops Bf4 for the moment.}
     dxe5 {A free pawn. Take it.}
     Nc6
     Nf3 {Develop and protect e5.}
     Qe7 {The trap is set. Black hopes you defend e5 automatically.}
     Nc3 {Just develop. The knight is heading for d5 to attack the queen and c7.}
     Nxe5 {Black gets the pawn back but has lost a lot of time.}
     | e4 {Take the center. Black's queen blocks the f8 bishop, so castling is far away.}
     Nxf3+
     Qxf3 {Recapture and develop at once.}
     Nf6
     Bg5 {Pins the knight that guards d5.}
     c6
     O-O-O {Every piece is in the game. Black has a queen and a knight.}`,
  "e5 is the threat. Open the center while Black's king is stuck. Every open line helps you.",
  { core: true },
)

line(
  'englundd6',
  'Englund with d6',
  'Black offers a real gambit with 2...d6',
  `d4 e5 dxe5
     | d6 {Black wants you to take again and help their development.}
     Nf3 {Don't help. Protect e5 and develop.}
     dxe5
     Qxd8+ {Trade queens and ruin Black's castling.}
     Kxd8
     Nxe5 {A clean extra pawn, and f7 is hanging too.}`,
  'Develop, trade pieces, and win the endgame with your extra pawn.',
)

line(
  'kid',
  'Black hides behind g6',
  'Black plays Nf6, g6 and Bg7',
  `d4
     Nf6
     Bf4 {London, whatever Black does.}
     | g6
     e3 {Same pyramid.}
     Bg7
     Nf3 {Same.}
     O-O
     Be2 {One small change: e2, not d3. On d3 Black could hit it with e5 and e4.}
     d6
     h3 {Black wants to chase your bishop with Nh5. Now it can hide on h2.}
     Nbd7
     O-O {Setup done.}`,
  'Play c4 or a4 and take space on the queenside. Keep the h2 bishop aimed at c7.',
)

opening({
  id: 'vienna',
  side: 'w',
  group: 'e4',
  name: 'Vienna System',
  vs: 'after 1.e4 e5',
  tag: 'Play 2.Nc3 and hit with f4. High-scoring, aggressive, and few opponents know it.',
  target: 'rnbqkbnr/pppp1ppp/8/4P3/5p2/2N2N2/PPPP2PP/R1BQKB1R b KQkq - 2 5',
  target_note: 'The Vienna Gambit accepted. You have two knights out and the center. Black has nothing developed.',
  plan: [
    '1.e4 e5 2.Nc3. Only against 1...e5, never against other replies.',
    'If Black plays Nf6, strike with f4.',
    'If Black takes on f4, push e5 and send the knight home.',
    'If Black plays Nc6 and Bc5, play Bc4 and then Qg4.',
  ],
})

line(
  'accepted',
  'Gambit accepted',
  'Black takes on f4 and retreats',
  `e4 {Grab the center and open lines for your queen and bishop.}
     e5 {The most common reply.}
     Nc3 {The Vienna. Less common than Nf3, and it keeps your f-pawn free to move.}
     Nf6 {The most natural reply. It attacks e4, which you already defend.}
     f4 {The Vienna Gambit. You attack e5 before Black is ready.}
     exf4 {Black takes the pawn. Most people do.}
     e5 {The point. The knight is attacked and has no good square.}
     Ng8 {All the way home. Black has zero pieces out.}
     Nf3 {Stops the queen check on h4 and develops.}
     | d5
     d4 {Full center, and your c1 bishop now attacks f4.}
     Nc6
     Bxf4 {Pawn back. You're ahead in everything.}
     Bg4
     Be2 {Breaks the pin and prepares to castle.}
     Bb4
     O-O {Your rook lands on the open f-file, pointing at f7.}`,
  'Use the f-file. Ideas are Ng5, Bd3 and the rook on f1. Black is still trying to develop.',
  { core: true },
)

line(
  'accd6',
  'Gambit accepted, Black hits e5',
  'Black attacks your center with 5...d6',
  `e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3
     | d6 {Black wants to trade off your e5 pawn.}
     d4 {Support it and open the bishop's path to f4.}
     dxe5
     Qe2 {Better than taking at once, which allows Qh4+. Your queen lines up with Black's king, so e5 will fall anyway.}
     Be7
     Qxe5 {Win it back with a strong queen in the center.}
     Nf6
     Bxf4 {All your pawns are back and your pieces are far better. c7 is under fire too.}`,
  'Castle queenside and attack. Look for Qxc7, which wins another pawn.',
)

line(
  'accg5',
  'Gambit accepted, Black holds on',
  'Black protects the f4 pawn with 5...g5',
  `e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3
     | g5 {Black clings to the extra pawn and threatens to chase your knight.}
     d4 {Don't panic. Open the c1 bishop's path to f4.}
     g4 {The knight is attacked.}
     Bxf4 {Let it go! You get a huge attack and Black has nothing out.}
     gxf3
     Qxf3 {You gave up a knight, but the f-file is open and f7 is about to fall.}`,
  'Bc4 and castle, aiming everything at f7. This only works because Black has no pieces out.',
)

line(
  'accqe7',
  'Gambit accepted with a pin',
  'Black pins your e-pawn with 4...Qe7',
  `e4 e5 Nc3 Nf6 f4 exf4 e5
     | Qe7 {A sneaky pin. Your e5 pawn can't take the knight while your king is behind it.}
     Qe2 {Break the pin. Now the knight really is attacked.}
     Ng8
     Nf3 {Same developing move as the main line.}
     d6 {Looks logical, but Black's queen is standing on a bad square.}
     Nd5 {Hits the queen and c7 together.}
     Qd7
     exd6+ {Discovered check from your queen on e2.}
     Be7
     Nxc7+ {Fork. The a8 rook falls next.}`,
  'You win a rook or the queen. Just watch out for your own king on the e-file.',
)

line(
  'd5',
  'Black strikes back with d5',
  'The best reply: Black counters in the center',
  `e4 e5 Nc3 Nf6 f4
     | d5 {The reply that well-prepared opponents know. Black hits back in the center.}
     fxe5 {Take the pawn and attack the knight.}
     Nxe4
     Nf3 {Develop. It also stops Qh4+, which would hurt now that your f-pawn is gone.}
     Be7
     d4 {A strong pawn duo on d4 and e5.}
     O-O
     Bd3 {Challenges the e4 knight.}
     f5
     exf6 {En passant. Otherwise Black's knight stays on e4 forever.}
     Bxf6
     O-O {King safe, rook on the open f-file. The game is balanced.}`,
  "Trade off the e4 knight and use the e5 square. This is the main line you'll meet at higher ratings.",
  { core: true },
)

line(
  'd5nc6',
  'Black strikes back, knight first',
  'Black plays d5, Nxe4 and Nc6',
  `e4 e5 Nc3 Nf6 f4 | d5 fxe5 Nxe4 Nf3
     Nc6
     Bb5 {Pin the knight that attacks e5.}
     Be7
     O-O {King first. Your rook likes the f-file.}
     O-O
     d3 {Ask the e4 knight to leave.}
     Nxc3
     bxc3 {You have a half-open b-file and a solid center.}`,
  'd4 next, then bring your pieces to the kingside. Qe1 to g3 is a typical route.',
)

line(
  'd6',
  'Black declines',
  'Black ignores the gambit with 3...d6',
  `e4 e5 Nc3 Nf6 f4
     | d6 {Black protects e5 and stays solid, but a bit passive.}
     Nf3 {More pressure on e5.}
     Nc6
     Bb5 {Pin the defender of e5.}
     Bd7
     d3 {Hold e4 so your knight is free.}
     Be7
     Bxc6 {Remove the piece that protects e5.}
     Bxc6
     fxe5 {Now trade pawns.}
     dxe5
     Nxe5 {A clean pawn up.}`,
  'Castle and use the f-file. Black has two good bishops, so trade one off if you can.',
)

line(
  'qg4mate',
  'The Qg4 raid',
  'Black copies you and blocks with 4...Nf6',
  `e4 e5 Nc3
     Nc6 {Black mirrors your knight move.}
     Bc4 {Aims at f7, Black's weakest square.}
     Bc5 {Black copies again. Now g7 has no defender.}
     Qg4 {Attacks g7. If it falls, the h8 rook is in trouble.}
     | Nf6 {Develops and attacks your queen. It's also a losing blunder.}
     Qxg7 {Ignore the threat and take. Now the rook is attacked.}
     Rg8
     Qxf7# {Checkmate. The c4 bishop was behind it the whole time.}`,
  'Checkmate in six moves. Most Black players defend g7 a different way, so learn those lines as well.',
  { core: true },
)

line(
  'qg4qf6',
  'The Qg4 raid, queen defends',
  'Black plays 4...Qf6 and threatens f2',
  `e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4
     | Qf6 {Defends g7 and threatens to take on f2 with check. It looks like a great move.}
     Nd5 {Attack the queen and c7. You have a bigger idea than defending f2.}
     Qxf2+
     Kd1 {Your king is fine here. Black's queen is not, and g7 and c7 are both hanging.}
     Kf8
     Nh3 {Attacks the queen and develops.}
     Qd4
     d3 {Protects c4 and opens the c1 bishop. Next is c3, chasing the queen again.}`,
  "Play c3 and Rf1, and keep chasing. Black's king can't castle and the queen has nowhere comfortable.",
)

line(
  'qg4g6',
  'The Qg4 raid, pawn defends',
  'Black plays 4...g6',
  `e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4
     | g6 {The calm answer. Black blocks the g-file, but the dark squares are weak now.}
     Qf3 {A new threat: checkmate on f7.}
     Nf6
     Nge2 {Develop behind the queen, and get ready to castle.}
     d6
     d3 {Opens your c1 bishop, which loves the h6 and g5 squares.}`,
  "Bg5 pins the knight. Then castle, move the queen to g3 and push f4. Black's dark squares around the king are weak.",
  { core: true },
)

line(
  'nc6nf6',
  'Black plays both knights',
  'Black plays 2...Nc6 and 3...Nf6',
  `e4 e5 Nc3 Nc6 Bc4
     | Nf6 {This knight covers g4, so the queen raid is off.}
     d3 {Support e4 and open your bishop. Calm move, good position.}
     Bc5
     Nf3 {Normal development.}
     d6
     h3 {Stops Bg4, the annoying pin on your knight.}
     O-O
     O-O {A healthy, normal game.}`,
  'Na4 to trade the c5 bishop, or Bg5 and Nd5 to pressure f6. No tricks here, just good chess.',
)

line(
  'bc5',
  'Black plays 2...Bc5',
  'Black develops the bishop first',
  `e4 e5 Nc3
     | Bc5 {The bishop attacks f2, so pushing f4 isn't ideal now.}
     Nf3 {Attacks e5. Here the normal knight move is best.}
     d6
     d4 {Open the center and gain time on the bishop.}
     exd4
     Nxd4 {You have more space and easy development.}
     Nf6
     Be2 {Simple, and it prepares to castle.}
     O-O
     O-O {You have a pleasant, space-gaining position.}`,
  'Nb3 chases the c5 bishop, Bg5 pins the knight. f4 becomes possible later.',
)

opening({
  id: 'alapin',
  side: 'w',
  group: 'e4',
  name: 'Alapin Sicilian',
  vs: 'after 1.e4 c5',
  tag: 'Skip the mountain of Sicilian theory. Play c3, then d4.',
  target: 'rnbqkbnr/pp2pppp/3p4/2p5/3PP3/2P5/PP3PPP/RNBQKBNR b KQkq - 0 3',
  target_note: 'Two pawns in the center. If Black takes on d4, you take back with the c-pawn.',
  plan: [
    '1.e4 c5 2.c3. The next move is d4.',
    'If Black takes on d4, recapture with the c-pawn.',
    'If Black attacks e4 with Nf6, push e5.',
    'If Black plays d5, take it and gain time on the queen later.',
  ],
})

line(
  'nc6',
  'Black plays 2...Nc6',
  'The most common reply',
  `e4 {Center first.}
     c5 {The Sicilian. Black fights for d4 from the side.}
     c3 {The Alapin. You prepare d4 so you can recapture with a pawn.}
     Nc6
     d4 {Exactly what c3 was for.}
     cxd4
     | cxd4 {You now have the ideal pawn center.}
     d5 {Black has to hit it right away or be squeezed.}
     exd5 {Trade, so the queen comes out early.}
     Qxd5
     Nf3 {Protect d4 first. Nc3 at once would lose the pawn.}
     e6
     Nc3 {Now it's safe, and the queen has to move.}
     Qd8
     Bd3 {Aimed at Black's future king.}
     Nf6
     O-O {You're ahead in development with an open game.}`,
  'Rook to e1, bishop to g5, and consider Ne5. You have active pieces, so attack before the endgame.',
  { core: true },
)

line(
  'trap',
  'Black grabs the d4 pawn',
  'Black plays 6...Bg4 and gets greedy',
  `e4 c5 c3 Nc6 d4 cxd4 | cxd4 d5 exd5 Qxd5 Nf3
     Bg4 {Pins the knight that protects d4.}
     Be2 {Calm. You break the pin, and there's a surprise waiting behind it.}
     Bxf3
     Bxf3 {Now your bishop attacks the queen.}
     Qxd4 {Black takes the pawn and thinks it's free.}
     Bxc6+ {Check, and you remove the knight that was protecting the queen.}
     bxc6
     Qxd4 {You win the queen for a bishop.}`,
  "You're winning. Trade pieces and finish the job.",
)

line(
  'd6',
  'Black plays 2...d6',
  'The second most common reply',
  `e4 c5 c3
     d6 {Solid, but it lets you take the center.}
     d4 {Same idea.}
     | cxd4
     cxd4 {Ideal center again.}
     Nf6 {Attacks e4.}
     Nc3 {Defends it. Your c-pawn is gone, so c3 is free for the knight.}
     g6
     Nf3 {Develop.}
     Bg7
     Be2 {Simple and solid.}
     O-O
     O-O {More space, easy moves.}`,
  "h3, Be3 and Re1. Push e5 or d5 when Black's pieces are badly placed.",
  { core: true },
)

line(
  'nf6',
  'Black plays 2...Nf6',
  'Black attacks e4 at once',
  `e4 c5 c3
     | Nf6 {The best reply. Black uses the fact that Nc3 isn't available.}
     e5 {Push. The knight has to move again.}
     Nd5
     d4 {Take the center as planned.}
     cxd4
     cxd4 {Strong pawn duo.}
     d6
     Nf3 {Support e5.}
     Nc6
     Bc4 {Hit the knight on d5.}
     Nb6
     Bb5 {Not back, but sideways: pin the c6 knight that attacks your center.}
     dxe5
     Nxe5 {Centralized, and c6 is under heavy pressure.}
     Bd7
     Nxd7 {Win the bishop pair.}`,
  "Nc3, castle and use your bishop pair. Your d4 pawn can advance when it's supported.",
  { core: true },
)

line(
  'd5',
  'Black plays 2...d5',
  'Black challenges in the center',
  `e4 c5 c3
     | d5 {Black uses the moment before you get d4 in.}
     exd5 {Take, and the queen comes out.}
     Qxd5
     d4 {Your c3 square is taken by a pawn, so you can't hit the queen yet. Take the center instead.}
     Nf6
     Nf3 {Develop and protect d4.}
     Bg4
     Be2 {Break the pin.}
     e6
     h3 {Ask the bishop to decide.}
     Bh5
     O-O {King safe.}
     Nc6
     Be3 {Protects d4, and now dxc5 is a real threat.}`,
  'c4 and Nc3 can push the queen around. Trade on c5 at the right moment to use your queenside pawns.',
)

line(
  'e6',
  'Black plays 2...e6',
  'It turns into a French Defense',
  `e4 c5 c3
     | e6
     d4 {Same idea.}
     d5 {Look familiar? This is the French Defense now.}
     e5 {So play the Advance, as you would against the French.}
     Nc6
     Nf3 {Back up d4.}`,
  "You're now in the French Advance. Practice those lines and you're covered here too.",
)

opening({
  id: 'frenchw',
  side: 'w',
  group: 'e4',
  name: 'French Advance',
  vs: 'after 1.e4 e6',
  tag: "Push to e5 and squeeze. Black's pieces will struggle for room.",
  target: 'rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3',
  target_note: "The wall. Black's light-squared bishop is locked behind e6.",
  plan: [
    '1.e4 e6 2.d4 d5 3.e5.',
    'Black will attack d4 with c5. Support it with c3.',
    'Defend d4 as often as needed: pawn, knight, then bishop.',
    "When you're castled, use your extra space on the kingside.",
  ],
})

line(
  'main',
  'Black attacks with Qb6',
  'Black hits d4 and b2',
  `e4 {Center.}
     e6 {The French. Black prepares d5.}
     d4 {Take the whole center.}
     d5
     e5 {The Advance. You take space and lock in Black's c8 bishop.}
     | c5 {The standard attack on the base of your chain.}
     c3 {Support d4. If Black trades, you take back with a pawn.}
     Nc6
     Nf3 {Another defender for d4.}
     Qb6 {A third attacker on d4, and it also looks at b2.}
     a3 {A useful little move. It prepares b4 to push Black back.}
     Nh6
     b4 {Gains space and hits c5.}
     cxd4
     cxd4 {The chain holds.}
     Nf5
     Bb2 {Protects d4 once more, and everything is covered.}`,
  'Bd3 or Be2 and castle. Take on f5 if it helps, then attack where you have space: the kingside.',
  { core: true },
)

line(
  'bd7',
  'Black develops slowly',
  'Black plays 5...Bd7 instead',
  `e4 e6 d4 d5 e5 | c5 c3 Nc6 Nf3
     Bd7
     Be2 {Develop and get ready to castle.}
     Nge7
     O-O {King safe.}
     cxd4
     cxd4 {Keep the chain.}
     Nf5
     Nc3 {c3 is free now. Full development.}`,
  'You have more space. Push g4 to chase the f5 knight if your king is safe, or play on the kingside slowly.',
)

line(
  'passive',
  'Black forgets c5',
  'Black develops without attacking d4',
  `e4 e6 d4 d5 e5
     | Nc6 {This blocks Black's own c-pawn, the one that should attack you.}
     Nf3 {Develop.}
     Bb4+
     c3 {Block and gain time on the bishop.}
     Ba5
     Bd3 {A perfect attacking square. Nobody is bothering your center.}
     Nge7
     O-O {King safe. You have a free hand.}`,
  'You can attack straight away. Bxh7+ followed by Ng5+ is a real threat if Black castles carelessly.',
)

opening({
  id: 'carow',
  side: 'w',
  group: 'e4',
  name: 'Caro-Kann Advance',
  vs: 'after 1.e4 c6',
  tag: 'The same squeeze as against the French. Know this one from both sides.',
  target: 'rnbqkbnr/pp2pppp/2p5/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3',
  target_note: "More space for you. Unlike the French, Black's light-squared bishop can still come out.",
  plan: [
    '1.e4 c6 2.d4 d5 3.e5.',
    'Usually Black plays Bf5. Develop calmly with Nf3 and Be2.',
    'If Black plays c5 at once, take the pawn and try to keep it.',
    "You have the space. Don't rush.",
  ],
})

line(
  'bf5',
  'Black plays 3...Bf5',
  'The main reply',
  `e4 {Center.}
     c6 {The Caro-Kann. Black prepares d5.}
     d4 {Take the whole center.}
     d5
     e5 {The Advance. Space first.}
     | Bf5 {Black gets the bishop out before playing e6.}
     Nf3 {Simple development.}
     e6
     Be2 {Modest and solid. You want to castle quickly.}
     Nd7
     O-O {King safe before the center opens.}
     Ne7
     Nbd2 {Heading for b3.}
     h6
     Nb3 {Stops Black's freeing move c5.}`,
  'Bd2, a4 and slowly gain space on the queenside. Black is cramped as long as c5 is stopped.',
  { core: true },
)

line(
  'bf5c5',
  'Black attacks b2',
  'Black plays c5 and grabs a pawn on b2',
  `e4 c6 d4 d5 e5 | Bf5 Nf3 e6 Be2
     c5 {Black hits d4.}
     Be3 {Support it with a piece.}
     Qb6 {Attacks b2, which your bishop just left.}
     Nc3 {Let it hang. You get much more in return.}
     Qxb2
     Qb1 {Offer the trade. Black's queen is nearly trapped, so it has to accept.}
     Qxb1+
     Rxb1 {Your rook is on the open file and b7 is falling.}`,
  'Rxb7 next, then Nb5. You win the pawn back with a much better endgame.',
)

line(
  'c5',
  'Black plays 3...c5',
  'What you would play yourself with Black',
  `e4 c6 d4 d5 e5
     | c5 {The book's own recommendation for Black. It offers a pawn.}
     dxc5 {Take it. Black has spent two moves with one pawn.}
     e6
     Be3 {Hold on to c5. Make Black work to win it back.}
     Nd7
     Bb5 {Pin the knight that attacks c5.}
     Ne7
     Nf3 {Develop and support e5.}`,
  'b4 or c3 keeps the pawn. If Black wins it back, castle quickly and use your lead in development.',
  { core: true },
)

line(
  'c5nc6',
  'Black plays 3...c5 and Nc6',
  'Black goes after e5 instead',
  `e4 c6 d4 d5 e5 | c5 dxc5
     Nc6 {This time Black goes after e5.}
     Nf3 {Protect it.}
     Bg4 {Pin the protector.}
     Bb5 {Pin their attacker in return.}
     e6
     b4 {Protect c5. Black is still a pawn down.}`,
  'Castle, play c3 or Bb2, and keep your extra pawn safe.',
)

opening({
  id: 'otherw',
  side: 'w',
  group: 'e4',
  name: 'Scandinavian and Pirc',
  vs: 'after 1.e4 d5 or 1...d6',
  tag: 'The book names these but leaves the moves to you, so this set is mostly added.',
  target: 'rnb1kbnr/ppp1pppp/8/q7/8/2N5/PPPP1PPP/R1BQKBNR w KQkq - 2 4',
  target_note: 'You gained a free developing move by attacking the queen. Use the head start.',
  plan: [
    'Against the Scandinavian: take, then hit the queen with Nc3.',
    'Then d4, Nf3, Bc4 and Bd2. Watch for a discovered attack on the queen.',
    'Against the Pirc: d4, Nc3, Nf3, Be2 and castle.',
    "You're ahead in development in both, so open the center when you can.",
  ],
})

line(
  'scandi',
  'Scandinavian main line',
  'Black brings the queen to a5',
  `e4 {Center.}
     d5 {The Scandinavian. Black hits e4 at once.}
     exd5 {Take. The queen has to come out early.}
     Qxd5
     Nc3 {Develop with an attack on the queen. That's a free move.}
     Qa5
     | d4 {Take the center.}
     Nf6
     Nf3 {Develop.}
     c6 {Makes a way home for the queen.}
     Bc4 {Active, aiming at f7.}
     Bf5
     Bd2 {Looks quiet, but it lines up with the queen on a5.}
     e6
     Nd5 {The discovered attack. The bishop hits the queen and the knight hits f6.}
     Qd8
     Nxf6+ {Trade. Black must bring the queen out again or wreck the pawns in front of the king.}`,
  'Qe2 and castle queenside or kingside. You have more space and smoother development.',
  { core: true },
)

line(
  'scandibg4',
  'Scandinavian with Bg4',
  'Black pins your knight',
  `e4 d5 exd5 Qxd5 Nc3 Qa5 | d4 Nf6 Nf3
     Bg4 {Black pins the knight.}
     h3 {Ask the question right away.}
     Bh5
     g4 {Chase it. Your king can go the other way.}
     Bg6
     Ne5 {A dominating knight. Nc4 to hit the queen and h4 to trap the bishop are both coming.}`,
  'Nc4 chases the queen, h4 attacks the bishop. Play actively, because your kingside is loosened.',
)

line(
  'scandinf6',
  'Scandinavian with Nf6',
  'Black takes back with the knight',
  `e4 d5 exd5
     | Nf6 {Black plans to recapture with the knight instead.}
     d4 {Don't cling to the d5 pawn. Take the center.}
     Nxd5
     Nf3 {Develop.}
     g6
     Be2 {Simple development.}
     Bg7
     O-O {King safe, and c4 comes next.}`,
  'Play c4 to kick the knight, then Nc3. You own the center.',
)

line(
  'pirc',
  'Pirc',
  'Black plays d6, Nf6 and g6',
  `e4
     | d6 {Black lets you have the center and will attack it later.}
     d4 {Take it.}
     Nf6
     Nc3 {Defend e4.}
     g6
     Nf3 {Develop.}
     Bg7
     Be2 {Solid. Prepares to castle.}
     O-O
     O-O {King safe.}
     Bg4
     Be3 {Protect d4, which is the square Black wants to attack.}`,
  'Qd2 and the rooks to the center. If Black plays e5, you can close the center with d5 or trade.',
)
