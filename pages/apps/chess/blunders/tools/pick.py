"""Picks positions for ../positions.js from the Lichess puzzle database.

    uv run --no-project --with chess --with zstandard python pages/apps/chess/blunders/tools/pick.py \\
        <lichess_db_puzzle.csv.zst> <stockfish.exe> <output.js>

Each row of the database has a position, the move that went wrong there, and the
moves that punish it. A mistake here is such a row, when a test below shows on
the board why the move fails. A safe move is another good move in such a
position, when something about it looks dangerous and isn't: the reply you would
be afraid of is there, and Stockfish has an answer to it. Every test returns the
sentence the page says afterwards. Read all of them, and the positions, before
using them. Then build.js checks them with a deeper search.

It writes more than the page needs, to choose from: see SPARE.
"""
import json
import random
import sys
from pathlib import Path

import chess

sys.path.append(str(Path(__file__).parents[2] / "practice" / "tools"))
from lichess import LINES, MATE, WORTH, Counter, Puzzle, climb, guards, liking, listing, look, opened_line, pinned_by, rows, spread, targets, times, win  # noqa: E402

DEPTH = 11  # enough to sort them, since build.js looks deeper
TRIED = 12000  # positions searched for safe moves
SPARE = 20  # for each group, of either kind


def name(board, square):
    return chess.piece_name(board.piece_type_at(square))


def side(color):
    return "White" if color else "Black"


def both(board, squares):
    """'your king and rook'"""
    names = [name(board, s) for s in squares]
    return f"two of your {names[0]}s" if len(names) == 2 and names[0] == names[1] else "your " + listing(names)


# ───────────────────────────── Mistakes ─────────────────────────────
# p.last is your move, p.them is you, and p.moves are how the other side punishes it.


def was_guarding(p, square):
    """Was the piece you moved the one that kept them off a square?"""
    return p.last.from_square in guards(p.before, square, p.them) and not guards(p.start, square, p.them)


def fork(p):
    if p.mate or len(p.moves) != 3 or p.gain < 2:
        return None
    move, _, last = p.moves
    after = p.boards[1]
    hit = targets(p, after, move.to_square)
    if len(hit) < 2 or last.from_square != move.to_square or last.to_square not in hit:
        return None
    if p.start.is_capture(move) and WORTH[p.start.piece_type_at(move.to_square) or chess.PAWN] >= 3:
        return None
    if [s for s in after.attackers(p.me, last.to_square) if s != move.to_square] or len(targets(p, p.start, move.from_square)) >= 2:
        return None
    piece, mover, prize = name(after, move.to_square), name(p.start, p.last.to_square), name(p.boards[2], last.to_square)
    if was_guarding(p, move.to_square):
        return f"Your {mover} was guarding the square that {p.foe_name}'s {piece} needs, and from there it attacks {both(after, hit[:3])} at once and wins the {prize}."
    if p.last.to_square in hit:
        others = [s for s in hit[:3] if s != p.last.to_square]
        return f"Your {mover} now stands where {p.foe_name}'s {piece} can attack it and {both(after, others)} at the same time, and you lose the {prize}."
    return f"It lets {p.foe_name}'s {piece} attack {both(after, hit[:3])} at once, and you lose the {prize}."


