"""What the scripts that pick positions from the Lichess puzzle database share.

The database is at https://database.lichess.org/#puzzles, free to reuse under
CC0. Keep it out of the repository. Each row has a position, one move of the side
that went wrong, and the moves that punish it.
"""
import collections
import contextlib
import csv
import io
import math
import multiprocessing

import chess
import chess.engine
import zstandard

WORTH = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9, chess.KING: 100}
LINES = (chess.BISHOP, chess.ROOK, chess.QUEEN)


def rows(source, low=580, high=1450):
    """The well liked puzzles in a range of ratings, played so often that the rating is settled"""
    with open(source, "rb") as file:
        stream = file if source.endswith(".csv") else zstandard.ZstdDecompressor().stream_reader(file)
        for row in csv.DictReader(io.TextIOWrapper(stream, encoding="utf8")):
            rating, deviation, liked, plays = (int(row[k]) for k in ("Rating", "RatingDeviation", "Popularity", "NbPlays"))
            if low <= rating <= high and deviation <= 85 and liked >= 92 and plays >= 1500:
                yield {"id": row["PuzzleId"], "fen": row["FEN"], "moves": row["Moves"], "rating": rating, "liked": liked, "plays": plays, "tags": row["Themes"].split()}


class Puzzle:
    """The position after the mistake, and the solution from there on. `me` is who solves it."""

    def __init__(self, fen, moves):
        board = chess.Board(fen)
        self.before = board.copy(stack=False)
        self.last = chess.Move.from_uci(moves[0])
        self.took = board.is_capture(self.last)
        board.push(self.last)
        self.me, self.them = board.turn, not board.turn
        self.moves = [chess.Move.from_uci(m) for m in moves[1:]]
        self.boards = [board.copy(stack=False)]
        for move in self.moves:
            board.push(move)
            self.boards.append(board.copy(stack=False))
        self.start, self.end = self.boards[0], self.boards[-1]
        self.mate = self.end.is_checkmate()
        self.foe = "White" if self.them else "Black"

    def balance(self, board):
        return sum(WORTH[p.piece_type] * (1 if p.color == self.me else -1) for p in board.piece_map().values() if p.piece_type != chess.KING)

    @property
    def gain(self):
        return self.balance(self.end) - self.balance(self.start)

    def name(self, board, square):
        return chess.piece_name(board.piece_type_at(square))


# ───────────────────────────── What is on the board ─────────────────────────────


def arrived(board, move):
    """The piece that just moved, and whether it was a pawn until now"""
    return "new queen" if move.promotion else chess.piece_name(board.piece_type_at(move.to_square))


def line(a, b):
    return chess.SquareSet.ray(a, b)


def guards(board, square, color):
    """The pieces of a color that attack a square and may really capture there"""
    found = []
    for s in board.attackers(color, square):
        pin = board.pin(color, s)
        if square in pin:
            found.append(s)
    return found


def listing(words):
    words = list(dict.fromkeys(words))
    return " and ".join([", ".join(words[:-1]), words[-1]] if len(words) > 2 else words)


def targets(p, board, square):
    """What the piece on a square really threatens: the king, something worth more, or something loose"""
    mine = board.piece_type_at(square)
    found = []
    for s in board.attacks(square):
        piece = board.piece_at(s)
        if not piece or piece.color != p.them:
            continue
        if piece.piece_type == chess.KING or WORTH[piece.piece_type] > WORTH[mine] or (WORTH[piece.piece_type] >= 3 and not guards(board, s, p.them)):
            found.append(s)
    return sorted(found, key=lambda s: -WORTH[board.piece_type_at(s)])


def pinned_by(board, color, square):
    """-> (the piece pinned, what stands behind it) for a line piece of `color` on `square`"""
    found = []
    for s in board.attacks(square):
        piece = board.piece_at(s)
        if not piece or piece.color == color or piece.piece_type == chess.KING:
            continue
        for t in sorted(line(square, s), key=lambda t: chess.square_distance(s, t)):
            if s not in chess.SquareSet.between(square, t):
                continue
            behind = board.piece_at(t)
            if behind:
                if behind.color != color:
                    found.append((s, t))
                break
    return found


def opened_line(p, board, move):
    """-> (your line piece, what it now attacks) for every line the move opens"""
    after = board.copy(stack=False)
    after.push(move)
    found = []
    for s in after.pieces(chess.BISHOP, p.me) | after.pieces(chess.ROOK, p.me) | after.pieces(chess.QUEEN, p.me):
        if s == move.to_square:
            continue
        for t in after.attacks(s):
            if after.color_at(t) == p.them and t not in board.attacks(s) and move.from_square in chess.SquareSet.between(s, t):
                found.append((s, t))
    return after, found


# ───────────────────────────── Choosing ─────────────────────────────


def climb(found, count, used, like, low=None, high=1400):
    """An even climb in rating from the easiest up. `like` scores a candidate, given what was picked so far."""
    found = sorted((x for x in found if x["id"] not in used and x["rating"] <= high + 20), key=lambda x: x["rating"])
    low = low or found[min(2, len(found) - 1)]["rating"]
    picked = []
    for i in range(count):
        want = low + (high - low) * i / max(1, count - 1)
        left = [x for x in found if x["id"] not in used]
        if not left:
            break
        near = [x for x in left if abs(x["rating"] - want) <= 30] or sorted(left, key=lambda x: abs(x["rating"] - want))[:5]
        best = max(near, key=lambda x: like(x, picked))
        used.add(best["id"])
        picked.append(best)
    return sorted(picked, key=lambda x: x["rating"])


def liking(x):
    """How much Lichess players like it"""
    return x["liked"] / 2 + math.log10(x["plays"]) * 2


def times(picked, key, value):
    return sum(x[key] == value for x in picked)


# ───────────────────────────── Stockfish ─────────────────────────────

MATE = 10000
engine = None


def win(cp):
    """The chance to win, from 0 to 100, as in engine.js"""
    return 100 / (1 + 10 ** (-max(-MATE, min(MATE, cp)) / 400))


def start_engine(exe):
    global engine
    engine = chess.engine.SimpleEngine.popen_uci(exe)
    engine.configure({"Threads": 1, "Hash": 64})


def look(board, depth, lines=1, moves=None):
    """-> [(score for the side to move, [the moves expected]), ...], best first"""
    if board.is_game_over():
        return [(-MATE if board.is_checkmate() else 0, [])]
    infos = engine.analyse(board, chess.engine.Limit(depth=depth), multipv=lines, root_moves=moves, game=object())
    return [(info["score"].pov(board.turn).score(mate_score=MATE), info.get("pv", [])) for info in infos]


def spread(exe, work, jobs, chunk=4):
    """Runs work(job) for every job, each process with its own Stockfish, and yields what comes back"""
    with multiprocessing.Pool(max(1, multiprocessing.cpu_count() - 2), start_engine, (exe,)) as pool:
        with contextlib.suppress(KeyboardInterrupt):
            yield from pool.imap_unordered(work, jobs, chunk)


Counter = collections.Counter
