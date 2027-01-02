"""Picks puzzles for ../puzzles.js from the Lichess puzzle database.

    uv run --no-project --with chess --with zstandard python pages/apps/chess/tactics/tools/pick.py \\
        <lichess_db_puzzle.csv.zst> <stockfish.exe> <output.js> <theme> [<theme> ...]

The database is at https://database.lichess.org/#puzzles, free to reuse under
CC0. Keep it out of the repository.

Lichess tags a puzzle with every theme that appears in it. This keeps one only
when the theme is its point: each test below looks for the pattern on the board,
in the moves of the solution, and returns the sentence that says why it works,
or None. From what passes it chooses 20 for each theme, from easy to about 1400,
and three more for the mixed set, leaving out the puzzles that puzzles.js has
already. It writes them as lines for puzzles.js, to read through and edit by
hand. Then build.js checks them with Stockfish. The defensive moves need
Stockfish here too, to see what the other side threatens.
"""
import collections
import json
import random
import re
import sys
from pathlib import Path

import chess

sys.path.append(str(Path(__file__).parents[2] / "practice" / "tools"))
from lichess import LINES, MATE, WORTH, Puzzle, arrived, climb, guards, liking, line, listing, look, opened_line, pinned_by, rows, spread, targets, times  # noqa: E402

# ───────────────────────────── Checkmates ─────────────────────────────


def mated(p, board=None, move=None):
    """Why the last move is mate"""
    b = board or p.end
    move = move or p.moves[-1]
    king = b.king(p.them)
    checkers = list(b.checkers())
    piece = arrived(b, move)
    free = []
    for s in chess.SquareSet(chess.BB_KING_ATTACKS[king]):
        if b.color_at(s) == p.them:
            continue
        free.append(s)
    helpers = []
    bare = b.copy(stack=False)
    bare.remove_piece_at(king)
    for s in free:
        by = [a for a in bare.attackers(p.me, s) if a != s]
        if move.to_square in by and s != move.to_square:
            continue
        helpers += [chess.piece_name(b.piece_type_at(a)) for a in by[:1]]
    close = move.to_square in checkers and chess.square_distance(move.to_square, king) == 1 and piece != "knight"
    others = listing(f"your {h}" for h in sorted(helpers) if h)
    if len(checkers) > 1:
        return "It's check from two pieces at once, and the king has no square to go to."
    if move.to_square not in checkers:
        opened = chess.piece_name(b.piece_type_at(checkers[0]))
        return f"The {piece} steps aside and uncovers the check from your {opened}, and the king has nowhere to go."
    if close:
        behind = [chess.piece_name(b.piece_type_at(a)) for a in b.attackers(p.me, move.to_square)]
        text = f"The {piece} lands right next to the king, and {'your ' + behind[0] if behind else 'nothing'} protects it."
        rest = [h for h in helpers if h != (behind[0] if behind else None)]
        if rest:
            text = text[:-1] + f", while your {listing(sorted(set(rest)))} {'cover' if len(set(rest)) > 1 else 'covers'} the way out."
        return text
    walls = sum(1 for s in chess.SquareSet(chess.BB_KING_ATTACKS[king]) if b.color_at(s) == p.them)
    if helpers:
        return f"The {piece} gives check, and {others} {'cover' if len(set(helpers)) > 1 else 'covers'} the king's way out."
    if walls:
        return f"The {piece} gives check, and the king's own pieces stand in its way."
    return f"The {piece} gives check and covers every square around the king."


def first_step(p):
    """What the first move of a longer mate does"""
    move, reply = p.moves[0], p.moves[1]
    b = p.start
    piece = p.name(b, move.from_square)
    after = p.boards[1]
    answer = p.name(after, reply.from_square)
    takes = after.is_capture(reply) and reply.to_square == move.to_square
    forced = after.legal_moves.count() == 1
    if not after.is_check():
        does = f"takes the {p.name(b, move.to_square)}" if b.piece_at(move.to_square) else "moves into place"
        return f"First the {piece} {does}. Now mate comes next, whatever {p.foe} plays."
    does = f"takes the {p.name(b, move.to_square)} with check" if b.piece_at(move.to_square) else "queens with check" if move.promotion else "gives check"
    if takes:
        then = f"The {answer} has to take it" if forced else f"The {answer} takes it"
    elif answer == "king":
        then = "The king has only one square" if forced else "The king runs"
    else:
        then = f"The {answer} steps in between"
    return f"First the {piece} {does}. {then}."


