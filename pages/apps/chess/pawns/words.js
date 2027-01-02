// What the page says: the question, why a wrong tap is wrong, and what to do about the answer.
import { Chess } from '../practice/chess.js'
import {
  breaks,
  chasers,
  doubled,
  guardsOf,
  inFront,
  isolated,
  islands,
  other,
  outposts,
  passed,
  backward,
  pawns,
  row,
} from './structure.js'

const SIDE = { w: 'White', b: 'Black' }
const capital = text => text[0].toUpperCase() + text.slice(1)
const beside = (a, b) => Math.abs(a.charCodeAt(0) - b.charCodeAt(0)) === 1
const sameFile = (a, b) => a[0] === b[0]
const and = list => (list.length > 1 ? `${list.slice(0, -1).join(', ')} and ${list.at(-1)}` : list[0])
const has = (fen, side, type) => new Chess(fen).findPiece({ type, color: side }).length > 0
const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }
// Blocking an enemy pawn from the square in front of it, best of all with a knight
function block({ fen, side, you }, p) {
  const s = inFront(side, p)
  const there = new Chess(fen).get(s)
  return there?.color === you
    ? `keep your ${NAME[there.type]} on ${s} in front of it`
    : `put ${has(fen, you, 'n') ? 'a knight' : 'a piece'} on ${s} in front of it`
}
const light = s => (s.charCodeAt(0) + +s[1]) % 2 === 1
const bishopOn = (fen, side, s) =>
  new Chess(fen).findPiece({ type: 'b', color: side }).some(square => light(square) === light(s))

/* Each kind of question has
     find    the squares that answer it, from structure.js
     ask     the question
     why     what makes it one, once it is found
     advice  one sentence on what to do about it. `yours` says whose pawn it is
     wrong   why another square isn't the answer
   x is { fen, side, you, yours }: side has the pawns in question, and you play `you`. */
