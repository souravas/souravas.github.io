"""Compares everything the browser works out with the Syzygy tablebases.

    uv run --no-project --with chess python pages/apps/chess/endgames/tools/verify.py <Syzygy folder> [--all]

The folder needs the 3-4-5 piece files, .rtbw and .rtbz. See ../CLAUDE.md. When
all of it agrees, it writes checked.json, which endgames.test.js compares with
the solver as it is now. A table that is the same as in checked.json has been
compared already and is skipped. With --all, everything is compared again, which
takes about a quarter of an hour.

Four differences are expected and counted, not hidden:
  - With two pieces against a king the page wants a mate without losing either,
    so a king that can take one isn't lost yet.
  - Six positions with only a pawn win only by making a rook. The page never starts
    from one or lets one come up (the test checks that). Beside a bishop it does
    make that rook.
  - Three positions with a bishop win only by making a knight. They need the
    bishop that guards the corner, and the page doesn't play those out.
  - The decoy tables misjudge a few dozen pawn races far from the lesson. So
    every position the lesson can reach is compared as well, without exceptions.
"""
import base64
import collections
import datetime
import json
import multiprocessing
import subprocess
import sys
import tempfile
from pathlib import Path

import chess
import chess.syzygy

HERE = Path(__file__).parent
PIECES = {"q": "Q", "r": "R", "qq": "QQ", "rr": "RR", "qr": "QR", "qvq": "Qq", **{f"qp{f}{far}": "Qp" for f in range(4) for far in ("", "far")}}
tables = data = None


def start(folder, name, dump):
    global tables, data
    tables = chess.syzygy.open_tablebase(folder)
    data = Path(dump, f"{name}.bin").read_bytes() if name in PIECES else None


def board_of(turn, kings, pieces):
    """-> the board, or None when two pieces share a square or the side that just moved is in check"""
    squares = [*kings, *(s for _, s in pieces)]
    if len(set(squares)) < len(squares):
        return None
    board = chess.Board(None)
    for piece, square in [("K", kings[0]), ("k", kings[1]), *pieces]:
        board.set_piece_at(square, chess.Piece.from_symbol(piece))
    board.turn = turn
    return None if board.was_into_check() else board


def compare(board, n, name):
    """-> what to count for one position"""
    won = tables.probe_wdl(board) == (2 if board.turn else -2)
    if won != (n != 255):
        if won and not board.turn and len(PIECES.get(name, "")) == 2 and any(board.piece_at(m.to_square) for m in board.legal_moves):
            return "can take a piece"
        if won and name in ("p", "bp") and board.turn and not board.bishops and all(
            tables.probe_wdl(after) != -2 or move.promotion == chess.ROOK
            for move in board.legal_moves for after in [moved(board, move)]
        ):
            return "needs a rook"
        if won and name == "bp" and (only_knight(board) if board.turn else any(only_knight(moved(board, m)) for m in board.legal_moves)):
            return "needs a knight"
        return "WRONG"
    if won and name in ("q", "r") and abs(abs(tables.probe_dtz(board)) - n) > 1:
        return "WRONG DISTANCE"
    return "agree"


def only_knight(board):
    """Is a new knight the only way to win? It is when both a queen and a rook would be stalemate."""
    return all(move.promotion == chess.KNIGHT or tables.probe_wdl(moved(board, move)) != -2 for move in board.legal_moves)


def moved(board, move):
    after = board.copy(stack=False)
    after.push(move)
    return after


def heavy(job):
    name, bk = job
    first, *rest = PIECES[name]
    thirds = [int(name[2]) + (16 if name.endswith("far") else 8)] if name.startswith("qp") else range(64) if rest else [64]
    found, wrong = collections.Counter(), []
    for t, turn in enumerate((True, False)):
        for wk in range(64):
            if chess.square_distance(wk, bk) < 2:
                continue
            for q in range(64):
                for i, p in enumerate(thirds):
                    board = board_of(turn, (wk, bk), [(first, q), *((rest[0], p) for _ in rest)])
                    if board is None:
                        continue
                    result = compare(board, data[(((t * 64 + bk) * 64 + wk) * 64 + q) * len(thirds) + i], name)
                    found[result] += 1
                    if result.startswith("WRONG"):
                        wrong.append(board.fen())
    return found, wrong[:3]