def pin(p):
    if p.mate or p.gain < 2 or len(p.moves) > 3:
        return None
    move, b, after = p.moves[0], p.start, p.boards[1]
    king, mover = b.king(p.them), name(p.start, p.last.to_square)
    if len(p.moves) == 3 and after.piece_type_at(move.to_square) in LINES and not b.is_capture(move) and not after.is_check():
        reply, last = p.moves[1:]
        for s, t in pinned_by(after, p.me, move.to_square):
            if t != king or WORTH[after.piece_type_at(s)] < 3:
                continue
            takes = reply.from_square == s and reply.to_square == move.to_square and last.to_square == move.to_square
            if not takes and last.to_square != s:
                continue
            piece, caught = name(after, move.to_square), name(after, s)
            wins = f"wins {'her' if caught == 'queen' else 'it'}"
            if p.last.to_square == s:
                return f"It puts your {caught} on the same line as your king, and {p.foe_name}'s {piece} pins it there and {wins}."
            if p.last.to_square == t or mover == "king":
                return f"It puts your king on the same line as your {caught}, and {p.foe_name}'s {piece} pins the {caught} and {wins}."
            return f"It lets {p.foe_name}'s {piece} pin your {caught} to the king, and the {caught} can't get away."
    # Something looks guarded, and its guard can't move.
    target = move.to_square
    if not b.piece_at(target) or WORTH[b.piece_type_at(target)] < 3:
        return None
    for s in b.attackers(p.them, target):
        ray = b.pin(p.them, s)
        if ray == chess.BB_ALL or target in ray or b.piece_type_at(s) == chess.KING or guards(b, target, p.them):
            continue
        pinner = next((a for a in chess.SquareSet(ray) if b.color_at(a) == p.me and b.piece_type_at(a) in LINES), None)
        if pinner is not None:
            return f"Your {name(b, s)} only seems to guard the {name(b, target)}: it is pinned to your king by the {name(b, pinner)}, so {p.foe_name}'s {name(b, move.from_square)} takes for free."
    return None


def shut_in(board, color):
    """Is the king on its back row behind at least two of its pawns, with no way out in front?"""
    king = board.king(color)
    if chess.square_rank(king) != (0 if color else 7):
        return False
    front = [s for s in chess.SquareSet(chess.BB_KING_ATTACKS[king]) if chess.square_rank(s) != chess.square_rank(king)]
    pawns = [s for s in front if board.piece_at(s) == chess.Piece(chess.PAWN, color)]
    return len(pawns) >= 2 and all(board.color_at(s) == color or board.attackers(not color, s) for s in front)


def back_rank(p):
    if not p.mate or len(p.moves) > 3 or not shut_in(p.start, p.them):
        return None
    b, last = p.end, p.moves[-1]
    home = chess.square_rank(b.king(p.them))
    if chess.square_rank(last.to_square) != home or b.piece_type_at(last.to_square) not in (chess.ROOK, chess.QUEEN) or last.to_square not in b.checkers():
        return None
    if last.promotion or any(chess.square_rank(m.to_square) != home for m in p.moves):
        return None
    mover, piece = name(p.before, p.last.from_square), name(b, last.to_square)
    first = p.moves[0]
    mates = f"{p.foe_name}'s {piece} mates there"
    if len(p.moves) == 3 and p.moves[1].to_square == first.to_square:
        mates = f"{p.foe_name} gives up the {name(p.start, first.from_square)} there and mates with the {piece}"
    guarded = p.last.from_square in guards(p.before, first.to_square, p.them) and p.last.to_square not in guards(p.start, first.to_square, p.them)
    if guarded or chess.square_rank(p.last.from_square) == home and mover in ("rook", "queen"):
        return f"Your {mover} was guarding the back row, and now {mates}, because your king is shut in by its own pawns."
    return f"It forgets the back row: {mates}, because your king is shut in by its own pawns."


def discovered(p):
    if p.mate or len(p.moves) != 3 or p.gain < 3:
        return None
    move, reply, last = p.moves
    after, opened = opened_line(p, p.start, move)
    for s, t in opened:
        if after.piece_type_at(t) != chess.QUEEN or last.from_square != s or last.to_square != t or reply.from_square == t:
            continue
        mover, slider = name(p.start, move.from_square), name(after, s)
        does = "with check" if after.is_check() else f"and takes your {name(p.start, move.to_square)}" if p.start.piece_at(move.to_square) else "with a threat" if targets(p, after, move.to_square) else None
        if does is None:
            continue
        if p.last.to_square == t:
            return f"Your queen now stands on the same line as {p.foe_name}'s {slider}, and when the {mover} in between moves away {does}, she is lost."
        return f"It leaves your queen on the same line as {p.foe_name}'s {slider}, and when the {mover} in between moves away {does}, she is lost."
    return None