def back_rank(p):
    if not p.mate or len(p.moves) > 3:
        return None
    b, move = p.end, p.moves[-1]
    king = b.king(p.them)
    home = 0 if p.them == chess.WHITE else 7
    if chess.square_rank(king) != home or chess.square_rank(move.to_square) != home or b.piece_type_at(move.to_square) not in (chess.ROOK, chess.QUEEN):
        return None
    if move.to_square not in b.checkers() or chess.square_distance(move.to_square, king) < 2:
        return None
    front = [s for s in chess.SquareSet(chess.BB_KING_ATTACKS[king]) if chess.square_rank(s) != home]
    pawns = [s for s in front if b.piece_at(s) == chess.Piece(chess.PAWN, p.them)]
    if len(pawns) < 2 or any(b.color_at(s) != p.them for s in front):
        return None
    piece = arrived(b, move)
    text = f"The {piece} checks along the back row, and the king is shut in by its own pawns."
    return text if len(p.moves) == 1 else f"{first_step(p)} Then the {piece} checks along the back row, and the king's own pawns shut it in."


def smothered(p):
    if not p.mate or len(p.moves) > 5:
        return None
    b, move = p.end, p.moves[-1]
    king = b.king(p.them)
    if b.piece_type_at(move.to_square) != chess.KNIGHT or move.to_square not in b.checkers():
        return None
    around = chess.SquareSet(chess.BB_KING_ATTACKS[king])
    if sum(b.color_at(s) == p.them for s in around) < len(around) - 1 or any(b.color_at(s) == p.me for s in around):
        return None
    full = all(b.color_at(s) == p.them for s in around)
    text = "The knight jumps in with check, and the king is boxed in by its own pieces." if full else "The knight jumps in with check. The king's own pieces block all but one square, and you cover that one."
    if len(p.moves) == 1:
        return text
    if len(p.moves) == 3:
        return f"{first_step(p)} Then {text[0].lower()}{text[1:]}"
    second, answer = p.moves[2], p.moves[3]
    piece, other = p.name(p.boards[2], second.from_square), p.name(p.boards[3], answer.from_square)
    if answer.to_square == second.to_square:
        between = f"Then the {piece} gives itself up right next to the king, and the {other} that takes it blocks the last way out."
    elif p.boards[3].is_check() and other != "king":
        between = f"Then the {piece} checks again, and the {other} has to step in between."
    else:
        between = f"Then the {piece} keeps the king in the corner."
    return f"{first_step(p)} {between} Now the knight mates a king that is boxed in by its own pieces."


def mate_in_1(p):
    return mated(p) if p.mate and len(p.moves) == 1 else None


def mate_in_2(p):
    if not p.mate or len(p.moves) != 3:
        return None
    why = mated(p)
    return f"{first_step(p)} " + (why if why.startswith("It") else f"Then {why[0].lower()}{why[1:]}")


# ───────────────────────────── Basic tactics ─────────────────────────────


def fork(p):
    if p.mate or len(p.moves) != 3 or p.gain < 3:
        return None
    move, last = p.moves[0], p.moves[2]
    after = p.boards[1]
    hit = targets(p, after, move.to_square)
    if len(hit) < 2 or last.from_square != move.to_square or last.to_square not in hit:
        return None
    if p.start.is_capture(move) and WORTH[p.start.piece_type_at(move.to_square) or chess.PAWN] >= 3:
        return None
    if len(targets(p, p.start, move.from_square)) >= 2:
        return None
    # Only a real fork: no second attacker of the thing that falls
    if [s for s in after.attackers(p.me, last.to_square) if s != move.to_square]:
        return None
    piece = p.name(after, move.to_square)
    prize = p.name(p.boards[2], last.to_square)
    names = [p.name(after, s) for s in hit[:3]]
    both = f"two {names[0]}s" if len(names) == 2 and names[0] == names[1] else listing(f"the {n}" for n in names)
    moves = p.moves[1].from_square == after.king(p.them)
    saved = f"{p.foe} can only save one" if "king" not in names else "The king has to move" if moves else f"{p.foe} has to answer the check"
    return f"Your {piece} attacks {both} at once. {saved}, and you take the {prize}."