export const KINDS = {
  isolated: {
    find: ({ fen, side }) => isolated(fen, side),
    ask: whose => `Tap ${whose} isolated pawn`,
    why: ([p]) => `No pawn of its own stands on a file beside ${p}, so only pieces can guard it.`,
    advice: (x, [p]) =>
      x.yours
        ? 'Avoid trades, keep it guarded, and use the open lines beside it.'
        : `Trade pieces, ${block(x, p)}, then attack it.`,
    wrong({ fen, side }, s) {
      const near = pawns(fen)[side].filter(p => beside(p, s))
      return `The pawn on ${s} has a neighbor on ${and(near)}.`
    },
  },

  backward: {
    find: ({ fen, side }) => backward(fen, side),
    ask: whose => `Tap ${whose} backward pawn`,
    why: ([p], { fen, side }) => {
      const near = pawns(fen)[side].filter(q => beside(p, q))
      return `Its ${near.length > 1 ? 'neighbors' : 'neighbor'} on ${and(near)} went ahead and can't guard it any more, and an enemy pawn guards ${inFront(side, p)}.`
    },
    advice: (x, [p]) =>
      x.yours
        ? `Keep it guarded, and push it as soon as ${inFront(x.side, p)} is safe.`
        : `${capital(block(x, p))}, so that it stays behind, then attack it along the file.`,
    wrong({ fen, side }, s) {
      const near = pawns(fen)[side].filter(p => beside(p, s))
      if (!near.length) return `The pawn on ${s} has no neighbors at all. That is an isolated pawn.`
      const behind = near.filter(p => row(side, p) <= row(side, s))
      return behind.length
        ? `The pawn on ${s} has a neighbor on ${and(behind)} that isn't ahead of it.`
        : `The pawn on ${s} can still step up, because no enemy pawn guards ${inFront(side, s)}.`
    },
  },

  doubled: {
    find: ({ fen, side }) => doubled(fen, side),
    ask: whose => `Tap ${whose} doubled pawns`,
    why: pair => `The pawns on ${and(pair)} share a file, and the front one blocks the other.`,
    advice({ fen, side, yours }, [p]) {
      const alone = isolated(fen, side).includes(p)
      if (alone)
        return yours
          ? 'They are isolated as well, so try to trade one of them off.'
          : 'They are isolated as well, so trade pieces and attack them.'
      if (!yours) return 'They have a neighbor beside them, so they are usually fine. Look for a weaker target.'
      const own = pawns(fen)[side]
      const open = [...'abcdefgh'].find(f => beside(f, p) && !own.some(q => q[0] === f))
      return `They have a neighbor beside them, so they are usually fine. ${open ? `Use the open ${open}-file next to them for a rook.` : 'Leave them where they are.'}`
    },
    wrong: (_, s) => `The pawn on ${s} is the only one on its file.`,
  },

  islands: {
    count: true,
    find: ({ fen, side }) => islands(fen, side),
    ask: (_, { side, yours }) => `How many pawn islands ${yours ? 'do you' : `does ${SIDE[side]}`} have?`,
    why: groups =>
      groups.length > 1
        ? `Files without one of these pawns split them into ${groups.length} groups.`
        : 'They all stand on files next to each other.',
    advice({ fen, you }) {
      const [mine, theirs] = [islands(fen, you).length, islands(fen, other(you)).length]
      return mine < theirs
        ? `You have ${mine} and they have ${theirs}. Fewer is better, so trade pieces and go for the weak ones.`
        : `They have ${theirs} and you have ${mine}. Fewer is better, so keep pieces on and stay active.`
    },
    wrong: () => 'Look for files without one of these pawns. Each of them splits two islands.',
  },

  passed: {
    find: ({ fen, side }) => passed(fen, side),
    ask: whose => `Tap ${whose} passed pawn`,
    why: ([p]) => `No enemy pawn is ahead of ${p}, on its own file or beside it, so only pieces can stop it.`,
    advice: (x, [p]) =>
      x.yours
        ? has(x.fen, x.you, 'r')
          ? 'Trade pieces, put a rook behind it and push.'
          : 'Trade pieces and push it, with your king beside it.'
        : `Don't wait: ${block(x, p)}, and then attack it.`,
    wrong({ fen, side }, s) {
      const own = pawns(fen)[side].find(p => sameFile(p, s) && row(side, p) > row(side, s))
      const ahead = pawns(fen)[other(side)].filter(p => (sameFile(p, s) || beside(p, s)) && row(side, p) > row(side, s))
      return ahead.length
        ? `The pawn on ${s} still has to get past ${and(ahead)}.`
        : `The pawn on ${s} is stuck behind its own pawn on ${own}.`
    },
  },

  outpost: {
    find: ({ fen, side }) => outposts(fen, side),
    ask: () => 'Tap the outpost for your knight',
    why: ([s], { fen, side }) =>
      `Your pawn on ${and(guardsOf(fen, side, s))} guards ${s}, and no enemy pawn can ever step up and attack it.`,
    advice: ({ fen, you }, [s]) =>
      bishopOn(fen, other(you), s)
        ? 'Bring a knight there, and trade off the bishop that could take it.'
        : "Bring a knight there. They can't easily get rid of it.",
    wrong({ fen, side }, s) {
      if (pawns(fen)[side].includes(s) || pawns(fen)[other(side)].includes(s)) return 'There is a pawn on that square.'
      if (!guardsOf(fen, side, s).length) return `No pawn of yours guards ${s}.`
      const foes = chasers(fen, side, s)
      if (foes.length) {
        const now = foes.filter(p => row(side, p) === row(side, s) + 1)
        return now.length
          ? `The enemy pawn on ${and(now)} attacks ${s} already.`
          : `The enemy pawn on ${and(foes)} can step up and attack ${s}.`
      }
      return `${s} is in your own half. An outpost is in theirs.`
    },
  },

  break: {
    moves: true,
    find: ({ fen }) => breaks(fen).map(({ m }) => m.to),
    ask: () => 'Play the pawn break',
    why: (_, { fen }) => {
      const [{ m, hits }] = breaks(fen)
      return `On ${m.to} your pawn and the one on ${and(hits)} attack each other, so a trade can open lines.`
    },
    advice({ fen, you }, [s]) {
      const king = new Chess(fen).findPiece({ type: 'k', color: other(you) })[0]
      return sameFile(king, s) || beside(king, s)
        ? 'It opens lines near their king, so aim your pieces there.'
        : 'If the pawns get traded, put a rook on the file that opens.'
    },
    wrong: (_, s) => `On ${s} your pawn attacks no enemy pawn, so there is nothing to trade.`,
  },
}

// Whose pawns a question is about, as in "Black's"
export const whose = ({ side, yours }) => (yours ? 'your' : `${SIDE[side]}'s`)
