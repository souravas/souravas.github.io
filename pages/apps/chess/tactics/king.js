// Counting pieces around a king, for the attacks on it.
import { Chess } from '../practice/chess.js'

const FILES = 'abcdefgh'

/* A piece counts when it reaches the king's square or one right next to it. Kings and pawns don't
   count, and neither does a piece that only looks through another one.
   -> { attackers, defenders }, the squares of the pieces around the king of `side` */
export function aroundKing(fen, side) {
  const board = new Chess(fen, { skipValidation: true })
  const [king] = board.findPiece({ type: 'k', color: side })
  const [f, r] = [FILES.indexOf(king[0]), +king[1]]
  const zone = [-1, 0, 1].flatMap(x =>
    [-1, 0, 1].map(y => (FILES[f + x] && r + y >= 1 && r + y <= 8 ? FILES[f + x] + (r + y) : null)).filter(Boolean),
  )
  const reaching = color =>
    [...new Set(zone.flatMap(square => board.attackers(square, color)))].filter(
      square => !'kp'.includes(board.get(square).type),
    )
  return { attackers: reaching(side === 'w' ? 'b' : 'w'), defenders: reaching(side) }
}