def pin(p):
    if p.mate or p.gain < 2 or len(p.moves) > 3:
        return None
    move = p.moves[0]
    b, after = p.start, p.boards[1]
    king = b.king(p.them)
    # A: it makes the pin, and the pinned piece falls.
    if len(p.moves) == 3 and after.piece_type_at(move.to_square) in LINES and not b.is_capture(move) and not after.is_check():
        last = p.moves[2]
        for s, t in pinned_by(after, p.me, move.to_square):
            if t == king and last.to_square in (s, move.to_square) or (t == king and p.moves[1].from_square == s and last.to_square == p.moves[1].to_square):
                if WORTH[after.piece_type_at(s)] < 3 or after.piece_at(s) != b.piece_at(s):
                    continue
                if last.to_square != s and p.moves[1].from_square != s:
                    continue
                piece, caught = p.name(after, move.to_square), p.name(after, s)
                takes = p.moves[1].from_square == s
                if takes and p.moves[1].to_square != move.to_square:
                    continue
                return f"Your {piece} pins the {caught} to its king. " + (f"It can only take your {piece}, and you take back." if takes else "It can't move away, and you take it next.")
    # B: a guard can't guard, because it is pinned to its king.
    target = move.to_square
    for s in b.attackers(p.them, target):
        ray = b.pin(p.them, s)
        if ray != chess.BB_ALL and target not in ray and b.piece_type_at(s) != chess.KING:
            real = guards(b, target, p.them)
            if [g for g in real if b.piece_type_at(g) != chess.KING] or (king in b.attackers(p.them, target) and not [a for a in b.attackers(p.me, target) if a != move.from_square]):
                continue
            pinner = next((a for a in chess.SquareSet(ray) if b.color_at(a) == p.me and b.piece_type_at(a) in LINES), None)
            if pinner is None or not b.piece_at(target) or WORTH[b.piece_type_at(target)] < 3:
                continue
            return f"The {p.name(b, s)} looks like it guards the {p.name(b, target)}, but it is pinned to its king by your {p.name(b, pinner)}. So you take for free."
    return None


def skewer(p):
    if p.mate or len(p.moves) != 3 or p.gain < 3:
        return None
    move, reply, last = p.moves
    after = p.boards[1]
    square = move.to_square
    if after.piece_type_at(square) not in LINES or last.from_square != square:
        return None
    for s, t in [(s, t) for s in after.attacks(square) if after.color_at(s) == p.them for t in line(square, s) if t != square and s in chess.SquareSet.between(square, t)]:
        if t != last.to_square or after.color_at(t) != p.them or reply.from_square != s:
            continue
        if any(after.piece_at(x) for x in chess.SquareSet.between(s, t)):
            continue
        front, back = after.piece_type_at(s), after.piece_type_at(t)
        if WORTH[front] <= WORTH[back] or WORTH[back] < 3:
            continue
        piece = p.name(after, square)
        if front == chess.KING:
            return f"Your {piece} checks the king, and the {p.name(after, t)} stands right behind it. The king has to step aside, and you take the {p.name(after, t)}."
        return f"Your {piece} attacks the {p.name(after, s)}, and the {p.name(after, t)} stands right behind it. The {p.name(after, s)} moves away, and you take the {p.name(after, t)}."
    return None


def discovered_attack(p):
    if p.mate or len(p.moves) != 3 or p.gain < 3:
        return None
    move, reply, last = p.moves
    after, opened = opened_line(p, p.start, move)
    for s, t in opened:
        if after.piece_type_at(t) == chess.KING or last.from_square != s or last.to_square != t or reply.from_square == t:
            continue
        if WORTH[after.piece_type_at(t)] < 5:
            continue
        mover, slider, prize = p.name(after, move.to_square), p.name(after, s), p.name(after, t)
        also = "with check" if after.is_check() else f"and takes the {p.name(p.start, move.to_square)}" if p.start.piece_at(move.to_square) else "with a threat of its own" if targets(p, after, move.to_square) else None
        if also is None:
            continue
        return f"Your {mover} moves {also} and opens the line from your {slider} to their {prize}. {p.foe} can't answer both, and you take the {prize}."
    return None


