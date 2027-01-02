"""Finds rook endings for ../trades.js in which the rooks can be traded.

    uv run --no-project --with chess --with zstandard python pages/apps/chess/endgames/tools/trades.py \\
        <lichess_db_puzzle.csv.zst> <stockfish.exe> <Syzygy folder> <output.js>

The positions come from games in the Lichess puzzle database. It looks for a
rook each, at most three pawns, and a rook that can take the other one and gets
taken back. The tablebases say what the pawn ending after that is worth, and
every move of the line shown afterwards has to keep it. You are always White.
Write the sentences by hand, with the position in front of you. verify.py checks
the finished file.
"""
import random
import sys
from pathlib import Path

import chess
import chess.syzygy

sys.path.append(str(Path(__file__).parents[2] / "practice" / "tools"))
from lichess import Counter, look, rows, spread  # noqa: E402

LENGTH = 11  # moves of the pawn ending to show
TRIED = 900  # positions worked out, of the thousands there are
RESULTS = {2: "win", 0: "draw", -2: "loss"}
tables = None


def rook_ending(board):
    """A rook each and up to three pawns, where neither side is more than one ahead"""
    white, black = (len(board.pieces(chess.PAWN, color)) for color in (True, False))
    rooks = all(len(board.pieces(chess.ROOK, color)) == 1 for color in (True, False))
    return rooks and len(board.piece_map()) == 4 + white + black and 1 <= white + black <= 3 and abs(white - black) <= 1


def trades(board):
    """-> the moves that trade the rooks, when taking back is the only answer to one"""
    for move in board.legal_moves:
        if board.piece_type_at(move.from_square) != chess.ROOK or board.piece_type_at(move.to_square) != chess.ROOK:
            continue
        after = board.copy(stack=False)
        after.push(move)
        back = [m for m in after.legal_moves if m.to_square == move.to_square]
        if len(back) == 1:
            yield [move, back[0]]


def probe(board):
    return tables.probe_wdl(board)


def search(job):
    """The line after the trade: Stockfish's moves, as long as they keep the result"""
    global tables
    fen, moves, folder = job["fen"], job["moves"], job["tables"]
    tables = tables or chess.syzygy.open_tablebase(folder)
    board = chess.Board(fen)
    for move in moves:
        board.push(chess.Move.from_uci(move))
    result = probe(board)
    if result not in RESULTS:
        return None
    line = []
    for _ in range(LENGTH):
        if board.is_game_over() or not board.pawns:
            break
        now = probe(board)
        keep = [m for m in board.legal_moves if m.promotion in (None, chess.QUEEN) and worth(board, m) == now]
        if not keep:
            return None
        best = look(board, 14, 1, keep)[0][1][0]
        line.append(best.uci())
        board.push(best)
        if best.promotion:
            break
    return {**job, "result": RESULTS[result], "line": line, "end": board.fen()}


def worth(board, move):
    """What a move is worth for the side that plays it, or None where no table is at hand"""
    after = board.copy(stack=False)
    after.push(move)
    try:
        return -probe(after)
    except chess.syzygy.MissingTableError:
        return 2 if move.promotion else None


def main():
    source, exe, folder, target = sys.argv[1:5]
    random.seed(2)
    found, seen = [], set()
    for row in rows(source, 500, 2200):
        if "rookEndgame" not in row["tags"]:
            continue
        board = chess.Board(row["fen"])
        for uci in row["moves"].split():
            if rook_ending(board):
                for moves in trades(board):
                    # White is you: turn the board round when it is Black's turn.
                    flip = not board.turn
                    shown = board.mirror() if flip else board.copy(stack=False)
                    way = [chess.Move(chess.square_mirror(m.from_square), chess.square_mirror(m.to_square)) if flip else m for m in moves]
                    fen = " ".join(shown.fen().split()[:2]) + " - - 0 1"
                    if fen not in seen:
                        seen.add(fen)
                        found.append({"id": row["id"], "rating": row["rating"], "fen": fen, "moves": [m.uci() for m in way], "tables": folder})
            board.push_uci(uci)
    print(len(found), "positions")
    random.shuffle(found)
    good = [x for x in spread(exe, search, found[:TRIED]) if x]
    print(Counter((x["result"], len(chess.Board(x["fen"]).pieces(chess.PAWN, True)), len(chess.Board(x["fen"]).pieces(chess.PAWN, False))) for x in good))
    with open(target, "w", encoding="utf8", newline="\n") as file:
        for x in sorted(good, key=lambda x: (x["result"], x["rating"])):
            file.write(f"trade('{x['id']}', '{x['fen']}', '{x['result']}', '{' '.join(x['moves'] + x['line'])}', '') // {x['rating']} {x['end']}\n")


if __name__ == "__main__":
    main()