def guard(p):
    move, b = p.moves[0], p.start
    mover, goal = name(p.before, p.last.from_square), move.to_square
    if p.mate and len(p.moves) == 1:
        if p.last.from_square not in guards(p.before, goal, p.them) or back_rank(p) or not b.attackers(p.me, goal) or len(guards(p.before, goal, p.them)) > 2:
            return None
        if chess.square_distance(goal, b.king(p.them)) > 2:
            return None
        where = f"the {name(b, goal)}" if b.piece_at(goal) else "the square"
        return f"Your {mover} was guarding {where} where {p.foe_name}'s {name(b, move.from_square)} now gives mate."
    if p.mate or p.gain < 2 or len(p.moves) > 3 or not b.piece_at(goal) or goal == p.last.to_square:
        return None
    if p.last.from_square not in guards(p.before, goal, p.them) or p.last.to_square in guards(b, goal, p.them):
        return None
    if not guards(p.before, goal, p.me) or WORTH[b.piece_type_at(goal)] < 3:
        return None
    lost, taker = name(b, goal), name(b, move.from_square)
    if not guards(b, goal, p.them):
        return f"Your {mover} was the only piece guarding the {lost}, and now {p.foe_name}'s {taker} takes it for free."
    return f"Your {mover} was helping to guard the {lost}, and now {p.foe_name}'s {taker} can take it."


def trapped(p):
    """The piece that took the pawn can't get out again"""
    if p.mate or len(p.moves) != 3 or p.gain < 2:
        return None
    last = p.moves[2]
    if last.to_square != p.last.to_square and p.moves[1].from_square != p.last.to_square:
        return None
    square = p.last.to_square
    if square not in p.boards[1].attacks(p.moves[0].to_square) and not [1 for s, t in opened_line(p, p.start, p.moves[0])[1] if t == square]:
        return None
    return f"your {name(p.start, square)} can't get out again once {p.foe_name}'s {name(p.start, p.moves[0].from_square)} attacks it."


def took_pawn(board, move):
    return board.piece_type_at(move.to_square) == chess.PAWN and board.piece_type_at(move.from_square) not in (chess.PAWN, chess.KING)


def bait(p):
    if not took_pawn(p.before, p.last) or guards(p.before, p.last.to_square, p.me):
        return None
    for test in (back_rank, discovered, fork, pin, guard, trapped):
        why = test(p)
        if why:
            return "The pawn was bait: " + why[0].lower() + why[1:]
    return None


def castled(p):
    if not p.before.is_castling(p.last):
        return None
    for test in (back_rank, discovered, fork, pin, guard):
        why = test(p)
        if why:
            return why
    if p.mate and len(p.moves) <= 3:
        return f"Your king castles right into the attack, and {p.foe_name}'s {name(p.start, p.moves[0].from_square)} leads to mate."
    return None


MISTAKES = {"guard": guard, "backRank": back_rank, "fork": fork, "pin": pin, "discovered": discovered, "pawn": bait, "castling": castled}


# ───────────────────────────── Safe moves ─────────────────────────────
# Each test lists the replies you might be afraid of, worst first: (the reply, a function that says why your
# answer `a` is good enough, on the board `b` after the reply, or None).


class Safe:
    """Your move, and the position the other side answers in. `me` and `them` as for a puzzle."""

    def __init__(self, before, move):
        self.before, self.last = before, move
        self.start = before.copy(stack=False)
        self.start.push(move)
        self.me, self.them = self.start.turn, not self.start.turn
        self.foe_name = side(self.me)

    def after(self, reply):
        b = self.start.copy(stack=False)
        b.push(reply)
        return b