def discovered_check(p):
    if len(p.moves) not in (1, 3) or (not p.mate and p.gain < 3):
        return None
    move = p.moves[0]
    after, opened = opened_line(p, p.start, move)
    king = after.king(p.them)
    slider = next((s for s, t in opened if t == king), None)
    if slider is None or p.start.is_check():
        return None
    mover, hidden = p.name(p.start, move.from_square), p.name(after, slider)
    double = len(after.checkers()) > 1
    opening = f"Your {mover} moves out of the way, and your {hidden} gives check."
    if p.mate and len(p.moves) == 1:
        return f"{opening} " + (f"The {p.name(after, move.to_square)} checks as well, and the king can't escape both." if double else "The king has no way out, so it is mate.")
    if p.mate:
        return None
    last = p.moves[2]
    if last.from_square != move.to_square or not p.boards[2].piece_at(last.to_square) or last.to_square == p.moves[1].to_square:
        return None
    prize = p.name(p.boards[2], last.to_square)
    return f"{opening} {p.foe} has to deal with the check, and your {mover} takes the {prize}."


def hanging(p):
    if p.mate or p.gain < 3 or len(p.moves) > 3:
        return None
    move = p.moves[0]
    b = p.start
    if not b.piece_at(move.to_square) or WORTH[b.piece_type_at(move.to_square)] < 3 or b.attackers(p.them, move.to_square):
        return None
    if WORTH[b.piece_type_at(move.to_square)] != p.gain and len(p.moves) == 1:
        return None
    prize = p.name(b, move.to_square)
    free = [s for s, piece in b.piece_map().items() if piece.color == p.them and WORTH[piece.piece_type] >= 3 and piece.piece_type != chess.KING and b.attackers(p.me, s) and not b.attackers(p.them, s)]
    if len(free) > 1 and all(WORTH[b.piece_type_at(s)] <= WORTH[b.piece_type_at(move.to_square)] for s in free):
        return f"Nothing protects the {prize}, and it is the best of the loose pieces, so you take it."
    moved = p.last.to_square == move.to_square
    return f"The {prize} just moved to a square that nothing protects. Take it." if moved else f"Nothing protects the {prize}. Your {p.name(b, move.from_square)} takes it for free."


# ───────────────────────────── Next level ─────────────────────────────


def ending(p):
    """How a longer tactic ends, in a few words"""
    last, before = p.moves[-1], p.boards[-2]
    piece = "new queen" if last.promotion else p.name(before, last.from_square)
    if p.mate:
        return f"the {piece} gives mate"
    prize = before.piece_at(last.to_square)
    return f"your {piece} takes the {chess.piece_name(prize.piece_type)}" if prize else None


def removing(p):
    if len(p.moves) != 3 or (not p.mate and p.gain < 3):
        return None
    move, reply, last = p.moves
    b = p.start
    guard = b.piece_at(move.to_square)
    if not guard or reply.to_square != move.to_square and p.boards[1].is_check():
        return None
    goal = last.to_square
    if goal == move.to_square or goal not in b.attacks(move.to_square) or move.to_square not in guards(b, goal, p.them):
        return None
    if p.mate:
        # The guard stopped this very mate
        if last.from_square == move.to_square:
            return None
        return f"The {p.name(b, move.to_square)} stopped the mate. You take it first, and then {ending(p)}."
    prize = b.piece_at(goal)
    if not prize or prize.color != p.them or WORTH[prize.piece_type] < 3 or p.boards[2].piece_at(goal) != prize:
        return None
    if last.from_square == move.to_square or guards(p.boards[2], goal, p.them) or len(guards(b, goal, p.them)) != 1:
        return None
    return f"Only the {p.name(b, move.to_square)} guarded the {p.name(b, goal)}. You take the guard first, and then the {p.name(b, goal)} falls."


