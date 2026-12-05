---
author: NeetCode
tags: [learn/code]
type: course
status: in-progress
difficulty: intermediate
rating:
completed:
url: https://neetcode.io/courses/ood-interview/0
created: 2026-12-05
---

# Introduction

Object-oriented design interviews ask you to translate a loosely specified problem into objects, operations, and rules that can be implemented and tested. The course menu groups seven worked problems under **Interview Questions**, beginning with Connect Four. Its opening lesson introduces the approach used throughout the course. [NeetCode course catalog](https://neetcode.io/courses) · [Opening lesson](https://neetcode.io/courses/ood-interview/0)

1. **Clarify the contract.** Ask who uses the system, which actions they can take, and what the system must return. Name the cases you intend to handle and get agreement on ambiguous policies such as draws, scheduling, or ties.
2. **Walk an example before choosing classes.** Track what changes and what must stay true when an operation succeeds or fails. An object is a good candidate when it owns related state and enforces a rule about that state. A value, enum, collection, or function is sufficient when the behavior is simple.
3. **Draw the smallest useful model.** Show ownership and calls, then put signatures on the main operations. Use composition for independent responsibilities such as playback decisions or travel policy. Use polymorphism when different implementations genuinely satisfy the same caller contract.
4. **Implement the operation that proves the design.** Trace input through validation, state change, and result. For a timed interview, write the core mechanics and describe repeated plumbing. Exercise a happy path and a failure case, then explain where a follow-up would change the design.

# Interview Questions

## Design Connect Four

**Connect N** is a two-player gravity game. A player selects a column and their disc lands in the lowest free cell. A round ends when a disc completes an unbroken line of at least N matching pieces in any of four orientations or when the board fills. The match counts round wins and ends at the agreed target score. The lesson's picture labels the width as seven and draws six visible columns. The standard board has seven columns and six rows, and the interview version takes dimensions as parameters. [NeetCode video and article](https://neetcode.io/courses/ood-interview/0) · [Hasbro rules and board diagrams](https://www.hasbro.com/common/instruct/ConnectFour.PDF#page=2)

### Requirements and Simpler Designs

- Ask about board dimensions, the run length, whose turn comes first, local human play versus a computer, and whether one round or a first-to-target match is required. Agree on what full columns, invalid input, and a full board mean. Here a draw earns no point, and the same side starts each round.
- A 2D list with one function to drop and another to scan the board is enough for a one-round prototype. Scanning all cells works even for an imported board. During normal play the new disc is the only cell that changed, so every newly formed line includes that cell.
- Keeping column heights makes the landing lookup constant time. A bottom-up scan avoids a second representation and works well for the default board. Empty cells can be `None` so the drop API only accepts playable colors. The course uses one enum for yellow, red, and empty, which makes rejecting empty a necessary guard.

### Roles, API, and Invariants

| Role | Responsibility |
| --- | --- |
| `Grid` | Owns board occupancy, dimensions, gravity, and occupied count. `drop(column, disc)` returns the new position. `connected(row, col, n)` evaluates board geometry around that position. |
| `Player` | Gives the human-facing name and stable disc identity. A simple enum would suffice when the color is the only player data. |
| `Game` | Owns the order of play, current round result, and match scores. `play(column)` applies one legal move, `new_round()` clears a finished round, and `winner` exposes the match result. |
| UI or test driver | Reads input, renders a board view, and initiates a new round. The caller can drive the same engine from a terminal or GUI. |

A completed line can extend both ways from the newly placed disc. For each axis, start at one for the new disc and add the contiguous matches on each ray. Positive bounds checks prevent accidental wraparound on the left and top. Check for a win before checking for a full board, because the last slot can make a winning line. A rejected move leaves the board, turn, and scores as they were. A finished round earns at most one point. The lesson's Python placement can fall through on a full column, and its round loop only terminates on a win. The example gives both cases explicit outcomes. [NeetCode placement and round loop](https://neetcode.io/courses/ood-interview/0#code) · [Python return behavior](https://docs.python.org/3/reference/simple_stmts.html#the-return-statement)

The video groups passing dimensions to the constructor under dependency inversion. Dimensions are configuration. Supplying a board from outside is dependency injection, which separates construction from use. The dependency inversion principle concerns the direction of dependencies through abstractions. An abstract board contract would earn its place when there are different board implementations with the same game-facing behavior. [Robert C. Martin on dependency inversion](https://d3s.mff.cuni.cz/f/teaching/nprg043/extras/martin96-dependency_inversion_principle.pdf#page=7)

### Python Walkthrough

For a three-in-a-row match, drops in columns `0, 1, 0, 1, 0` build a vertical line for the first player. The score becomes 1–0. Clearing the finished round keeps that score. The next round can use a horizontal line to reach a two-point match target.

```python
from dataclasses import dataclass
from enum import Enum, auto


class Disc(Enum):
    YELLOW = auto()
    RED = auto()


@dataclass(frozen=True)
class Player:
    name: str
    disc: Disc


class Grid:
    def __init__(self, rows: int, columns: int):
        if rows < 1 or columns < 1:
            raise ValueError("Board dimensions must be positive")
        self.rows, self.columns = rows, columns
        self.clear()

    def clear(self) -> None:
        self._cells = [[None] * self.columns for _ in range(self.rows)]
        self._filled = 0

    @property
    def full(self) -> bool:
        return self._filled == self.rows * self.columns

    def drop(self, col: int, disc: Disc) -> tuple[int, int]:
        if type(col) is not int or not 0 <= col < self.columns or not isinstance(disc, Disc):
            raise ValueError("Invalid column or disc")
        for row in range(self.rows - 1, -1, -1):
            if self._cells[row][col] is None:
                self._cells[row][col] = disc
                self._filled += 1
                return row, col
        raise ValueError("Column is full")

    def connected(self, row: int, col: int, target: int) -> bool:
        disc = self._cells[row][col]
        if disc is None:
            return False
        for dr, dc in ((0, 1), (1, 0), (1, 1), (1, -1)):
            length = 1
            for sign in (1, -1):
                r, c = row + sign * dr, col + sign * dc
                while (0 <= r < self.rows and 0 <= c < self.columns
                       and self._cells[r][c] is disc):
                    length += 1
                    r += sign * dr
                    c += sign * dc
            if length >= target:
                return True
        return False


class Game:
    def __init__(self, grid: Grid, connect: int, target_score: int):
        if not 1 <= connect <= max(grid.rows, grid.columns) or target_score < 1:
            raise ValueError("Impossible line length or invalid target score")
        self._grid = grid
        self._connect = connect
        self._target = target_score
        self.players = (Player("Yellow", Disc.YELLOW), Player("Red", Disc.RED))
        self._scores = dict.fromkeys(self.players, 0)
        self._turn = 0
        self.round_result: Player | str | None = None
        self.winner: Player | None = None
        grid.clear()

    @property
    def current_player(self) -> Player:
        return self.players[self._turn]

    def score(self, player: Player) -> int:
        return self._scores[player]

    def play(self, col: int) -> Player | str | None:
        if self.round_result is not None:
            raise ValueError("Round has ended")
        player = self.current_player
        row, col = self._grid.drop(col, player.disc)
        if self._grid.connected(row, col, self._connect):
            self.round_result = player
            self._scores[player] += 1
            if self._scores[player] == self._target:
                self.winner = player
        elif self._grid.full:
            self.round_result = "draw"
        else:
            self._turn = 1 - self._turn
        return self.round_result

    def new_round(self) -> None:
        if self.round_result is None or self.winner is not None:
            raise ValueError("A new round is unavailable")
        self._grid.clear()
        self._turn = 0
        self.round_result = None


match = Game(Grid(4, 4), connect=3, target_score=2)
yellow, red = match.players
for column in (0, 1, 0, 1, 0):
    result = match.play(column)
assert result == yellow and match.score(yellow) == 1 and match.winner is None
match.new_round()
for column in (0, 0, 1, 1, 2):
    result = match.play(column)
assert result == match.winner == yellow and match.score(yellow) == 2
try:
    match.new_round()
except ValueError:
    pass
else:
    raise AssertionError("Completed match was reset")

for columns in ((0, 1, 1, 2, 3, 2, 2), (3, 2, 2, 1, 0, 1, 1)):
    diagonal = Game(Grid(4, 4), 3, 1)
    for column in columns:
        result = diagonal.play(column)
    assert result == diagonal.players[0]

draw = Game(Grid(1, 3), 3, 1)
assert draw.play(0) is None
for invalid in (0, -1, 3):
    try:
        draw.play(invalid)
    except ValueError:
        assert draw.current_player == draw.players[1]
    else:
        raise AssertionError("Invalid column accepted")
assert draw.play(1) is None and draw.play(2) == "draw"
assert all(draw.score(player) == 0 for player in draw.players)
assert Game(Grid(1, 1), 1, 1).play(0).disc is Disc.YELLOW
```

### Trade-Offs and Interview Follow-Ups

- A placement takes O(rows) with the scan. The winner test visits at most the lengths of the row, column, and two diagonals. A scan capped once N matches are found along each axis can bound that work by O(N). The grid uses O(rows × columns) space.
- An AI only needs a board view and a way to choose a legal column. Undo or minimax needs a reversible move or a copy and must restore occupancy, turn, and prior outcome. A replay is a sequence of accepted moves plus the starting rules.
- With online players, let the match own turn order and accept a move only for the expected match version and player. Coordinate simultaneous submissions before committing the move.

## Design Blackjack

A deck supplies cards, a hand evaluates a total, and a round settles one wager after the player and dealer take their turns. The lesson's card illustration groups ranks 10, jack, queen, and king at ten points each, shows ace at one or eleven, and labels the other ranks by face value. Suits and ranks can identify the drawn cards even though suits play no part in the score. [NeetCode video, article, and card illustration](https://neetcode.io/courses/ood-interview/1)

### Requirements and Simpler Designs

- Ask about deck count and reshuffling, table size, dealer information and draw policy, allowable bets, what a tie pays, and whether naturals, splits, doubles, insurance, or multiple players are in scope.
- The exercise has one player, one dealer, and a freshly shuffled 52-card deck per round. Deal two cards to each in alternating order. The player sees the dealer's upcard and hits or stands. Busting ends the player's round immediately. In the exercise the dealer then draws until reaching or exceeding the player's final total. Equal non-bust totals push. Treat the dealer's funds as sufficient and pay even money on wins.
- The article describes a threshold based on the player's total, while the Python round leaves the dealer's default threshold at 17. The example applies the exercise's stated policy using the final player total. Real casino policy varies by ruleset. The Massachusetts rules specify a dealer threshold in terms of the dealer's own total and distinguish a natural blackjack from a multi-card 21. [NeetCode round and dealer code](https://neetcode.io/courses/ood-interview/1#code) · [Massachusetts Gaming Commission blackjack rules, sections 1–2 and 12](https://massgaming.com/wp-content/uploads/RULES-Blackjack-4-9-26.pdf)
- Values alone can represent a deck when only scores matter. A single `Card` value type with suit and rank also supports a UI and unique identity within a deck. Per-rank subclasses would mostly duplicate behavior. Player and dealer can share a hand but take decisions through different policies. The course models that with a `Player` base class. A callable is sufficient for the player's one decision in the example below.

### Roles, API, and Invariants

| Role | Responsibility |
| --- | --- |
| `Card` and `Deck` | Carry rank and suit, build and shuffle the deck, and draw a card at most once from a given deck. |
| `Hand` | Owns its cards and computes the best total. The ace calculation depends on the entire hand. |
| `Player` and decision callable | Preserve bankroll across rounds. The callable decides whether to hit based on the player's hand and the upcard. |
| `GameRound` | Owns round sequencing, card visibility during the player's turn, validation, the dealer rule, and settlement. `play(player, wager, deck, hit)` returns the scores and result. |

Count every ace as one, then add ten if the hand has an ace and the result remains at most 21. Two elevated aces would already total 22, so at most one can be high. An ace and a six total 17. Drawing a nine gives a hard 16 because the ace goes from eleven to one. The course's incremental Python score does not lower an earlier ace and can incorrectly signal a bust. The lesson also swaps every card with an independently selected index from the whole deck. That shuffle is biased in general. On three distinct cards the 27 equally probable index sequences cannot be divided equally among six permutations. `Random.shuffle` uses a shrinking range of eligible indices in CPython. [NeetCode hand and deck code](https://neetcode.io/courses/ood-interview/1#code) · [Massachusetts card values](https://massgaming.com/wp-content/uploads/RULES-Blackjack-4-9-26.pdf#page=2) · [Python shuffle documentation](https://docs.python.org/3/library/random.html#random.shuffle) · [CPython shuffle implementation](https://github.com/python/cpython/blob/v3.13.0/Lib/random.py#L327-L333)

| Outcome | Payout Including Stake | Net Balance Change |
| --- | --- | --- |
| Player busts or dealer wins | Zero | −wager |
| Equal totals with neither bust | Original stake | Zero |
| Player wins or dealer busts after player stands | Twice the stake | +wager |

### Python Walkthrough

The tests supply deterministic decks in draw order. Each call starts fresh hands. The example computes the settlement locally and applies the net amount once the round finishes. An over-budget or nonpositive wager fails before any cards are drawn. The bankroll is single-player and single-round at a time. A player who stands on 15 against a dealer on 15 pushes under the course policy. A dealer rule based on 17 would keep drawing.

```python
from collections import deque
from dataclasses import dataclass, field
from enum import Enum
from random import Random
from typing import Callable, Iterable


class Suit(Enum):
    CLUBS = "clubs"
    DIAMONDS = "diamonds"
    HEARTS = "hearts"
    SPADES = "spades"


@dataclass(frozen=True)
class Card:
    suit: Suit
    rank: int

    def __post_init__(self):
        if not 1 <= self.rank <= 13:
            raise ValueError("Rank must be between 1 and 13")


class Deck:
    def __init__(self, draw_order: Iterable[Card]):
        self._cards = deque(draw_order)

    @classmethod
    def shuffled(cls, rng: Random) -> "Deck":
        cards = [Card(suit, rank) for suit in Suit for rank in range(1, 14)]
        rng.shuffle(cards)
        return cls(cards)

    def draw(self) -> Card:
        if not self._cards:
            raise ValueError("Deck is exhausted")
        return self._cards.popleft()


@dataclass
class Hand:
    cards: list[Card] = field(default_factory=list)

    @property
    def total(self) -> int:
        low = sum(min(card.rank, 10) for card in self.cards)
        if low <= 11 and any(card.rank == 1 for card in self.cards):
            return low + 10
        return low


@dataclass
class Player:
    balance: int


@dataclass(frozen=True)
class Result:
    outcome: str
    player_total: int
    dealer_total: int
    net: int


class GameRound:
    def play(
        self, player: Player, wager: int, deck: Deck,
        hit: Callable[[tuple[Card, ...], Card], bool],
    ) -> Result:
        if type(wager) is not int or not 0 < wager <= player.balance:
            raise ValueError("Wager must be positive and covered by the balance")
        hand, dealer = Hand(), Hand()
        for _ in range(2):
            hand.cards.append(deck.draw())
            dealer.cards.append(deck.draw())
        while hand.total < 21 and hit(tuple(hand.cards), dealer.cards[0]):
            hand.cards.append(deck.draw())

        player_total = hand.total
        if player_total > 21:
            outcome, net = "loss", -wager
        else:
            while dealer.total < player_total:
                dealer.cards.append(deck.draw())
            if dealer.total > 21:
                outcome, net = "win", wager
            elif dealer.total > player_total:
                outcome, net = "loss", -wager
            else:
                outcome, net = "push", 0

        player.balance += net
        return Result(outcome, player_total, dealer.total, net)


def fixed_deck(*ranks: int) -> Deck:
    suits = tuple(Suit)
    return Deck(Card(suits[i % len(suits)], rank) for i, rank in enumerate(ranks))


def stand(cards: tuple[Card, ...], upcard: Card) -> bool:
    return False


player = Player(100)
table = GameRound()
assert Hand([Card(Suit.CLUBS, 1), Card(Suit.HEARTS, 6),
             Card(Suit.SPADES, 9)]).total == 16
assert Hand([Card(Suit.CLUBS, 1), Card(Suit.HEARTS, 1),
             Card(Suit.SPADES, 9)]).total == 21
full_deck = Deck.shuffled(Random(7))
assert len({full_deck.draw() for _ in range(52)}) == 52

assert table.play(player, 10, fixed_deck(9, 8, 6, 7), stand) == Result("push", 15, 15, 0)
assert table.play(player, 10, fixed_deck(10, 9, 8, 6, 10), stand) == Result("win", 18, 25, 10)
assert table.play(player, 10, fixed_deck(10, 9, 8, 10), stand) == Result("loss", 18, 19, -10)


def hit_once(cards: tuple[Card, ...], upcard: Card) -> bool:
    assert upcard.rank == 7
    return len(cards) == 2


assert table.play(player, 10, fixed_deck(10, 7, 4, 6, 13), hit_once).net == -10
assert player.balance == 90
for wager, deck in ((0, fixed_deck()), (-1, fixed_deck()), (91, fixed_deck()),
                    (10, fixed_deck(1, 2, 3))):
    try:
        table.play(player, wager, deck, stand)
    except ValueError:
        assert player.balance == 90
    else:
        raise AssertionError("Invalid wager or exhausted deck accepted")
```

### Trade-Offs and Interview Follow-Ups

- A hand can cache its low total and ace count to make value lookup O(1), or derive the score from the cards and avoid mutable cached state. A 52-card deck is small.
- Expose a dealer hit/stand policy when adding variants such as hitting soft 17. Natural blackjack needs both total and card count. Splitting and doubling need explicit wager rules and one or more hands per player.
- For several players, deal each turn against the same dealer hand and reserve wagers before play. Currency amounts represented as integer minor units or exact decimals avoid fractional rounding drift. The amount refunded on an exhausted or cancelled round should be a deliberate rule.

## Design a Parking Lot

The garage assigns the first suitable run on the lowest floor with space. A car consumes one unit, a limo two, and a semi-truck three. The article's illustration shows cars in discrete bays. The interview simplifies each floor to one row so adjacent indices represent usable neighbouring spaces. The entrance issues a ticket and the exit computes the charge from the stay. [NeetCode video, article, and diagram](https://neetcode.io/courses/ood-interview/2)

### Requirements and Simpler Designs

- Ask about floor sizes, vehicle sizes, special or reserved bays, driver choice versus automatic assignment, entrance and exit count, and what happens when the garage is full. Clarify whether the gate reserves space before a vehicle physically parks.
- Use one entrance and one exit, a contiguous block on one floor, whole bays, and first fit in floor and bay order. The article mentions assignment after paying and also payment based on time at exit. The video describes a ticket at entry and charging at exit. This example follows the latter sequence and bills each started hour at a flat rate per vehicle.
- With only one-bay vehicles, a free-bay heap or queue is enough. A raw free-spot count gives a useful capacity metric but cannot decide whether a limo fits. For example, `[free, occupied, free]` has two vacancies and no adjacent pair. Scanning an occupancy array finds the first suitable run and respects the ordering.

### Roles, API, and Invariants

| Role | Responsibility |
| --- | --- |
| `Vehicle` and `Driver` | Provide vehicle category, size, and stable identities. The lesson uses subclasses with fixed sizes. An enum carrying size is enough while the categories vary only by size. |
| `ParkingFloor` | Owns an array of occupied bays. Given a size, it finds and marks the first free run. A contiguous run is recorded as a half-open interval `[start, stop)`. |
| `ParkingGarage` | Composes floors of configurable capacities. `allocate(vehicle)` checks them in order and returns a floor and span. `release(ticket)` clears that exact span. |
| `ParkingSystem` | Issues tickets, indexes active sessions, calculates fees, and closes a stay. `enter(driver, now)` returns a ticket or `None`, and `leave(ticket_number, now)` returns the amount due. |

On a floor, advance an index through the bays and reset the length of the free run whenever an occupied bay appears. Mark bays only after a complete run is found. A ticket records the assigned floor, range, owner, and arrival time. Every bay in the span must have the vehicle's ID for the ticket's lifetime. Duplicate check-in, an invalid checkout time, and a missing ticket must leave occupancy and billing intact. The sample returns a charge amount and models payment as a separate step a real gate would coordinate with checkout.

The written example stores only `datetime.now().hour`. The hour is an integer from 0 to 23, so subtracting these values loses partial hours and can go negative across midnight. Rounding that integer difference cannot recover the lost information. Record aware instants, normalize them to UTC, and use the difference as a `timedelta`. The example computes a ceiling using integer time arithmetic. [NeetCode parking payment code](https://neetcode.io/courses/ood-interview/2#code) · [Python datetime hour](https://docs.python.org/3/library/datetime.html#datetime.datetime.hour) · [Python timedelta arithmetic](https://docs.python.org/3/library/datetime.html#timedelta-objects)

### Python Walkthrough

Floor 1 has two bays and floor 2 has three. A car occupies bay 0 on floor 1. A limo takes bays 0 and 1 on floor 2 because the car breaks the lower floor's run. A truck cannot fit until the limo leaves. With a flat rate of 500 minor units per started hour, ten minutes crossing midnight costs 500 and a stay of one day plus one minute costs 12,500.

```python
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from enum import Enum


class VehicleKind(Enum):
    CAR = 1
    LIMO = 2
    TRUCK = 3


@dataclass(frozen=True)
class Vehicle:
    id: str
    kind: VehicleKind


@dataclass(frozen=True)
class Driver:
    id: str
    vehicle: Vehicle


@dataclass(frozen=True)
class Ticket:
    number: int
    driver: Driver
    floor: int
    start: int
    stop: int
    entered: datetime


class ParkingFloor:
    def __init__(self, count: int):
        if count < 1:
            raise ValueError("A floor needs at least one bay")
        self._bays: list[str | None] = [None] * count

    def allocate(self, vehicle: Vehicle) -> tuple[int, int] | None:
        run = 0
        for end, occupant in enumerate(self._bays):
            run = run + 1 if occupant is None else 0
            if run == vehicle.kind.value:
                stop = end + 1
                start = stop - run
                self._bays[start:stop] = [vehicle.id] * run
                return start, stop
        return None

    def release(self, start: int, stop: int, vehicle_id: str) -> None:
        if any(bay != vehicle_id for bay in self._bays[start:stop]):
            raise RuntimeError("Ticket and bay ownership disagree")
        self._bays[start:stop] = [None] * (stop - start)


class ParkingGarage:
    def __init__(self, capacities: tuple[int, ...]):
        self._floors = [ParkingFloor(count) for count in capacities]

    def allocate(self, vehicle: Vehicle) -> tuple[int, int, int] | None:
        for number, floor in enumerate(self._floors, start=1):
            span = floor.allocate(vehicle)
            if span is not None:
                return number, *span
        return None

    def release(self, ticket: Ticket) -> None:
        self._floors[ticket.floor - 1].release(
            ticket.start, ticket.stop, ticket.driver.vehicle.id,
        )


class ParkingSystem:
    def __init__(self, garage: ParkingGarage, hourly_rate: int):
        if type(hourly_rate) is not int or hourly_rate < 0:
            raise ValueError("Hourly rate must be a nonnegative integer")
        self._garage = garage
        self._rate = hourly_rate
        self._tickets: dict[int, Ticket] = {}
        self._drivers: set[str] = set()
        self._vehicles: set[str] = set()
        self._next_ticket = 1

    @staticmethod
    def _utc(now: datetime) -> datetime:
        if now.utcoffset() is None:
            raise ValueError("An aware datetime is required")
        return now.astimezone(timezone.utc)

    def enter(self, driver: Driver, now: datetime) -> Ticket | None:
        entered = self._utc(now)
        if driver.id in self._drivers or driver.vehicle.id in self._vehicles:
            raise ValueError("Driver or vehicle already parked")
        assignment = self._garage.allocate(driver.vehicle)
        if assignment is None:
            return None
        floor, start, stop = assignment
        ticket = Ticket(self._next_ticket, driver, floor, start, stop, entered)
        self._tickets[ticket.number] = ticket
        self._drivers.add(driver.id)
        self._vehicles.add(driver.vehicle.id)
        self._next_ticket += 1
        return ticket

    def leave(self, ticket_number: int, now: datetime) -> int:
        ticket = self._tickets[ticket_number]
        elapsed = self._utc(now) - ticket.entered
        if elapsed < timedelta(0):
            raise ValueError("Exit precedes entry")
        hours, extra = divmod(elapsed, timedelta(hours=1))
        charge = (hours + bool(extra)) * self._rate
        self._garage.release(ticket)
        del self._tickets[ticket_number]
        self._drivers.remove(ticket.driver.id)
        self._vehicles.remove(ticket.driver.vehicle.id)
        return charge


system = ParkingSystem(ParkingGarage((2, 3)), hourly_rate=500)
car = Driver("D1", Vehicle("car", VehicleKind.CAR))
limo = Driver("D2", Vehicle("limo", VehicleKind.LIMO))
truck = Driver("D3", Vehicle("truck", VehicleKind.TRUCK))
arrive = datetime(2026, 12, 5, 23, 55, tzinfo=timezone.utc)
first = system.enter(car, arrive)
second = system.enter(limo, arrive)
assert first is not None and (first.floor, first.start, first.stop) == (1, 0, 1)
assert second is not None and (second.floor, second.start, second.stop) == (2, 0, 2)
assert system.enter(truck, arrive) is None
try:
    system.enter(Driver("D4", car.vehicle), arrive)
except ValueError:
    pass
else:
    raise AssertionError("Vehicle was assigned two tickets")
try:
    system.leave(second.number, arrive - timedelta(seconds=1))
except ValueError:
    assert system.enter(truck, arrive) is None
else:
    raise AssertionError("Exit before entry was accepted")

depart = arrive + timedelta(minutes=10)
assert system.leave(second.number, depart) == 500
third = system.enter(truck, depart)
assert third is not None and (third.floor, third.start, third.stop) == (2, 0, 3)
assert system.leave(third.number, depart + timedelta(days=1, minutes=1)) == 12_500
try:
    system.leave(third.number, depart)
except KeyError:
    pass
else:
    raise AssertionError("Closed ticket was accepted")
assert system.leave(first.number, arrive + timedelta(hours=1)) == 500

fragmented = ParkingFloor(3)
for vehicle_id in ("left", "middle", "right"):
    assert fragmented.allocate(Vehicle(vehicle_id, VehicleKind.CAR)) is not None
fragmented.release(0, 1, "left")
fragmented.release(2, 3, "right")
assert fragmented.allocate(limo.vehicle) is None
```

### Trade-Offs and Interview Follow-Ups

- Allocation scans at most all bays. Checkout uses the ticket to find the floor and touches only that vehicle's span. An ordered index of free intervals can split on allocation and merge on release, which helps when floors are large.
- For a physical garage with aisles, model rows or explicit admissible spans so consecutive numbers cannot bridge an obstacle. A reservation policy might prefer to keep long free runs available for larger vehicles, while strict first fit always uses the lowest suitable bay numbers.
- At multiple gates, finding, reserving, and recording a span must be one operation. For retries, make the ticket identifier or request identifier stable and define whether checkout waits for successful payment before releasing the assignment.
- Variable tariffs can use a billing policy over entry, exit, and vehicle type. Specify minimum charges, lost-ticket handling, day caps, and whether taxes and rounding apply before changing the API.

## Design a Bank

A customer opens an account and makes over-the-counter deposits and withdrawals through tellers. The account follows the customer across branches. Cash in a branch till is local, and headquarters periodically sweeps a configured share of those notes and coins into its reserve. The lesson's bank and cash illustration introduces these physical operations. The distinction between shared account state and local physical cash drives the design. [NeetCode video, article, and illustration](https://neetcode.io/courses/ood-interview/3)

### Requirements and Simpler Designs

- Ask which services, accounts, and channels are in scope. Clarify whether customers can have several or joint accounts, whether each action needs a teller, what audit details are required, and whether branches maintain a cash reserve. This exercise uses one account per modeled customer, in-person transactions only, no overdrafts, and a headquarters collection operation.
- A single branch with one register could hold balances and its till in one object. Per-branch account maps become inconsistent when a customer visits another branch. One central account store with branch-local cash keeps both facts available.
- Represent the three transaction kinds with immutable records. The lesson uses subclasses of `Transaction` so each kind can carry distinct data and describe itself polymorphically. A tagged record works when records share almost all their fields and presentation is the only variant. Introducing a new financial operation still requires an execution and validation path.

### Roles, API, and Invariants

| Role | Responsibility |
| --- | --- |
| `BankAccount` | Holds a generated account ID, holder name, and balance. Duplicate names can refer to distinct accounts. |
| `Transaction` | Records the kind, account, teller, branch, and amount of a completed operation. Opening an account records zero movement. |
| `BankBranch` and teller registry | Own the physical cash and validate teller membership. The lesson picks an available teller from a list. Here the calling terminal identifies the acting teller explicitly. |
| `BankSystem` | The shared account and transaction store. It validates the request before applying account and cash changes. `open_account` returns an ID, and `deposit` and `withdraw` return the resulting balance. |
| `Bank` | Composes branches and the system, holds headquarters cash, funds new branches, and collects cash. |

A cash deposit increases the account balance and the serving branch's physical cash by the same amount. A cash withdrawal decreases both, but only after checking the account funds and the branch's till. A sweep moves assets between branch and headquarters without changing any account balances. The lesson's Python branch credits the account on deposit without incrementing its till. On withdrawal it decrements the till before the shared system may reject the debit. The code below validates first and then applies both changes and appends the record. It also funds a new branch by debiting headquarters, matching the source's spoken setup. [NeetCode branch and headquarters code](https://neetcode.io/courses/ood-interview/3#code) · [PostgreSQL documentation on atomic updates](https://www.postgresql.org/docs/current/tutorial-transactions.html)

The video corrects an early description of the account store as a hash map. Its actual example uses `len(accounts)` as a new ID and that ID as an array index. This works for sequential IDs and append-only storage, but the example must guard negative lookups because Python sequences interpret negative indices from the end. A monotonic ID allocator and a dictionary let storage change independently of the identifier. [NeetCode account store](https://neetcode.io/courses/ood-interview/3#code) · [Python sequence indexing](https://docs.python.org/3/library/stdtypes.html#common-sequence-operations)

### Python Walkthrough

Headquarters starts with 1,000 units and gives 200 to North and 300 to South. North opens an account and takes a deposit of 120. South can withdraw 80 from that same account. The account ends at 40, the tills hold 320 and 220, and headquarters holds 500. A 50% collection transfers 270 to headquarters and leaves total physical cash at 1,040. A rejected withdrawal leaves the account, till, and audit log unchanged.

```python
from dataclasses import dataclass
from enum import Enum, auto


class Kind(Enum):
    OPEN = auto()
    DEPOSIT = auto()
    WITHDRAW = auto()


@dataclass
class BankAccount:
    id: int
    holder: str
    balance: int = 0


@dataclass(frozen=True)
class Transaction:
    kind: Kind
    account_id: int
    branch_id: str
    teller_id: str
    amount: int


class BankSystem:
    def __init__(self):
        self._accounts: dict[int, BankAccount] = {}
        self._transactions: list[Transaction] = []
        self._next_account = 1

    @property
    def transactions(self) -> tuple[Transaction, ...]:
        return tuple(self._transactions)

    def balance(self, account_id: int) -> int:
        return self._accounts[account_id].balance

    def open_account(self, branch: "BankBranch", teller: str, holder: str) -> int:
        branch.require_teller(teller)
        if not holder.strip():
            raise ValueError("Holder name is required")
        account = BankAccount(self._next_account, holder)
        self._next_account += 1
        self._accounts[account.id] = account
        self._transactions.append(Transaction(Kind.OPEN, account.id, branch.id, teller, 0))
        return account.id

    def move_cash(
        self, branch: "BankBranch", teller: str, account_id: int,
        amount: int, kind: Kind,
    ) -> int:
        branch.require_teller(teller)
        if type(amount) is not int or amount <= 0:
            raise ValueError("Use a positive integer amount")
        if kind not in (Kind.DEPOSIT, Kind.WITHDRAW):
            raise ValueError("Expected a cash transaction")
        account = self._accounts[account_id]
        delta = amount if kind is Kind.DEPOSIT else -amount
        if account.balance + delta < 0 or branch.cash + delta < 0:
            raise ValueError("Account balance or branch cash is insufficient")
        record = Transaction(kind, account_id, branch.id, teller, amount)
        account.balance += delta
        branch._cash += delta
        self._transactions.append(record)
        return account.balance


class BankBranch:
    def __init__(self, id: str, cash: int, system: BankSystem):
        self.id, self._cash, self._system = id, cash, system
        self._tellers: set[str] = set()

    @property
    def cash(self) -> int:
        return self._cash

    def add_teller(self, teller: str) -> None:
        self._tellers.add(teller)

    def require_teller(self, teller: str) -> None:
        if teller not in self._tellers:
            raise ValueError("Teller is not registered at this branch")

    def open_account(self, teller: str, holder: str) -> int:
        return self._system.open_account(self, teller, holder)

    def deposit(self, teller: str, account: int, amount: int) -> int:
        return self._system.move_cash(self, teller, account, amount, Kind.DEPOSIT)

    def withdraw(self, teller: str, account: int, amount: int) -> int:
        return self._system.move_cash(self, teller, account, amount, Kind.WITHDRAW)

    def _collect(self, basis_points: int) -> int:
        swept = self._cash * basis_points // 10_000
        self._cash -= swept
        return swept


class Bank:
    def __init__(self, headquarters_cash: int):
        if type(headquarters_cash) is not int or headquarters_cash < 0:
            raise ValueError("Invalid initial reserve")
        self.headquarters_cash = headquarters_cash
        self.system = BankSystem()
        self._branches: dict[str, BankBranch] = {}

    def add_branch(self, id: str, initial_cash: int) -> BankBranch:
        if id in self._branches:
            raise ValueError("Branch identifier already exists")
        if type(initial_cash) is not int or not 0 <= initial_cash <= self.headquarters_cash:
            raise ValueError("Invalid branch funding")
        branch = BankBranch(id, initial_cash, self.system)
        self._branches[id] = branch
        self.headquarters_cash -= initial_cash
        return branch

    def collect(self, basis_points: int) -> int:
        if type(basis_points) is not int or not 0 <= basis_points <= 10_000:
            raise ValueError("Collection share must be between zero and 100%")
        total = sum(branch._collect(basis_points) for branch in self._branches.values())
        self.headquarters_cash += total
        return total


bank = Bank(1000)
north = bank.add_branch("North", 200)
south = bank.add_branch("South", 300)
north.add_teller("N1")
south.add_teller("S1")
account = north.open_account("N1", "Sam")
try:
    north.deposit("S1", account, 120)
except ValueError:
    assert bank.system.balance(account) == 0 and north.cash == 200
else:
    raise AssertionError("Wrong teller was accepted")

assert north.deposit("N1", account, 120) == 120
assert south.withdraw("S1", account, 80) == 40
assert (north.cash, south.cash, bank.headquarters_cash) == (320, 220, 500)
assert bank.system.transactions[-1] == Transaction(Kind.WITHDRAW, account, "South", "S1", 80)
for bad_amount in (0, -4, 41):
    try:
        south.withdraw("S1", account, bad_amount)
    except ValueError:
        assert (bank.system.balance(account), south.cash, len(bank.system.transactions)) == (40, 220, 3)
    else:
        raise AssertionError("Invalid withdrawal was accepted")

assert bank.collect(5000) == 270
assert (north.cash, south.cash, bank.headquarters_cash) == (160, 110, 770)
assert north.cash + south.cash + bank.headquarters_cash == 1040
assert bank.system.balance(account) == 40
assert north.deposit("N1", account, 200) == 240
try:
    south.withdraw("S1", account, 120)
except ValueError:
    assert south.cash == 110 and bank.system.balance(account) == 240
    assert len(bank.system.transactions) == 4
else:
    raise AssertionError("Withdrawal exceeded branch cash")
```

### Trade-Offs and Interview Follow-Ups

- A production ledger needs durable records, unique operation IDs, and a transaction boundary for balance and till updates. Two tellers who read the same available balance must be prevented from both committing an incompatible withdrawal. External cash delivery requires reconciliation if a customer operation, ledger commit, or cash handover fails partway through. [PostgreSQL transaction isolation](https://www.postgresql.org/docs/current/transaction-iso.html)
- Model account transfers as paired entries and post them atomically. Add a customer entity and a relationship table when ownership is many-to-many. Separate authorization, employee assignment, and audit attribution if the same teller cannot approve their own adjustment.
- Keep transaction descriptions derived from structured data. Ask whether rejected attempts should also be recorded and whether they belong in an operational log distinct from settled movements.

## Design a Movie Recommendation System

The course recommends one movie from explicit user ratings. Its cinema-and-stars illustration gives the input model. A new user receives the movie with the highest global mean. For a user with ratings, compare ratings on shared movies, look for a similar reviewer, and choose an unseen movie that reviewer rated highly. [NeetCode video, article, and illustration](https://neetcode.io/courses/ood-interview/4)

### Requirements and Simpler Designs

- Ask who provides ratings, whether ratings can change, what counts as watched, what to return when no rating exists, how ties and duplicate titles work, and how many movies, users, and ratings there are. Decide whether to recommend one item or rank a list. The exercise treats rated as watched and uses integer ratings from 1 to 5.
- Global mean is a baseline, a cold-start rule, and a fallback for insufficient overlap. It cannot personalize to a user. A scan of triples of user, movie, and rating works on small input. The two dominant operations are retrieving a user's ratings and finding the ratings a movie received, so index the same rating in both directions.
- A movie title is display data and may repeat. Return the movie ID or a movie value and let the caller display its title. Use an explicit `None` result when every candidate is already rated or the catalog has no rated items.

### Roles, API, and Invariants

| Role | Responsibility |
| --- | --- |
| `Movie` and `User` | Identify movies and users independently of titles and names. |
| `RatingRegister` | Owns the two indexes `user_id → movie_id → stars` and `movie_id → user_id → stars`. `rate(user, movie, stars)` replaces the previous rating for the same pair. |
| `MovieRecommender` | Reads the register and implements candidate generation, reviewer similarity, ranking, tie-breaking, and fallback. `recommend(user)` returns a movie or `None`. |

For users with overlap S, the lesson uses the **sum of absolute differences** across S, where a lower distance represents closer agreement. A reviewer with no overlap is ineligible. The lesson selects a reviewer's highest-rated movie that the target user has yet to rate. For a concrete design, decide which parts win ties. The example prefers more overlap if distances tie, then smaller reviewer ID. It chooses the smaller movie ID when the same reviewer gives multiple available movies the same rating. The global fallback ignores already-rated movies and considers only movies with at least one real rating.

The written register appends a movie to the user's list on every rating, so editing a rating can count the same shared title twice in the distance. Its selection loop also lowers the best distance when the reviewer has no unseen candidate, which can incorrectly exclude other reviewers. Use a keyed rating per pair and consider a reviewer eligible only when both an overlap and a candidate exist. [NeetCode rating and recommendation code](https://neetcode.io/courses/ood-interview/4#code) · [Python mapping operations](https://docs.python.org/3/library/stdtypes.html#mapping-types-dict)

### Python Walkthrough

| Reviewer | Observatory | The Long Weekend | Paper Satellites |
| --- | --- | --- | --- |
| Ada | 5 | 2 | — |
| Max | — | 2 | 4 |
| New user | — | — | — |

Ada and Max agree on their only shared title. Each gets the other's unseen title. A new user gets Observatory, whose global mean is 5. A closer reviewer who has rated only already-seen titles cannot displace a reviewer who can make a recommendation.

```python
from dataclasses import dataclass
from fractions import Fraction


@dataclass(frozen=True)
class Movie:
    id: int
    title: str


@dataclass(frozen=True)
class User:
    id: int
    name: str


class RatingRegister:
    def __init__(self, movies: tuple[Movie, ...]):
        self._movies = {movie.id: movie for movie in movies}
        if len(self._movies) != len(movies):
            raise ValueError("Duplicate movie ID")
        self._by_user: dict[int, dict[int, int]] = {}
        self._by_movie: dict[int, dict[int, int]] = {}

    def rate(self, user: User, movie: Movie, stars: int) -> None:
        if movie.id not in self._movies:
            raise KeyError(movie.id)
        if type(stars) is not int or not 1 <= stars <= 5:
            raise ValueError("Rating must be an integer from 1 to 5")
        self._by_user.setdefault(user.id, {})[movie.id] = stars
        self._by_movie.setdefault(movie.id, {})[user.id] = stars

    def ratings_by(self, user_id: int) -> dict[int, int]:
        return self._by_user.get(user_id, {}).copy()

    def reviewers_of(self, movie_id: int) -> tuple[int, ...]:
        return tuple(self._by_movie.get(movie_id, {}))

    def averages(self) -> dict[int, Fraction]:
        return {
            movie: Fraction(sum(ratings.values()), len(ratings))
            for movie, ratings in self._by_movie.items()
        }

    def movie(self, id: int) -> Movie:
        return self._movies[id]


class MovieRecommender:
    def __init__(self, register: RatingRegister):
        self._register = register

    def recommend(self, user: User) -> Movie | None:
        mine = self._register.ratings_by(user.id)
        reviewer_ids = {
            reviewer
            for movie in mine
            for reviewer in self._register.reviewers_of(movie)
            if reviewer != user.id
        }
        best_reviewer = None
        recommendation = None
        for reviewer in reviewer_ids:
            ratings = self._register.ratings_by(reviewer)
            unseen = ratings.keys() - mine.keys()
            if not unseen:
                continue
            shared = mine.keys() & ratings.keys()
            distance = sum(abs(mine[movie] - ratings[movie]) for movie in shared)
            score = (distance, -len(shared), reviewer)
            if best_reviewer is None or score < best_reviewer:
                best_reviewer = score
                recommendation = min(unseen, key=lambda movie: (-ratings[movie], movie))

        if recommendation is None:
            means = self._register.averages()
            eligible = means.keys() - mine.keys()
            recommendation = min(
                eligible, key=lambda movie: (-means[movie], movie), default=None,
            )
        return None if recommendation is None else self._register.movie(recommendation)


observatory = Movie(1, "Observatory")
weekend = Movie(2, "The Long Weekend")
satellites = Movie(3, "Paper Satellites")
ada, max_, new, closer = (User(1, "Ada"), User(2, "Max"),
                          User(3, "New"), User(4, "Closer"))
registry = RatingRegister((observatory, weekend, satellites))
recommender = MovieRecommender(registry)
assert recommender.recommend(new) is None
for user, movie, stars in ((ada, observatory, 5), (ada, weekend, 2),
                           (max_, weekend, 2), (max_, satellites, 4)):
    registry.rate(user, movie, stars)
assert recommender.recommend(ada) == satellites
assert recommender.recommend(max_) == observatory
assert recommender.recommend(new) == observatory
registry.rate(max_, weekend, 3)
assert registry.ratings_by(max_.id) == {2: 3, 3: 4}
assert registry.averages()[weekend.id] == Fraction(5, 2)

registry.rate(closer, observatory, 5)
registry.rate(closer, weekend, 2)
assert recommender.recommend(ada) == satellites
registry.rate(ada, satellites, 2)
assert recommender.recommend(ada) is None

unrelated = RatingRegister((observatory, weekend, satellites))
unrelated.rate(ada, weekend, 1)
unrelated.rate(max_, satellites, 5)
unrelated.rate(max_, observatory, 5)
assert MovieRecommender(unrelated).recommend(ada) == observatory
try:
    unrelated.rate(ada, weekend, 0)
except ValueError:
    assert unrelated.ratings_by(ada.id) == {weekend.id: 1}
else:
    raise AssertionError("Unrated sentinel was accepted as a rating")
```

### Trade-Offs and Interview Follow-Ups

- Sum distance can prefer one perfect overlap to a large set of mostly similar ratings. A mean absolute difference, minimum overlap, or a shrinkage term changes that behaviour. Work a small example where the policies disagree before choosing one. A simple global mean also puts one five-star review above a broadly loved movie with a slightly lower mean.
- The two indexes store O(R) entries each for R ratings. Walking the target's movie-to-user lists narrows reviewer discovery. Ranking still scans discovered reviewers' histories, and popular movies can produce a large candidate set. Cached movie sums and counts help the cold-start branch if upserts update the previous contribution correctly.
- For top K, aggregate candidate scores across several neighbours and agree how to handle ties and already-watched items. For recency or separate watch history, store those signals explicitly. Ratings say how much users liked a title that they rated. Watch history records consumption independent of rating.

## Design an Elevator System

The course models a passenger car with directional scheduling and a service car with first-in, first-out requests. A hall call starts outside a car, while a cabin selection supplies a destination once the rider is aboard. The use-case diagrams also show entering and exiting, an emergency alert, and loading and unloading for the service car. The class diagram connects the controller to both elevator types and a factory, shows both elevators inheriting common car state, and shows `ServiceRequest` extending `Request` with a weight field. The article's Python service request omits that field. [NeetCode video, use cases, UML, and code](https://neetcode.io/courses/ood-interview/5)

### Requirements and Simpler Designs

- Clarify car counts, served floors, inside and outside APIs, which direction a hall call requests, pickup and drop-off order, and whether a request can arrive while the car is moving. Ask about floor and door state, same-floor service, freight capacity, fair waiting, emergency behaviour, and whether timing is simulated.
- A single FIFO queue serves arrival order and is suitable for service jobs that need an uninterrupted pickup and delivery. It can send a passenger car from floor 5 down to 2, back to 7, and down to 3 for three queued stops. For a downward sweep, stopping at 3 and then 2 before turning upward avoids the extra trip. Nearest-first is another reasonable starting point but can defer a distant caller indefinitely under steady nearby demand.
- Passenger service uses a directional sweep. Finish compatible destinations ahead and collect hall calls requesting the sweep's direction. Carry opposite-direction calls forward to the return sweep. The example assumes requests arrive between discrete stops. Service jobs carry pickup, destination, and load as an explicit contract, and one job completes before the next starts.

### Roles, API, and Invariants

| Role | Responsibility |
| --- | --- |
| `HallCall` and cabin selection | A hall call records floor and desired direction. The destination is a separate call from inside. A known-destination lobby system can collect both fields at once. |
| `ServiceTrip` | Identifies pickup, delivery, and a load to compare with capacity. |
| `Elevator` | Owns floor, door state, and motion state, along with the shared arrival and door cycle. |
| `PassengerElevator` | Tracks pending hall calls and cabin stops. `step()` serves a grouped stop and reports the hall call and cabin destination it cleared. |
| `ServiceElevator` | Owns a FIFO queue. `submit(trip)` validates capacity and floor bounds. `step()` handles both stops of the next job. |
| `ElevatorFactory` and `Controller` | Construct and expose the requested car type. For exactly two always-present cars, direct construction is enough. A fleet dispatcher would assign a shared hall call to a car. |

The article describes a min-heap and a max-heap for upward and downward stops. The Python code uses `heappush` and `heappop` with the same ascending destination comparator in both queues, so both return the smallest floor first. A descending queue requires a reversed comparison, negated floor priorities, or the dedicated max-heap API in Python 3.14 and later. The demo also constructs a cabin request with the desired floor in the origin field and leaves the destination as `None`. Comparing `None` with a numbered floor in a heap can raise `TypeError`, and the passenger code skips door service on an already-current floor. Use separate validated call APIs and serve a same-floor call without travel. [NeetCode queues, comparator, and demonstration](https://neetcode.io/courses/ood-interview/5#implementation) · [Python heap operations](https://docs.python.org/3/library/heapq.html) · [Python ordered comparisons](https://docs.python.org/3/reference/expressions.html#comparisons)

A heap is useful when its minimum or maximum is always the next eligible stop. An up heap can contain a floor below the car, and a down hall call ahead cannot be picked up as an up call. The example uses sets and chooses the next compatible stop by scanning. If the only work ahead is opposite-direction hall calls, it uses the furthest of those floors as the point to reverse. Then it sweeps back through the others in order.

### Python Walkthrough

Start the passenger car on floor 5. Queue a cabin destination at 6, a hall call up at 8, and hall calls down at 3, 7, and 10. It serves 6 and 8 going up, turns at 10, then serves 7 and 3 going down. A second press for 8 up coalesces before service. The door events in the example are synchronous, and movement only occurs with doors closed. A hold clears pending work and leaves the simulated car at its current floor.

```python
from collections import deque
from dataclasses import dataclass
from enum import Enum, auto


class Direction(Enum):
    UP = 1
    DOWN = -1

    def opposite(self) -> "Direction":
        return Direction(-self.value)


class State(Enum):
    IDLE = auto()
    UP = auto()
    DOWN = auto()
    HELD = auto()


class Door(Enum):
    CLOSED = auto()
    OPEN = auto()


@dataclass(frozen=True)
class HallCall:
    floor: int
    direction: Direction


@dataclass(frozen=True)
class ServiceTrip:
    pickup: int
    destination: int
    load: int


@dataclass(frozen=True)
class PassengerStop:
    floor: int
    direction: Direction
    picked_up: bool
    dropped_off: bool


class Elevator:
    def __init__(self, floors: int, start: int):
        self._floors = floors
        self.floor = start
        self.state = State.IDLE
        self.door = Door.CLOSED
        self.events: list[tuple[str, int]] = []
        self._validate_floor(start)

    def _validate_floor(self, floor: int) -> None:
        if type(floor) is not int or not 1 <= floor <= self._floors:
            raise ValueError("Floor is out of range")
        if self.state is State.HELD:
            raise ValueError("Car is held")

    def _stop(self, floor: int) -> None:
        if self.door is not Door.CLOSED:
            raise RuntimeError("Close doors before travel")
        if floor != self.floor:
            self.state = State.UP if floor > self.floor else State.DOWN
            self.events.append(("move", floor))
            self.floor = floor
        self.state = State.IDLE
        self.door = Door.OPEN
        self.events.append(("open", floor))
        self.door = Door.CLOSED
        self.events.append(("close", floor))

    def hold(self) -> None:
        self.state = State.HELD


class PassengerElevator(Elevator):
    def __init__(self, floors: int, start: int):
        super().__init__(floors, start)
        self._hall: set[HallCall] = set()
        self._cabin: set[int] = set()
        self._sweep: Direction | None = None

    def call(self, call: HallCall) -> None:
        self._validate_floor(call.floor)
        self._validate_floor(call.floor + call.direction.value)
        self._hall.add(call)

    def select(self, floor: int) -> None:
        self._validate_floor(floor)
        self._cabin.add(floor)

    def _next(self, direction: Direction) -> tuple[int, Direction] | None:
        def ahead(floor: int) -> bool:
            return (floor - self.floor) * direction.value >= 0

        compatible = self._cabin | {
            call.floor for call in self._hall if call.direction is direction
        }
        nearest = min((floor for floor in compatible if ahead(floor)),
                      key=lambda floor: abs(floor - self.floor), default=None)
        if nearest is not None:
            return nearest, direction

        reverse = direction.opposite()
        turn_at = max(
            (call.floor for call in self._hall if call.direction is reverse and ahead(call.floor)),
            key=lambda floor: abs(floor - self.floor), default=None,
        )
        return None if turn_at is None else (turn_at, reverse)

    def step(self) -> PassengerStop | None:
        if self.state is State.HELD or not (self._cabin or self._hall):
            return None
        direction = self._sweep or Direction.UP
        destination = self._next(direction) or self._next(direction.opposite())
        assert destination is not None
        floor, served_direction = destination
        hall_call = HallCall(floor, served_direction)
        result = PassengerStop(floor, served_direction, hall_call in self._hall, floor in self._cabin)
        self._stop(floor)
        self._hall.discard(hall_call)
        self._cabin.discard(floor)
        self._sweep = served_direction if self._hall or self._cabin else None
        return result

    def hold(self) -> None:
        super().hold()
        self._hall.clear()
        self._cabin.clear()
        self._sweep = None


class ServiceElevator(Elevator):
    def __init__(self, floors: int, start: int, capacity: int):
        super().__init__(floors, start)
        self._capacity = capacity
        self._trips: deque[ServiceTrip] = deque()

    def submit(self, trip: ServiceTrip) -> None:
        self._validate_floor(trip.pickup)
        self._validate_floor(trip.destination)
        if trip.pickup == trip.destination or not 0 <= trip.load <= self._capacity:
            raise ValueError("Invalid service trip or load")
        self._trips.append(trip)

    def step(self) -> ServiceTrip | None:
        if self.state is State.HELD or not self._trips:
            return None
        trip = self._trips[0]
        self._stop(trip.pickup)
        self._stop(trip.destination)
        self._trips.popleft()
        return trip

    def hold(self) -> None:
        super().hold()
        self._trips.clear()


class ElevatorFactory:
    def __init__(self, floors: int, service_capacity: int):
        self.floors = floors
        self.service_capacity = service_capacity

    def passenger(self, start: int) -> PassengerElevator:
        return PassengerElevator(self.floors, start)

    def service(self, start: int) -> ServiceElevator:
        return ServiceElevator(self.floors, start, self.service_capacity)


class Controller:
    def __init__(self, factory: ElevatorFactory, start: int):
        self.passenger = factory.passenger(start)
        self.service = factory.service(start)

    def hold_all(self) -> None:
        self.passenger.hold()
        self.service.hold()


controller = Controller(ElevatorFactory(12, service_capacity=100), start=5)
car = controller.passenger
car.select(6)
for floor, direction in ((8, Direction.UP), (8, Direction.UP),
                         (3, Direction.DOWN), (7, Direction.DOWN), (10, Direction.DOWN)):
    car.call(HallCall(floor, direction))
assert [car.step() for _ in range(5)] == [
    PassengerStop(6, Direction.UP, False, True),
    PassengerStop(8, Direction.UP, True, False),
    PassengerStop(10, Direction.DOWN, True, False),
    PassengerStop(7, Direction.DOWN, True, False),
    PassengerStop(3, Direction.DOWN, True, False),
]
assert car.step() is None and car.state is State.IDLE and car.door is Door.CLOSED
car.call(HallCall(3, Direction.UP))
assert car.step() == PassengerStop(3, Direction.UP, True, False)
assert car.events[-2:] == [("open", 3), ("close", 3)]
try:
    car.call(HallCall(12, Direction.UP))
except ValueError:
    assert car.step() is None
else:
    raise AssertionError("Impossible hall direction was accepted")

service = controller.service
first, second = ServiceTrip(7, 2, 90), ServiceTrip(4, 9, 20)
service.submit(first)
service.submit(second)
try:
    service.submit(ServiceTrip(9, 3, 101))
except ValueError:
    pass
else:
    raise AssertionError("Over-capacity job was queued")
assert service.step() == first and service.floor == 2
assert service.step() == second and service.floor == 9
assert [floor for event, floor in service.events if event == "open"] == [7, 2, 4, 9]
car.select(5)
controller.hold_all()
assert car.step() is service.step() is None
assert car.state is service.state is State.HELD and car.floor == 3
```

### Trade-Offs and Interview Follow-Ups

- Each passenger step scans pending floors. A sorted set, bitmap for a small fixed floor range, or direction-aware priority queues can reduce lookup time. Keep hall-call direction distinct from the sign of the car's current travel.
- A multi-car controller needs an assignment policy and the option to reassign work when a car becomes unavailable. Compare estimated pickup times given direction, committed stops, and capacity. Set a maximum wait or age-based priority if one direction can accumulate work indefinitely.
- Independent arrival, stop, and door events allow requests to appear while a car is moving. The scheduler can respond at a safe decision boundary. With occupancy sensors or constrained doors, represent an interlock and simulate event order. The course's emergency example jumps the model to floor 1 and opens its doors. The example above only latches a software hold at the current floor. Actual emergency operation requires a separate hardware and safety design.

## Design Chess

Two players alternate moves of different piece types on an 8 × 8 board. The illustration introduces piece and square colours. The UML shows `ChessGame` coordinating a `ChessBoard` and two `Player`s, the board containing `Square`s that can hold a `Piece`, six piece classes inheriting from `Piece`, and a shared `MovementUtil` for straight and diagonal moves. This lets the board ask a piece about its movement while the game loop handles turns and outcomes. [NeetCode video, article, and UML](https://neetcode.io/courses/ood-interview/6)

### Requirements and Simpler Designs

- Ask about board coordinates, turn order, who validates a move, check, checkmate and stalemate, special moves, clocks and draw rules, and how players submit moves. The course code focuses on basic piece placement and movement in a terminal. The Python example here adds king-safety validation and terminal-state checks for the ordinary-move subset. Castling, en passant, promotion moves, repetition, and other draw rules remain follow-ups.
- The video loosely describes the objective as capturing the king. Under FIDE rules the game stops at checkmate. Capturing the king and leaving one's own king under attack are illegal. Stalemate is the absence of a legal move when the player to move is free of check. [FIDE Laws of Chess, articles 1, 3 and 5](https://handbook.fide.com/chapter/E012023)
- A board can store symbols or small tagged records and use a move function keyed by piece kind. That is a reasonable baseline because the six kinds are fixed. A polymorphic `Piece` hierarchy gives each rule a clear home and shares ray traversal across rook, bishop, and queen. Separate the rules for a geometric attack, an allowed move for the piece, and a legal move for the current board.

### Roles, API, and Invariants

| Role | Responsibility |
| --- | --- |
| `Piece` and six concrete types | Track colour and implement attack geometry. Pawns also define ordinary advances separately from diagonal attacks. |
| `Square` and `ChessBoard` | Hold occupancy and board geometry. The article includes colour on each square. It can be derived from coordinates, so the Python example stores occupied squares in a coordinate map. |
| `Player` and `ChessGame` | Identify sides, own the turn, and expose `play(start, end)` and `status()`. The example uses colour as player identity. |
| UI or test driver | Parses human input or algebraic notation and displays the board or rejection. It advances only after an accepted move. |

| Piece | Ordinary Movement and Capture |
| --- | --- |
| Rook | One or more squares on a rank or file. The intermediate squares must be clear. |
| Bishop | One or more squares on a diagonal, staying on the same square colour. The intermediate squares must be clear. |
| Queen | A rook move or a bishop move, with the same path rules. |
| Knight | A two-by-one displacement. Intermediate occupancy has no effect. |
| King | One square in either dimension, including diagonals. It may enter only a square that is free of enemy attack after the move. |
| Pawn | Advances one square into an empty space, or two from its home row if both squares are empty. Captures one square forward diagonally. Attacks those diagonal squares whether or not they are occupied. |

Use rows 0–7 from Black's back rank to White's back rank, and columns 0–7 from file a through h. White moves toward smaller row indices. The article's setup colours `(0, 0)` dark, which also makes White's right corner `(7, 7)` dark. With this coordinate convention those corners are light. The article's Python `Pawn` rejects every nonzero column offset, so it omits ordinary diagonal captures. Its move method validates the destination but indexes the start without first checking it. Python negative indices can select a square across the board. Although the article lists self-check as forbidden, the sample does not simulate and verify king safety. The game loop also prints a local player variable that never changes while updating a separate current-player field. [NeetCode board, pawn, and turn code](https://neetcode.io/courses/ood-interview/6#code) · [FIDE Laws of Chess, articles 1–3](https://handbook.fide.com/chapter/E012023) · [Python sequence indexing](https://docs.python.org/3/library/stdtypes.html#common-sequence-operations)

Move validation first checks both coordinates, nonempty source, ownership of the moving piece, and destination occupancy. Then it checks piece movement, tentatively updates both cells including a possible capture, and asks whether the mover's king is attacked. Restore the original state after the test. Commit and change turns only for a legal move. Attack detection uses geometric rules with occupancy and does not ask whether each attacker could legally move without exposing its own king. FIDE still considers a square attacked by such a constrained piece. Keeping attack detection separate also avoids recursive calls between legal-move checking and check detection. [FIDE Laws of Chess, articles 3.1.3 and 3.9](https://handbook.fide.com/chapter/E012023)

### Python Walkthrough

From the initial position White advances e2 → e4 and Black advances d7 → d5. White can capture e4 → d5. This replaces the black pawn and empties e4. In a second position a white rook on e2 shielding its king from a black rook on e8 cannot move to f2. Its geometry fits, but tentative movement exposes the king. The examples also use Fool's Mate and a stalemate position to test the difference between two terminal outcomes. Status is evaluated under the ordinary-move subset. A position whose only escape requires a special move must be evaluated once that rule is implemented.

```python
from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass
from enum import Enum
from itertools import product


Coord = tuple[int, int]
SQUARES = tuple(product(range(8), repeat=2))
INITIAL = (
    "rnbqkbnr", "pppppppp", "........", "........",
    "........", "........", "PPPPPPPP", "RNBQKBNR",
)


class Color(Enum):
    WHITE = "white"
    BLACK = "black"

    def other(self) -> Color:
        return Color.BLACK if self is Color.WHITE else Color.WHITE


def sign(value: int) -> int:
    return (value > 0) - (value < 0)


@dataclass(frozen=True)
class Piece(ABC):
    color: Color

    @abstractmethod
    def attacks(self, board: Board, start: Coord, end: Coord) -> bool:
        raise NotImplementedError

    def can_move(self, board: Board, start: Coord, end: Coord) -> bool:
        return self.attacks(board, start, end)


class Rook(Piece):
    def attacks(self, board: Board, start: Coord, end: Coord) -> bool:
        same_row = start[0] == end[0]
        same_column = start[1] == end[1]
        return same_row != same_column and board.clear_ray(start, end)


class Bishop(Piece):
    def attacks(self, board: Board, start: Coord, end: Coord) -> bool:
        vertical = abs(end[0] - start[0])
        horizontal = abs(end[1] - start[1])
        return vertical == horizontal != 0 and board.clear_ray(start, end)


class Queen(Piece):
    def attacks(self, board: Board, start: Coord, end: Coord) -> bool:
        vertical = abs(end[0] - start[0])
        horizontal = abs(end[1] - start[1])
        follows_ray = start != end and (vertical == horizontal or vertical == 0 or horizontal == 0)
        return follows_ray and board.clear_ray(start, end)


class Knight(Piece):
    def attacks(self, board: Board, start: Coord, end: Coord) -> bool:
        offsets = abs(end[0] - start[0]), abs(end[1] - start[1])
        return offsets in ((1, 2), (2, 1))


class King(Piece):
    def attacks(self, board: Board, start: Coord, end: Coord) -> bool:
        return max(abs(end[0] - start[0]), abs(end[1] - start[1])) == 1


class Pawn(Piece):
    @property
    def forward(self) -> int:
        return -1 if self.color is Color.WHITE else 1

    def attacks(self, board: Board, start: Coord, end: Coord) -> bool:
        return end[0] - start[0] == self.forward and abs(end[1] - start[1]) == 1

    def can_move(self, board: Board, start: Coord, end: Coord) -> bool:
        if end[0] in (0, 7):  # Promotion is outside this ordinary-move example.
            return False
        if board.at(end) is not None:
            return self.attacks(board, start, end)
        if end[1] != start[1]:
            return False
        delta = end[0] - start[0]
        home = 6 if self.color is Color.WHITE else 1
        middle = start[0] + self.forward, start[1]
        return delta == self.forward or (
            start[0] == home and delta == 2 * self.forward and board.at(middle) is None
        )


PIECES = {"r": Rook, "b": Bishop, "q": Queen, "n": Knight, "k": King, "p": Pawn}


class Board:
    def __init__(self, rows: tuple[str, ...] = INITIAL):
        if len(rows) != 8 or any(len(row) != 8 for row in rows):
            raise ValueError("Expected eight rows of eight squares")
        self._pieces: dict[Coord, Piece] = {}
        for r, c in SQUARES:
            symbol = rows[r][c]
            if symbol != ".":
                color = Color.WHITE if symbol.isupper() else Color.BLACK
                self._pieces[r, c] = PIECES[symbol.lower()](color)
        for color in Color:
            kings = sum(isinstance(piece, King) and piece.color is color
                        for piece in self._pieces.values())
            if kings != 1:
                raise ValueError("Each side must have one king")

    def at(self, square: Coord) -> Piece | None:
        return self._pieces.get(square)

    def clear_ray(self, start: Coord, end: Coord) -> bool:
        dr, dc = sign(end[0] - start[0]), sign(end[1] - start[1])
        steps = max(abs(end[0] - start[0]), abs(end[1] - start[1]))
        return all((start[0] + i * dr, start[1] + i * dc) not in self._pieces
                   for i in range(1, steps))

    def in_check(self, color: Color) -> bool:
        square = next(
            pos for pos, piece in self._pieces.items()
            if isinstance(piece, King) and piece.color is color
        )
        return any(
            piece.attacks(self, pos, square)
            for pos, piece in self._pieces.items() if piece.color is not color
        )

    def is_legal(self, color: Color, start: Coord, end: Coord) -> bool:
        if start == end or any(r not in range(8) or c not in range(8) for r, c in (start, end)):
            return False
        piece, captured = self.at(start), self.at(end)
        if piece is None or piece.color is not color:
            return False
        if captured is not None and (captured.color is color or isinstance(captured, King)):
            return False
        if not piece.can_move(self, start, end):
            return False

        del self._pieces[start]
        self._pieces[end] = piece
        try:
            return not self.in_check(color)
        finally:
            self._pieces[start] = piece
            if captured is None:
                del self._pieces[end]
            else:
                self._pieces[end] = captured

    def move(self, color: Color, start: Coord, end: Coord) -> bool:
        if not self.is_legal(color, start, end):
            return False
        self._pieces[end] = self._pieces.pop(start)
        return True

    def has_legal_move(self, color: Color) -> bool:
        starts = [pos for pos, piece in self._pieces.items() if piece.color is color]
        return any(self.is_legal(color, start, end) for start in starts for end in SQUARES)


class ChessGame:
    def __init__(self, board: Board, turn: Color = Color.WHITE):
        self.board, self.turn = board, turn

    def play(self, start: Coord, end: Coord) -> bool:
        if not self.board.move(self.turn, start, end):
            return False
        self.turn = self.turn.other()
        return True

    def status(self) -> str:
        check = self.board.in_check(self.turn)
        if not self.board.has_legal_move(self.turn):
            return "checkmate" if check else "stalemate"
        return "check" if check else "in progress"


game = ChessGame(Board())
assert game.status() == "in progress"
assert not game.play((-2, 4), (4, 4)) and game.turn is Color.WHITE
assert not game.play((1, 4), (3, 4))
assert not game.play((7, 2), (5, 4))  # A pawn blocks the bishop.
assert not game.play((6, 4), (5, 3))  # A pawn cannot capture an empty square.
assert not game.play((7, 1), (6, 3))  # Friendly pawn on the destination.
assert game.board.is_legal(Color.WHITE, (7, 6), (5, 5))  # Knight jumps.
assert game.play((6, 4), (4, 4)) and game.turn is Color.BLACK
assert game.play((1, 3), (3, 3))
assert game.play((4, 4), (3, 3))
assert game.board.at((4, 4)) is None
assert game.board.at((3, 3)) == Pawn(Color.WHITE)

pin = ChessGame(Board(("k...r...", "........", "........", "........",
                       "........", "........", "....R...", "....K...")))
assert not pin.play((6, 4), (6, 5))
assert pin.board.at((6, 4)) == Rook(Color.WHITE) and pin.turn is Color.WHITE

pawn_attack = ChessGame(Board(("k.......", "........", ".....p..", "........",
                               "....K...", "........", "........", "........")))
assert not pawn_attack.play((4, 4), (3, 4))  # Black attacks the empty square e5.

mate = ChessGame(Board())
for start, end in (((6, 5), (5, 5)), ((1, 4), (3, 4)),
                   ((6, 6), (4, 6)), ((0, 3), (4, 7))):
    assert mate.play(start, end)
assert mate.turn is Color.WHITE and mate.status() == "checkmate"
assert not mate.play((6, 0), (5, 0))

stalemate = ChessGame(Board(("k.......", "..Q.....", "..K.....", "........",
                             "........", "........", "........", "........")), Color.BLACK)
assert stalemate.status() == "stalemate"
```

### Trade-Offs and Interview Follow-Ups

- The move generator checks candidate destinations on a fixed-size board and reuses the same validation as `play`. Generating pseudo-legal destinations directly scales better for analysis. A board copy has simple failure semantics. Apply-and-undo keeps allocation down, but it must restore captured pieces, position metadata, and any cached king squares or attack data.
- Castling requires rights for the king and rooks, an empty path, and checking the king's start, transit, and destination squares. En passant is tied to the immediately preceding move and removes a pawn from a square other than the destination. Promotion requires the player to choose the replacement. Model these as moves with explicit effects and let tentative validation apply all effects before testing check. [FIDE Laws of Chess, article 3](https://handbook.fide.com/chapter/E012023)
- Track turn, castling rights, en passant rights, and move history as part of position identity for draw rules and replay. Add clock state and notation at the match and UI boundaries. An interviewer may ask for one tricky rule. Show how it crosses the piece, board, and game boundaries before writing the mechanics.