def no_fork(p):
    found = []
    for r in p.start.pseudo_legal_moves:
        piece = p.start.piece_type_at(r.from_square)
        if piece in (chess.KING, chess.QUEEN, chess.ROOK) or r.promotion or (p.start.piece_at(r.to_square) and WORTH[p.start.piece_type_at(r.to_square)] >= 3):
            continue
        b = p.after(r)
        hit = targets(p, b, r.to_square)
        if len(hit) < 2 or WORTH[b.piece_type_at(hit[1])] < 3 or len(targets(p, p.start, r.from_square)) >= 2:
            continue
        who = f"{p.foe_name}'s {name(b, r.to_square)}"
        if not p.start.is_legal(r):
            if not p.start.is_check():
                found.append((20, None, f"{who} would love to attack {both(b, hit[:3])} at once, but it is pinned to its own king and can't move."))
            continue

        def say(b, a, who=who, hit=tuple(hit), to=r.to_square):
            return f"{who} can attack {both(b, hit[:3])} at once, but your {name(b, a.from_square)} simply takes it." if a.to_square == to else None
        found.append((WORTH[b.piece_type_at(hit[1])] + 4 * (p.last.to_square in hit) + 4 * (piece == chess.KNIGHT) - 4 * bool(p.start.attackers(p.them, r.to_square) & p.start.pieces(chess.PAWN, p.them)), r, say))
    return found


def no_pin(p):
    found = []
    king = p.start.king(p.them)
    for r in p.start.legal_moves:
        if p.start.piece_type_at(r.from_square) not in LINES or p.start.is_capture(r):
            continue
        b = p.after(r)
        for s, t in pinned_by(b, p.me, r.to_square):
            if t != king or WORTH[b.piece_type_at(s)] < 3 or (s, t) in pinned_by(p.start, p.me, r.from_square):
                continue
            if WORTH[b.piece_type_at(s)] <= WORTH[b.piece_type_at(r.to_square)] and not WORTH[b.piece_type_at(s)] == WORTH[b.piece_type_at(r.to_square)] == 3:
                continue

            def say(b, a, s=s, r=r):
                who = f"{p.foe_name}'s {name(b, r.to_square)} can pin your {name(b, s)} to the king"
                if a.to_square == r.to_square:
                    return f"{who}, but your {name(b, a.from_square)} simply takes the {name(b, r.to_square)}."
                own = [g for g in guards(b, s, p.them) if b.piece_type_at(g) != chess.KING or len(b.attackers(p.me, s)) < 2]
                if own and WORTH[b.piece_type_at(s)] <= 3 and len(b.attackers(p.me, s)) <= len(b.attackers(p.them, s)):
                    return f"{who}, but your {listing(name(b, g) for g in own[:2])} {'guard' if len(own) > 1 else 'guards'} it, so nothing is lost."
                return None
            found.append((WORTH[b.piece_type_at(s)] + (4 if p.last.to_square in (s, t) else 0), r, say))
    return found


def no_back_rank(p):
    king = p.start.king(p.them)
    home = 0 if p.them else 7
    if chess.square_rank(king) != home:
        return []
    front = [s for s in chess.SquareSet(chess.BB_KING_ATTACKS[king]) if chess.square_rank(s) != home]
    if sum(p.start.piece_at(s) == chess.Piece(chess.PAWN, p.them) for s in front) < 2:
        return []
    found = []
    for r in p.start.legal_moves:
        if chess.square_rank(r.to_square) != home or p.start.piece_type_at(r.from_square) not in (chess.ROOK, chess.QUEEN):
            continue
        b = p.after(r)
        if r.to_square not in b.checkers() or b.is_checkmate() or chess.square_distance(r.to_square, king) < 2 and not b.is_attacked_by(p.me, r.to_square):
            continue

        def say(b, a, r=r):
            who = f"{p.foe_name}'s {name(b, r.to_square)} can check on your back row"
            answer = name(b, a.from_square)
            if a.to_square == r.to_square:
                return f"{who}, but your {answer} still guards it and takes."
            if answer == "king":
                return f"{who}, but your king isn't shut in and steps out of it."
            return f"{who}, but your {answer} steps in between."
        leaves = p.before.piece_type_at(p.last.from_square) in (chess.ROOK, chess.QUEEN)
        found.append((5 + 4 * leaves + 2 * shut_in(p.start, p.them), r, say))
    return found