def deflection(p):
    if len(p.moves) != 3 or (not p.mate and p.gain < 3):
        return None
    move, reply, last = p.moves
    after, then = p.boards[1], p.boards[2]
    guard, goal = reply.from_square, last.to_square
    if goal == reply.to_square or guard not in guards(after, goal, p.them) or goal in then.attacks(reply.to_square):
        return None
    if reply.to_square != move.to_square:
        return None  # it has to be pulled away, not only step aside
    who, piece = p.name(after, guard), arrived(after, move)
    if p.mate:
        return f"The {who} was guarding the mating square. Your {piece} gives itself up to pull it away, and then {ending(p)}."
    if not then.piece_at(goal):
        return None
    return f"The {who} was guarding the {p.name(then, goal)}. Your {piece} gives itself up to pull it away, and then you take the {p.name(then, goal)}."


def attraction(p):
    if len(p.moves) not in (3, 5) or (not p.mate and p.gain < 3):
        return None
    move, reply, last = p.moves[:3]
    after, then, now = p.boards[1], p.boards[2], p.boards[3]
    if reply.to_square != move.to_square or after.piece_type_at(reply.from_square) not in (chess.KING, chess.QUEEN):
        return None
    if len(p.moves) == 5 and p.mate:
        return None
    given = WORTH[after.piece_type_at(move.to_square)] - (WORTH[p.start.piece_type_at(move.to_square)] if p.start.piece_at(move.to_square) else 0)
    if given < 2:
        return None
    square = reply.to_square
    who, piece = p.name(after, reply.from_square), arrived(after, move)
    hits = square in now.attacks(last.to_square) or (who == "king" and now.is_check())
    if not hits:
        return None
    if who == "king":
        # It must matter where the king stands: from its old square the same move does nothing to it
        old = p.boards[1].copy(stack=False)
        old.remove_piece_at(move.to_square)
        old.turn = p.me
        if last in old.legal_moves:
            old.push(last)
            if old.is_check():
                return None
        if p.mate:
            return f"Your {piece} gives itself up to pull the king into the open. {mated(p)}"
        hit = targets(p, now, last.to_square)
        prize = p.boards[4].piece_at(p.moves[4].to_square) if len(p.moves) == 5 else None
        if len(p.moves) != 5 or not prize or p.moves[4].from_square != last.to_square or p.moves[4].to_square not in hit:
            return None
        return f"Your {piece} gives itself up to pull the king onto a worse square. There your {p.name(now, last.to_square)} checks it and attacks the {chess.piece_name(prize.piece_type)} as well, which you take next."
    if len(p.moves) == 3:
        return None if last.to_square == square else None
    prize = p.boards[4].piece_at(p.moves[4].to_square)
    if not prize or prize.piece_type != chess.QUEEN or p.moves[4].from_square != last.to_square or not now.is_check():
        return None
    return f"Your {piece} gives itself up to pull the queen onto a worse square. There your {p.name(now, last.to_square)} forks king and queen, and you take the queen next."


def in_between(p):
    if len(p.moves) not in (3, 5) or p.mate or not p.took or p.gain < 3:
        return None
    b, move = p.start, p.moves[0]
    square = p.last.to_square
    last = p.moves[2]
    if move.to_square == square or last.to_square != square or not [m for m in b.legal_moves if m.to_square == square and b.is_capture(m)]:
        return None
    if p.boards[2].piece_at(square) != b.piece_at(square):
        return None
    after = p.boards[1]
    piece = p.name(after, move.to_square)
    prize = p.name(b, square)
    if b.piece_at(move.to_square):
        does = f"takes the {p.name(b, move.to_square)}" + (" with check" if after.is_check() else "")
    elif after.is_check():
        does = "gives check"
    else:
        hit = [s for s in targets(p, after, move.to_square)]
        if not hit:
            return None
        does = f"attacks the {p.name(after, hit[0])}"
    return f"You don't take back at once. First your {piece} {does}, which {p.foe} has to answer. The {prize} is still there, and you take it next."


