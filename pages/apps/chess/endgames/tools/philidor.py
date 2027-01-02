"""Builds ../philidor.json: the defence with a rook against a rook and a pawn.

    uv run --no-project --with chess python pages/apps/chess/endgames/tools/philidor.py <Syzygy folder>

The folder needs the 3-4-5 piece files, .rtbw and .rtbz. See ../CLAUDE.md.

You defend with Black. Every move that follows the method leads on to White's
most annoying answer. A move that also holds, but isn't the method, is listed as
such, and one that loses comes with what White does about it. philidor.js
describes the format. Everything is decided by the tablebases.
"""
import json
import sys
from functools import lru_cache
from pathlib import Path

import chess
import chess.syzygy

TABLES = chess.syzygy.open_tablebase(sys.argv[1])
OUT = Path(__file__).parent.parent / "philidor.json"
ROW = 5  # your third row, counted from 0 at White's side
TRIES = {"row": 4, "behind": 0, "full": 2}  # moves you wait on the row before White pushes. In "row" it never does.
BEHIND = 5  # moves from the far end that settle the draw

# Each start has the pawn on the d or e file. The page mirrors half of them.
STARTS = {
    # Hold the row until White has tried enough
    "row": ["4k3/7R/8/3KP3/8/8/8/1r6 b - - 0 1", "3k4/7R/8/2KP4/8/8/8/5r2 b - - 0 1", "4k3/R7/8/4PK2/8/8/8/2r5 b - - 0 1"],
    # The pawn has just stepped onto your row
    "behind": ["4k3/7R/1r2P3/3K4/8/8/8/8 b - - 0 1", "3k4/7R/r2P4/2K5/8/8/8/8 b - - 0 1", "4k3/R7/7r/4PK2/8/8/8/8 w - - 0 1"],
    # All of it
    "full": ["4k3/7R/8/3KP3/8/8/6r1/8 b - - 0 1", "3k4/R7/8/3PK3/8/8/8/1r6 b - - 0 1", "4k3/R7/8/3KP3/8/8/7r/8 b - - 0 1", "3k4/7R/8/2KP4/8/8/r7/8 b - - 0 1"],
}

@lru_cache(None)
def result(name):
    return TABLES.probe_wdl(chess.Board(f"{name} - - 0 1"))


def holds(board):
    return result(key(board)) == 0


def after(board, move):
    board = board.copy(stack=False)
    board.push(move)
    return board


def key(board):
    return board.board_fen() + " " + ("w" if board.turn else "b")


def pieces(board):
    rook = next(iter(board.pieces(chess.ROOK, chess.BLACK)), None)
    pawn = next(iter(board.pieces(chess.PAWN, chess.WHITE)), None)
    return rook, pawn


def over(board):
    """A draw that needs no more play: a rook or the pawn is gone."""
    rook, pawn = pieces(board)
    return pawn is None or rook is None or not board.pieces(chess.ROOK, chess.WHITE)


def method(board, move):
    """Does a move that holds also follow the method?"""
    rook, pawn = pieces(board)
    if board.is_check() or board.is_capture(move):
        return True
    if move.from_square != rook:
        return False
    to = chess.square_rank(move.to_square)
    if chess.square_rank(pawn) < ROW:
        return to == ROW
    if chess.square_rank(rook) > 2:
        return to == 0  # down to the far end
    if to > 2:
        return False
    low = [m for m in board.legal_moves if m.from_square == rook and chess.square_rank(m.to_square) <= 2]
    checks = [m for m in low if after(board, m).is_check() and holds(after(board, m))]
    return move in checks or not checks


def punish(board):
    """White's way to win, for a few moves. White is to move."""
    line = []
    board = board.copy(stack=False)
    for _ in range(9):
        moves = list(board.legal_moves)
        if not moves:
            break
        score = {m: TABLES.probe_dtz(after(board, m)) for m in moves}
        if board.turn == chess.WHITE:
            good = [m for m in moves if result(key(after(board, m))) == -2]
            # Mate or a capture at once explains more than the fastest way in the tables
            move = max(good, key=lambda m: (after(board, m).is_checkmate(), board.is_capture(m), score[m]))
        else:
            move = max(moves, key=lambda m: score[m])
        line.append(move.uci())
        board.push(move)
        if over(board):
            break
    return line