def no_discovery(p):
    queens = list(p.start.pieces(chess.QUEEN, p.them))
    if len(queens) != 1:
        return []
    queen, found = queens[0], []
    for s in p.start.pieces(chess.BISHOP, p.me) | p.start.pieces(chess.ROOK, p.me):
        between = [t for t in chess.SquareSet.between(s, queen) if p.start.piece_at(t)]
        straight = chess.square_file(s) == chess.square_file(queen) or chess.square_rank(s) == chess.square_rank(queen)
        slant = abs(chess.square_file(s) - chess.square_file(queen)) == abs(chess.square_rank(s) - chess.square_rank(queen))
        if not (straight if p.start.piece_type_at(s) == chess.ROOK else slant) or len(between) != 1 or p.start.color_at(between[0]) != p.me:
            continue
        screen = between[0]
        if p.start.piece_type_at(screen) == chess.KING:
            continue
        for r in p.start.legal_moves:
            if r.from_square != screen:
                continue
            b = p.after(r)
            if queen not in b.attacks(s):
                continue

            def say(b, a, s=s, r=r):
                who = f"{p.foe_name}'s {name(b, r.to_square)} can step aside and attack your queen with the {name(b, s)}"
                if a.from_square == queen and a.to_square == s:
                    return f"{who}, but your queen simply takes the {name(b, s)}."
                if a.from_square == queen and a.to_square == r.to_square:
                    return f"{who}, but your queen simply takes the {name(b, r.to_square)}."
                if a.from_square == queen and not b.is_check():
                    return f"{who}, but it has no check or threat of its own, so your queen just moves away."
                if a.to_square == s:
                    return f"{who}, but your {name(b, a.from_square)} simply takes the {name(b, s)}."
                return None
            found.append((WORTH[p.start.piece_type_at(screen)] + 9 * b.is_check() + 4 * (p.last.to_square == queen) + 2 * p.start.is_capture(r), r, say))
    return found


def no_guard(p):
    found = []
    for t in p.before.attacks(p.last.from_square):
        piece = p.start.piece_at(t)
        if not piece or piece.color != p.them or t == p.last.to_square or piece.piece_type == chess.KING:
            continue
        if p.last.from_square not in guards(p.before, t, p.them):
            continue
        attackers = sorted(guards(p.start, t, p.me), key=lambda s: WORTH[p.start.piece_type_at(s)])
        mine = guards(p.start, t, p.them)
        if not attackers or not mine:
            continue
        r = chess.Move(attackers[0], t)
        if not p.start.is_legal(r):
            continue

        def say(b, a, t=t, mine=tuple(mine), what=chess.piece_name(piece.piece_type), taker=name(p.start, attackers[0])):
            if a.to_square != t:
                return None
            mover, back = name(p.before, p.last.from_square), name(b, a.from_square)
            if p.last.to_square in mine and len(mine) == 1:
                return f"Your {mover} still guards the {what} from its new square, so {p.foe_name}'s {taker} can't take it for free."
            if a.from_square == p.last.to_square:
                return f"Your {mover} still guards the {what} from its new square, so {p.foe_name}'s {taker} can't take it for free."
            return f"Your {mover} was guarding the {what}, but your {back} guards it too and would take back."
        if name(p.before, p.last.from_square) == chess.piece_name(piece.piece_type) or piece.piece_type == chess.PAWN and WORTH[p.before.piece_type_at(p.last.from_square)] < 3:
            continue
        found.append((2 * WORTH[piece.piece_type], r, say))
    return found