def sacrifice(p):
    if len(p.moves) not in (3, 5):
        return None
    move, reply = p.moves[:2]
    after = p.boards[1]
    if reply.to_square != move.to_square:
        return None
    piece = arrived(after, move)
    given = WORTH[after.piece_type_at(move.to_square)] - (WORTH[p.start.piece_type_at(move.to_square)] if p.start.piece_at(move.to_square) else 0)
    if given < 3 or (not p.mate and p.gain < 2):
        return None
    who = p.name(after, reply.from_square)
    if p.mate and len(p.moves) == 3:
        return f"You give up the {piece}. Once the {who} has taken it, there is mate: {mated(p)[0].lower() + mated(p)[1:]}"
    if p.mate:
        why = mated(p)
        more = "One more check, and then " if p.boards[3].is_check() else "One more move, and then "
        return f"You give up the {piece} to open the way to the king. {more}{why[0].lower()}{why[1:]}"
    how = ending(p)
    return f"You give up the {piece} for a moment. Two moves later {how}, and you are ahead." if how and len(p.moves) == 5 else None


# ───────────────────────────── Attack and defense ─────────────────────────────


def around(board, color):
    """-> (attackers, defenders): the pieces of either side, without kings and pawns, that reach the king of `color` or a square next to it"""
    king = board.king(color)
    zone = chess.SquareSet(chess.BB_KING_ATTACKS[king]) | chess.SquareSet([king])
    near = lambda side: {s for t in zone for s in board.attackers(side, t) if board.piece_type_at(s) not in (chess.PAWN, chess.KING)}  # noqa: E731
    return near(not color), near(color)


def king_attack(p):
    """At least two more attackers than defenders, and every move of yours lands near the king"""
    attackers, defenders = around(p.start, p.them)
    if len(attackers) - len(defenders) < 2 or p.start.is_check() or len(p.moves) not in (3, 5):
        return None
    for i in range(0, len(p.moves), 2):
        if chess.square_distance(p.moves[i].to_square, p.boards[i].king(p.them)) > 2 and not p.boards[i + 1].is_check():
            return None
    if p.mate:
        why = mated(p)
        why = why if why.startswith("It") else why[0].lower() + why[1:]
        if len(p.moves) == 3:
            return f"{first_step(p)} " + (why if why.startswith("It") else f"Then {why}")
        more = "One more check, and then " if p.boards[3].is_check() else "One more move, and then "
        return f"{first_step(p)} {more}{why[0].lower()}{why[1:]}"
    how = ending(p)
    return f"{first_step(p)} After that {how}." if p.gain >= 3 and how and p.boards[1].is_check() else None


def threat_of(p):
    """What they would play if you did nothing: (the move, its text), or None"""
    b = p.start.copy(stack=False)
    if b.is_check():
        return None
    b.push(chess.Move.null())
    b = b.copy(stack=False)  # the engine doesn't take a move of nothing
    score, pv = look(b, 12)[0]
    if not pv:
        return None
    first, piece = pv[0], chess.piece_name(b.piece_type_at(pv[0].from_square))
    after = b.copy(stack=False)
    after.push(first)
    if score > MATE - 10:
        moves = MATE - score
        text = f"{p.foe}'s {piece} threatened mate right away." if moves == 1 else f"{p.foe} threatened mate in {moves // 2 + moves % 2}, starting with the {piece}."
        return first, text, moves
    target = b.piece_at(first.to_square)
    if target and WORTH[target.piece_type] >= 3 and score > -look(p.start, 12)[0][0] + 250:
        return first, f"{p.foe}'s {piece} threatened to take your {chess.piece_name(target.piece_type)}.", None
    return None


def defensive(p):
    if p.start.is_check() or p.start.is_capture(p.moves[0]) or p.boards[1].is_check() or p.mate:
        return None
    threat = threat_of(p)
    if not threat:
        return None
    first, text, mate = threat
    move, b, after = p.moves[0], p.start, p.boards[1]
    piece = p.name(b, move.from_square)
    square = first.to_square
    if move.from_square == b.king(p.me):
        how = "Your king steps out of it in time." if mate else "Your king comes to guard it." if square in after.attacks(move.to_square) else None
    elif move.to_square in chess.SquareSet.between(first.from_square, square):
        how = f"Your {piece} steps in between."
    elif move.from_square == square:
        how = f"Your {piece} moves out of it, to the right square."
    elif square in after.attacks(move.to_square) and square not in b.attacks(move.from_square):
        how = f"Your {piece} guards that square." if mate else f"Your {piece} guards it."
    elif first.from_square in after.attacks(move.to_square) and first.from_square not in b.attacks(move.from_square):
        how = f"Your {piece} attacks the {p.name(b, first.from_square)}, which has to leave."
    elif mate and piece == "pawn" and chess.square_distance(move.from_square, b.king(p.me)) == 1:
        how = "Your pawn makes room, and the king can get out."
    elif mate and chess.square_distance(move.from_square, b.king(p.me)) == 1:
        how = f"Your {piece} leaves its square to the king, which can now get out."
    else:
        how = None
    if how is None:
        return None
    return f"{text} {how}", first.uci()