def why(board, move, line):
    """What White does after a losing move, as the number of a text in philidor.js."""
    after_it = after(board, move)
    reply = chess.Move.from_uci(line[0])
    rook, pawn = pieces(after_it)
    if reply.to_square == rook:
        return 0  # takes the rook
    if pawn is None:
        return 7  # you got the pawn, and the rook goes next
    then = after(after_it, reply)
    if then.is_checkmate():
        return 1
    seen = after_it.copy(stack=False)
    for uci in line:
        seen.push_uci(uci)
        if seen.is_checkmate():
            return 1
    king = after_it.king(chess.WHITE)
    if reply.from_square == king and chess.square_rank(reply.to_square) >= ROW and chess.square_rank(pawn) < ROW:
        return 2  # the king gets onto the row
    if then.is_check() and any(
        after(then, m).legal_moves and True for m in then.legal_moves
    ) and len(line) > 2 and chess.Move.from_uci(line[2]).to_square == rook:
        return 3  # a check wins the rook
    if reply.from_square == pawn:
        return 4  # the pawn runs on
    if chess.square_rank(pawn) >= ROW:
        return 5  # the king walks up beside its pawn and has shelter
    return 6


def answers(board, tries, kind, most):
    """White's most annoying replies."""
    _, pawn = pieces(board)
    push = chess.Move(pawn, pawn + 8)
    options = []
    for move in board.legal_moves:
        then = after(board, move)
        if move.promotion or not holds(then):
            continue
        replies = list(then.legal_moves)
        holding = [m for m in replies if holds(after(then, m))]
        if not replies or (not over(then) and not any(method(then, m) for m in holding)):
            continue  # the method has no answer of its own here
        gives = any(then.is_capture(m) for m in holding)  # throws something away
        options.append((len(holding) / len(replies) + 2 * gives, move.uci(), move))
    options.sort()
    moves = [m for _, _, m in options]
    early = chess.square_rank(pawn) < ROW
    if early and kind != "row" and tries <= 0 and push in moves:
        return [push]
    quiet = [m for score, _, m in options if score < 2 and not (early and m == push)]
    return (quiet or moves)[:most]


nodes, numbers = [], {}


def build(board, left, kind):
    """-> the number of this position, with Black to move. `left` counts the moves until the game ends."""
    name = (key(board), left, kind)
    if name in numbers:
        return numbers[name]
    numbers[name] = number = len(nodes)
    node = {"on": {}, "also": [], "bad": {}}
    nodes.append(node)
    for move in board.legal_moves:
        then = after(board, move)
        if not holds(then):
            line = punish(then)
            text = why(board, move, line)
            length = {0: 1, 1: 9, 2: 3, 3: 3}.get(text, 5)
            node["bad"].setdefault(f"{text} {' '.join(line[:length])}", []).append(move.uci())
        elif not method(board, move):
            node["also"].append(move.uci())
        elif over(then) or then.is_stalemate() or left <= 1:
            node["on"][move.uci()] = []
        else:
            early = chess.square_rank(pieces(then)[1]) < ROW
            tries = left - 1 - (0 if kind == "row" else 3)  # three extra, in case the pawn can't move yet
            node["on"][move.uci()] = [
                [reply.uci(), None if over(after(then, reply)) else build(after(then, reply), follow(then, reply, left - 1), kind)]
                for reply in answers(then, tries, kind, 2 if early or left > 3 else 1)
            ]
    assert node["on"], board.fen()
    return number


def follow(board, reply, left):
    """Once the pawn steps onto the row, the second part of the game begins."""
    _, pawn = pieces(board)
    return BEHIND if reply.from_square == pawn else left


starts = {}
for kind, fens in STARTS.items():
    starts[kind] = []
    for fen in fens:
        board = chess.Board(fen)
        assert board.is_valid() and holds(board), fen
        if board.turn == chess.WHITE:
            pawn = pieces(board)[1]
            board.push(chess.Move(pawn, pawn + 8))
        left = BEHIND if kind == "behind" else TRIES[kind] + (3 if kind == "full" else 0)
        starts[kind].append([key(board), build(board, left, kind)])
        print(kind, fen, len(nodes), flush=True)

packed = [[n["on"], " ".join(n["also"]), [[k, " ".join(v)] for k, v in n["bad"].items()]] for n in nodes]
OUT.write_text(json.dumps({"starts": starts, "nodes": packed}, separators=(",", ":")).replace("],[{", "],\n[{") + "\n", newline="\n")
print(len(nodes), "positions,", OUT.stat().st_size // 1024, "KB")