def free_pawn(p):
    if not took_pawn(p.before, p.last):
        return []
    square = p.last.to_square
    mover = name(p.start, square)
    naive = [s for s in p.before.attackers(p.me, square)]
    real = guards(p.before, square, p.me)
    if real:
        return []
    if naive:
        stuck = [s for s in naive if p.before.piece_type_at(s) != chess.KING]
        if stuck:
            return [(30, None, f"The pawn looks guarded by the {name(p.before, stuck[0])}, but that {name(p.before, stuck[0])} is pinned to its king, so the pawn is free.")]
        return [(25, None, f"{p.foe_name}'s king stands next to the pawn, but your {listing(name(p.before, s) for s in p.before.attackers(p.them, square) if s != p.last.from_square)} guards your {mover}, so the pawn is free.")]
    found = []
    for r in p.start.legal_moves:
        b = p.after(r)
        attacks = square in b.attacks(r.to_square) or [1 for s, t in opened_line(p, p.start, r)[1] if t == square]
        if not b.is_check() and not attacks:
            continue

        def say(b, a, r=r):
            who = name(b, r.to_square)
            if b.is_check():
                answer = name(b, a.from_square)
                does = f"your {answer} takes the {who}" if a.to_square == r.to_square else "your king just steps aside" if answer == "king" else f"your {answer} steps in between"
                return f"The pawn really is free: {p.foe_name}'s {who} can give check, but {does}."
            if a.from_square == square:
                return f"The pawn really is free: {p.foe_name}'s {who} can attack your {mover}, but it has a safe way out."
            if a.to_square == r.to_square:
                return f"The pawn really is free: {p.foe_name}'s {who} can attack your {mover}, but your {name(b, a.from_square)} takes the {who}."
            return None
        found.append((8 * b.is_check() + 3, r, say))
    return found


def safe_castling(p):
    """Castling while their pieces already point at the squares in front of the king"""
    if not p.before.is_castling(p.last):
        return []
    king, found = p.start.king(p.them), []
    zone = chess.SquareSet(chess.BB_KING_ATTACKS[king])
    aiming = [s for s, piece in p.start.piece_map().items() if piece.color == p.me and piece.piece_type not in (chess.KING, chess.PAWN) and p.start.attacks(s) & zone]
    if len(aiming) < 2:
        return []
    for r in p.start.legal_moves:
        b = p.after(r)
        if r.to_square not in zone and not b.is_check():
            continue

        def say(b, a, r=r, aiming=tuple(aiming)):
            who = listing(name(p.start, s) for s in sorted(aiming, key=lambda s: -WORTH[p.start.piece_type_at(s)]))
            answer = name(b, a.from_square)
            start = f"{p.foe_name}'s {who} already point at your king, but"
            if a.to_square == r.to_square:
                return f"{start} if the {name(b, r.to_square)} comes in, your {answer} takes it."
            if b.is_check() and answer == "king":
                return f"{start} if the {name(b, r.to_square)} gives check, your king just steps aside."
            return None
        found.append((10 * b.is_check() + 2 * len(aiming) + WORTH[b.piece_type_at(r.to_square)], r, say))
    return found


SAFE = {"guard": no_guard, "backRank": no_back_rank, "fork": no_fork, "pin": no_pin, "discovered": no_discovery, "pawn": free_pawn, "castling": safe_castling}

# ───────────────────────────── The engine's part ─────────────────────────────


def material(board, color):
    return sum(WORTH[p.piece_type] * (1 if p.color == color else -1) for p in board.piece_map().values() if p.piece_type != chess.KING)


def keeps(board, line, color):
    """Does nobody win anything from you in the moves the engine expects?"""
    b, had = board.copy(stack=False), material(board, color)
    worst = 0
    for i, move in enumerate(line[:10]):
        b.push(move)
        if i % 2 == 0 and not (i + 1 < len(line) and b.is_capture(line[i + 1])):
            worst = min(worst, material(b, color) - had)
    return worst >= 0


def judge(job):
    """A mistake must cost a lot, and a clearly better move must exist."""
    board = chess.Board(job["fen"])
    move = chess.Move.from_uci(job["moves"].split()[0])
    best, _ = look(board, DEPTH)[0]
    board.push(move)
    after = -look(board, DEPTH)[0][0]
    ok = best >= -100 and after <= -130 and win(best) - win(after) >= 25 and best - after >= 250
    return {**job, "best": best, "after": after} if ok else None


