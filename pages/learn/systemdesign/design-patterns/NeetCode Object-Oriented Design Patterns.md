---
author: NeetCode
tags: [learn/code]
type: course
status: in-progress
difficulty: intermediate
rating:
completed:
url: https://neetcode.io/courses/design-patterns/0
created: 2026-12-05
---

# Introduction

A **design pattern** describes a reusable way to organize a solution to a recurring software design problem. It records which parts collaborate, what each part owns, and what trade-offs the design introduces. The implementations in this course are examples to adapt to your language and constraints. A pattern name gives people a shared vocabulary for code review, design discussions, and interviews. Calling a method a factory method, for example, suggests where to look for the object creation decision. [NeetCode Intro lesson and written notes](https://neetcode.io/courses/design-patterns/0)

## The Four Pillars of Object-Oriented Programming

The course assumes familiarity with object-oriented programming and at least one of Python, Java, JavaScript, or C++. The four pillars are often remembered as **A-P-I-E**. Each describes a different property of an object-oriented design.

| Pillar | Meaning | Example from these notes |
| --- | --- | --- |
| Abstraction | Expose the operations the caller needs and hide the steps that implement them. The interface makes a complex operation easier to reason about. | Ordering a burger asks for a menu item. The store decides how the burger is constructed. |
| Polymorphism | The same call works with interchangeable implementations of a common contract. Each object can respond differently. | A cheese store and a vegan store both implement `create_burger()`. The same ordering workflow can call either one. |
| Inheritance | A derived class can reuse or extend behavior from a base class and override the methods that vary. | A concrete burger store inherits the common ordering workflow and supplies its creation step. |
| Encapsulation | Put state and the operations that govern it behind a boundary. Callers use those operations so the object can uphold its rules. | The printer service changes its print mode through a method and coordinates access to its shared state. |

These are the building materials in the course's architecture analogy. A pattern is closer to a blueprint for arranging those materials in a particular situation. Design principles such as SOLID help evaluate where responsibilities and dependencies belong. For example, the **single-responsibility principle** asks which changes would force a class to change. The **open/closed principle** favors extension through a stable contract. The **dependency inversion principle** makes high-level policy and low-level implementations meet at an abstraction. Established patterns spare teams from redesigning familiar collaborations and can improve maintainability when the collaboration fits the problem. [NeetCode Object-Oriented Design Interview course](https://neetcode.io/courses/ood-interview)

## SOLID Principles

The patterns in this course keep returning to five principles. Each one is a question to ask of a class, and a pattern is often the answer when the honest answer is no. Robert C. Martin collected them, and the acronym comes from their initials. [Robert C. Martin on the principles of object-oriented design](http://butunclebob.com/ArticleS.UncleBob.PrinciplesOfOod)

| Principle | Ask of the class | A sign it is broken | Where this course applies it |
| --- | --- | --- | --- |
| **Single responsibility** | Is there one reason, one group of people, that would make it change? | An order class that prices, saves, and prints itself changes for three teams | Singleton's limitation: a print service that also polices its own instance count |
| **Open/closed** | Can a new variant arrive as new code, without editing code that already works? | Every new option adds another `elif` to the same method | Decorator's add-ons, Strategy's door behaviors, Factory Method's stores |
| **Liskov substitution** | Can every subtype stand in wherever its base type is expected without surprising the caller? | A subclass that raises on a method the base type promised, or a `Square` whose `set_width()` also changes its height | `NonLocking` accepts `lock()` calls safely instead of raising |
| **Interface segregation** | Does each client depend only on the operations it calls? | A remote that only picks modes must depend on every device setter | Facade's small remote contract and Decorator's focused component interface |
| **Dependency inversion** | Do high-level policy and low-level detail meet at an abstraction? | Business logic constructs a concrete database client itself | `serve_order()` accepts any `BurgerStore`, and `write_log()` accepts any `MessageLogger` |

**Trace the Liskov example.** Code that receives a `Rectangle` may set the width to 4 and the height to 5 and expect an area of 20. A `Square` subclass that keeps its sides equal returns 25, so a caller written for rectangles breaks when handed a square. The geometry is correct, and the substitution is what fails. Model them as separate shapes with a common `area()` contract instead.

## Reading UML Class Diagrams

Every lesson below has a class diagram. A box lists the class name, then its fields, then its methods. `+` marks a public member, `-` a private one, and `#` a protected one. A label such as `<<interface>>` or `<<abstract>>` above the name marks a contract that cannot be instantiated on its own. The lines between boxes carry most of the meaning.

```mermaid
classDiagram
    class Beverage {
        <<abstract>>
        +cost() Decimal
    }
    class Openable {
        <<interface>>
        +open() str
    }
    Beverage <|-- LightRoast : is a
    Openable <|.. Sliding : implements
    LoggerAdapter --> XMLLogger : holds
    Door o-- Openable : has a, shared
    PresetMealBuilder *-- MealBuilder : owns
    BurgerStore ..> Burger : creates
```

| Relationship | Drawn as | Read it as | Example from this course |
| --- | --- | --- | --- |
| **Inheritance** | Solid line, hollow triangle at the parent | *is a* | `LightRoast` is a `Beverage` |
| **Realization** | Dashed line, hollow triangle at the interface | *implements* | `Sliding` implements `Openable` |
| **Association** | Solid line with an open arrowhead | *holds a reference to* | `LoggerAdapter` keeps the `XMLLogger` it was given |
| **Aggregation** | Solid line, hollow diamond at the whole | *has a*, and the part can outlive the whole or be shared | A `Door` has an `Openable` that other doors may share |
| **Composition** | Solid line, filled diamond at the whole | *owns*, and the part is created and discarded with the whole | `PresetMealBuilder` creates and keeps its own `MealBuilder` |
| **Dependency** | Dashed line with an open arrowhead | *uses for a moment* | `BurgerStore` creates a `Burger` and hands it back |

Numbers at either end of a line give the **multiplicity**, such as `1` to `*` for one store with many subscribers. In an interview, inheritance, composition or aggregation, and plain association carry most of the meaning. Draw those carefully, label each line with a verb, and skip the rest unless it helps. [OMG UML specification](https://www.omg.org/spec/UML/2.5.1/PDF)

## Course Map and Practice

| Family | Design question | Lessons in the course menu | Added in the last module |
| --- | --- | --- | --- |
| Creational | How should the application create or obtain objects? | Factory Method, Singleton, Builder, Prototype | Abstract Factory |
| Structural | How should objects or classes fit together? | Adapter, Decorator, Facade | Composite, Proxy |
| Behavioral | How should objects coordinate and divide behavior? | Strategy, Observer, State | Command, Template Method, Iterator, Chain of Responsibility |

The Intro video says eight patterns and the cover and written overview each show eight. The live course menu adds **Prototype** and **State**, bringing the roster to ten pattern lessons plus the Intro. [NeetCode course menu and Intro overview](https://neetcode.io/courses/design-patterns/0) The last module, [[#More Patterns for Interviews]], goes beyond the course with seven more patterns that interviews often reach for, a summary of the remaining Gang of Four patterns, and a table for choosing among all of them.

Lessons start with a concrete problem and simpler candidates, then explain where the pattern helps. Generic and scenario-specific UML show the roles and their relationships. The written material develops the implementation, limitations, applications, and design principles, and the videos give a shorter walkthrough. The practice sandboxes use short coding prompts, starter code, and runnable tests. The Intro shows Adapter as an example, where the learner finishes the adapter class. The instructor usually demonstrates the implementation in Java, citing the explicit object-oriented syntax as a teaching preference. These notes use Python for the worked examples. [NeetCode Intro and practice format](https://neetcode.io/courses/design-patterns/0)

# Factory Method

**Factory Method** gives a creator an operation for obtaining a product and lets subclasses choose the concrete product. The creator can run a stable workflow around that creation step. In the burger example, every store prepares, cooks, and serves what it makes, while each concrete store owns the part of the menu it can produce. [NeetCode Factory Method lesson and written notes](https://neetcode.io/courses/design-patterns/1)

## Motivation and the Simple Factory

When a customer orders at a restaurant, they name a dish or a numbered combo. A waiter or cashier relays the order, the kitchen handles the ingredients and cooking, and a combo can bundle a main, drink, and side. The ordering interface stays simple even though preparing what was ordered can require several objects and configuration steps. This matters in code when one constructor needs other freshly constructed objects in addition to simple values, such as a flag or a quantity.

| Approach | What happens | What changes for a new burger |
| --- | --- | --- |
| Client constructs directly | Each caller selects cheese, deluxe cheese, or vegan in its own conditional and invokes the corresponding constructor. It can use the result through `Burger`, while its creation logic still names each concrete class. | Edit every copy of the decision. A class that also takes orders, makes drinks and sides, or cooks can accumulate unrelated reasons to change. |
| Simple factory | Callers share one `create_burger(item)` function or class method. Its conditional or lookup table selects and constructs the burger. | Edit one selector. Callers still supply a menu key, and the selector depends on the concrete products it returns. This can be a good fit for a small, stable menu. |
| Factory Method | A store workflow calls a creation hook. Each concrete store implements the hook for the menu it supports. A client can receive the chosen store through the common interface. | Add a product and store for a new menu with the same contract. A new item inside an existing store may still require updating that store's menu. |

The simple factory isolates the variable part of creation and removes duplicated branches. Its selection logic still needs revisiting when the supported variants change. Compare the order with each member, as in `if item is MenuItem.CHEESE`. A condition that only names the member, `if MenuItem.CHEESE:`, tests the member itself, which is always truthy, so the first branch would run for every order. The example raises `ValueError` for an unsupported order because the store promises a `Burger` and immediately calls methods on it. Returning `None` instead would need explicit handling before preparation. [Python enum reference](https://docs.python.org/3/library/enum.html) · [Python built-in exceptions](https://docs.python.org/3/library/exceptions.html#ValueError)

## Roles, UML, and Order Flow

| Generic UML role | Restaurant role | Responsibility |
| --- | --- | --- |
| Product | `Burger` | Defines what the workflow can do. Carries a name, bread, sauce, and toppings and exposes preparation, cooking, serving, and the name. |
| Concrete Product | `CheeseBurger`, `DeluxeCheeseBurger`, `VeganBurger`, `DeluxeVeganBurger` | Supplies a specific recipe and its behavior. All are substitutable as `Burger` objects. |
| Creator | `BurgerStore` | Declares the factory method `create_burger()` and provides a common operation, `order_burger()`. The creator depends on the product contract. |
| Concrete Creator | `CheeseBurgerStore` and `VeganBurgerStore` | Overrides `create_burger()` and selects a product from its own menu. Each store in the article covers a regular and deluxe burger. |

```mermaid
classDiagram
    class BurgerStore {
        <<abstract>>
        +create_burger(item) Burger
        +order_burger(item) Burger
    }
    class Burger {
        <<abstract>>
        +str name
        +prepare() str
        +cook() str
        +serve() str
    }
    BurgerStore <|-- CheeseBurgerStore
    BurgerStore <|-- VeganBurgerStore
    BurgerStore ..> Burger : uses
    Burger <|-- CheeseBurger
    Burger <|-- VeganBurger
    CheeseBurger <|-- DeluxeCheeseBurger
    VeganBurger <|-- DeluxeVeganBurger
    CheeseBurgerStore ..> CheeseBurger : creates
    VeganBurgerStore ..> VeganBurger : creates
```

Each concrete store extends the abstract creator, and each burger extends `Burger`. The creator depends only on the product contract, while `order_burger()` lives on the abstract store and is the same for every store. To run an order, **choose a store → call `order_burger(item)` → dispatch to the store's `create_burger(item)` → prepare → cook → serve → return the `Burger`**. The conceptual factory method can take no arguments when a creator always makes one item. Here it accepts an order key so a store can offer two variants.

```mermaid
sequenceDiagram
    participant C as Client
    participant S as CheeseBurgerStore
    participant B as CheeseBurger
    C->>S: order_burger(CHEESE)
    S->>S: create_burger(CHEESE), the subclass's hook
    S->>B: CheeseBurger()
    S->>B: prepare(), cook(), serve()
    S-->>C: the Burger
```

A creator hook may be abstract, or it may supply a default and allow overriding. Use a base class when the creators share state or workflow. A contract alone suffices when only the operation needs to be standardized. Python's `ABC` and `@abstractmethod` make missing implementations visible when a class is instantiated. A leading underscore marks an internal attribute by convention. Type hints describe the contract for readers and type checkers, with runtime behavior still determined by the implementation. [Python abstract base classes](https://docs.python.org/3/library/abc.html#abc.abstractmethod) · [Python on non-public attributes](https://docs.python.org/3/tutorial/classes.html#private-variables) · [Python type hints](https://docs.python.org/3/library/typing.html)

## Python Walkthrough

The simple factory in this example is a standalone function using the same menu keys and product classes as the stores. It does only the selection and construction. The concrete stores move selection into the appropriate subclass, and the base store handles the shared ordering steps. The first assertion exercises the simple factory, and the final two exercise the same workflow with different stores.

```python
from abc import ABC, abstractmethod
from dataclasses import dataclass
from enum import Enum, auto


class MenuItem(Enum):
    CHEESE = auto()
    DELUXE_CHEESE = auto()
    VEGAN = auto()
    DELUXE_VEGAN = auto()


@dataclass
class Burger(ABC):
    name: str
    bread: str
    sauce: str
    toppings: tuple[str, ...]

    def get_name(self) -> str:
        return self.name

    def prepare(self) -> str:
        return f"Prepare {self.bread} with {self.sauce} and {', '.join(self.toppings)}"

    @abstractmethod
    def cook(self) -> str:
        raise NotImplementedError

    def serve(self) -> str:
        return f"Serve {self.get_name()}"


class CheeseBurger(Burger):
    def __init__(self, *, deluxe: bool = False):
        name = "Deluxe cheeseburger" if deluxe else "Cheeseburger"
        toppings = ("cheddar", "lettuce", "pickles") if deluxe else ("cheddar",)
        super().__init__(name, "sesame bun", "burger sauce", toppings)

    def cook(self) -> str:
        return "Grill the patty and melt the cheddar"


class DeluxeCheeseBurger(CheeseBurger):
    def __init__(self):
        super().__init__(deluxe=True)


class VeganBurger(Burger):
    def __init__(self, *, deluxe: bool = False):
        name = "Deluxe vegan burger" if deluxe else "Vegan burger"
        toppings = ("lettuce", "tomato", "avocado") if deluxe else ("lettuce",)
        super().__init__(name, "whole-grain bun", "vegan mayo", toppings)

    def cook(self) -> str:
        return "Grill the plant-based patty"


class DeluxeVeganBurger(VeganBurger):
    def __init__(self):
        super().__init__(deluxe=True)


def create_simple_burger(item: MenuItem) -> Burger:
    menu = {
        MenuItem.CHEESE: CheeseBurger,
        MenuItem.DELUXE_CHEESE: DeluxeCheeseBurger,
        MenuItem.VEGAN: VeganBurger,
        MenuItem.DELUXE_VEGAN: DeluxeVeganBurger,
    }
    recipe = menu.get(item)
    if recipe is None:
        raise ValueError(f"Unknown burger: {item!r}")
    return recipe()


class BurgerStore(ABC):
    @abstractmethod
    def create_burger(self, item: MenuItem) -> Burger:
        raise NotImplementedError

    def order_burger(self, item: MenuItem) -> Burger:
        burger = self.create_burger(item)
        print(f"Making a {burger.get_name()}")
        print(burger.prepare())
        print(burger.cook())
        print(burger.serve())
        return burger


class CheeseBurgerStore(BurgerStore):
    def create_burger(self, item: MenuItem) -> Burger:
        if item is MenuItem.CHEESE:
            return CheeseBurger()
        if item is MenuItem.DELUXE_CHEESE:
            return DeluxeCheeseBurger()
        raise ValueError(f"Not on the cheese menu: {item!r}")


class VeganBurgerStore(BurgerStore):
    def create_burger(self, item: MenuItem) -> Burger:
        if item is MenuItem.VEGAN:
            return VeganBurger()
        if item is MenuItem.DELUXE_VEGAN:
            return DeluxeVeganBurger()
        raise ValueError(f"Not on the vegan menu: {item!r}")


def serve_order(store: BurgerStore, item: MenuItem) -> Burger:
    return store.order_burger(item)


assert isinstance(create_simple_burger(MenuItem.CHEESE), CheeseBurger)
ethans_burger = serve_order(CheeseBurgerStore(), MenuItem.CHEESE)
vegan_order = serve_order(VeganBurgerStore(), MenuItem.DELUXE_VEGAN)
assert ethans_burger.get_name() == "Cheeseburger"
assert vegan_order.get_name() == "Deluxe vegan burger"
```

`serve_order()` receives a `BurgerStore` from caller-side wiring. For a rotating menu, that wiring could pick the store based on the day of the week. Injecting the store is one way to put **dependency inversion** into practice. The application workflow and concrete stores both work through stable abstractions. The selection code can still know concrete classes and item identifiers. If the order carries no item choice, a zero-argument factory hook places the whole choice inside the store. Returning `Burger` in the shared contract lets the workflow use a cheeseburger or a vegan burger through the same operations.

## Boundaries and Applications

- **Class count and migration cost.** Extra product and creator types pay for themselves when workflows have stable hooks and variants evolve separately. Jet models with largely identical construction can make a subclass-per-model design cumbersome. Moving away from a factory hierarchy later can touch every extension and the code that wires its stores together.
- **UI libraries.** The library exposes a component contract, and platform-specific creators produce components with the local look and behavior. The rest of the UI works against those contracts. A new platform can supply another creator without rewriting the consumer code.
- **Database connection pooling.** Give the pool a creator for the target database. The creator opens a connection that honors the connection contract. The pool still owns reuse, tracking, and lifecycle policy.
- **Abstract Factory.** Factory Method supplies a product through an overridable operation, such as a button. Abstract Factory provides operations for a compatible family, such as matching buttons, menus, and scroll bars or the separate components of a combo. A family factory can be implemented with factory methods. An abstract declaration of `create_burger()` alone still describes the Factory Method. [Gang of Four excerpt on Abstract Factory](https://www.informit.com/articles/article.aspx?p=1398599)

In the [Factory Method practice sandbox](https://neetcode.io/problems/factory/question), implement the creation hook and trace one order through the abstract store. Try a second store and an unsupported key to check where the menu decision and error handling live. The lesson also points to a solution walkthrough.

# Singleton

A **Singleton** controls access to a class so callers within the intended scope share at most one instance. The usual design gives callers a common access point. Lazy initialization allows the count to be zero until the first request. The lesson's printer service uses the shared instance to hold the printer's mode and coordinate work. [NeetCode Singleton lesson and written notes](https://neetcode.io/courses/design-patterns/2)

## Why the Printer Needs One Owner

Imagine an office with a single high-performance printer. People need a first-in, first-out queue, visibility into whether the device is online, offline, or out of paper, and a consistent view of the active print mode. If each consumer constructs its own print service, every instance can hold a separate queue and cached settings. For example, Jim in accounting switches the physical printer to grayscale and his service records the change. Dwight in sales still sees color in his service and expects a color print. Independent service objects may also open duplicate connections or issue competing commands to the device.

An authoritative service can accept jobs in order, expose the same queue and status to all callers, and own updates to settings. A language-level Singleton shares an object inside an interpreter. Office computers and separate server processes still have separate memory. To coordinate across them, all clients send requests to the same print service or another shared authority. CUPS, for instance, provides a scheduler that implements the Internet Printing Protocol. [Python multiprocessing and process boundaries](https://docs.python.org/3/library/multiprocessing.html#contexts-and-start-methods) · [OpenPrinting CUPS scheduler](https://openprinting.github.io/cups/doc/man-cupsd.html)

## Classic Implementation and UML

| UML member | Purpose |
| --- | --- |
| Private static `uniqueInstance` of the Singleton's own type | Holds the one instance in a class-level slot. The lazy version starts empty. The slot holds a reference, so this self-reference entails no recursive construction. |
| Private constructor | Restricts ordinary construction to the class that owns the slot in languages with private constructors. |
| Public static `getInstance()` | Callers invoke it on the class. A first call constructs and stores the instance, and later calls return that same reference. |
| Printer methods | Clients obtain the service first, then query status or change mode through instance methods. The printer UML shows two clients accessing the same class-level instance. |

```mermaid
classDiagram
    class PrinterService {
        -PrinterService _instance
        -Lock _creation_lock
        -str _mode
        -deque _jobs
        +get_instance() PrinterService
        +set_mode(mode)
        +get_mode() str
        +submit(document)
        +take_next_job() str
    }
    PrinterService --> PrinterService : _instance, the only one
    Accounting ..> PrinterService : get_instance()
    Sales ..> PrinterService : get_instance()
```

Both clients reach the service through the class, and the class holds a reference to its one instance. `_instance` and `get_instance()` belong to the class rather than to an instance, which Java marks as `static` and Python as a class attribute and a `classmethod`. In the lazy flow, **client asks → check slot → initialize if empty → return stored instance**. If no code asks, the object costs no initialization work and occupies no instance storage. If construction opens a database connection or loads configuration, deferral can shorten startup, but the first actual caller pays that setup cost. This is the lesson's connection to YAGNI, or postponing work until there's a need for it.

## Concurrency and the Python Version

Two threads can both see an empty slot before either stores an instance. A lock around the check, initialization, and publication makes that sequence exclusive. The video uses double-checked locking in Java, with an outer check, a second check inside the synchronized block, and a volatile instance reference for safe publication. The Python version keeps the check inside a single `threading.Lock`. Guarding construction alone leaves later state changes as a separate concurrency problem. Use a state lock or another coordination scheme for the operations that share mutable state. [Java Language Specification on happens-before rules](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.4.5) · [Python lock objects](https://docs.python.org/3/library/threading.html#lock-objects)

```mermaid
sequenceDiagram
    participant T1 as Thread 1
    participant P as PrinterService class
    participant T2 as Thread 2
    T1->>P: PrinterService()
    Note over P: Take the lock. Slot empty, so create and store
    T2->>P: get_instance()
    Note over P: Thread 2 waits for the lock
    P-->>T1: The new instance
    Note over P: Thread 2 takes the lock. Slot filled
    P-->>T2: The same instance
```

Without the lock, both threads could find the slot empty, each construct a service, and leave the two of them holding different objects and different print queues.

In Python, calling the class runs `__new__()`. That method allocates the object on the first call and returns the cached object thereafter. Python can still invoke `__init__()` on each ordinary construction call when `__new__()` returns an instance of the class. A normal initializer that assigns the default mode would reset the shared state. The example initializes the new object's fields under the creation lock before publishing it. `get_instance()` offers the explicit access point from the generic diagram, and a direct `PrinterService()` call follows the same Python allocation path. The example is scoped to one concrete service class. A subclass hierarchy needs an explicit choice about whether the classes share an instance. Python's underscores convey intended visibility. [Python data model on object construction](https://docs.python.org/3/reference/datamodel.html#object.__new__) · [Python on non-public attributes](https://docs.python.org/3/tutorial/classes.html#private-variables)

```python
from __future__ import annotations

from collections import deque
from threading import Lock


class PrinterService:
    _instance: PrinterService | None = None
    _creation_lock = Lock()

    def __new__(cls) -> PrinterService:
        with cls._creation_lock:
            if cls._instance is None:
                service = super().__new__(cls)
                service._state_lock = Lock()
                service._mode = "Grayscale"
                service._status = "Online"
                service._jobs: deque[str] = deque()
                cls._instance = service
            return cls._instance

    @classmethod
    def get_instance(cls) -> PrinterService:
        return cls()

    def set_mode(self, mode: str) -> None:
        with self._state_lock:
            self._mode = mode

    def get_mode(self) -> str:
        with self._state_lock:
            return self._mode

    def get_printer_status(self) -> str:
        with self._state_lock:
            return self._status

    def submit(self, document: str) -> None:
        with self._state_lock:
            self._jobs.append(document)

    def take_next_job(self) -> str | None:
        with self._state_lock:
            return self._jobs.popleft() if self._jobs else None


worker_one = PrinterService.get_instance()
worker_two = PrinterService()
assert worker_one is worker_two

worker_one.set_mode("Color")
assert worker_two.get_mode() == "Color"
worker_two.set_mode("Grayscale")
assert worker_one.get_mode() == worker_two.get_mode() == "Grayscale"
assert worker_two.get_printer_status() == "Online"

worker_two.submit("First document")
worker_one.submit("Second document")
assert worker_one.take_next_job() == "First document"
assert worker_two.take_next_job() == "Second document"
assert worker_two.take_next_job() is None
```

The two clients in the demonstration observe the latest committed mode and take jobs from the same queue. Across concurrent submissions, FIFO refers to the order the service enqueues jobs under the lock. A real print worker would also own device I/O and update device status. Thinking about that ownership matters more than making every class call discover the service globally.

## Limitations and Applications

- **Single responsibility and rigidity.** The class has two reasons to change, its service behavior and its instance policy. If the office adds a second printer, callers tied to a globally accessible Singleton will have to change how they select a printer. Constructing one ordinary service in application setup and passing it explicitly to callers can preserve one shared instance while keeping multi-printer support possible.
- **Global mutable state.** Any part of the application with access can change the mode. This makes dependencies, the order of updates, and the source of a bad update hard to trace. A lock prevents simultaneous conflicting operations inside its scope. Two valid writes can still happen in an unexpected business order. Unit tests can leak state into one another when they reuse the same instance.
- **Configuration.** One shared manager can load settings from a file, database, or service and provide a common view. Loading once is a policy of the manager. It can also expose an intentional reload.
- **Connection pooling.** A shared pool can reuse expensive connections centrally. The pool may contain many connections and an application may need separate pools for different endpoints or credentials.
- **Logging.** Common configuration can coordinate levels, formats, destinations, and resources such as file handles. Python's `logging.getLogger(name)` reuses an instance **per name**, so several named loggers can coexist. Handlers and propagation determine delivery and can produce duplicates if wired twice. [Python logging reference](https://docs.python.org/3/library/logging.html#logging.getLogger)
- **Hardware access.** A central service can serialize printer or device commands and expose one view of the hardware state. It needs a queue or equivalent coordination for conflicting operations.
- **Redux.** The video points to Redux as an example of shared state. Redux recommends a single store for a typical application and allows several stores. The resemblance is architectural, since Redux itself leaves the count to the application. [Redux Store Setup FAQ](https://redux.js.org/faq/store-setup#can-or-should-i-create-multiple-stores-can-i-import-my-store-directly-and-use-it-in-components-myself)

Memory and allocation savings depend on how expensive the avoided instances would be. Long-lived shared state also stays reachable across calls. In the [Singleton practice sandbox](https://neetcode.io/problems/singleton/question), obtain the service twice, check identity with `is`, then update through one reference and read through the other. The lesson points to a separate solution walkthrough.

# Builder

**Builder** gives a caller named construction steps for assembling an object, then returns the completed product through an operation such as `build()`. It separates the assembly process from the way the product stores or represents its parts. A sequence of steps can be reused with different builders, or a caller can assemble a configuration directly. [NeetCode Builder lesson and written notes](https://neetcode.io/courses/design-patterns/3)

## Motivation and the Meal Example

A restaurant meal can have a starter, a main course, a dessert, and a drink. Think of a constructor call with nachos, pasta, ice cream, and a margarita. A positional call gets harder to read as components grow, and nullable placeholders make it harder to see which choices were intentional. Adding a required positional parameter can force changes at every call site. A defaulted keyword argument can preserve existing Python calls, and for a meal that only stores a few values, a keyword-only constructor can be enough. Builder helps when construction has optional steps, ordering constraints, presets, intermediate state, or meaningful validation. [Python data classes and keyword-only fields](https://docs.python.org/3/library/dataclasses.html#dataclasses.dataclass)

A factory method is useful for choosing among recognizable product variants. Meal components vary independently, so subclassing every combination is expensive. With five drinks, five mains, and five desserts, requiring one of each already produces `5 × 5 × 5 = 125` combinations. Making a category optional adds a choice for omission. A builder lets callers start empty, add the parts they want, and ask for the meal at the end. Adding an optional construction step can leave current callers alone when defaults preserve the original behavior.

## Roles and UML

| Role | What it owns |
| --- | --- |
| Product | The completed meal and its representation. |
| Builder interface | The part-building operations that these clients or directors need. Its methods can take explicit ingredients or have no parameters when recipes supply defaults. |
| Concrete Builder | The recipe or assembly logic and any intermediate state. It commonly exposes `build()` or `get_result()`. |
| Director | An optional object that calls the builder's steps in a repeatable sequence. It can accept a builder through the shared contract so a client can swap implementations. |
| Client | Chooses a builder and recipe. It can call each step itself or let the director run them. It retrieves the result when construction is complete. |

The generic UML shows the director holding a builder reference, different concrete builders implementing the same steps, and the concrete builder producing the product. The diagram puts `get_result()` on each concrete builder. A shared builder interface can also declare `build()` when every implementation returns the same kind of result. In a general implementation, two builders can share an assembly protocol while returning different representations, so it can make sense to keep result retrieval specific to each builder.

The restaurant UML shows `VeganMealBuilder` and `HealthyMealBuilder` behind the same set of parameterless `add_*()` calls. It shows a director running known recipes and concrete builders holding meal state. These calls return no value. After invoking the steps in sequence, the client calls `build()` to get the `Meal`. The diagram below draws the Python design that follows, which combines both of the lesson's variations.

```mermaid
classDiagram
    class MealSteps {
        <<interface>>
        +add_starter(starter)
        +add_main_course(main)
        +add_dessert(dessert)
        +add_drink(drink)
    }
    class MealBuilder {
        +build() Meal
    }
    class Director {
        +construct_vegan_meal(builder)
        +construct_kids_meal(builder)
        +construct_low_carb_meal(builder)
    }
    class PresetMealBuilder {
        +Meal recipe
        +add_starter()
        +add_main_course()
        +add_dessert()
        +add_drink()
        +build() Meal
    }
    class Meal {
        +str starter
        +str main
        +str dessert
        +str drink
    }
    Director ..> MealSteps : runs the steps
    MealSteps <|.. MealBuilder
    MealBuilder ..> Meal : builds
    PresetMealBuilder *-- MealBuilder : assembles with
    PresetMealBuilder <|-- VeganMealBuilder
    PresetMealBuilder <|-- HealthyMealBuilder
```

## Two Variations in the Lesson

1. **Preset builders in the video and UML.** The healthy builder's main is grilled chicken. The vegan builder's main is vegetable stir-fry. Both default starters are salad. Calling the step means you want the builder's default item, and skipping the step omits that component. To make just a starter and drink, call those two operations and then `build()`. A new concrete builder makes sense when it provides a distinct recipe or assembly process.
2. **Parameterized builder in the written Python material.** One `MealBuilder` accepts a value in each step so the caller can also choose the particular ingredient. The article models the allowed values as enums. A director can call the same methods in a known order for vegan, kids', and low-carb meals. The example below uses strings for the menu values and an argument-based builder for both director recipes and custom orders.

| Component | Example menu choices from the article |
| --- | --- |
| Starter | Salad, soup, bruschetta, veggie sticks, chicken wings |
| Main | Grilled chicken, pasta, vegetable stir-fry, fish, pizza |
| Dessert | Fruit salad, ice cream, chocolate cake, vegan pudding, cheesecake |
| Drink | Water, vegan shake, soda, fruit juice |

| Director recipe | Starter | Main | Dessert | Drink |
| --- | --- | --- | --- | --- |
| Vegan | Salad | Vegetable stir-fry | Vegan pudding | Vegan shake |
| Kids' | Veggie sticks | Pizza | Ice cream | Fruit juice |
| Low-carb | Salad | Grilled chicken | Fruit salad | Water |

`Meal` is a frozen data class. Its generated constructor takes the four components as keywords, callers read attributes such as `meal.starter`, and a built meal cannot change. Updating the builder later leaves an already built meal intact. The course's written fragments mix two shapes here, a constructor without component parameters called with four values, and getters on a class that exposes properties, so follow the version below. [Python data classes](https://docs.python.org/3/library/dataclasses.html#dataclasses.dataclass) · [Python property documentation](https://docs.python.org/3/library/functions.html#property)

## Python Walkthrough

```python
from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True, kw_only=True)
class Meal:
    starter: str | None = None
    main: str | None = None
    dessert: str | None = None
    drink: str | None = None


class MealSteps(Protocol):
    def add_starter(self, starter: str | None) -> None: ...
    def add_main_course(self, main: str | None) -> None: ...
    def add_dessert(self, dessert: str | None) -> None: ...
    def add_drink(self, drink: str | None) -> None: ...


class MealBuilder:
    def __init__(self):
        self._starter: str | None = None
        self._main: str | None = None
        self._dessert: str | None = None
        self._drink: str | None = None

    def add_starter(self, starter: str | None) -> None:
        self._starter = starter

    def add_main_course(self, main: str | None) -> None:
        self._main = main

    def add_dessert(self, dessert: str | None) -> None:
        self._dessert = dessert

    def add_drink(self, drink: str | None) -> None:
        self._drink = drink

    def build(self) -> Meal:
        return Meal(
            starter=self._starter,
            main=self._main,
            dessert=self._dessert,
            drink=self._drink,
        )


class Director:
    def construct_vegan_meal(self, builder: MealSteps) -> None:
        builder.add_starter("salad")
        builder.add_main_course("vegetable stir-fry")
        builder.add_dessert("vegan pudding")
        builder.add_drink("vegan shake")

    def construct_kids_meal(self, builder: MealSteps) -> None:
        builder.add_starter("veggie sticks")
        builder.add_main_course("pizza")
        builder.add_dessert("ice cream")
        builder.add_drink("fruit juice")

    def construct_low_carb_meal(self, builder: MealSteps) -> None:
        builder.add_starter("salad")
        builder.add_main_course("grilled chicken")
        builder.add_dessert("fruit salad")
        builder.add_drink("water")


class PresetMealBuilder:
    recipe: Meal

    def __init__(self):
        self._parts = MealBuilder()

    def add_starter(self) -> None:
        self._parts.add_starter(self.recipe.starter)

    def add_main_course(self) -> None:
        self._parts.add_main_course(self.recipe.main)

    def add_dessert(self) -> None:
        self._parts.add_dessert(self.recipe.dessert)

    def add_drink(self) -> None:
        self._parts.add_drink(self.recipe.drink)

    def build(self) -> Meal:
        return self._parts.build()


class VeganMealBuilder(PresetMealBuilder):
    recipe = Meal(
        starter="salad", main="vegetable stir-fry",
        dessert="vegan pudding", drink="vegan shake",
    )


class HealthyMealBuilder(PresetMealBuilder):
    recipe = Meal(
        starter="salad", main="grilled chicken", dessert="fruit salad", drink="water",
    )


director = Director()
kids_builder = MealBuilder()
director.construct_kids_meal(kids_builder)
kids_meal = kids_builder.build()
assert kids_meal.starter == "veggie sticks" and kids_meal.main == "pizza"

low_carb_builder = MealBuilder()
director.construct_low_carb_meal(low_carb_builder)
assert low_carb_builder.build().drink == "water"

vegan = VeganMealBuilder()
vegan.add_starter()
vegan.add_drink()
small_meal = vegan.build()
assert small_meal == Meal(starter="salad", drink="vegan shake")
vegan.add_main_course()
assert vegan.build().main == "vegetable stir-fry" and small_meal.main is None

healthy = HealthyMealBuilder()
healthy.add_main_course()
assert healthy.build().main == "grilled chicken"
```

```mermaid
sequenceDiagram
    participant C as Client
    participant D as Director
    participant B as MealBuilder
    C->>B: MealBuilder()
    C->>D: construct_kids_meal(builder)
    D->>B: add_starter("veggie sticks")
    D->>B: add_main_course("pizza")
    D->>B: add_dessert("ice cream")
    D->>B: add_drink("fruit juice")
    C->>B: build()
    B-->>C: Meal, a frozen snapshot
```

The director runs construction through the parameterized step contract. The client calls `build()` to retrieve the meal. The preset builders expose their own shared parameterless API and reuse the same assembly code internally. Both approaches defer product creation until `build()`. A client can also use `MealBuilder` directly to assemble a meal outside the director's predefined recipes.

## Limitations and Applications

- **Incomplete or inconsistent builds.** Omitting steps is useful when parts are optional. If the domain requires a main or disallows certain combinations, enforce those constraints in `build()` or through an API that makes the necessary sequence explicit. The pattern gives you a validation boundary. The product is only as valid as the rules you implement.
- **Builder lifetime.** A reused builder retains previous settings unless it clears them. Use a new builder for an independent order or define a deliberate reset policy. Returning a fresh product prevents further edits to the builder from modifying a prior result. Copy or freeze mutable components if the result needs isolation from them.
- **Costs and structure.** Separate builders encapsulate assembly and can each own one representation. Supporting many representations and recipes can increase the class and testing burden. A single parameterized builder can handle many combinations for one product, as it does in the written example.
- **Comparison with Abstract Factory.** A builder assembles one complex result over a sequence of calls. An abstract factory exposes operations for a related family of products. Family members may be constructed through separate calls to the factory. [Gang of Four excerpt on Abstract Factory](https://www.informit.com/articles/article.aspx?p=1398599)
- **Protocol Buffers.** Structured messages can have nested, optional, and repeated fields, much like an HTTP payload where callers set only some values. The lesson's analogy is with defining and serializing structured data. The generated Java API offers builders for immutable messages. Generated Python messages normally expose field assignment and operations on nested or repeated fields directly. Relative size and speed depend on the schema, data, and implementation. [Protocol Buffers overview](https://protobuf.dev/overview/) · [Java generated builders](https://protobuf.dev/reference/java/java-generated/#builders) · [Python generated message fields](https://protobuf.dev/reference/python/python-generated/#fields)
- **Meal orders and character creation.** Staged assembly models orders with interchangeable components and steps. It can also assemble a role-playing character from choices such as weapons, armor, accessories, and abilities.

In the [Builder practice sandbox](https://neetcode.io/problems/builder/question), implement the assembly steps and the result operation. Try one complete recipe and one valid partial build to check what each step contributes.

# Prototype

**Prototype** creates a new object by asking an existing object to copy itself. The caller works through a cloning contract, and the concrete object decides how to reproduce its state. This is useful when the starting configuration already exists, may include internal state, and would be tedious or expensive for each client to reconstruct. [NeetCode Prototype written lesson](https://neetcode.io/courses/design-patterns/4) · [NeetCode Prototype video](https://www.youtube.com/watch?v=tqYQqSLLmEo)

## Motivation and the Document Example

Duplicating a document by hand is like opening a blank document and manually transferring the text, images, fonts, sizes, styles, layout, and annotations. A builder can arrange those operations. In the article's simplified Python example, the builder gathers chunks of text and joins them. The caller creates the copy by reading out the original's content, feeding it to a second builder, and building again. For a production document, the caller would also have to find and reconstruct every other meaningful component. Repeating those steps for many documents adds complexity and creates opportunities to miss data.

```python
from dataclasses import dataclass


@dataclass(frozen=True)
class TextDocument:
    content: str

    def display(self) -> None:
        print(self.content)


class TextDocumentBuilder:
    def __init__(self):
        self._chunks: list[str] = []

    def add_content(self, text: str):
        self._chunks.append(text)
        return self

    def build(self) -> TextDocument:
        return TextDocument("".join(self._chunks))


original = TextDocumentBuilder().add_content("Hello, world!").build()
rebuilt = TextDocumentBuilder().add_content(original.content).build()
assert rebuilt == original and rebuilt is not original
rebuilt.display()
```

Manual reconstruction also assumes the caller can read and set everything that matters. The video uses an internal integer cost as an example. The class can copy that value into a second instance even when its constructor has no cost parameter and clients have no setter. A creation date presents a related choice. Normal construction computes a new date. A clone representing the same snapshot can preserve the source date by setting that field after allocation inside the cloning method. If the product treats a duplicate as a newly created record, its contract can assign a fresh date or identifier instead.

## Roles and UML

| Generic UML role | Document role | Responsibility |
| --- | --- | --- |
| Prototype | `DocumentPrototype` | Declares `clone()`, or `clone_document()` here. The document contract also declares `display()`. |
| Concrete Prototype | `Document` | Owns content, image references, formatting, and annotations. Implements cloning and operations to display or modify the document. |
| Client | Holds a `DocumentPrototype` reference | Calls the clone operation without naming the concrete constructor or enumerating its fields. |

The template diagram shows that the client holds a prototype through its interface, which can have several concrete implementations. The document UML uses the same relationship and lists `clone_document()`, `display()`, `add_image()`, and `add_annotation()` as document operations. Given another implementation, the same client can request its clone through the same contract. The object creating the copy is also the object supplying its initial state. This groups copy policy with the structure it depends on, particularly when a new field should become part of the copy.

```mermaid
classDiagram
    class DocumentPrototype {
        <<abstract>>
        +clone_document() DocumentPrototype
        +display()
    }
    class Document {
        +str content
        +list images
        +str formatting
        +list annotations
        -date created_on
        +clone_document() Document
        +add_image(image)
        +add_annotation(annotation)
    }
    DocumentPrototype <|-- Document
    Client --> DocumentPrototype : clone_document()
```

The video compares all four patterns. **Factory Method** and **Prototype** both give the caller a short creation request. Factory Method selects a product through the creator, and Prototype starts from a configured instance. **Builder** offers step-by-step control and can build the initial object that later serves as a prototype. **Singleton** reuses the same identity across requests, while Prototype normally returns a new identity each time.

## Aliasing, Shallow Copies, and Deep Copies

| Operation | What is new | Effect of mutating a nested list or dictionary |
| --- | --- | --- |
| Assignment, such as `alias = original` | A name is bound to the same object. | Both names observe the mutation. |
| Shallow copy | The outer object or container. Its contained references are reused. | Appending to a new outer list is independent. Mutating a shared inner object is visible from both copies. |
| Deep copy | A new object graph for the state that should be copied recursively. | Nested mutable data can change independently. Immutable values and deliberately shared references can be reused. |

```mermaid
flowchart TB
    O["image_metadata, the original"] --> D1["dict for cover.png"]
    S["shallow, from .copy()"] --> D1
    D1 --> T1["tags: draft, reviewed"]
    DP["deep, from deepcopy()"] --> D2["its own dict for cover.png"]
    D2 --> T2["its own tags: draft"]
```

The diagram shows the state at the end of the walkthrough below, after the original's tags gain `reviewed`. The shallow copy is a new list, but its only element is the same dictionary, so it sees the change. The deep copy reached its own dictionary and tags list, so it kept `draft` alone.

A new list made from the same elements is a **shallow** copy of that list, even though copying a document's lists this way is often loosely called a deep copy. A Java `ArrayList` created from another collection keeps its element references, and Python's `list(existing)` likewise creates a new container with shared elements. With file names or annotation text stored as immutable strings, copying the list is enough to separate appends and removals. If list elements are editable image metadata or annotation objects, copy those nested objects too when the clones need independent edits. This copies the document's data. Copying path strings alone leaves the files they name unchanged. [Oracle ArrayList constructor](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html) · [Python shallow and deep copies](https://docs.python.org/3/library/copy.html)

## Python Walkthrough

The document constructor copies caller-owned image and annotation lists. `clone_document()` goes through that same path and preserves the source date explicitly. Content and formatting are strings, so they can be safely shared by value. An application that replaces the formatting string with a mutable object should extend its copy policy to that field.

```python
from abc import ABC, abstractmethod
from copy import deepcopy
from datetime import date


class DocumentPrototype(ABC):
    @abstractmethod
    def clone_document(self) -> "DocumentPrototype":
        raise NotImplementedError

    @abstractmethod
    def display(self) -> None:
        raise NotImplementedError


class Document(DocumentPrototype):
    def __init__(
        self, content: str, images: list[str], formatting: str, annotations: list[str],
    ):
        self.content = content
        self.images = deepcopy(images)
        self.formatting = formatting
        self.annotations = deepcopy(annotations)
        self.__created_on = date.today()

    @property
    def created_on(self) -> date:
        return self.__created_on

    def clone_document(self) -> "Document":
        clone = Document(self.content, self.images, self.formatting, self.annotations)
        clone.__created_on = self.__created_on
        return clone

    def add_image(self, image: str) -> None:
        self.images.append(image)

    def add_annotation(self, annotation: str) -> None:
        self.annotations.append(annotation)

    def display(self) -> None:
        print(f"Content: {self.content}")
        print(f"Formatting: {self.formatting}")
        print(f"Images: {self.images}")
        print(f"Annotations: {self.annotations}")


def duplicate(document: DocumentPrototype) -> DocumentPrototype:
    return document.clone_document()


source = Document("Hello, world!", ["cover.png"], "Basic", ["First draft"])
copied = source.clone_document()
source.add_image("diagram.png")
source.add_annotation("Review this section")

assert copied is not source
assert copied.created_on == source.created_on
assert copied.images == ["cover.png"] and copied.images is not source.images
assert copied.annotations == ["First draft"]
assert isinstance(duplicate(source), Document)
source.display()
copied.display()

image_metadata = [{"file": "cover.png", "tags": ["draft"]}]
shallow = image_metadata.copy()
deep = deepcopy(image_metadata)
image_metadata[0]["tags"].append("reviewed")
assert shallow[0]["tags"] == ["draft", "reviewed"]
assert deep[0]["tags"] == ["draft"]
```

The original and clone are both documents. The clone starts with the same content, formatting, images, and annotations. Adding an image and note to the original leaves the clone's lists as they were. The last example mutates a nested list to show behavior that appending to the outer list alone cannot distinguish. Python's double underscore triggers name mangling. The class's own method can still access the corresponding field in another instance. A new document implementation should define how its own state is reproduced. [Python on name mangling](https://docs.python.org/3/tutorial/classes.html#private-variables)

## Limitations and Applications

- **Copy policy and cost.** Decide which values are part of the snapshot, which should be regenerated, and which remain shared. Large nested structures can be expensive to traverse. Python's `deepcopy()` uses a memo to handle repeated references and cycles, and classes can override the operation. Some objects, such as open files and sockets, cannot be copied this way. They need an explicit sharing, reopening, or omission policy. Cloning is especially attractive when capturing or rebuilding the configuration from scratch costs more than copying it. A small object with a cheap constructor may gain little. [Python copy reference](https://docs.python.org/3/library/copy.html#copy.deepcopy)
- **Undo and redo.** Capture snapshots before edits and restore them when moving through history. Mutable data in a saved snapshot needs isolation from later changes. Large document histories may benefit from storing changes or using structural sharing.
- **Design tools and games.** Duplicate a styled diagram object and customize the copy. Clone a configured game collectible and then give the new instance its own position or other instance-specific state.
- **JavaScript's prototype chain.** Prototype-based inheritance is related terminology. `Object.create()` creates an object with the supplied object as its prototype. The result starts with the explicitly supplied own properties and delegates inherited property lookup to the prototype. The design pattern here explicitly creates a copy of selected state. [ECMAScript specification for Object.create](https://tc39.es/ecma262/multipage/fundamental-objects.html#sec-object.create)

In the [Prototype practice sandbox](https://neetcode.io/problems/prototype/question), implement the clone and run the tests. A useful extra check changes a mutable object inside the original and confirms that a clone with an independence guarantee retains the old value.

# Adapter

An **Adapter** lets code written for one contract use an object that exposes a different contract. The client calls the interface it already expects. The adapter translates the call and delegates to an existing object, called the **adaptee**. Its job is compatibility. A USB-A to USB-C adapter illustrates the idea of putting a compatible connection between two ends that cannot plug into each other directly. [NeetCode Adapter video and written lesson](https://neetcode.io/courses/design-patterns/5)

## Motivation and Simpler Approaches

An application already relies on a legacy XML logger with `log()`. Newer code expects the JSON logger interface with `log_message()`. A caller that uses the new method cannot pass the XML logger directly. Both objects log messages, but their method names and expected payloads can differ. During migration the old and new routes may need to coexist. The video also considers external dependencies whose source the application does not control.

| Approach | What the client does | Trade-off |
| --- | --- | --- |
| Call both implementations directly | Select the logger and invoke its specific method, preparing its input at each call site. | Straightforward for one call site. Repeated decisions spread provider knowledge across the application. |
| Merge the implementations | Call a combined logger that chooses the destination and handles each format. | Can be practical if both small implementations are yours and you intend to retire their separate APIs. A full merge can be costly and gives one component logging, conversion, and routing responsibilities. |
| Adapt the XML logger | Call the target method on a wrapper that owns the translation. | The application's business code depends on one interface. The wrapper and the code that supplies it know which legacy implementation is in use. |

Which side to wrap follows from the **callers you are serving**. The lesson adapts XML to the interface of the new code. When migrating an old caller that still expects `log()` to a JSON backend, an adapter could expose `log()` and delegate to that backend instead. Each direction needs its own definition of the request, result, and error behavior.

## Roles, UML, and Call Flow

| UML role | Logging example | Responsibility |
| --- | --- | --- |
| Target | `JsonLogger` with `logMessage(String)` | The contract the client already uses. A native implementation can satisfy it directly. |
| Client | `Main` with a `JsonLogger` reference | Calls the target without choosing or inspecting its concrete implementation during the operation. |
| Adaptee | `XmlLogger` with `log(String)` | Supplies the existing logging behavior through its original interface. |
| Adapter | `LoggerAdapter` | Implements the target and holds an `XmlLogger` passed through its constructor. Translates the target call and delegates. |

The UML shows an association between `Main` and the target interface, a dashed realization arrow from `LoggerAdapter` to that interface, and an association between `LoggerAdapter` and the adaptee. The adapter qualifies as the target and has an adaptee. For one request, **client calls `log_message(payload)` → adapter accepts it → adapter calls `XMLLogger.log(…)` → legacy logger writes the record**. Callers choose which implementation to inject when assembling the application. The diagram uses the Python names from the walkthrough below.

```mermaid
classDiagram
    class MessageLogger {
        <<interface>>
        +log_message(message)
    }
    class LoggerAdapter {
        -XMLLogger _legacy
        +log_message(message)
    }
    class NativeJSONLogger {
        +log_message(message)
    }
    class XMLLogger {
        +log(xml_message)
    }
    Client --> MessageLogger : write_log()
    MessageLogger <|.. LoggerAdapter
    MessageLogger <|.. NativeJSONLogger
    LoggerAdapter --> XMLLogger : adaptee
```

```mermaid
sequenceDiagram
    participant C as write_log()
    participant A as JSONToXMLLoggerAdapter
    participant X as XMLLogger
    C->>A: log_message(JSON text)
    Note over A: Parse the JSON, check its one field, build XML
    A->>X: log(XML text)
    Note over X: Stores the record in its own format
```

The lesson's code passes the original string through unchanged and supplies an XML literal at the call site. That demonstrates **method adaptation**. A target interface named `JSONLogger` and annotated with `str` still needs a documented payload contract. If the caller supplies serialized JSON and the legacy sink requires XML, the adapter has to parse the JSON, map the fields, and serialize XML. Identical method signatures establish only the shape of a call. Substitutability also depends on the meaning of the input and observable behavior. [NeetCode Adapter implementation](https://neetcode.io/courses/design-patterns/5) · [Python JSON decoding](https://docs.python.org/3/library/json.html#json.loads) · [Python XML serialization](https://docs.python.org/3/library/xml.etree.elementtree.html#xml.etree.ElementTree.tostring)

## Python Walkthrough

The shared `MessageLogger` protocol describes the Python call shape. `XMLLogger` is an in-memory stand-in for the legacy sink. The first wrapper passes through preformatted XML exactly as the lesson does. `NativeJSONLogger` demonstrates a second implementation through the same client function. The second wrapper illustrates the stronger contract of accepting serialized JSON with one text field. Its field mapping is specific to the log format. An XML element serializer escapes markup in the message text before the legacy logger receives it. [Python protocols](https://docs.python.org/3/library/typing.html#typing.Protocol) · [Python ElementTree](https://docs.python.org/3/library/xml.etree.elementtree.html)

```python
import json
from typing import Protocol
from xml.etree.ElementTree import Element, fromstring, tostring


class MessageLogger(Protocol):
    def log_message(self, message: str) -> None: ...


class XMLLogger:
    def __init__(self) -> None:
        self.records: list[str] = []

    def log(self, xml_message: str) -> None:
        self.records.append(xml_message)


class NativeJSONLogger:
    def __init__(self) -> None:
        self.records: list[str] = []

    def log_message(self, message: str) -> None:
        self.records.append(json.dumps({"message": message}))


class LoggerAdapter:
    def __init__(self, legacy: XMLLogger) -> None:
        self._legacy = legacy

    def log_message(self, message: str) -> None:
        self._legacy.log(message)


class JSONToXMLLoggerAdapter:
    def __init__(self, legacy: XMLLogger) -> None:
        self._legacy = legacy

    def log_message(self, message: str) -> None:
        record = json.loads(message)
        if not isinstance(record, dict) or set(record) != {"message"}:
            raise ValueError("Expected a JSON object with one message field")
        text = record["message"]
        if not isinstance(text, str):
            raise ValueError("Expected message to be a string")

        element = Element("message")
        element.text = text
        self._legacy.log(tostring(element, encoding="unicode"))


def write_log(logger: MessageLogger, message: str) -> None:
    logger.log_message(message)


legacy = XMLLogger()
markup = "<message>Service ready</message>"
write_log(LoggerAdapter(legacy), markup)
assert legacy.records == [markup]

native = NativeJSONLogger()
write_log(native, "Service ready")
assert json.loads(native.records[0]) == {"message": "Service ready"}

converter = JSONToXMLLoggerAdapter(legacy)
text = "Temperature < 22 & falling"
write_log(converter, json.dumps({"message": text}))
xml = legacy.records[-1]
assert fromstring(xml).tag == "message"
assert fromstring(xml).text == text

for invalid_payload in ("{", "[]", '{"message": 42}'):
    try:
        write_log(converter, invalid_payload)
    except ValueError:
        pass
    else:
        raise AssertionError("Invalid input should fail before logging")

assert len(legacy.records) == 2
print(xml)
```

The first assertion checks that the wrapper preserves the original XML. The conversion example parses the resulting XML and recovers the original text, including `<` and `&`. Passing a malformed payload, an array, or a number in the message field fails before the sink is called. The conversion example assumes text representable in XML. A production boundary needs a policy for unsupported characters, extra fields, provider errors, and the maximum payload size.

## Variations, Limitations, and Applications

- **Object and class adapters.** The lesson uses an object adapter. It accepts an existing logger, so you can inject different compatible instances, including subclasses and test doubles. A class adapter uses inheritance to obtain the adaptee's behavior and expose the target interface. It couples the adapter to that inherited implementation. A function can also do the job when you only need a single callable operation. [Gang of Four on class and object adapters](https://www.informit.com/articles/article.aspx?p=1398600&seqNum=2)
- **Extension and contract stability.** Put the compatibility logic in the wrapper and keep clients on a stable target. This supports single responsibility and the open/closed principle. A new provider can get an adapter without edits to each caller. A new required operation on the target can require edits to every implementation, so treat it as a contract change.
- **Overhead and maintenance.** One extra call is usually small compared with network or disk I/O. Parsing, copying, or converting large messages may dominate a latency-sensitive path. Test representative input and provider failure cases. A change in the legacy interface can be localized to its adapter, but a family of adapters still takes work to maintain.
- **Use cases.** Put a common payment interface in front of providers with different request shapes and errors. Fit a custom widget into a UI framework's expected API. Hide Windows, macOS, and Linux operations behind a common port. Keep a legacy integration usable during a migration by localizing differences in units, formats, or method names.

In the [Adapter practice sandbox](https://neetcode.io/problems/adapter/question), implement the wrapper and trace which method the client calls, which method the adaptee receives, and what is passed between them.

# Decorator

A **Decorator** adds or changes behavior for an individual object by wrapping it in another object with the same component interface. Calls enter the outer wrapper, which can do work before or after delegating to the wrapped component. Since each wrapper is itself a component, clients can compose several features at runtime and continue using one contract. [NeetCode Decorator video and written lesson](https://neetcode.io/courses/design-patterns/6)

## Motivation and Simpler Approaches

A coffee order starts with a roast and can add shots of espresso, cream, or foam. The order needs to preserve its description and total price. Two shots are meaningful. Independent orders may choose different combinations, even when they start from the same base drink.

| Approach | How it works | Where it fits |
| --- | --- | --- |
| One beverage class with flags | Start with a base price, then check fields like `has_milk` and `has_sugar` to add charges. The written first example starts at $1.00 and adds $0.50 and $0.25. | Enough for a tiny menu with fixed, binary choices. A flag cannot express two servings, and adding choices can spread conditions across pricing, descriptions, and order changes. |
| Subclass each combination | Override `cost()` in `BeverageWithMilk`, then extend it in `BeverageWithMilkAndSugar` and call the parent method for the subtotal. | Fits a few stable, named products. Independent options give rise to many classes when every combination needs one, especially when quantities and roasts vary. |
| Compose decorators | Represent a roast and each add-on as a `Beverage`. Each add-on holds one beverage and contributes its own behavior. | Useful when features combine independently and each owns real behavior. A simple quantity-and-price table can suffice when extras are data and the only operation is summation. |

The video relates the combinations problem to Builder. A builder makes one configured result through construction steps. A decorator operates as a beverage after construction, so the wrapper participates on every subsequent call to `cost()` or `description()`. An order builder could assemble the chain if the client needs a step-by-step ordering API.

## Roles, UML, and Nested Calls

| Generic UML role | Beverage role | Responsibility |
| --- | --- | --- |
| Component | Abstract `Beverage` | Declares `cost()` and `description()`. It is the type the client uses and the type stored by each decorator. |
| Concrete Component | `LightRoast` and `DarkRoast` | Supplies the base price and description. Each is a complete beverage and is the innermost object in a decorated order. |
| Decorator | Abstract `BeverageDecorator` | Extends `Beverage` and retains a `Beverage` supplied at construction. |
| Concrete Decorator | `EspressoDecorator`, `CreamDecorator`, and `FoamDecorator` | Extends `BeverageDecorator` and uses the wrapped drink's result to compute its own price and description. |

The generic diagram shows two kinds of relationship. The extensions into `Component` make the base object and wrappers interchangeable through the component type. The hollow diamond at `Decorator` shows the decorator's reference to another component. The beverage UML specializes both relationships. Each roast **is a** beverage. A decorator **is a** beverage and **has a** beverage. Typing the inner reference as `Beverage` keeps all of those combinations available. In Java, assigning one of the concrete objects to a `Beverage` variable uses a widening reference conversion. [NeetCode Decorator diagrams](https://neetcode.io/courses/design-patterns/6) · [Java Language Specification on widening reference conversions](https://docs.oracle.com/javase/specs/jls/se25/html/jls-5.html#jls-5.1.5)

```mermaid
classDiagram
    class Beverage {
        <<abstract>>
        +cost() Decimal
        +description() str
    }
    class BeverageDecorator {
        <<abstract>>
        -Beverage _beverage
    }
    Beverage <|-- LightRoast
    Beverage <|-- DarkRoast
    Beverage <|-- BeverageDecorator
    BeverageDecorator o-- Beverage : wraps
    BeverageDecorator <|-- EspressoDecorator
    BeverageDecorator <|-- CreamDecorator
    BeverageDecorator <|-- FoamDecorator
```

The nested coffee drawing shows foam on the outside, then cream, then espresso, with light roast at the center. A request for the cost goes **foam → cream → espresso → light roast**. The base returns $3.45. Espresso raises it to $3.95, cream to $4.25, and foam to $4.45 as the calls return. `description()` takes the same path and appends each label on the way back. The video's shorter walkthrough starts with light roast, adds cream for $3.75, then foam for $3.95.

```mermaid
sequenceDiagram
    participant C as Client
    participant F as Foam
    participant Cr as Cream
    participant E as Espresso
    participant L as LightRoast
    C->>F: cost()
    F->>Cr: cost()
    Cr->>E: cost()
    E->>L: cost()
    L-->>E: 3.45
    E-->>Cr: 3.45 + 0.50 = 3.95
    Cr-->>F: 3.95 + 0.30 = 4.25
    F-->>C: 4.25 + 0.20 = 4.45
```

Each layer only knows the one beverage inside it. Calls travel inward to the base drink, and each layer adds its own charge as the answer travels back out.

## Python Walkthrough

Both methods delegate to the inner beverage, then add the price or label for the current layer. The base decorator stores the component and leaves the two methods abstract. Explicitly constructing another wrapper adds another serving. Prices use `Decimal` values created from strings so decimal charges are represented exactly. [Python abstract base classes](https://docs.python.org/3/library/abc.html#abc.abstractmethod) · [Python decimal arithmetic](https://docs.python.org/3/library/decimal.html)

```python
from abc import ABC, abstractmethod
from decimal import Decimal


class Beverage(ABC):
    @abstractmethod
    def cost(self) -> Decimal:
        raise NotImplementedError

    @abstractmethod
    def description(self) -> str:
        raise NotImplementedError


class LightRoast(Beverage):
    def cost(self) -> Decimal:
        return Decimal("3.45")

    def description(self) -> str:
        return "Light Roast"


class DarkRoast(Beverage):
    def cost(self) -> Decimal:
        return Decimal("3.45")

    def description(self) -> str:
        return "Dark Roast"


class BeverageDecorator(Beverage):
    def __init__(self, beverage: Beverage) -> None:
        self._beverage = beverage


class EspressoDecorator(BeverageDecorator):
    def cost(self) -> Decimal:
        return self._beverage.cost() + Decimal("0.50")

    def description(self) -> str:
        return f"{self._beverage.description()}, Espresso"


class CreamDecorator(BeverageDecorator):
    def cost(self) -> Decimal:
        return self._beverage.cost() + Decimal("0.30")

    def description(self) -> str:
        return f"{self._beverage.description()}, Cream"


class FoamDecorator(BeverageDecorator):
    def cost(self) -> Decimal:
        return self._beverage.cost() + Decimal("0.20")

    def description(self) -> str:
        return f"{self._beverage.description()}, Foam"


base: Beverage = LightRoast()
with_espresso: Beverage = EspressoDecorator(base)
order: Beverage = FoamDecorator(CreamDecorator(with_espresso))
assert order.description() == "Light Roast, Espresso, Cream, Foam"
assert order.cost() == Decimal("4.45")

double_shot: Beverage = FoamDecorator(EspressoDecorator(with_espresso))
assert double_shot.description() == "Light Roast, Espresso, Espresso, Foam"
assert double_shot.cost() == Decimal("4.65")

assert base.cost() == Decimal("3.45")
assert base.description() == "Light Roast"
assert CreamDecorator(DarkRoast()).cost() == Decimal("3.75")
print(f"{order.description()} costs ${order.cost():.2f}")
```

Both decorated orders can reuse the original light roast and its single-shot wrapper here because the example's wrappers hold references and add values without mutating the objects inside. Keep a reference to an intermediate drink to reuse it without the outer extras. To remove an arbitrary middle layer, rebuild the relevant part of the chain or provide a deliberate composition API. The shared beverage interface alone gives clients two operations and no way to edit the chain.

## Variations, Limitations, and Applications

- **Selective overrides.** A base decorator can forward every component operation by default, allowing each concrete decorator to override just the operations it augments. A broad component interface makes forwarding and maintaining wrappers more expensive. The interface segregation concern is about forcing clients to depend on capabilities they do not need. A small, focused component interface makes it easier for base objects and wrappers to honor the same contract.
- **Order and debugging.** For fixed surcharges, wrapper order changes the description and leaves the sum equal. With a percentage discount, order changes the price. Applying 10% after adding $1.00 to a $4.00 item yields $4.50, and adding the charge after the discount yields $4.60. Each wrapper adds another delegation step. Trace the chain from the outside in when behavior is unexpected, and test combinations where order matters.
- **Extension and inheritance.** Adding whipped cream means adding one decorator with its own pricing and label. The separate responsibility is useful when that behavior changes independently of the roast. The article's diamond sketch has a common base `A`, two subclasses `B` and `C` that both override a method, and `D` inheriting from both. Python resolves that lookup using its method resolution order. Here the single-inheritance hierarchy supplies a common type and explicit delegation supplies the feature combination. [Python method resolution order](https://docs.python.org/3/howto/mro.html)
- **Language decorators.** Python's `@` syntax applies a callable to a function or class at definition time and binds the result. A callable wrapper can use the same idea of extending behavior, and `@abstractmethod` in the example uses that syntax for a different purpose. The beverage design composes object instances through ordinary constructor calls. [Python function definitions](https://docs.python.org/3/reference/compound_stmts.html#function-definitions) · [Python class definitions](https://docs.python.org/3/reference/compound_stmts.html#class-definitions)
- **Use cases.** Point-of-sale code can compose extras and discount policies. A GUI can add borders, scrolling, colors, or font styling to existing components. Web middleware can wrap the next handler to perform authentication, authorization, logging, or error handling around the request and response.

In the [Decorator practice sandbox](https://neetcode.io/problems/decorator/question), implement an add-on through the beverage contract and test a stack that contains the same add-on twice.

# Facade

A **Facade** gives clients a higher-level interface to a subsystem. It exposes the tasks those clients want to accomplish and delegates each task to the underlying operations in the required sequence. The subsystem can span several classes or already have one object that exposes too many low-level operations for a particular client. The article compares it to a hotel concierge who coordinates housekeeping, room service, and other departments on a guest's behalf. [NeetCode Facade video and written lesson](https://neetcode.io/courses/design-patterns/7)

## Motivation and Direct Control

A smart home has controls for lights, temperature, security, and entertainment. With direct control, a movie-night client dims the lights, selects a temperature, sets the security state, and chooses a streaming service. The bookend example is a remote with two buttons for **Movie** and **Focus**. A button represents an intention. The preset belongs in the code that understands how to carry out that intention.

| Approach | What the client knows | Where it fits |
| --- | --- | --- |
| Expose all device controls | Which settings to change, which values form a preset, and which changes have to precede others. The article's direct example exposes four setters on a single `SmartHome` object. | Advanced clients that need each setting or one-off combinations. Repeated presets make each caller dependent on the same sequence and values. |
| Use a facade | The names and promises of higher-level operations such as `set_movie_mode()` and `set_focus_mode()`. | Several callers can share the same preset. A subsystem API or ordering change can be handled behind the facade while keeping its public contract stable. |

Encapsulation here moves knowledge of **how to reach the preset** into one place. The direct setters already form a lower-level public API. They are useful where light level or temperature is itself the desired operation. The interface segregation lesson from Decorator applies here too. A remote that only selects modes needs a small contract and has little reason to depend on every device operation. [NeetCode Decorator on interface segregation](https://neetcode.io/courses/design-patterns/6)

## Roles, UML, and Presets

| UML role | Smart-home example | Responsibility |
| --- | --- | --- |
| Client | Remote, app, or main program | Calls the action for the desired mode. |
| Facade | `SmartHomeFacade` | Retains a `SmartHomeSubSystem` reference and coordinates the public operations. |
| Subsystem | `SmartHomeSubSystem` and, in a fuller system, its devices or services | Stores or applies brightness, temperature, security, and streaming settings. Owns internal operations such as enabling motion sensors or updating firmware. |

The generic diagram places the facade and several collaborating classes inside a module. A single high-level operation can use the subsystem classes, and those classes can in turn use other classes. The applied UML links **client → `SmartHomeFacade` → `SmartHomeSubSystem`**. The smart-home diagram lists a movie-mode method on the facade and the four setters on the subsystem. The video and accompanying implementation also show focus mode. The facade holds an instance, so it can work with a provided home and has no need to inherit device operations.

```mermaid
classDiagram
    class SmartHomeFacade {
        -SmartHomeSubsystem _home
        +set_movie_mode()
        +set_focus_mode()
    }
    class SmartHomeSubsystem {
        +Brightness brightness
        +int temperature
        +bool security_armed
        +Service streaming_service
        +set_brightness(brightness)
        +set_temperature(temperature)
        +set_is_security_armed(armed)
        +set_streaming_service(service)
    }
    Remote --> SmartHomeFacade : set_movie_mode()
    SmartHomeFacade --> SmartHomeSubsystem : coordinates
    AdminTool ..> SmartHomeSubsystem : fine-grained control
```

```mermaid
sequenceDiagram
    participant R as Remote
    participant F as SmartHomeFacade
    participant H as SmartHomeSubsystem
    R->>F: set_movie_mode()
    F->>H: set_brightness(DIM)
    F->>H: set_temperature(21)
    F->>H: set_is_security_armed(False)
    F->>H: set_streaming_service(NETFLIX)
```

The remote makes one call and knows nothing of the four steps or their order. A maintenance tool that needs a single setting can still go to the subsystem directly, which a facade allows rather than forbids.

| Setting | Movie Mode | Focus Mode |
| --- | --- | --- |
| Lights | Dim | Bright |
| Temperature | 21 | 22 |
| Security armed | No | Yes |
| Streaming | Netflix | Unknown |

These are the lesson's sample settings. `UNKNOWN` is a placeholder in the sample enum. A real device API would benefit from distinct values for unknown state and an explicit command to turn streaming off. The article uses Java-style private methods in UML. Its single-underscore Python names mark methods as internal by convention. They are still accessible by normal attribute lookup. [NeetCode smart-home UML and implementation](https://neetcode.io/courses/design-patterns/7) · [Python on non-public attributes](https://docs.python.org/3/tutorial/classes.html#private-variables)

## Python Walkthrough

Both presets below use the stored `_home` reference and the snake_case methods the subsystem actually defines. The course's Python snippet stores `self.smart_home` and later calls `self.smartHome` with camelCase setters. Python reports such a mismatch only when the line runs, as an `AttributeError` from the preset nobody tested, so exercise every preset. Each mode sets all four values so applying Focus after Movie updates the state left by Movie. The dataclass represents device state in memory, allowing the checks to observe both transitions. [NeetCode Python Facade snippet](https://neetcode.io/courses/design-patterns/7) · [Python AttributeError](https://docs.python.org/3/library/exceptions.html#AttributeError)

```python
from dataclasses import dataclass
from enum import Enum, auto


class Brightness(Enum):
    UNKNOWN = auto()
    BRIGHT = auto()
    DIM = auto()


class Service(Enum):
    UNKNOWN = auto()
    HULU = auto()
    NETFLIX = auto()
    HBO = auto()


@dataclass
class SmartHomeSubsystem:
    brightness: Brightness = Brightness.UNKNOWN
    temperature: int = 19
    security_armed: bool = False
    streaming_service: Service = Service.UNKNOWN

    def set_brightness(self, brightness: Brightness) -> None:
        self.brightness = brightness

    def set_temperature(self, temperature: int) -> None:
        self.temperature = temperature

    def set_is_security_armed(self, armed: bool) -> None:
        self.security_armed = armed

    def set_streaming_service(self, streaming_service: Service) -> None:
        self.streaming_service = streaming_service


class SmartHomeFacade:
    def __init__(self, home: SmartHomeSubsystem) -> None:
        self._home = home

    def set_movie_mode(self) -> None:
        self._home.set_brightness(Brightness.DIM)
        self._home.set_temperature(21)
        self._home.set_is_security_armed(False)
        self._home.set_streaming_service(Service.NETFLIX)

    def set_focus_mode(self) -> None:
        self._home.set_brightness(Brightness.BRIGHT)
        self._home.set_temperature(22)
        self._home.set_is_security_armed(True)
        self._home.set_streaming_service(Service.UNKNOWN)


home = SmartHomeSubsystem()
remote = SmartHomeFacade(home)
remote.set_movie_mode()
assert home == SmartHomeSubsystem(
    brightness=Brightness.DIM,
    temperature=21,
    security_armed=False,
    streaming_service=Service.NETFLIX,
)

remote.set_focus_mode()
assert home == SmartHomeSubsystem(
    brightness=Brightness.BRIGHT,
    temperature=22,
    security_armed=True,
    streaming_service=Service.UNKNOWN,
)

home.set_streaming_service(Service.HULU)
assert home.streaming_service is Service.HULU
print("Movie and focus presets applied successfully")
```

In the normal client path, the same remote can apply both presets without selecting device settings. The last check illustrates how a client with an explicit reference to the subsystem can still use a fine-grained operation. If the home were split into separate lights, thermostat, security, and streaming objects, the facade could call them directly or go through a separate coordination class. Either arrangement can keep the remote's interface small.

## Variations, Limitations, and Applications

- **Scope and layering.** A facade can cover one subsystem object, several collaborating classes, or a module that already uses smaller facades. The video compares this with layers of abstraction in computing. A module can expose a function for a common workflow if it need not keep an instance. Several focused facades can serve distinct callers, such as a remote for presets and a maintenance interface for administrators.
- **Missing controls and maintenance.** A facade can be too narrow for less common tasks. Offer an explicit lower-level API to callers with that need, or add a high-level operation when a new workflow becomes common. A facade that forwards every low-level method or collects unrelated features can become as hard to use as the subsystem. Changes in device APIs still require maintenance and behavior checks at the facade boundary, particularly when many clients share it.
- **Partial failures.** A group of setter calls is one operation for the caller, but each device can apply its update independently. A streaming failure after changing brightness and temperature can leave a mixed state. Define whether the mode operation reports partial success, retries an idempotent step, or compensates for earlier writes. The in-memory example illustrates delegation and ordering with synchronous operations that complete locally.
- **Library and GUI APIs.** A toolkit can expose a short call that sets up a window, initializes rendering, and draws a shape. The written lesson uses Tweepy as an example of a Python library wrapping the X API. `Client.create_tweet()` wraps the posting request and uses the configured authentication. The API still requires an authenticated user for that operation. [Tweepy Client reference](https://docs.tweepy.org/en/stable/client.html#tweepy.Client.create_tweet)
- **Object-relational mappers.** An ORM gives applications a model-oriented API to retrieve, insert, and update data. The lesson's `DB.get_record("users", 5)` is illustrative pseudocode. Django's equivalent shape is `User.objects.get(pk=5)`, which uses a lookup on the model's manager and has defined exceptions when the result is missing or ambiguous. This is facade-like because the client uses model operations while the ORM handles query generation and fetching. [Django on retrieving a single object](https://docs.djangoproject.com/en/stable/topics/db/queries/#retrieving-a-single-object-with-get)
- **Browser networking.** The video treats JavaScript's `fetch()` as a facade-like entry point over browser networking. It presents requests and responses through one API, with unified handling for redirects and cross-origin rules. The Fetch Standard describes `fetch()` as comparatively low-level for a web API. Its simplification is relative to the work the browser handles underneath. [WHATWG Fetch Standard](https://fetch.spec.whatwg.org/#fetch-api)
- **GraphQL APIs.** The video contrasts choosing fields through one endpoint with requesting several resources separately. GraphQL commonly uses HTTP, typically at a single endpoint, and lets a query select fields. HTTP can serve either API shape. A GraphQL request can still require several underlying resolver operations, so the simplified client interface gives no guarantee of how much work the server performs. [GraphQL over HTTP](https://graphql.org/learn/serving-over-http/) · [GraphQL field selection](https://graphql.org/learn/queries/) · [GraphQL execution](https://graphql.org/learn/execution/)

In the [Facade practice sandbox](https://neetcode.io/problems/facade/question), implement the preset operation behind the simple API. Trace the order of the subsystem calls and try a second preset after the first to verify which settings it changes.

## Choosing Between the Three Patterns

| Pattern | What the client needs | What the outer object does |
| --- | --- | --- |
| Adapter | An existing object that can be used through the expected contract. | Translates a target call into the interface an adaptee already offers. |
| Decorator | One instance with additional behavior and the same component operations. | Implements the component contract, delegates to another component, and adds behavior around that call. |
| Facade | A clear operation for a task that may require several lower-level steps. | Defines a higher-level interface and coordinates subsystem operations. |

The same application can use all three. A smart-home facade can offer a movie preset, an adapter can translate its thermostat call to a vendor's protocol, and a decorator can add logging to the thermostat interface. The intention of each layer explains where its responsibility belongs. [[#Proxy]] has the same wrapping shape again, and its section compares all four.

# Strategy

**Strategy** packages alternative implementations of the same operation behind a common contract. A client chooses an implementation, often from user input or configuration, and supplies it to the object that uses it. That object is the **context**. It delegates the operation and can use a different implementation on the next call. The door example has two independent families of behaviors, one for operating the lock and one for moving the door. [NeetCode Strategy video and written lesson](https://neetcode.io/courses/design-patterns/8)

## Motivation and Simpler Designs

A safe door, a sliding door, and an ordinary house door share attributes such as dimensions and may share hardware such as a handle. Overriding an abstract `lock()` works when each existing subtype has a stable locking mechanism. As the catalog grows, the combinations cross the hierarchy. A house door and a sliding door might use the same lock. A safe and a house door might both swing on hinges. A closet door can slide and a building entrance can revolve. Material, finish, color, and windows introduce more independent choices. A custom titanium safe door with a keycard and no windows illustrates how quickly a subtype for every combination becomes unwieldy.

| Approach | When It Fits | Cost as the Design Grows |
| --- | --- | --- |
| Base class with overrides | Door kinds share stable data and behavior, and each kind has a small number of fixed differences. | Overlapping algorithms can be duplicated in unrelated branches. Changes to the shared class can affect many subclasses, and a subtype for each combination makes runtime upgrades awkward. |
| Each door implements a behavior interface | Callers need a common signature and each door genuinely has its own implementation. | Sharing a signature still leaves the implementation to each door. A change to a widely shared locking rule can require editing every door that implements it. |
| One conditional or lookup | There are a few short alternatives and a single place that uses them. | The context owns all the variants and the selection logic. It can grow as independent choices or alternate implementations accumulate. |
| Strategy objects or callables | Behavior varies independently across objects and needs to be reused or swapped. | A caller or configuration step still chooses a strategy. Each strategy adds something to name, wire, and test. |

**Encapsulate what varies.** Keep a door's dimensions and other shared data on `Door`. Separate the motion and locking algorithms into strategies so each can change independently. This gives `Door` a stable delegation interface and gives each strategy one reason to change. Door subtypes can still be useful when they have their own domain rules. They can inherit shared mechanics from `Door` and receive strategies when each instance is configured.

## Roles and Door UML

| Role | Door Example | Responsibility |
| --- | --- | --- |
| Context | `Door` | Holds one `Lockable` and one `Openable`, exposes setters for both, and forwards its four `perform_*` methods. Provides shared operations such as `get_dimensions()`. |
| Strategy contracts | `Lockable` and `Openable` | `Lockable` declares `lock()` and `unlock()`. `Openable` declares `open()` and `close()`. In a single-operation example the contract might have only an `execute()` method. |
| Concrete strategies | `Password`, `NonLocking`, `KeyCard` and `Standard`, `Revolving`, `Sliding` | Implement the contract for their own family. `NonLocking` explicitly models a door without a lock and can safely accept calls to both operations. |
| Client | House setup or driver code | Chooses the concrete strategies, configures a door, invokes its public operations, and replaces a strategy when preferences or requirements change. |

The UML shows `ExternalDoor`, `SafeDepositDoor`, `ClosetDoor`, and `SlidingDoor` extending `Door` through solid lines with hollow triangular heads. The concrete strategies realize their interfaces through dashed lines with hollow triangular heads. The hollow diamonds at the `Door` end of its links to the two interfaces show **shared aggregation** in UML. In code this is a has-a relationship. A door delegates through replaceable references and a stateless strategy can be shared by several doors. `Lockable` owns the lock operations, whatever the article's roles paragraph says, as its UML and code agree. Adding a new algorithm generally adds an implementation of an existing contract. Opening and locking take separate contracts because they expose different operations. [NeetCode door diagram and code](https://neetcode.io/courses/design-patterns/8#design-and-implementation) · [OMG UML specification on aggregation](https://www.omg.org/spec/UML/2.5.1/PDF#page=154)

The diagram draws the Python version below, where one `Door` class takes its two behaviors at construction and the door subtypes are left out.

```mermaid
classDiagram
    class Door {
        -tuple _dimensions
        -Openable _motion
        -Lockable _locking
        +set_open_behavior(motion)
        +set_lock_behavior(locking)
        +perform_open() str
        +perform_lock() str
    }
    class Openable {
        <<interface>>
        +open() str
        +close() str
    }
    class Lockable {
        <<interface>>
        +lock() str
        +unlock() str
    }
    NonLocking ..|> Lockable
    Password ..|> Lockable
    KeyCard ..|> Lockable
    Lockable --o Door : locks with
    Door o-- Openable : moves with
    Openable <|.. Standard
    Openable <|.. Sliding
    Openable <|.. Revolving
```

## Python Walkthrough

The client builds a closet door that swings and has no lock. When it calls `perform_open()`, `Door` calls `open()` on its current motion strategy. `perform_lock()` initially uses `NonLocking`. Swapping in `Password` changes where the next lock and unlock calls go. The article makes both assignments after creating the door. Here the constructor requires both strategies so all four operations are usable immediately. Calling one of the article's delegated methods before assigning its strategy would look up a missing attribute on `None` and raise `AttributeError`. The example names the doors by how they are used, with the same `Door` class for each. The strategy methods return descriptions to make dispatch easy to test. [Python documentation on `AttributeError`](https://docs.python.org/3/library/exceptions.html#AttributeError)

```python
from typing import Protocol


class Lockable(Protocol):
    def lock(self) -> str: ...
    def unlock(self) -> str: ...


class Openable(Protocol):
    def open(self) -> str: ...
    def close(self) -> str: ...


class NonLocking:
    def lock(self) -> str:
        return "No lock to engage"

    def unlock(self) -> str:
        return "No lock to release"


class Password:
    def lock(self) -> str:
        return "Engage the password lock"

    def unlock(self) -> str:
        return "Release the password lock"


class KeyCard:
    def lock(self) -> str:
        return "Engage the keycard lock"

    def unlock(self) -> str:
        return "Release the keycard lock"


class Standard:
    def open(self) -> str:
        return "Swing open on the hinges"

    def close(self) -> str:
        return "Swing shut on the hinges"


class Revolving:
    def open(self) -> str:
        return "Allow the panels to revolve"

    def close(self) -> str:
        return "Stop the panels at the closed position"


class Sliding:
    def open(self) -> str:
        return "Slide along the track"

    def close(self) -> str:
        return "Slide back across the opening"


class Door:
    def __init__(
        self, dimensions: tuple[int, int], motion: Openable, locking: Lockable,
    ):
        self._dimensions = dimensions
        self._motion = motion
        self._locking = locking

    def get_dimensions(self) -> tuple[int, int]:
        return self._dimensions

    def set_open_behavior(self, motion: Openable) -> None:
        self._motion = motion

    def set_lock_behavior(self, locking: Lockable) -> None:
        self._locking = locking

    def perform_open(self) -> str:
        return self._motion.open()

    def perform_close(self) -> str:
        return self._motion.close()

    def perform_lock(self) -> str:
        return self._locking.lock()

    def perform_unlock(self) -> str:
        return self._locking.unlock()


swing = Standard()
closet = Door((80, 200), swing, NonLocking())
safe = Door((60, 140), swing, KeyCard())
assert closet.perform_open() == safe.perform_open() == "Swing open on the hinges"
assert closet.perform_close() == "Swing shut on the hinges"
assert closet.perform_lock() == "No lock to engage"
assert closet.perform_unlock() == "No lock to release"

closet.set_lock_behavior(Password())
assert closet.perform_lock() == "Engage the password lock"
assert closet.perform_unlock() == "Release the password lock"
assert safe.perform_unlock() == "Release the keycard lock"

closet.set_open_behavior(Sliding())
assert closet.perform_open() == "Slide along the track"
assert closet.perform_lock() == "Engage the password lock"
assert closet.get_dimensions() == (80, 200)

entrance = Door((180, 220), Revolving(), KeyCard())
assert entrance.perform_close() == "Stop the panels at the closed position"
```

The Python `Protocol` contracts support structural typing. `Standard`, for example, satisfies `Openable` by exposing the two required methods, with no explicit subclass declaration. The written lesson uses abstract base classes instead, which can require subclasses to implement abstract methods before instantiation. Sharing the `Standard` instance works because it holds no changing data. A strategy that tracks a door's position or lock state may need its own instance per door. [Python protocol reference](https://docs.python.org/3/library/typing.html#typing.Protocol) · [Python abstract base classes](https://docs.python.org/3/library/abc.html#abc.abstractmethod)

## Callable Strategies and Applications

When the contract has one operation, passing a named function or lambda can express the same delegation with less code. The lesson gives a JavaScript click callback as an example of passing behavior around. A registered DOM click listener is stored in the event target's listener list and plays the role of an Observer when it reacts to clicks. A callable plays the Strategy role when the receiver uses the selected function as its algorithm. Here the caller chooses how to price the same shipment. [Python lambda expressions](https://docs.python.org/3/tutorial/controlflow.html#lambda-expressions) · [WHATWG DOM event listeners](https://dom.spec.whatwg.org/#concept-event-listener)

```python
from collections.abc import Callable


def quote_shipping(weight_kg: int, price_in_cents: Callable[[int], int]) -> int:
    return price_in_cents(weight_kg)


def economy(weight_kg: int) -> int:
    return 300 + 80 * weight_kg


assert quote_shipping(4, economy) == 620
assert quote_shipping(4, lambda kg: 600 + 150 * kg) == 1200
```

- **Payment processing.** A checkout delegates payment to the selected credit-card, PayPal, or cryptocurrency handler through a common contract. The caller or configuration chooses the handler.
- **Route selection.** A navigator passes the same trip inputs to a shortest-distance, fastest-time, or avoid-highways routing strategy. The caller selects the preference and the algorithm interprets it.
- **Shipping.** Economy and express methods can supply their own pricing and delivery estimates. An object is useful if a method has related operations or carries configuration. A single calculation can be a function.
- **Over-engineering.** Keep a small conditional when it is easy to read and change. Explicit strategies pay off when the alternatives have reusable logic, require independent testing, or are selected independently of an object's type. Consider what a runtime swap should do with any state held by the old strategy.

In the [Strategy practice sandbox](https://neetcode.io/problems/strategy/question), implement the behavior hook and trace which object handles the call after a swap. The Video tab has a separate coding walkthrough.

# Observer

**Observer** gives one object, the **subject** or publisher, a way to notify interested observers or subscribers. The subject owns the information or event and stores subscriptions through a common contract. After a change, it invokes the registered callbacks. Each observer decides what to do with the information. The video describes this as a way to propagate changes through a network of objects without giving each object a bespoke dependency on the others. [NeetCode Observer video and written lesson](https://neetcode.io/courses/design-patterns/9)

## From Polling to Subscriptions

Imagine an online bookstore with an unavailable title. Interested customers can repeatedly reload the listing or run a periodic check. This is **polling**. It is simple and can suit systems where a delay is acceptable or an event feed is unavailable. Shorter intervals can reduce the wait at the cost of more requests, including repeated checks that find the same inventory. In the subscription design, a customer uses the title's notification control and may leave an email address for delivery. The inventory system already knows when stock changes, so it can initiate contact. A customer can subscribe or stop receiving updates through the same registration API.

This is **inversion of control** at the point of notification. The interested object first signs up, then the subject calls it when the relevant event occurs. Inventory remains responsible for stock and dispatch, while subscribers decide whether to send an alert, refresh a listing, update a wish list, or start another workflow. The subject needs to know the `update()` contract and which observers are registered. That stable dependency makes it possible to add a new kind of observer without changing the inventory update code.

## Roles, UML, and Event Flow

| Generic UML Role | Bookstore UML Role | Responsibility |
| --- | --- | --- |
| `Subject` | `Store` | Defines registration, removal, and notification. The store interface also declares a stock update operation. |
| `ConcreteSubject` | `BookStore` | Owns the changed value and the subscriber list. The generic example sets one integer with `set_value()`. The bookstore uses `update_quantity()` and stores subscribers as `Customer` references. |
| `Observer` | `Customer` | Defines the receiving operation. The generic `update(…)` accepts a payload selected by the subject's contract. In the bookstore diagram it accepts the stock quantity. |
| `ConcreteObserver` | `BookCustomer` | Implements `update()`. The lesson's object stores the last quantity and holds a `Store` reference for constructor-time registration. Another implementation could update a display or audit inventory events. |

In both diagrams the concrete classes realize their corresponding interfaces. The connector between the interfaces has its hollow diamond by `Observer` or `Customer`, and its arrow points toward `Subject` or `Store`. Read that alongside the concrete fields. `BookCustomer.store` is a reference to the publisher for registration, and `BookStore.customers` is the registry used to send updates in the other direction. For the dispatch path, **stock setter stores the new value → subject iterates its subscriber list → subject calls `update()` on each observer → each callback handles the result**. Registering through an interface gives the same loop polymorphic behavior for different customers. [NeetCode Observer diagrams and code](https://neetcode.io/courses/design-patterns/9#design-and-implementation) · [OMG UML specification on properties and associations](https://www.omg.org/spec/UML/2.5.1/PDF#page=153)

The diagram draws the Python version below, which pushes a `StockChange` event to any registered `Customer`.

```mermaid
classDiagram
    class BookStore {
        -dict _stock
        -dict _customers
        +add_customer(title, customer)
        +remove_customer(title, customer)
        +update_quantity(title, quantity)
        +quantity(title) int
    }
    class Customer {
        <<interface>>
        +update(change)
    }
    class StockChange {
        +str title
        +int previous
        +int current
    }
    BookStore "1" o-- "*" Customer : notifies
    Customer <|.. BookCustomer
    Customer <|.. StockDisplay
    BookStore ..> StockChange : sends
```

```mermaid
sequenceDiagram
    participant I as Inventory
    participant S as BookStore
    participant A as BookCustomer
    participant D as StockDisplay
    I->>S: update_quantity(title, 5)
    Note over S: Store 5, then build StockChange(title, 0, 5)
    S->>A: update(change)
    Note over A: 0 to 5 is a restock, so record an alert
    S->>D: update(change)
    Note over D: Record 5
```

| Delivery | What the Subject Sends | What the Observer Does |
| --- | --- | --- |
| Push | The changed data, such as the new quantity or a stock event with the old and new counts. | Handles the event from the supplied data. All callbacks can receive the same snapshot. |
| Pull | An indication that the subject changed, optionally with a topic or key. | Reads the subject through a query method when it needs the details. The notification still starts at the subject. |

The video's pub/sub analogy describes the same publishing direction. In the lesson's in-process implementation the publisher keeps direct callback references. A brokered pub/sub design can route messages by topic through an intermediary. Queuing and delivery guarantees depend on that implementation. A direct `update()` loop runs synchronously, as does a DOM `dispatchEvent()` call. For browser work already queued, the HTML event loop selects runnable tasks. Polling the bookstore means each customer periodically requests fresh data. [Google Cloud Pub/Sub overview](https://docs.cloud.google.com/pubsub/docs/overview) · [WHATWG DOM event dispatch](https://dom.spec.whatwg.org/#dom-eventtarget-dispatchevent) · [WHATWG HTML event loop processing model](https://html.spec.whatwg.org/multipage/webappapis.html#event-loop-processing-model)

## Python Walkthrough

The written example tracks one book. It sends `0` to two customers, then sends `5` to both, removes the first customer, and sends `2` only to the second. Its subscriber prints the same back-in-stock message for both positive values. `5 → 2` is a quantity change and the book was already available. A true restock for this example is `0 → positive`. The version below uses a title key and pushes both quantities so one subscriber can detect restocks while another records every change. It suppresses callbacks when the assigned quantity equals the current quantity. A collection view or external subscription service can use a stable book ID in place of the title string. [NeetCode single-book example](https://neetcode.io/courses/design-patterns/9#design-and-implementation)

```python
from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True)
class StockChange:
    title: str
    previous: int
    current: int


class Customer(Protocol):
    def update(self, change: StockChange) -> None: ...


class BookStore:
    def __init__(self):
        self._stock: dict[str, int] = {}
        self._customers: dict[str, list[Customer]] = {}

    def add_customer(self, title: str, customer: Customer) -> None:
        customers = self._customers.setdefault(title, [])
        if customer not in customers:
            customers.append(customer)

    def remove_customer(self, title: str, customer: Customer) -> None:
        customers = self._customers.get(title)
        if customers is not None and customer in customers:
            customers.remove(customer)
            if not customers:
                del self._customers[title]

    def quantity(self, title: str) -> int:
        return self._stock.get(title, 0)

    def _notify_customers(self, change: StockChange) -> None:
        for customer in tuple(self._customers.get(change.title, ())):
            customer.update(change)

    def update_quantity(self, title: str, quantity: int) -> None:
        if quantity < 0:
            raise ValueError("Stock quantity must be non-negative")
        previous = self.quantity(title)
        if quantity == previous:
            return
        self._stock[title] = quantity
        self._notify_customers(StockChange(title, previous, quantity))


class BookCustomer:
    def __init__(self):
        self.alerts: list[str] = []

    def update(self, change: StockChange) -> None:
        if change.previous == 0 and change.current > 0:
            self.alerts.append(change.title)


class StockDisplay:
    def __init__(self):
        self.quantities: list[int] = []

    def update(self, change: StockChange) -> None:
        self.quantities.append(change.current)


store = BookStore()
title = "A Field Guide to Trees"
first = BookCustomer()
second = BookCustomer()
display = StockDisplay()
store.add_customer(title, first)
store.add_customer(title, first)
store.add_customer(title, second)
store.add_customer(title, display)
store.update_quantity(title, 0)
store.update_quantity(title, 5)
assert first.alerts == second.alerts == [title]

store.remove_customer(title, first)
store.update_quantity(title, 2)
store.update_quantity("A Field Guide to Birds", 4)
store.update_quantity(title, 0)
store.update_quantity(title, 3)
assert first.alerts == [title]
assert second.alerts == [title, title]
assert display.quantities == [5, 2, 0, 3]
```

This version registers observers explicitly from the client. The lesson registers `BookCustomer` during construction, which also works if the instance is ready to receive a callback when it registers. `update_quantity()` commits the change before delivering it so a callback that queries `quantity()` can see the new stock. The tuple snapshots membership at the start of one notification. An observer that unsubscribes during this delivery can still receive that already-started event if its turn has yet to come. Subsequent events use the new list. Snapshotting also avoids skipped callbacks when removal shifts indices in a live Python list. For a pull version, send just `title` and let the observer call `store.quantity(title)` when it needs the current count. A delayed pull can see a newer value, so retain previous and current values in the event if the transition itself matters. [Python sequence iteration behavior](https://docs.python.org/3/library/stdtypes.html#common-sequence-operations)

## Pitfalls and Use Cases

- **Work and cascading updates.** Dispatch touches every matching subscriber, and synchronous latency includes their work. A callback that mutates the subject immediately can trigger a nested dispatch and deliver newer events before some older events. A queue can serialize delivery when ordering matters.
- **Order and failure.** The example iterates in registration order. The pattern itself leaves callback order and error handling to the implementation. Here an exception escapes and later callbacks are skipped even though stock was updated. For isolated deliveries, define the error policy explicitly. For external email, define how sends, failures, and retries are recorded.
- **Subscription lifetime.** A long-lived subject retains its subscribers until removal when it holds strong references. Provide a place to unsubscribe, such as closing a view or removing an account's alert, and decide how repeated registration is handled. Trace event sources and subscriptions when debugging chains of side effects.
- **Home automation and achievements.** A temperature sensor sends readings to a thermostat observer that acts at a threshold. Game events can feed independent observers that grant achievements when their own criteria are met.
- **Subscriptions and live data.** Content publishers notify interested readers, and a market-data feed updates displays for tracked instruments. When many consumers share an event, filtering by topic avoids sending unrelated changes to every listener.

In the [Observer practice sandbox](https://neetcode.io/problems/observer/question), implement subscription and delivery. Follow a stock update through two observers, then remove one and verify which callback receives the next change. The Video tab has a separate coding walkthrough.

# State

**State** gives a context a consistent public API whose behavior depends on the context's current state object. Concrete states implement a common contract and can define how a request moves the context to a successor. Strategy also delegates through an interchangeable object. With Strategy, the caller supplies a way to perform a task. With State, the context and its states implement the object's lifecycle and determine which transition a request triggers. [NeetCode State video and written lesson](https://neetcode.io/courses/design-patterns/10)

## Traffic-Light Rules and the Conditional Version

The lesson compares two cycles. In the simpler cycle, green leads to yellow, yellow leads to red, and red goes straight to green. In the teaching cycle, red and green both lead to yellow. Yellow reached from red leads to green, while yellow reached from green leads to red. The rules describe a **finite state machine**. The current color alone is insufficient because two situations display yellow and have different successors. Remember the prior color or represent the two yellow phases as distinct internal states. This is a teaching model of a signal sequence. For example, Great Britain's regulations specify red → red and amber together → green → amber for the signals covered by the provision. The advance phase is red and amber together. [Great Britain Traffic Signs Regulations, schedule 14 paragraph 4](https://www.legislation.gov.uk/uksi/2016/362/schedule/14/part/1/data.xht?view=snippet&wrap=true)

| Current Signal | Previous Signal That Matters | What `change()` Reports | Next Signal |
| --- | --- | --- | --- |
| Red | Any valid predecessor or startup | Stop | Yellow |
| Yellow | Red | Prepare to go | Green |
| Green | Any valid predecessor | Go | Yellow |
| Yellow | Green | Prepare to stop | Red |

```mermaid
stateDiagram-v2
    state "Yellow after red" as YellowAfterRed
    state "Yellow after green" as YellowAfterGreen
    [*] --> Red
    Red --> YellowAfterRed : change() reports Stop
    YellowAfterRed --> Green : change() reports Prepare to go
    Green --> YellowAfterGreen : change() reports Go
    YellowAfterGreen --> Red : change() reports Prepare to stop
```

Drawn as a state machine, the two yellows are visibly different states that happen to show the same color. Each `change()` reports what the state being left means and moves to its single successor.

The four rules fit in one conditional, which the video says is adequate for this example. A transition table indexed by the effective phase is also concise when the variation is mostly data. Branches become harder to maintain when several operations each switch on the same states, when there are guards for transitions, or when adding modes means updating several methods. The State pattern moves those decisions into the classes responsible for them. The small baseline below starts green, as the article's conditional sample does, to show both possible paths through yellow.

```python
from enum import Enum, auto


class Signal(Enum):
    RED = auto()
    YELLOW = auto()
    GREEN = auto()


class ConditionalTrafficLight:
    def __init__(self):
        self.signal = Signal.GREEN
        self.previous: Signal | None = None

    def change(self) -> str:
        if self.signal is Signal.GREEN:
            message, following = "Go", Signal.YELLOW
        elif self.signal is Signal.RED:
            message, following = "Stop", Signal.YELLOW
        elif self.previous is Signal.RED:
            message, following = "Prepare to go", Signal.GREEN
        elif self.previous is Signal.GREEN:
            message, following = "Prepare to stop", Signal.RED
        else:
            raise RuntimeError("Yellow requires a preceding red or green")
        self.previous, self.signal = self.signal, following
        return message


light = ConditionalTrafficLight()
assert [light.change() for _ in range(4)] == [
    "Go", "Prepare to stop", "Stop", "Prepare to go",
]
assert light.signal is Signal.GREEN
```

## Roles and UML

| Generic UML Role | Traffic-Light Role | Responsibility |
| --- | --- | --- |
| Context | `TrafficLight` | Holds `state` and `prev_state`, exposes the public `change()` request, and delegates it to the current state. Its state setter records the state being left before storing the next one. |
| State interface | `TrafficLightState` | Declares `handle_request()` in the generic diagram and `change_state(traffic_light)` in the specialized diagram. |
| Concrete states | `RedState`, `YellowState`, `GreenState` | Supply the response and the successor for a request in that phase. Yellow reads the context's previous state. |
| Client | Driver with a `TrafficLight` reference | Calls `change()` on the context without supplying a target color. |

The generic UML links the client to the context and places a hollow diamond at the context end of the association with the `State` interface. Concrete State A and B realize that interface. The traffic-light UML specializes the context's request as `change()` and the state's handler as `change_state(traffic_light)`. It shows both state fields typed as `TrafficLightState` and lists `set_state()` and `get_prev_state()` as the context's side of the collaboration. Only yellow needs to consult the previous color in this example. Passing the context as an argument lets each state act on the right light without keeping a back-reference. [NeetCode State diagrams and code](https://neetcode.io/courses/design-patterns/10#design-and-implementation)

```mermaid
classDiagram
    class TrafficLight {
        -TrafficLightState _state
        -TrafficLightState _prev_state
        +str color
        +change() str
        +get_prev_state() TrafficLightState
        -_set_state(following)
    }
    class TrafficLightState {
        <<abstract>>
        +str color
        +change_state(light) str
    }
    Driver --> TrafficLight : change()
    TrafficLight o-- TrafficLightState : current and previous
    TrafficLightState <|-- RedState
    TrafficLightState <|-- YellowState
    TrafficLightState <|-- GreenState
```

Each state also calls back into the light it receives, through `_set_state()`, which is why a state's handler takes the light as its argument.

## Python Walkthrough

The object-based demo starts red, like the article's State implementation. A caller invokes `light.change()`. This forwards to the active state's `change_state(light)`. `RedState` reports what red means and selects `YellowState`. `_set_state()` records red as the previous state. On the next call, yellow reads that red predecessor, selects green and reports that the system is preparing to go. The following yellow sees a green predecessor and selects red. `change()` returns the behavior of the state it just handled. The `color` property exposes the state reached once the call returns.

```python
from __future__ import annotations

from abc import ABC, abstractmethod


class TrafficLightState(ABC):
    color: str

    @abstractmethod
    def change_state(self, light: TrafficLight) -> str:
        raise NotImplementedError


class RedState(TrafficLightState):
    color = "red"

    def change_state(self, light: TrafficLight) -> str:
        light._set_state(YellowState())
        return "Stop"


class GreenState(TrafficLightState):
    color = "green"

    def change_state(self, light: TrafficLight) -> str:
        light._set_state(YellowState())
        return "Go"


class YellowState(TrafficLightState):
    color = "yellow"

    def change_state(self, light: TrafficLight) -> str:
        previous = light.get_prev_state()
        if isinstance(previous, RedState):
            light._set_state(GreenState())
            return "Prepare to go"
        if isinstance(previous, GreenState):
            light._set_state(RedState())
            return "Prepare to stop"
        raise RuntimeError("Yellow requires a preceding red or green")


class TrafficLight:
    def __init__(self):
        self._state: TrafficLightState = RedState()
        self._prev_state: TrafficLightState | None = None

    @property
    def color(self) -> str:
        return self._state.color

    def get_prev_state(self) -> TrafficLightState | None:
        return self._prev_state

    def _set_state(self, following: TrafficLightState) -> None:
        self._prev_state, self._state = self._state, following

    def change(self) -> str:
        return self._state.change_state(self)


light = TrafficLight()
for before, message, after in [
    ("red", "Stop", "yellow"),
    ("yellow", "Prepare to go", "green"),
    ("green", "Go", "yellow"),
    ("yellow", "Prepare to stop", "red"),
]:
    assert light.color == before
    assert light.change() == message
    assert light.color == after
    previous = light.get_prev_state()
    assert previous is not None and previous.color == before
```

The lesson's setter is public. The Python version treats it as internal so outside code uses the state machine through `change()`. Yellow checks for either valid predecessor and raises if an invariant is broken. The video suggests a yellow instance loses its last reference when replaced. In the lesson code, the setter retains that instance as `prev_state`, so it stays accessible after the transition. It can become eligible for garbage collection once the previous-state slot is overwritten and any other live references have gone. The runtime determines when collection occurs. [NeetCode `TrafficLight` setter](https://neetcode.io/courses/design-patterns/10#design-and-implementation) · [Java Language Specification on reachability](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.6.1)

## Variations, Pitfalls, and Use Cases

- **Where transitions live.** The demonstrated states choose their successors and call the context's setter. Alternatively, a handler can return its proposed successor and let the context validate and commit it. If seeing every valid transition together matters, maintain a transition table and let state objects handle the behavior associated with each phase.
- **Context references.** Another version gives each state a reference to its owner on construction. This shortens the handler signature but couples each such state instance to one light and can create a reference cycle. Passing the owner during the call still couples the handler to the context's API, but allows the same stateless handler to be reused by different lights.
- **Representing history.** The example keeps the full previous state object. A previous-color value would suffice here. Splitting yellow into `YellowToGreen` and `YellowToRed` lets each phase select its own successor with no history lookup, at the cost of another class or table row.
- **Extending the machine.** Encapsulating a phase improves cohesion and makes its behavior easier to test. A new flashing-yellow state can implement the same contract. In the demonstrated design, adding a route into it still means updating the state or configuration that owns that transition. Updating behavior, guards, and transitions together can prevent scattered conditionals, but many classes or hard-coded dependencies between them can make it harder to see the overall machine.
- **Media players and games.** A play, pause, or rewind request can have different effects based on the current playback state. A game can change how inputs and rendering work when play is paused or resumed.
- **Editors and workflows.** An editor can interpret actions through editing or preview modes. A review workflow can give pending, approved, rejected, or revision-requested items distinct actions and legal next stages. Check both the behavior of each state and which routes through the workflow are available.

In the [State practice sandbox](https://neetcode.io/problems/state/question), implement delegation and exercise both routes through the intermediate phase. Check both the response to a request and the resulting state.

# More Patterns for Interviews

The ten lessons above are the patterns the course teaches. Interviews and real codebases reach often enough for seven more that they are worth knowing too: Abstract Factory, Composite, Proxy, Command, Template Method, Iterator, and Chain of Responsibility. Each section follows the course's shape, with a problem, the roles and a class diagram, a runnable Python example, and the trade-offs. These go beyond the course, so they link to a general pattern reference instead of a lesson. The module ends with the remaining Gang of Four patterns in brief and a table for choosing among all of them.

## Abstract Factory

**Abstract Factory** gives a client one object that creates a whole family of related products, so the products it receives always belong together. The client works only with the factory's interface and the products' interfaces, and swapping the factory swaps the entire family. [Refactoring.Guru on Abstract Factory](https://refactoring.guru/design-patterns/abstract-factory)

### Motivation

A settings dialog needs a checkbox and a button, and both must follow the light theme or the dark one. If the dialog constructs `LightButton` and `DarkCheckbox` itself, one wrong class name mixes the themes, and every screen repeats the check for the current theme. Abstract Factory makes the choice once, at startup. Each screen asks the factory for a button or a checkbox and never learns which family it received.

| Approach | What the client knows | Cost as the design grows |
| --- | --- | --- |
| Construct widgets directly | Every concrete widget class and the current theme | A mismatch is one typo away, and a new theme edits every screen |
| A separate factory method for each widget | One creation hook per product | Nothing ties the hooks together, so a dark button can still meet a light checkbox |
| Abstract Factory | One factory interface with a method per product | A new theme is one new factory and its products. A new kind of widget adds a method to every factory |

### Roles and UML

| Role | Theme example |
| --- | --- |
| Abstract factory | `WidgetFactory`, which declares `button()` and `checkbox()` |
| Concrete factories | `LightWidgets` and `DarkWidgets`, one per family |
| Abstract products | `Button` and `Checkbox` |
| Concrete products | `LightButton`, `LightCheckbox`, `DarkButton`, and `DarkCheckbox` |
| Client | `settings_dialog()`, which receives a factory and never names a concrete widget |

```mermaid
classDiagram
    class WidgetFactory {
        <<interface>>
        +button(label) Button
        +checkbox(label) Checkbox
    }
    class Button {
        <<interface>>
        +render() str
    }
    class Checkbox {
        <<interface>>
        +render(checked) str
    }
    SettingsDialog ..> WidgetFactory : asks for widgets
    WidgetFactory <|.. LightWidgets
    WidgetFactory <|.. DarkWidgets
    LightWidgets ..> LightButton : creates
    LightWidgets ..> LightCheckbox : creates
    DarkWidgets ..> DarkButton : creates
    DarkWidgets ..> DarkCheckbox : creates
    Button <|.. LightButton
    Button <|.. DarkButton
    Checkbox <|.. LightCheckbox
    Checkbox <|.. DarkCheckbox
```

### Python Walkthrough

```python
from typing import Protocol


class Button(Protocol):
    def render(self) -> str: ...


class Checkbox(Protocol):
    def render(self, checked: bool) -> str: ...


class WidgetFactory(Protocol):
    def button(self, label: str) -> Button: ...
    def checkbox(self, label: str) -> Checkbox: ...


class LightButton:
    def __init__(self, label: str):
        self.label = label

    def render(self) -> str:
        return f"[ {self.label} ] black on white"


class LightCheckbox:
    def __init__(self, label: str):
        self.label = label

    def render(self, checked: bool) -> str:
        return f"[{'x' if checked else ' '}] {self.label}, black on white"


class DarkButton:
    def __init__(self, label: str):
        self.label = label

    def render(self) -> str:
        return f"[ {self.label} ] white on black"


class DarkCheckbox:
    def __init__(self, label: str):
        self.label = label

    def render(self, checked: bool) -> str:
        return f"[{'x' if checked else ' '}] {self.label}, white on black"


class LightWidgets:
    def button(self, label: str) -> Button:
        return LightButton(label)

    def checkbox(self, label: str) -> Checkbox:
        return LightCheckbox(label)


class DarkWidgets:
    def button(self, label: str) -> Button:
        return DarkButton(label)

    def checkbox(self, label: str) -> Checkbox:
        return DarkCheckbox(label)


def settings_dialog(widgets: WidgetFactory) -> list[str]:
    """Builds the dialog without naming a single concrete widget class."""
    sync = widgets.checkbox("Sync across devices")
    save = widgets.button("Save")
    return [sync.render(checked=True), save.render()]


theme = {"light": LightWidgets, "dark": DarkWidgets}["dark"]()  # Chosen once, at startup.
assert settings_dialog(theme) == ["[x] Sync across devices, white on black", "[ Save ] white on black"]
assert settings_dialog(LightWidgets()) == [
    "[x] Sync across devices, black on white", "[ Save ] black on white",
]
```

The dialog asks the factory twice and gets a matching pair either way. The theme is decided by one lookup at startup, so adding a high-contrast theme means writing a third factory and its two widgets, with no edits to `settings_dialog()` or any other screen.

### Trade-Offs and Uses

- **A new family versus a new product.** A new theme is cheap: one factory and its widgets. A new kind of widget, such as a slider, adds `slider()` to the interface and to every factory. The pattern fits when families change more often than the list of products does.
- **Factory methods inside.** Each method on a concrete factory is a small factory method. The difference from [[#Factory Method]] is the unit of choice. Abstract Factory picks a whole family once. Factory Method lets a subclass pick one product.
- **Uses.** Cross-platform UI toolkits with a widget family per operating system, database drivers that supply a matching connection, cursor, and parameter style, and test setups that swap the real family of collaborators for in-memory fakes in one place.

## Composite

**Composite** arranges objects into a tree and lets a client treat one object and a group of objects the same way. A leaf and a container implement the same interface, and the container answers by asking its children. [Refactoring.Guru on Composite](https://refactoring.guru/design-patterns/composite)

### Motivation

A disk-usage tool asks for the size of `home`. A file knows its own size. A directory's size is the sum of its children's sizes, and some of those children are directories themselves. Code that checks "file or directory?" at every level repeats that recursion in each feature, such as size, search, and printing. With Composite, the client calls `size()` on whatever node it holds, and the recursion lives in one place, the directory.

```mermaid
flowchart TB
    H["home/ 5,850 B"] --> P["photos/ 5,000 B"]
    H --> D["docs/ 800 B"]
    H --> T["todo.txt 50 B"]
    P --> B["beach.jpg 3,000 B"]
    P --> K["hike.jpg 2,000 B"]
    D --> R["resume.pdf 800 B"]
```

### Roles and UML

| Role | File-system example |
| --- | --- |
| Component | `Node`, which declares `size()` and `lines()` |
| Leaf | `File`, which answers from its own data |
| Composite | `Directory`, which holds child nodes and answers by combining theirs |
| Client | Any code that holds a `Node`, such as a disk-usage report |

```mermaid
classDiagram
    class Node {
        <<abstract>>
        +str name
        +size() int
        +lines(depth) list
    }
    class File {
        -int _size
        +size() int
    }
    class Directory {
        -list _children
        +add(child) Directory
        +size() int
    }
    Node <|-- File
    Node <|-- Directory
    Directory "1" o-- "*" Node : children
```

The line from `Directory` back to `Node` is the whole pattern. A directory's children are typed as `Node`, so a child can be a file or another directory, and the tree can be as deep as it needs to be.

### Python Walkthrough

```python
from __future__ import annotations

from abc import ABC, abstractmethod


class Node(ABC):
    def __init__(self, name: str):
        self.name = name

    @abstractmethod
    def size(self) -> int:
        raise NotImplementedError

    @abstractmethod
    def lines(self, depth: int = 0) -> list[str]:
        raise NotImplementedError


class File(Node):
    def __init__(self, name: str, size: int):
        super().__init__(name)
        self._size = size

    def size(self) -> int:
        return self._size

    def lines(self, depth: int = 0) -> list[str]:
        return [f"{'  ' * depth}{self.name} ({self._size} B)"]


class Directory(Node):
    def __init__(self, name: str):
        super().__init__(name)
        self._children: list[Node] = []

    def add(self, child: Node) -> Directory:
        if child is self or (isinstance(child, Directory) and child.contains(self)):
            raise ValueError("A directory cannot contain itself")
        self._children.append(child)
        return self

    def contains(self, node: Node) -> bool:
        return any(
            child is node or (isinstance(child, Directory) and child.contains(node))
            for child in self._children
        )

    def size(self) -> int:
        return sum(child.size() for child in self._children)  # Each child sizes its own subtree.

    def lines(self, depth: int = 0) -> list[str]:
        own = f"{'  ' * depth}{self.name}/ ({self.size()} B)"
        return [own] + [line for child in self._children for line in child.lines(depth + 1)]


photos = Directory("photos").add(File("beach.jpg", 3_000)).add(File("hike.jpg", 2_000))
docs = Directory("docs").add(File("resume.pdf", 800))
home = Directory("home").add(photos).add(docs).add(File("todo.txt", 50))

assert home.size() == 5_850 and photos.size() == 5_000 and File("a", 7).size() == 7
assert home.lines() == [
    "home/ (5850 B)",
    "  photos/ (5000 B)",
    "    beach.jpg (3000 B)",
    "    hike.jpg (2000 B)",
    "  docs/ (800 B)",
    "    resume.pdf (800 B)",
    "  todo.txt (50 B)",
]
try:
    photos.add(home)                                   # home already contains photos.
except ValueError:
    pass
else:
    raise AssertionError("A cycle was accepted")
```

`home.size()` asks its three children. Two of them are directories that ask their own children, and the sums come back up the tree. `add()` refuses to put a directory inside itself or inside one of its own descendants, since that cycle would make `size()` recurse forever.

### Trade-Offs and Uses

- **Where child management lives.** `add()` only makes sense on a directory. Declaring it on `Node` keeps the interface uniform but lets a client call it on a file, which must then raise. Keeping it on `Directory` alone, as here, makes that misuse impossible at the cost of a little uniformity.
- **Cost of a query.** A size query walks the whole subtree. A large tree can cache each directory's total and update the cached totals along the path to the root when a file changes.
- **Uses.** File systems, UI layouts where a panel holds buttons and other panels, menus with submenus, organization charts, and expression trees such as `(2 + 3) × 4`. The HTML DOM is a composite of elements and text nodes.

## Proxy

**Proxy** puts a stand-in with the same interface in front of an object to control access to it. The client cannot tell them apart. The proxy decides when the real object is created, who may call it, where it runs, or whether a stored answer can be reused. [Refactoring.Guru on Proxy](https://refactoring.guru/design-patterns/proxy)

### Motivation

A gallery page lists 100 high-resolution photos, and a visitor looks at a few. Downloading all of them while building the page wastes bandwidth and delays it. The gallery can hold 100 cheap stand-ins instead, each of which downloads its real image the first time it is displayed.

| Kind of proxy | What it controls | Example |
| --- | --- | --- |
| Virtual | When an expensive object is created | Download an image on first display |
| Protection | Who may call each operation | Check permissions before forwarding to an account service |
| Remote | Where the real object lives | A gRPC stub that makes a network call look like a local one |
| Caching | Whether a stored result can answer | Reuse a recent answer from a slow pricing service |

### Roles and UML

```mermaid
classDiagram
    class Image {
        <<interface>>
        +display() str
    }
    class HighResolutionImage {
        -str _pixels
        +display() str
    }
    class LazyImage {
        -str _url
        -HighResolutionImage _real
        +display() str
    }
    Gallery --> Image : display()
    Image <|.. HighResolutionImage
    Image <|.. LazyImage
    LazyImage --> HighResolutionImage : creates on first use
```

```mermaid
sequenceDiagram
    participant G as Gallery
    participant P as LazyImage
    participant R as HighResolutionImage
    G->>P: display()
    P->>R: HighResolutionImage(url), the slow download
    P->>R: display()
    R-->>P: Showing pixels
    P-->>G: Showing pixels
    G->>P: display() again
    P->>R: display(), with no download this time
    R-->>P: Showing pixels
    P-->>G: Showing pixels
```

### Python Walkthrough

```python
from typing import Protocol


class Image(Protocol):
    def display(self) -> str: ...


class HighResolutionImage:
    downloads = 0                                      # Counts the expensive work.

    def __init__(self, url: str):
        HighResolutionImage.downloads += 1             # Imagine megabytes over the network.
        self._pixels = f"pixels of {url}"

    def display(self) -> str:
        return f"Showing {self._pixels}"


class LazyImage:
    """Stands in for a HighResolutionImage and creates it on first display."""

    def __init__(self, url: str):
        self._url = url
        self._real: HighResolutionImage | None = None

    def display(self) -> str:
        if self._real is None:
            self._real = HighResolutionImage(self._url)
        return self._real.display()


gallery: list[Image] = [LazyImage(f"https://example.com/{n}.jpg") for n in range(100)]
assert HighResolutionImage.downloads == 0              # Building the page downloads nothing.
assert gallery[0].display() == "Showing pixels of https://example.com/0.jpg"
gallery[0].display()
assert HighResolutionImage.downloads == 1              # Only the image shown, and only once.
```

Building the gallery creates 100 proxies and downloads nothing. The first `display()` creates the real image, and every later call reuses it. The gallery's code is the same as it would be with real images, since both satisfy `Image`.

### Trade-Offs and Uses

- **Four patterns that wrap.** Adapter, Decorator, Facade, and Proxy all hold another object and delegate to it, so tell them apart by intent.

| Pattern | Interface the client sees | Why the wrapper exists |
| --- | --- | --- |
| Adapter | A different one from the wrapped object's | Make an existing object fit a contract the client already uses |
| Decorator | The same one | Add behavior, and let the client stack several wrappers |
| Proxy | The same one | Control access to one real object: when it exists, who may call it, where it runs |
| Facade | A new, smaller one | Give one task-level entry point to a group of objects |

- **Hidden cost.** A call that looks cheap may now start a download or a network request, and it may fail in new ways. Make slow operations visible in names or documentation, and decide what the proxy does when the real object cannot be created.
- **Thread safety.** Two threads calling `display()` on a shared proxy at the same moment can both find `_real` empty and download twice. Guard creation with a lock, as the [[#Singleton]] lesson does.
- **Uses.** ORMs that load related rows only when they are accessed, remote stubs in RPC frameworks, caching proxies in front of slow services, and permission checks in front of sensitive objects. Python's `functools.cached_property` gives a single attribute the same compute-once behavior. [Python functools.cached_property](https://docs.python.org/3/library/functools.html#functools.cached_property)

## Command

**Command** turns a request into an object that holds everything needed to perform it later, and often to reverse it. An invoker can then queue commands, log them, or keep them for undo and redo without knowing what any of them does. [Refactoring.Guru on Command](https://refactoring.guru/design-patterns/command)

### Motivation

A text editor needs undo and redo. If each toolbar button edits the document directly, nothing remembers what happened, so nothing can reverse it. When each edit is an object with `execute()` and `undo()`, the editor can keep a stack of them. Undo pops the latest command and asks it to reverse itself. The same objects can be recorded as a macro or sent to a collaborator.

### Roles and UML

| Role | Editor example |
| --- | --- |
| Command | `Command`, which declares `execute()` and `undo()` |
| Concrete commands | `Insert` and `Delete`, each holding its arguments and what it needs to reverse itself |
| Receiver | `Document`, the object that actually changes |
| Invoker | `History`, which runs commands and keeps the undo and redo stacks |
| Client | The editor's UI, which creates a command for each user action |

```mermaid
classDiagram
    class Command {
        <<interface>>
        +execute()
        +undo()
    }
    class History {
        -list _done
        -list _undone
        +run(command)
        +undo() bool
        +redo() bool
    }
    class Insert {
        -int _at
        -str _text
    }
    class Delete {
        -int _at
        -int _length
        -str _removed
    }
    class Document {
        +str text
    }
    History o-- Command : undo and redo stacks
    Command <|.. Insert
    Command <|.. Delete
    Insert --> Document : edits
    Delete --> Document : edits
```

```mermaid
sequenceDiagram
    participant U as Editor UI
    participant H as History
    participant C as Delete command
    participant D as Document
    U->>H: run(Delete(doc, 6, 6))
    H->>C: execute()
    C->>D: Save " world", then remove it
    U->>H: undo()
    H->>C: undo()
    C->>D: Put " world" back at position 6
```

### Python Walkthrough

```python
from typing import Protocol


class Document:
    def __init__(self):
        self.text = ""


class Command(Protocol):
    def execute(self) -> None: ...
    def undo(self) -> None: ...


class Insert:
    def __init__(self, doc: Document, at: int, text: str):
        self._doc, self._at, self._text = doc, at, text

    def execute(self) -> None:
        t = self._doc.text
        self._doc.text = t[: self._at] + self._text + t[self._at :]

    def undo(self) -> None:
        t = self._doc.text
        self._doc.text = t[: self._at] + t[self._at + len(self._text) :]


class Delete:
    def __init__(self, doc: Document, at: int, length: int):
        self._doc, self._at, self._length = doc, at, length
        self._removed = ""                             # Saved by execute, for undo.

    def execute(self) -> None:
        t = self._doc.text
        self._removed = t[self._at : self._at + self._length]
        self._doc.text = t[: self._at] + t[self._at + self._length :]

    def undo(self) -> None:
        t = self._doc.text
        self._doc.text = t[: self._at] + self._removed + t[self._at :]


class History:
    """The invoker: runs commands and keeps them for undo and redo."""

    def __init__(self):
        self._done: list[Command] = []
        self._undone: list[Command] = []

    def run(self, command: Command) -> None:
        command.execute()
        self._done.append(command)
        self._undone.clear()                           # A new edit ends the redo path.

    def undo(self) -> bool:
        if not self._done:
            return False
        command = self._done.pop()
        command.undo()
        self._undone.append(command)
        return True

    def redo(self) -> bool:
        if not self._undone:
            return False
        command = self._undone.pop()
        command.execute()
        self._done.append(command)
        return True


doc = Document()
history = History()
history.run(Insert(doc, 0, "Hello world"))
history.run(Insert(doc, 5, ","))
history.run(Delete(doc, 6, 6))                         # Remove " world".
assert doc.text == "Hello,"
assert history.undo() and doc.text == "Hello, world"
assert history.undo() and doc.text == "Hello world"
assert history.redo() and doc.text == "Hello, world"
history.run(Insert(doc, 12, "!"))
assert not history.redo()                              # The new edit cleared the redo stack.
assert doc.text == "Hello, world!"
while history.undo():
    pass
assert doc.text == ""
```

Each command records just enough to reverse itself. `Insert` knows the text it added, and `Delete` saves the text it removes at the moment it runs. Running a new command after an undo clears the redo stack, as editors do, because the undone edits were made against text that no longer exists.

### Trade-Offs and Uses

- **Reverse or restore.** Undo here applies an inverse operation. Some edits are hard to invert, such as a blur applied to a photo. Those can save a snapshot of the state before they ran, which is the Memento pattern, at the cost of memory.
- **Order matters.** `Delete(doc, 6, 6)` is correct only for the text it was created against. Undo and redo must replay in strict stack order. Editors that merge concurrent edits from several people need operational transformation or CRDTs on top.
- **Uses.** Undo and redo, a menu item and a keyboard shortcut bound to the same action, job queues where each message is a command, macros, and logs that rebuild state by replaying commands. A message on a queue is a command that crosses a process boundary.

## Template Method

**Template Method** fixes the steps of an algorithm in one base-class method and lets subclasses supply some of the steps. The base class calls the subclass, rather than the other way round. [Refactoring.Guru on Template Method](https://refactoring.guru/design-patterns/template-method)

### Motivation

A report can be exported as CSV or as a Markdown table. Both exports check that there are rows, write a header, write one line per row, and perhaps add a footer. Only the formatting of each part differs. Copying the whole procedure into each exporter duplicates the check and the order, and the copies drift apart. Template Method keeps a single `export()` and leaves `header()`, `row()`, and an optional `footer()` to subclasses.

### Roles and UML

| Role | Exporter example |
| --- | --- |
| Abstract class | `Exporter`, whose `export()` is the template method |
| Required steps | `header()` and `row()`, which every subclass must supply |
| Hook | `footer()`, which has an empty default that a subclass may override |
| Concrete classes | `CsvExporter` and `MarkdownExporter` |

```mermaid
classDiagram
    class Exporter {
        <<abstract>>
        +export(rows) str
        +header(columns) str
        +row(values) str
        +footer(count) str
    }
    class CsvExporter {
        +header(columns) str
        +row(values) str
    }
    class MarkdownExporter {
        +header(columns) str
        +row(values) str
        +footer(count) str
    }
    Exporter <|-- CsvExporter
    Exporter <|-- MarkdownExporter
```

### Python Walkthrough

```python
from abc import ABC, abstractmethod


class Exporter(ABC):
    def export(self, rows: list[dict[str, object]]) -> str:
        """The template method: the same steps, in the same order, for every format."""
        if not rows:
            raise ValueError("Nothing to export")
        columns = list(rows[0])
        lines = [self.header(columns)]
        lines += [self.row([row[column] for column in columns]) for row in rows]
        footer = self.footer(len(rows))                # A hook, empty unless overridden.
        if footer:
            lines.append(footer)
        return "\n".join(lines)

    @abstractmethod
    def header(self, columns: list[str]) -> str:
        raise NotImplementedError

    @abstractmethod
    def row(self, values: list[object]) -> str:
        raise NotImplementedError

    def footer(self, count: int) -> str:
        return ""


class CsvExporter(Exporter):
    def header(self, columns: list[str]) -> str:
        return ",".join(columns)

    def row(self, values: list[object]) -> str:
        return ",".join(str(value) for value in values)


class MarkdownExporter(Exporter):
    def header(self, columns: list[str]) -> str:
        return f"| {' | '.join(columns)} |\n|{' --- |' * len(columns)}"

    def row(self, values: list[object]) -> str:
        return f"| {' | '.join(str(value) for value in values)} |"

    def footer(self, count: int) -> str:
        return f"{count} rows"


scores = [{"name": "Ada", "score": 9}, {"name": "Max", "score": 7}]
assert CsvExporter().export(scores) == "name,score\nAda,9\nMax,7"
assert MarkdownExporter().export(scores) == (
    "| name | score |\n| --- | --- |\n| Ada | 9 |\n| Max | 7 |\n2 rows"
)
```

`export()` owns the validation and the order, so a new format cannot forget the empty check or write rows before the header. `CsvExporter` keeps the empty default footer, while `MarkdownExporter` overrides the hook to append a row count.

### Trade-Offs and Uses

- **Template Method or Strategy.** Both vary part of an algorithm. Template Method uses inheritance and fixes the skeleton in the class. Strategy uses composition, so the varying part can be swapped at runtime and tested alone, like the door behaviors in [[#Strategy]]. Prefer Strategy when the variation changes per object or combines with other variations.
- **A fragile base class.** Every subclass depends on the order and the contract of the base class's steps, so changing the skeleton can break subclasses that relied on it. Keep the template method short and its hooks few and documented.
- **Uses.** `unittest.TestCase` runs `setUp()`, the test method, and `tearDown()` in a fixed order while each test case supplies them. Frameworks use the same shape for request handlers, game loops, and data pipelines with fixed stages. [Python unittest.TestCase](https://docs.python.org/3/library/unittest.html#unittest.TestCase)

## Iterator

**Iterator** gives sequential access to a collection's elements without exposing how the collection stores them. Python builds the pattern into the language. A `for` loop calls `iter()` on the collection, then `next()` on the result until it raises `StopIteration`. [Python iterator types](https://docs.python.org/3/library/stdtypes.html#iterator-types)

### Motivation

A binary search tree stores its values in linked nodes, and callers want them in sorted order. Returning a sorted list costs O(n) memory before the caller sees the first value, even if it stops at the first match. An iterator hands out one value per `next()` call and keeps only what it needs to find the following one. Interviews also ask for this on its own, as a BST iterator with `next()` and `has_next()`.

```mermaid
flowchart TB
    N8(("8")) --> N3(("3"))
    N8 --> N10(("10"))
    N3 --> N1(("1"))
    N3 --> N6(("6"))
    N6 --> N4(("4"))
    N6 --> N7(("7"))
    N10 --> N14(("14"))
    N14 --> N13(("13"))
```

| Python protocol | Role in the pattern | In the tree example |
| --- | --- | --- |
| `__iter__()` on the collection | Creates an iterator | `InOrder(tree)` |
| `__next__()` on the iterator | Returns the next element, or raises `StopIteration` at the end | Pops the smallest pending node and descends into its right subtree |
| A generator function | Writes the iterator as straight-line code with `yield` | `in_order()` |

### Python Walkthrough

```python
from __future__ import annotations

from collections.abc import Iterator
from dataclasses import dataclass


@dataclass
class Node:
    value: int
    left: Node | None = None
    right: Node | None = None


class InOrder:
    """Yields a binary search tree's values in sorted order, one per next() call.

    It holds only the pending ancestors on one path, so memory is O(height).
    """

    def __init__(self, root: Node | None):
        self._stack: list[Node] = []
        self._push_left(root)

    def _push_left(self, node: Node | None) -> None:
        while node is not None:
            self._stack.append(node)
            node = node.left

    def __iter__(self) -> InOrder:
        return self

    def __next__(self) -> int:
        if not self._stack:
            raise StopIteration
        node = self._stack.pop()
        self._push_left(node.right)                    # Its right subtree comes before the ancestors.
        return node.value


def in_order(node: Node | None) -> Iterator[int]:
    """The same traversal as a generator. Python keeps the paused calls for you."""
    if node is not None:
        yield from in_order(node.left)
        yield node.value
        yield from in_order(node.right)


tree = Node(8, Node(3, Node(1), Node(6, Node(4), Node(7))), Node(10, None, Node(14, Node(13))))
assert list(InOrder(tree)) == [1, 3, 4, 6, 7, 8, 10, 13, 14]
assert list(in_order(tree)) == list(InOrder(tree))

values = InOrder(tree)
assert next(values) == 1 and next(values) == 3        # The caller decides how far to go.
assert next(v for v in in_order(tree) if v > 7) == 8   # Stops without visiting 10, 13, or 14.
```

The class keeps a stack of nodes whose left subtrees are already done. Each `next()` pops the smallest pending node, then pushes the leftmost path of its right subtree. Every node is pushed and popped once, so a full traversal costs O(n), each `next()` costs O(1) on average, and memory stays at O(h) for a tree of height h. The generator yields the same sequence, with Python holding the suspended calls where the class holds its stack.

```mermaid
sequenceDiagram
    participant L as for loop
    participant I as InOrder iterator
    L->>I: iter(), which returns the iterator itself
    L->>I: next()
    I-->>L: 1
    L->>I: next()
    I-->>L: 3
    Note over L,I: One value per call, until the stack is empty
    L->>I: next()
    I-->>L: Raises StopIteration, so the loop ends
```

### Trade-Offs and Uses

- **Lazy and single-pass.** An iterator computes values on demand, so it can stop early or stand for an endless stream. It is also used up after one pass. Create `InOrder(tree)` again for a second traversal.
- **Changing the collection mid-walk.** Inserting into the tree during a traversal can skip or repeat values. Python raises `RuntimeError` when a dictionary changes size while being iterated. A custom collection needs a rule of its own, such as failing fast or iterating over a snapshot.
- **Uses.** Paging through an API's results behind one `for` loop, reading a large file line by line, database cursors, and tree and graph traversals.

## Chain of Responsibility

**Chain of Responsibility** passes a request along a chain of handlers. Each handler either handles the request or forwards it to the next, so the sender never needs to know which one will act. [Refactoring.Guru on Chain of Responsibility](https://refactoring.guru/design-patterns/chain-of-responsibility)

### Motivation

Who approves an expense depends on its amount. A team lead may approve up to 500, a manager up to 5,000, and a director up to 50,000. A single function with an `if` ladder works until the limits differ by department or a new level appears. With a chain, each approver knows only its own limit and its successor, and the chain is assembled from configuration.

### Roles and UML

```mermaid
classDiagram
    class Approver {
        +str title
        -int _limit
        -Approver _next
        +approve(expense) str
    }
    class Expense {
        +int amount
        +str purpose
    }
    Approver --> Approver : successor
    Approver ..> Expense : reviews
```

```mermaid
sequenceDiagram
    participant C as Client
    participant T as Team lead, 500
    participant M as Manager, 5,000
    participant D as Director, 50,000
    C->>T: approve(3,000 for a conference)
    T->>M: Over my limit, so pass it on
    M-->>T: Manager approved a conference
    T-->>C: Manager approved a conference
    Note over D: Never asked
```

### Python Walkthrough

```python
from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Expense:
    amount: int
    purpose: str


class Approver:
    def __init__(self, title: str, limit: int, successor: Approver | None = None):
        self.title, self._limit, self._next = title, limit, successor

    def approve(self, expense: Expense) -> str:
        if expense.amount <= self._limit:
            return f"{self.title} approved {expense.purpose}"
        if self._next is None:
            return f"Rejected {expense.purpose}: above every limit"
        return self._next.approve(expense)             # Not mine to decide, so pass it on.


chain = Approver("Team lead", 500, Approver("Manager", 5_000, Approver("Director", 50_000)))
assert chain.approve(Expense(120, "a keyboard")) == "Team lead approved a keyboard"
assert chain.approve(Expense(3_000, "a conference")) == "Manager approved a conference"
assert chain.approve(Expense(80_000, "a new office")) == "Rejected a new office: above every limit"
```

The client knows only the head of the chain. Each approver either answers or delegates, and the last one rejects what nobody can approve. Reordering the chain or adding a level changes one line of setup and no approver.

### Trade-Offs and Uses

- **Every request needs an end.** A request can fall off the end of a chain. Decide what the last link does, as the rejection here does, instead of letting it return nothing.
- **Middleware is a variation.** In web middleware each handler does its work and then usually passes the request on, so several handlers run for one request. Any of them can end the chain by answering early, such as an authentication check that returns `401`. Django builds its request handling this way. [Django middleware](https://docs.djangoproject.com/en/stable/topics/http/middleware/)
- **Debugging.** Following a request through many handlers is harder than reading one function. Log which handler acted, and keep chains short.
- **Uses.** Approval workflows, support-ticket escalation, browser events bubbling from a button up through its ancestors, logging handlers that filter by level, and exceptions that unwind through callers until one catches them.

## The Other Gang of Four Patterns

The 1994 *Design Patterns* book by Erich Gamma, Richard Helm, Ralph Johnson, and John Vlissides, the "Gang of Four", catalogs 23 patterns. The course and this module cover 17 of them. The other six come up less often in interviews, but knowing their intent lets you name one when a design calls for it.

| Pattern | Intent | A familiar example | Nearest pattern in this note |
| --- | --- | --- | --- |
| **Bridge** | Separate an abstraction from its implementation so the two can vary independently | Shapes that draw through a vector or a raster renderer, without a class for each pair | Strategy |
| **Flyweight** | Share the common, unchanging part of many small objects | Characters in a text editor share font data and keep only their own position | Prototype, which copies where Flyweight shares |
| **Mediator** | Let objects talk through one coordinator instead of referring to each other | A chat room that relays messages, or an air traffic control tower | Observer and Facade |
| **Memento** | Capture an object's state so it can be restored later without exposing its internals | Editor snapshots for undo | Command, whose undo reverses an edit instead of restoring a snapshot |
| **Visitor** | Add operations to a fixed class hierarchy without editing the classes | A compiler that type-checks, prints, and optimizes the same syntax tree | Composite, which a visitor often walks |
| **Interpreter** | Represent a small language's grammar as classes and evaluate sentences in it | A calculator for `2 * (3 + 4)`, or a rules engine | Composite |

## Choosing a Pattern

Start from the problem, not the pattern. Each row pairs a phrase you might hear in an interview with the pattern that usually answers it and the design it replaces.

| When the problem says… | Consider | Instead of |
| --- | --- | --- |
| Create one of several products, chosen by a subclass or configuration | [[#Factory Method]] | An `if` ladder on a type name in every caller |
| Create a matching set of related objects | [[#Abstract Factory]] | Mixing families by accident |
| Many optional constructor arguments, or construction in steps | [[#Builder]] | A constructor with ten parameters |
| Make a new object like this configured one | [[#Prototype]] | Rebuilding it field by field at each call site |
| Exactly one shared instance | [[#Singleton]], or one instance created at startup and passed in | Module-level globals |
| Use an existing class through a different interface | [[#Adapter]] | Editing the third-party class |
| Add features to one object, in any combination | [[#Decorator]] | A subclass for every combination |
| One simple entry point to a complicated subsystem | [[#Facade]] | Every client calling every subsystem class |
| Treat a tree of objects the way you treat one object | [[#Composite]] | A type check at every level |
| Control when or how an expensive or remote object is used | [[#Proxy]] | Lazy-loading checks spread through the callers |
| Swap an algorithm at runtime | [[#Strategy]] | A switch on a mode flag |
| Tell many objects when one changes | [[#Observer]] | Polling |
| Behavior depends on a stage in a lifecycle | [[#State]] | The same switch repeated in every method |
| Undo, redo, queue, or log requests | [[#Command]] | Calling the receiver directly |
| The same steps with different details | [[#Template Method]] | Copied procedures that drift apart |
| Walk a collection without exposing its structure | [[#Iterator]] | Returning the internal list |
| Several handlers might handle a request | [[#Chain of Responsibility]] | A central `if` ladder |