def quiet(p):
    move, b, after = p.moves[0], p.start, p.boards[1]
    if b.is_check() or b.is_capture(move) or after.is_check() or move.promotion or len(p.moves) not in (3, 5):
        return None
    if targets(p, after, move.to_square):
        return None  # an attack on a piece isn't quiet
    piece = p.name(b, move.from_square)
    start = f"No check and no capture, but your {piece}"
    if p.mate and len(p.moves) == 3:
        return f"{start} prepares a mate that {p.foe} can't stop. {mated(p)}"
    if p.mate:
        return f"{start} prepares the attack, and only then come the checks that mate."
    prize = p.boards[-2].piece_at(p.moves[-1].to_square)
    if p.gain < 3 or not prize:
        return None
    # What you would do next if they did nothing
    idle = after.copy(stack=False)
    idle.push(chess.Move.null())
    idle = idle.copy(stack=False)
    score, pv = look(idle, 12)[0]
    won = chess.piece_name(prize.piece_type)
    if score > MATE - 12:
        return f"{start} threatens mate. {p.foe} has to stop it, and that costs the {won}."
    target = idle.piece_at(pv[0].to_square) if pv else None
    if target and WORTH[target.piece_type] >= 3:
        aim = chess.piece_name(target.piece_type)
        return f"{start} prepares to take the {aim}, and " + (f"{p.foe} can't save it." if aim == won else f"saving it costs the {won}.")
    return None


def escapes(board, square):
    """Where a piece could go without being lost for something cheaper, or at all"""
    piece, free = board.piece_at(square), []
    for move in board.legal_moves:
        if move.from_square != square:
            continue
        taken = board.piece_at(move.to_square)
        after = board.copy(stack=False)
        after.push(move)
        takers = guards(after, move.to_square, not piece.color)
        won = WORTH[taken.piece_type] if taken else 0
        loss = 0
        if takers:
            guarded = guards(after, move.to_square, piece.color)
            loss = WORTH[piece.piece_type] - (min(WORTH[after.piece_type_at(s)] for s in takers) if guarded else 0)
        if won - max(loss, 0) > -2:
            free.append(move)
    return free


def trapped(p):
    if p.mate or p.gain < 2 or len(p.moves) != 3:
        return None
    move, reply, last = p.moves
    after = p.boards[1]
    if after.is_check() or p.start.is_capture(move) and WORTH[p.start.piece_type_at(move.to_square) or chess.PAWN] >= 3:
        return None
    caught = last.to_square if reply.from_square != last.to_square and p.boards[2].piece_at(last.to_square) else None
    square = caught if caught is not None and after.piece_at(caught) else reply.from_square if last.to_square == reply.to_square else None
    if square is None or after.color_at(square) != p.them or after.piece_type_at(square) in (chess.PAWN, chess.KING):
        return None
    if square not in after.attacks(move.to_square) and not after.attackers(p.me, square):
        return None
    if escapes(after, square):
        return None
    piece, prize = p.name(p.start, move.from_square), p.name(after, square)
    if square in after.attacks(move.to_square):
        it, her = ("she", "her") if prize == "queen" else ("it", "it")
        return f"Your {piece} attacks the {prize}, and {it} has no safe square to go to. You take {her} next."
    return f"Your {piece} takes away the last way out. The {prize} is attacked and has nowhere to go."


THEMES = {
    "backRankMate": back_rank,
    "smotheredMate": smothered,
    "mateIn1": mate_in_1,
    "mateIn2": mate_in_2,
    "fork": fork,
    "pin": pin,
    "skewer": skewer,
    "discoveredAttack": discovered_attack,
    "discoveredCheck": discovered_check,
    "hangingPiece": hanging,
    "capturingDefender": removing,
    "deflection": deflection,
    "attraction": attraction,
    "intermezzo": in_between,
    "sacrifice": sacrifice,
    "kingsideAttack": king_attack,  # exposedKing counts as well
    "defensiveMove": defensive,
    "quietMove": quiet,
    "trappedPiece": trapped,
}