def search(row):
    """Every safe move of a position with something to be afraid of"""
    board = chess.Board(row["fen"])
    blunder = row["moves"].split()[0]
    found = []
    lines = look(board, DEPTH, 7)
    best = lines[0][0]
    if not -80 <= best <= 450:
        return []
    for cp, line in lines:
        if win(best) - win(cp) > 2.5 or cp < -80 or line[0].uci() == blunder or line[0].promotion or not keeps(board, line, board.turn):
            continue
        p = Safe(board, line[0])
        for group, test in SAFE.items():
            for worth, reply, say in sorted(test(p), key=lambda x: -x[0])[:2]:
                shown, why = [], say
                if reply:
                    b = p.after(reply)
                    if b.is_game_over():
                        continue
                    value, answers = look(b, DEPTH)[0]
                    if value < cp - 60:
                        continue
                    why = say(b, answers[0])
                    shown = [reply, answers[0]]
                if why:
                    found.append({**row, "group": group, "safe": True, "why": why, "worth": worth, "moves": " ".join(m.uci() for m in [line[0], *shown]), "piece": p.before.piece_type_at(line[0].from_square), "takes": board.is_capture(line[0]), "best": best, "after": cp})
                    break
    return found


def quiet_enough(board):
    return not board.is_check() and board.legal_moves.count() >= 15 and len(board.piece_map()) >= 10


def main():
    source, exe, target = sys.argv[1:4]
    random.seed(1)
    wrong, places = [], []
    for row in rows(source, 580, 1420):
        p = Puzzle(row["fen"], row["moves"].split())
        if not quiet_enough(p.before) or p.last.promotion or any(m.promotion for m in p.moves):
            continue
        p.foe_name = side(p.me)
        row["turn"] = p.them
        places.append(row)
        for group, test in MISTAKES.items():
            why = test(p)
            if why:
                wrong.append({**row, "group": group, "safe": False, "why": why, "piece": p.before.piece_type_at(p.last.from_square), "takes": p.before.is_capture(p.last)})
    print(len(places), "positions, mistakes:", dict(Counter(x["group"] for x in wrong)), flush=True)
    some = []
    for group in MISTAKES:
        mine = [x for x in wrong if x["group"] == group]
        some += random.sample(mine, min(len(mine), 700))
    bad = [x for x in spread(exe, judge, some) if x]
    print("that really cost something:", dict(Counter(x["group"] for x in bad)), flush=True)
    castling = [x for x in places if set(x["fen"].split()[2]) & set("KQ" if x["turn"] else "kq")]
    tried = random.sample(places, min(len(places), TRIED)) + random.sample(castling, min(len(castling), TRIED // 2))
    good = [x for some in spread(exe, search, tried) for x in some]
    print("safe:", dict(Counter(x["group"] for x in good)), flush=True)
    Path(target + ".json").write_text(json.dumps(bad + good), encoding="utf8")

    used = set()
    with open(target, "w", encoding="utf8", newline="\n") as file:
        for group in MISTAKES:
            file.write(f"\n// {group}\n")
            for pool in (bad, good):
                def like(x, picked):
                    return liking(x) + x.get("worth", 0) / 2 - 3 * times(picked, "why", x["why"]) - 1.5 * times(picked, "piece", x["piece"]) - times(picked, "takes", x["takes"]) / 2 - times(picked, "turn", x["turn"]) / 2
                for x in climb([x for x in pool if x["group"] == group], SPARE, used, like, low=650):
                    file.write(f"{'safe' if x['safe'] else 'mistake'}({', '.join(json.dumps(x[k]) for k in ('id', 'rating', 'fen', 'moves', 'why'))}) // {x['best']} {x['after']}\n")


if __name__ == "__main__":
    main()