def pawns(job):
    name, line = job
    entry = json.loads(line)
    n = base64.b64decode(entry["n"])
    pieces = [("P", s) for s in entry["white"]] + [("p", s) for s in entry["black"]] + ([("B", entry["bishop"])] if "bishop" in entry else [])
    found, wrong = collections.Counter(), []
    for t, turn in enumerate((True, False)):
        for bk in range(64):
            for wk in range(64):
                board = None if chess.square_distance(wk, bk) < 2 else board_of(turn, (wk, bk), pieces)
                if board is None:
                    continue
                result = compare(board, n[(t * 64 + bk) * 64 + wk], name)
                found[result] += 1
                if result.startswith("WRONG"):
                    wrong.append(board.fen())
    return found, wrong[:3]


def games(job):
    found, wrong = collections.Counter(), []
    for line in job[1]:
        fen, won = json.loads(line)
        ok = (tables.probe_wdl(chess.Board(fen)) == -2) == won
        found["agree" if ok else "WRONG"] += 1
        if not ok:
            wrong.append(fen)
    return found, wrong[:3]


def trades(dump):
    """Every answer of trades.js, and every move it shows: they all have to keep the result."""
    data = json.loads(Path(dump, "trades.json").read_text())
    found = collections.Counter()
    for trade in data["trades"]:
        board = chess.Board(trade["fen"])
        for i, uci in enumerate(trade["shown"]):
            move = chess.Move.from_uci(uci)
            if move not in board.legal_moves:
                sys.exit(f"{trade['fen']}: {uci} isn't legal")
            if i == 1 and sum(m.to_square == move.to_square for m in board.legal_moves) != 1:
                print("more than one way to take back", trade["fen"])
            board.push(move)
            if i == 0:
                continue
            result = tables.probe_wdl(board) * (1 if board.turn else -1)
            if result != (2, 0, -2)[trade["answer"]]:
                print("WRONG", trade["fen"], "after", " ".join(trade["shown"][: i + 1]))
                found["WRONG"] += 1
        found["agree"] += 1
    return {"table": data["print"], **found}


def main():
    syzygy = sys.argv[1]
    checked = json.loads((HERE / "checked.json").read_text())["tables"]
    with tempfile.TemporaryDirectory() as dump:
        print("Solving and writing the tables out", flush=True)
        subprocess.run(["node", str(HERE / "tables.js"), dump], check=True)
        fingerprints = json.loads(Path(dump, "tables.json").read_text())["fingerprints"]
        quarter = [r * 8 + f for r in range(4) for f in range(4)]
        jobs = {}
        for name in fingerprints:
            if name in PIECES:
                # Without a pawn, turning the board round gives the other three quarters.
                jobs[name] = (heavy, [(name, bk) for bk in (range(64) if name.startswith("qp") else quarter)])
            else:
                jobs[name] = (pawns, [(name, line) for line in Path(dump, f"{name}.jsonl").read_text().splitlines()])
        lines = Path(dump, "decoy.jsonl").read_text().splitlines()
        jobs["decoy games"] = (games, [("decoy", lines[i : i + 2000]) for i in range(0, len(lines), 2000)])

        global tables
        tables = chess.syzygy.open_tablebase(syzygy)
        report, failed = {"trades": trades(dump)}, False
        print("trades", report["trades"])
        if "WRONG" in report["trades"]:
            sys.exit("trades.js doesn't agree, so checked.json stays as it was.")
        for name, (work, parts) in jobs.items():
            if "--all" not in sys.argv and checked.get(name, {}).get("table") == (fingerprints.get(name) or "always"):
                print(name, "is the same as before", flush=True)
                report[name] = checked[name]
                continue
            found, wrong = collections.Counter(), []
            with multiprocessing.Pool(initializer=start, initargs=(syzygy, name, dump)) as pool:
                for some, bad in pool.imap_unordered(work, parts):
                    found += some
                    wrong += bad
            print(name, dict(found), *wrong[:3], flush=True)
            report[name] = {"table": fingerprints.get(name), **dict(sorted(found.items()))}
            failed |= any(key.startswith("WRONG") for key in found) and not (name.startswith("decoy") and name[5:].isdigit())
    if failed:
        sys.exit("Something doesn't agree, so checked.json stays as it was.")
    checked = {"date": datetime.date.today().isoformat(), "tables": report}
    (HERE / "checked.json").write_text(json.dumps(checked, indent=2).replace("WRONG", "races misjudged") + "\n", newline="\n")
    print("All of it agrees. Wrote checked.json")


if __name__ == "__main__":
    main()