MATES = ("backRankMate", "smotheredMate", "mateIn1", "mateIn2")
FORCING = ("capturingDefender", "deflection", "attraction")


def choose(found, count, used):
    """An even climb from the easiest to about 1400, liking the clearest and best loved ones and some variety"""
    def like(x, picked):
        crowd = sum(y["pieces"] // 7 == x["pieces"] // 7 for y in picked)
        return liking(x) - 3 * x["others"] - 2 * times(picked, "why", x["why"]) - times(picked, "turn", x["turn"]) / 2 - crowd - times(picked, "mate", x["mate"]) / 2
    return climb(found, count, used, like)


ENGINE = ("defensiveMove", "quietMove")  # the tests that ask Stockfish
TRIED = 20000  # puzzles to ask it about


def fits(row, theme, puzzle=None):
    """The puzzle with its sentence, or None when the theme isn't its point"""
    puzzle = puzzle or Puzzle(row["fen"], row["moves"].split())
    puzzle.tags = row["tags"]
    why = THEMES[theme](puzzle)
    if not why:
        return None
    # A plain mate shouldn't be one of the named ones, and a tactic shouldn't be three at once.
    expected = ("mateIn1", "mateIn2", "sacrifice") if theme in MATES + FORCING + ("kingsideAttack", "quietMove") else ()
    others = [t for t in row["tags"] if t in THEMES and t != theme and t not in expected]
    why, threat = why if isinstance(why, tuple) else (why, None)
    return {**row, "others": len(others), "mate": puzzle.mate, "pieces": len(puzzle.start.piece_map()), "turn": puzzle.me, "why": why, "threat": threat, "theme": theme}


def ask(job):
    return fits(*job)


def main():
    source, exe, target, *wanted = sys.argv[1:]
    found, seen, later = collections.defaultdict(list), collections.Counter(), []
    used = set(re.findall(r"^  '(\w{5})',$", (Path(__file__).parent.parent / "puzzles.js").read_text(encoding="utf8"), re.M))
    for row in rows(source):
        if "exposedKing" in row["tags"]:
            row["tags"].append("kingsideAttack")
        themes = [t for t in wanted if t in row["tags"]]
        if not themes or row["id"] in used:
            continue
        puzzle = Puzzle(row["fen"], row["moves"].split())
        # A new piece is always a queen on the page, and only the mates explain one.
        new = [m.promotion for m in puzzle.moves[::2] if m.promotion]
        if any(piece != chess.QUEEN for piece in new) or new and not puzzle.mate:
            continue
        for theme in themes:
            seen[theme] += 1
            if theme in ENGINE:
                later.append((row, theme))
            elif x := fits(row, theme, puzzle):
                found[theme].append(x)
    random.seed(3)
    for x in spread(exe, ask, random.sample(later, min(len(later), TRIED))):
        if x:
            found[x["theme"]].append(x)
    chosen = {}
    # The rarest first, so they get the pick of what several themes share
    for theme in sorted(wanted, key=lambda t: len(found[t])):
        print(f"{theme}: {len(found[theme])} of {seen[theme]} fit")
        chosen[theme] = choose(found[theme], 20, used)
    mixed = [x for theme in wanted for x in choose([x for x in found[theme] if x["rating"] >= 700], 3, used)]
    chosen["mixed"] = sorted(mixed, key=lambda x: x["rating"])
    with open(target, "w", encoding="utf8", newline="\n") as file:
        for theme, puzzles in chosen.items():
            file.write(f"\n// {theme}\n")
            for x in puzzles:
                words = [x["id"], x["rating"], x["fen"], x["moves"]] + ([x["threat"]] if x["threat"] else []) + [x["why"]] + ([x["theme"]] if theme == "mixed" else [])
                file.write(f"{'defend' if x['threat'] else 'puzzle'}({', '.join(json.dumps(word) for word in words)})\n")


if __name__ == "__main__":
    main()
