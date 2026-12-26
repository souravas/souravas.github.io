---
author: Neetcode
tags: [learn/system-design]
type: course
status: deferred
difficulty: intermediate
rating: 6
completed:
url: https://neetcode.io/courses/system-design-for-beginners
created: 2026-12-04
---

# Background

## Study Approach

You open a video page. Before you press Play, the browser needs the title of video 42. Where does that title come from?

Start with three parts. The **browser** asks a question. The **app server** runs the code that answers it. The **database** keeps the saved records. Assume the browser has already connected and video 42 is public.

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as App server
    participant D as Database
    B->>A: Title of video 42?
    A->>D: Look up video 42
    D-->>A: Morning Walk
    A-->>B: Morning Walk
```

The first arrow is a **request** and the last is its **response**. The two middle arrows show the work the server does while the viewer waits. The video file itself hasn't moved.

**For your first session**, start at [[#Computer Architecture]] and stop at the end of Design Requirements. Then close the notes, draw these three boxes and explain what happens if the app server restarts while the database stays online. Use the table for review. Try each question aloud before following its links.

| Where to study | What should you be able to explain? |
| --- | --- |
| [[#Computer Architecture]], [[#Application Architecture]], [[#Design Requirements]] | What survives a restart? How can a server finish ten requests per second if each takes a second? |
| [[#Networking Basics]], [[#TCP and UDP]], [[#DNS]] | How does the browser find the server and get the bytes in order? |
| [[#HTTP]], [[#WebSockets]], [[#API Paradigms]], [[#API Design]] | How do you ask for a title? What changes for live chat or posting a comment? |
| [[#Caching]], [[#CDNs]] | Which work can a repeat visit skip? Why might an old title still appear? |
| [[#Proxies and Load Balancing]], [[#Consistent Hashing]] | If one app server fails, where does the next request go? |
| [[#SQL]], [[#NoSQL]], [[#Replication and Sharding]], [[#CAP Theorem]], [[#Object Storage]] | Where do the title and video bytes live? Which copy has the latest edit? |
| [[#Message Queues]], [[#MapReduce]] | What work can wait until after playback starts? What happens if it runs twice? |

On a first pass, follow the diagrams and pause at each **Try it** question. Save the detailed timings, product walkthroughs and Python implementations for a second pass. For each new component, ask what problem it solves and what can now go wrong.

## Computer Architecture

A single computer is the building block of a distributed system. To understand what one machine can handle, follow what happens to the code and data in a running program. The CPU executes instructions, RAM holds the active program and its data, CPU caches speed up access to the parts in use, and disk keeps data across restarts. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/0)

### Disk and Persistent Storage

**Disk** is the machine's long-term storage. A file that has been written to disk can be opened again after a normal shutdown, restart, or crash. This property is called **persistence**. If you save an essay and keep typing, a crash can leave you with the saved draft and lose the changes that were still only in memory.

Storage capacity is measured in bytes. A **bit** has two possible values, `0` and `1`. Eight bits make one **byte**. An encoding gives the bits meaning, so a byte can represent a character such as `A` or `B`. Larger sequences can encode machine instructions, images, videos, and games.

| Unit | Bytes | Example scale |
| --- | ---: | --- |
| Kilobyte (KB) | 10³ | A short text file |
| Megabyte (MB) | 10⁶ | A phone photo is often a few MB |
| Gigabyte (GB) | 10⁹ | A USB drive's capacity is often expressed in GB |
| Terabyte (TB) | 10¹² | A computer drive may hold hundreds of GB or several TB |

- **Hard disk drive (HDD).** Spinning magnetic platters hold the data. A mechanical read/write head moves to reach it, so head movement and rotation add delays. Moving parts also experience wear.
- **Solid-state drive (SSD).** Flash memory stores data electronically with no moving parts. SSDs are common for primary storage and generally offer lower access latency and faster reads and writes. HDDs typically cost less per unit of capacity. [Seagate on HDD and SSD storage](https://www.seagate.com/innovation/hard-drives-and-ssds/)

### RAM and the Working Set

**Random access memory (RAM)** holds the instructions and data that running programs need. Several open applications can occupy RAM at once, including their variables, arrays, and in-progress document edits. A program's **working set** is the portion of its code and data it is actively accessing. Main memory is typically measured in gigabytes and costs more per byte than disk, so a computer generally has much less RAM than disk space.

RAM is **volatile**. Its contents disappear when power is lost, and programs cannot rely on recovering their working state after a restart or crash. To resume work, the application reads its last saved data from disk back into memory.

### CPU and Program Execution

The **central processing unit (CPU)** reads instructions, performs calculations, and reads or updates data. Human-readable source code expresses the program at a higher level. A compiler can translate it into machine instructions that the CPU can execute. Instructions and values are both encoded as bits, and the CPU handles them according to their roles.

1. **Fetch** the next machine instruction from the memory hierarchy.
2. **Decode** the instruction to determine the operation and the values it uses.
3. **Execute** it. An instruction can add, subtract, or multiply values, read or write memory, or change which instruction runs next.

For example, a program can declare an array and loop over it to calculate a sum. The compiled loop provides the instructions. The array holds the input data in memory. The CPU repeatedly reads an element, adds it to the running sum, and advances to the next element. Registers inside the CPU can hold values such as the running sum. GPUs are another kind of processor, and this lesson focuses on the CPU and its memory hierarchy.

Reading a file line by line also involves two roles. The operating system arranges for file bytes to be available in RAM, then the CPU executes the code that reads and processes each line. At this level of detail, the CPU coordinates work with RAM and storage. A storage controller can use **direct memory access (DMA)** to transfer data between the device and RAM. [Linux kernel DMA guide](https://docs.kernel.org/core-api/dma-api-howto.html)

### CPU Cache and the Memory Hierarchy

The CPU looks for data in small, fast memories called **caches**. Many CPUs have three levels, L1, L2 and L3. Finding a copy is a **hit**. On a **miss**, the processor checks the next level. If every cache misses, the data may still be in RAM. The operating system may need to fetch it from storage if it is absent from RAM.

```mermaid
flowchart TB
    CPU["CPU core and its registers"] <--> L1["L1 cache: tens of KB per core, about 1 ns"]
    L1 <--> L2["L2 cache: up to a few MB, a few ns"]
    L2 <--> L3["L3 cache: shared, MB to tens of MB, about 10 to 40 ns"]
    L3 <--> RAM["RAM: GB, about 100 ns, lost on power loss"]
    RAM <--> SSD["SSD: hundreds of GB to TB, tens of µs, persistent"]
    RAM <--> HDD["Hard disk: TB, several ms, persistent"]
```

**How long is the wait?** One millisecond (ms) equals 1,000 microseconds (µs), and one microsecond equals 1,000 nanoseconds (ns). Imagine a hit in the closest cache (L1) takes one second. The last column stretches every other wait by the same factor. These are rough examples, and hardware and workloads vary. [Peter Norvig's classic table of timings](https://norvig.com/21-days.html#answers)

| Operation | Rough time | If an L1 hit took one second |
| --- | --- | --- |
| L1 cache hit | About 1 ns | 1 second |
| L2 cache hit | About 4 ns | 4 seconds |
| L3 cache hit | About 10–40 ns | 10–40 seconds |
| RAM access | About 100 ns | About 2 minutes |
| Random 4 KB read from an NVMe SSD | About 20–100 µs | About 6–28 hours |
| Network round trip inside one data center | About 0.5 ms | About 6 days |
| Random read from a hard disk | About 5–10 ms | About 2–4 months |
| Network round trip between continents | About 70–150 ms | About 2–5 years |

On that scale, moving a read from a hard disk to RAM cuts months to minutes. Moving a request from across an ocean to the same data center cuts years to days. The size of the transfer matters too. Reading a single value from RAM and copying a whole megabyte are different operations.

**L1** is usually the smallest and fastest cache, **L2** is typically larger, and **L3** is typically larger and slower again. CPU cache commonly uses **static RAM (SRAM)**. Main memory commonly uses **dynamic RAM (DRAM)**, which stores more bits per unit of chip area and needs periodic refresh. The cache's speed comes from the memory technology as well as its proximity to the CPU. [MIT OpenCourseWare on memory technology and caches](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c14/c14s1/#19)

- **Filling the cache.** After a miss, the hardware can bring in a block containing the requested bytes so a later access can hit. When the cache runs out of space, it replaces an existing block.
- **Locality.** The instructions in the array loop are fetched repeatedly, and adjacent array elements tend to be accessed together. A small cache can make a large difference when a program repeatedly accesses a small portion of its instructions and data. CPU hardware manages ordinary cache fills and replacements.
- **Writes.** A cache can hold updated data before it reaches RAM, depending on the cache's write policy. RAM and the CPU cache are both volatile. An application saves data persistently by writing it to disk through the operating system. [MIT OpenCourseWare on cache operation](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c14/c14s1/)

### Browser Caching

A browser can keep copies of HTML, CSS, JavaScript, and images from web responses in its local cache. When the response is still fresh, the browser can reuse it. When it needs validation, the browser can check with the server and reuse the cached response if it is still valid. Even local disk can serve as a cache because reading a local file can be faster than downloading the same bytes across the internet. A cache is defined by the work it saves. The CPU cache saves accesses to slower memory, and the browser cache can save network requests or downloads. [HTTP caching standard](https://www.rfc-editor.org/rfc/rfc9111.html)

### Moore's Law and Single-Machine Limits

**Moore's Law** is named for Intel co-founder Gordon Moore. His 1975 revision projected that the number of transistors on an integrated circuit would roughly double every two years. If a similarly priced chip holds twice as many transistors, the cost per transistor is roughly halved. The prediction concerns transistor count. Clock speed, single-thread performance, and the price of a whole computer are separate measurements. Gains in CPU speed have slowed, so relying on a faster processor has limits. [Gordon Moore's account of the prediction](https://www.intel.com/pressroom/archive/speeches/moore20030210.htm)

A machine can take on more work with a larger drive or more drives, more RAM, or a processor with more cache and compute capacity. This is **vertical scaling**, and each resource has a limit on one machine. A **distributed system** combines multiple machines that cooperate on a workload. For example, a dataset that exceeds the capacity of one machine can be split across several, with each machine processing a portion. Distributed systems existed before processor speed gains slowed. The same motivation applies whenever one machine's storage, memory, or compute capacity is insufficient for the workload.

## Application Architecture

A production application has a path for getting code onto servers, a path for serving users, and a way for developers to see how the running application behaves. These paths can involve several processes or machines that communicate over a network. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/1)

### From Code to a Running Service

A **server** runs application code and handles requests from other computers. The developer writes the code, a build prepares it to run, and deployment puts that build into the server environment. A developer can build and deploy from a local machine. Production teams often automate these steps through **CI/CD**. Continuous integration builds and checks changes as they are integrated, and continuous delivery or deployment automates the steps that get a checked build ready for release or into production.

The application needs **persistent storage** for data that must survive a restart. A small application can use a disk attached to its server. If local storage is too limited, the application can read and write to a database or another storage service over the network. The storage service runs independently of the application process and may be on another computer, in another data center, or in another region.

### From a Client Request to a Response

The user's browser or app is the **client**. It sends requests and uses the responses. For a web page, a server can send HTML for structure, CSS for presentation, and JavaScript for behavior. The browser loads and renders the page. Frontend code can then call a backend **application programming interface (API)** to retrieve or update data. An API response might carry structured data in **JSON**, which the frontend can use to update the page.

A server can also act as a client of another service. For example, NeetCode's backend calls Stripe's API for payments. Using an external API lets the application delegate work to another system, which introduces a network dependency for that operation.

### Scaling and Load Balancing

When many users send requests at once, a single server can run short of CPU time, RAM, disk capacity, or another resource. Identifying the bottleneck tells you which change might increase capacity. An application limited by available memory can benefit from more RAM. An application limited by CPU work may benefit from faster cores or from more cores if its work can run in parallel.

| Approach | What Changes | Trade-Off |
| --- | --- | --- |
| **Vertical scaling**, or scaling up | Give one server more RAM, a more capable CPU, or greater disk capacity. | Keeps the architecture simple. The machine has an upgrade limit and remains a single point of failure if it serves the entire application. |
| **Horizontal scaling**, or scaling out | Run the application on several servers and distribute requests among them. | Increases aggregate capacity using standard, relatively inexpensive hardware. Healthy servers can take over when an instance fails if they have spare capacity and access to the state they need. Routing, coordination, and operation become more complex. |

A **load balancer** accepts incoming requests and forwards them to backend instances. Its routing policy can spread requests evenly or favor a less busy healthy instance. The aim is to use the pool's capacity without sending most of the traffic to one overloaded server. Health checks let the balancer stop selecting an instance that has failed.

A single larger server can be sufficient for a simple workload. Architecture and machine count are separate decisions. A **monolith** packages application components into one deployable unit, and several servers can run copies of that unit. In 2023, Prime Video reported that its audio and video quality-monitoring service combined distributed components into a single process. Moving intermediate data through process memory lowered the overhead of orchestration and data transfers. The team reported an infrastructure cost reduction of over 90% for that service. [Prime Video engineering case study, archived copy](https://www.wudsn.com/productions/www/site/news/2023/2023-05-08-microservices-01.pdf)

### Logs, Metrics, and Alerts

- **Logs** record individual events, such as a completed request, a failed request, or an error before a crash. A program can write logs locally, but a separate logging service lets developers search events from several servers and inspect the records that reached it after a server goes down. Logs help reconstruct what happened to a specific request.
- **Metrics** measure behavior over time. Resource metrics include CPU utilization, RAM usage, disk usage, and network traffic. Application metrics include request volume and success or failure rates. A metric can come directly from instrumentation or be calculated from logs. For example, divide successful requests by total requests in a measurement window and chart how the result changes across windows.
- **Alerts** evaluate conditions on the metrics and notify developers when a threshold is crossed. If nearly 100% of requests normally succeed, a rule might notify the on-call team when success drops below 95% in a defined window. This lets engineers respond once monitoring detects the issue, without continually checking a chart or relying on a user to report it.

```mermaid
flowchart TD
    Dev[Developer] --> Deploy[Build and deploy]
    Deploy --> App[Application instances]
    Client[Browser or app] <--> LB[Load balancer]
    LB <--> App
    App <--> Storage[Persistent storage]
    App <--> External[External APIs]
    App --> Logs[Log service]
    App --> Metrics[Metrics service]
    Logs --> Metrics
    Metrics --> Alert[Alerting service]
    Alert --> Dev
```

Serving a request can involve a browser, load balancer, application, storage, and external services. Operating those components adds a separate flow of telemetry to developers. Any of these links can cross a network, so the protocols and costs of communication become part of the design.

## Design Requirements

Start with what someone wants to do. A **functional requirement** describes the behavior, such as “a viewer can look up a public video's title by ID.” A **nonfunctional requirement** sets a condition on that behavior, such as “at 100 requests per second, at least 95 out of every 100 lookups must finish within 200 milliseconds.”

Now you can judge a design. If the database takes 300 milliseconds on every lookup, adding more app servers alone cannot meet that target. First measure where the time goes. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/2)

### Moving, Storing, and Transforming Data

| Operation | Design Question | Examples |
| --- | --- | --- |
| **Move data** | Which components send and receive the data, and what does it cost to move it? | One computer moves bytes between storage, RAM, and the CPU. A distributed system also moves data among clients and servers in the same data center or in different parts of the world. A video platform moves video content and comments to and from users. |
| **Store data** | Which storage system fits the data, the operations performed on it, and the required scale? | RAM holds volatile working data and disk persists saved data. An application can choose a database, blob store, file system, or distributed file system based on how the data is accessed. A video platform needs efficient storage for video files. |
| **Transform data** | What results must the system produce, and how much work does that take? | Aggregate response logs into success and failure percentages, filter patient records by age, encode video, or count views per video. Application code or a monitoring or data-processing service can perform the transformation. |

Choosing storage is similar to choosing between an array and a binary search tree. An array supports direct access by position. A balanced search tree supports efficient lookups and updates in key order. Each fits a different set of operations. At system scale, the volume of data makes these trade-offs consequential. Swapping an algorithm can be a local code change. Swapping a database can require moving existing data and rewriting the parts of the application that depend on its schema, queries, or behavior.

### Availability

**Availability** measures how often a service is usable over a specified window. A system used during weekday business hours may have a different required service window from a global service that must handle concurrent requests around the clock. For a time-based measurement, **uptime** is the time the service is usable and **downtime** is the time it is unavailable within that window.

> Availability percentage = uptime ÷ (uptime + downtime) × 100

If an application is up for 23 of 24 hours, its availability is about **95.83%**. An hour of daily downtime can cost a retail service customers and sales. Some downtime is planned, such as maintenance for an update, verification, or backup. A crash, hardware failure, network interruption, or natural disaster can cause unplanned downtime. Define the measurement window and state how planned maintenance counts. Availability can also be measured as the share of eligible requests that succeed, which captures partial outages from the user's perspective. [Google SRE on service-level indicators](https://sre.google/sre-book/service-level-objectives/)

Availability targets are often expressed in **nines**. For a time-based target measured across a 365-day year, multiply 365 days by the fraction of time the service can be unavailable.

| Nines | Availability | Downtime Percentage | Annual Downtime |
| --- | ---: | ---: | ---: |
| Two | 99% | 1% | 3.65 days |
| Three | 99.9% | 0.1% | About 8 h 46 min |
| Four | 99.99% | 0.01% | About 52 min 34 s |
| Five | 99.999% | 0.001% | About 5 min 15 s |
| Six | 99.9999% | 0.0001% | About 32 s |

Each additional nine cuts the downtime allowance by a factor of 10. Going from 99% to 99.9% cuts annual downtime from about 3.65 days to 8 h 46 min. Going from five to six nines still cuts the allowance tenfold, though the absolute saving is only a few minutes. Five nines can be an appropriate target for a mission-critical service. The target depends on the cost of an outage and what it takes to prevent or recover from one.

### Service-Level Objectives and Agreements

| Term | Meaning | Example |
| --- | --- | --- |
| **Service-level indicator (SLI)** | What you measure. | Last month, 99,950 of 100,000 eligible title requests succeeded (99.95%). |
| **Service-level objective (SLO)** | Your target for that indicator over a defined window. | At least 99.9% of eligible title requests should succeed each calendar month. |
| **Service-level agreement (SLA)** | A commitment to customers that specifies the consequences of missing it. | Suppose the contract offers a credit below 99.5% monthly success. At 99.95%, the service meets both targets. |

An SLA can cover uptime, responsiveness, and other responsibilities. For example, the Amazon EC2 Region-Level SLA states a **99.99% monthly uptime** target for qualifying deployments across availability zones, with service credits available under its terms. The target applies to that specific deployment and billing window. [Amazon Compute SLA](https://aws.amazon.com/compute/sla/) · [Google SRE on SLOs and SLAs](https://sre.google/sre-book/service-level-objectives/)

### Reliability, Fault Tolerance, and Redundancy

| Term | What It Captures |
| --- | --- |
| **Reliability** | The likelihood that the system performs its intended work without failing over a specified period and under stated conditions. |
| **Fault tolerance** | The ability to keep providing the required service when a component fails. The system may reroute traffic, disable a secondary feature, or enter a degraded mode while preserving essential functions. |
| **Redundancy** | Extra components capable of taking over the same role. A second application instance can serve requests when the first instance is unavailable. |

A single server can be available now and still be a **single point of failure**. A hardware failure, restart for an update, crash, or disconnected cable can take the whole service down. A larger server can serve more traffic, which helps when the issue is overload. An additional server gives the service a way to continue when the first machine itself fails.

- **Active-passive.** The primary serves traffic and a standby is ready to take over. The first server handles every ordinary request and the second waits as a backup. Failover needs a way to detect the failure and direct requests to the standby, with sufficiently current data when the service holds state.
- **Active-active.** Both servers serve live traffic. If one fails, the other can continue handling requests within its remaining capacity. This arrangement uses the redundant capacity during normal operation and needs routing and coordination when something fails.

```mermaid
flowchart TB
    subgraph AP["Active-passive"]
        direction TB
        C1["Clients"] --> P["Primary serves all traffic"]
        P -.->|"Health checks and copied state"| S["Standby takes over on failure"]
    end
    subgraph AA["Active-active"]
        direction TB
        C2["Clients"] --> LB["Load balancer"]
        LB --> A1["Server 1 serves traffic"]
        LB --> A2["Server 2 serves traffic"]
    end
```

An idle standby still costs money. In the active-active design, both servers do useful work every day, but each needs enough spare capacity to carry the other's share after a failure. Two identical servers running at 70% each cannot absorb a failure because the survivor would need 140%.

A surge can leave a saturated server able to respond to only some users. A **distributed denial-of-service (DDoS)** attack is a malicious flood from multiple sources that can produce that outcome. A standby can help with a single-server failure, but changing which server receives an overwhelming load can also overwhelm the standby. Redundancy is most useful when the copies can fail independently. Two servers drawing power from the same data center can both go down during a site outage. Placing copies in different sites reduces exposure to that shared failure, provided routing and storage can also survive it.

**Work out the combined availability.** Suppose every title request needs both an app server and a database. Each is up 99.9% of the time and they fail independently. Both are up 0.999 × 0.999 = **99.8%** of the time, which is worse than either part alone. Spare copies work the other way. If either of two independent servers can answer and each is up 99% of the time, both are down for only 0.01 × 0.01 = 0.0001 of the time. One of them is up **99.99%** of the time. Real servers share networks, power and bugs, so treat that figure as a best case. [AWS on dependencies and redundant components](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/availability.html)

### Throughput

**Throughput** is the amount of work completed per unit of time. Use a unit that matches the workload.

| Unit | When It Helps |
| --- | --- |
| **Requests per second (RPS)** | Service traffic, such as the number of API requests the application can handle each second. |
| **Queries per second (QPS)** | Database workload, such as queries executed each second. |
| **Bytes per second** | Network transfer or pipeline workload, where the amount of data matters. Network link capacity may be expressed in bits per second. |

One server that can sustain **100 RPS** could scale up to **150 RPS** after an upgrade. Three identical servers could instead reach **300 RPS** with balanced traffic. If peak demand is **1,000 RPS**, ten servers at 100 RPS each provide that much theoretical capacity. This assumes effective balancing and sufficient capacity in shared dependencies such as the network and database. With ten servers, losing one would reduce the theoretical capacity to 900 RPS. Capacity planning for failures therefore needs headroom.

Scaling a database presents the same vertical and horizontal choices. A bigger database can run more queries until it reaches the limits of one machine. Multiple database nodes can divide the data or serve copies of it. When copies must stay in sync, a distant node may lag behind a write. Data placement, synchronization, and shared dependencies affect how much throughput and reliability the design actually gains.

For a pipeline, estimate completion time using **data size ÷ throughput**. Processing 1 TB at a sustained 1 GB/s takes **1,000 seconds**, since 1 TB equals 1,000 GB in decimal units. At that rate, 10 TB takes **10,000 seconds**. The pipeline can transform the input and write its output to a destination such as a database, server, or file system. The slowest stage limits the sustained rate.

### Latency

**Latency** is the elapsed time for one operation. For a user request, the end-to-end interval starts when the client sends the request and ends when it receives the response. It can include sending the request over the network, waiting in a queue, processing on the server, and sending the response back. A one-way measurement answers how long one leg takes. The round-trip measurement captures the user's full wait.

Suppose the browser already has a connection. A title request spends 40 ms traveling to the server, 20 ms waiting and being processed, and 40 ms coming back. From the viewer's perspective the lookup takes **100 ms**.

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: Request travels for 40 ms
    Note over S: Wait and process for 20 ms
    S-->>C: Response travels for 40 ms
    Note over C,S: Total latency is 100 ms
```

If ten requests start together and each takes one second, all ten can finish in that second. Throughput is **10 requests per second** and latency is **one second per request**. Dividing one second by ten would give the wrong wait time because the work overlaps.

Latency also exists within a computer. A CPU cache hit can return data on a nanosecond scale and avoid a slower trip to main memory. Reducing that wait can increase CPU throughput when memory access is the bottleneck. In a distributed system, placing a server closer to users can shorten the network trip. Users on different continents can be routed to nearby servers instead of one distant location. A **content delivery network (CDN)** can also serve cached content from locations closer to users.

### Percentiles and the Slowest Requests

Suppose 100 title requests finish. Ninety-four take 50 ms, four take 400 ms and two take 3 seconds. Sort the waits from shortest to longest and read off positions in the line. The 95th wait is the **95th percentile**, or **p95**.

| Measure | Wait | What it tells you |
| --- | ---: | --- |
| Average | 123 ms | No request took this long. Two very slow ones pulled the figure up |
| p50, the median | 50 ms | At least half the requests finished within 50 ms |
| p95 | 400 ms | 95 of the 100 finished within 400 ms |
| p99 | 3 s | The slowest requests are 60 times slower than the typical one |

The target at the start of [[#Design Requirements]], 95 of every 100 lookups within 200 ms, is a p95 target. This service misses it even though its average is well under 200 ms.

Slow requests matter more when one page makes many calls. If a page waits for 10 calls and each is fast 99% of the time, all ten are fast only 0.99¹⁰ of the time, about 90%. Roughly one page in ten waits for a slow call. [Google SRE on percentiles](https://sre.google/sre-book/service-level-objectives/)

> **Try it.** Two identical app servers can each handle 100 title requests per second. At peak, 150 arrive every second. One server restarts. Does the title disappear? Can the other server keep up?

Assume the title was saved in a separate database that stays online. The title survives, but the remaining server falls short by 50 requests per second. If every excess request waits, the queue grows by 50 each second. Keeping data safe and keeping the service responsive are separate goals.

# Networking

## Networking Basics

A **network** lets computers exchange data. In the client-server model, the client sends a request and the server sends a response. To make that exchange work across a network, each side needs a way to address the other, identify the application involved, and agree on how the bytes are sent and interpreted. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/3)

### IP Addresses and Address Space

Think of Alice mailing a birthday invitation to Bob. His mailing address tells the postal system where the envelope should go, her return address identifies where it came from, and the invitation is the content. On a network, **Internet Protocol (IP) addresses** serve as source and destination addresses. An IP address is assigned to a network interface and identifies it within the scope where that address is usable. One machine can have multiple interfaces or addresses.

| Version  | Representation                                                                                                                                                                                                    | Address Space                                                                                                                                                           |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **IPv4** | 32 bits, written as four dot-separated decimal octets such as `192.158.1.38`. Each octet is eight bits, or one byte, and can range from 0 to 255. The four values can have different numbers of digits.           | 2³², or 4,294,967,296 possible bit patterns. Some ranges are reserved for purposes such as private networking and loopback, so fewer are available as public addresses. |
| **IPv6** | 128 bits, written as eight colon-separated groups of up to four hexadecimal digits each. Each group represents 16 bits. For example, `2001:0db8:0000:0000:0000:0000:0000:0001` can be shortened to `2001:db8::1`. | 2¹²⁸ possible bit patterns. The much larger address space addresses the shortage of globally routable IPv4 addresses as more networks and devices connect.              |

The numeric span of IPv4 is `0.0.0.0` through `255.255.255.255`. IPv4 and IPv6 both carry network traffic. The choice affects the available addresses and whether the endpoints and network can speak the same IP version. [IPv4 specification](https://www.rfc-editor.org/rfc/rfc791.html) · [IPv6 addressing specification](https://www.rfc-editor.org/rfc/rfc4291.html)

### Packets, Headers, and Encapsulation

A **protocol** defines shared rules for communication. IP specifies how a network-layer packet is addressed and forwarded. Suppose a client at `192.158.1.38` sends a packet to a server at `192.158.1.39`. The IP header carries both addresses as metadata, like the information on the envelope. The **payload** is what that protocol carries. At the link layer, a frame can put its own header and a trailer, such as an Ethernet error-check field, around the IP packet. The IP packet itself has an IP header and payload.

To mail a whole book using small envelopes, Alice could split the pages across ten envelopes. The address on each envelope helps it reach Bob. Page numbers let Bob reconstruct the book even if the envelopes arrive out of order. Similarly, a data transfer can span many IP packets. IP provides best-effort forwarding, so packets can be delayed, lost, or delivered out of order. **Transmission Control Protocol (TCP)** adds sequence information and delivers the reassembled byte stream in order to the receiving application.

This simplified layout shows one TCP segment inside an IP packet.

```text
IP packet    [ IP header | IP payload                             ]
TCP segment              [ TCP header | TCP payload               ]
Application                           [ bytes of an HTTP message  ]
```

The TCP header includes transport metadata such as sequence numbers and ports. Its payload carries application bytes. In a plain HTTP exchange over TCP, those bytes can include HTTP headers and an optional body. One HTTP message may span multiple TCP segments. For example, a `POST` can carry submitted data in its request body, and the server's response to a `GET` can carry the requested resource in its response body. Operating systems and networking libraries usually handle the IP and TCP headers so application code can work with HTTP messages.

| Layer | Example | Responsibility |
| --- | --- | --- |
| Application | HTTP | Defines requests, responses, and how their content is interpreted. |
| Transport | TCP | Connects application endpoints and delivers an ordered stream of bytes. |
| Network | IP | Addresses packets and forwards them between networks. |
| Link | Ethernet or Wi-Fi | Carries a frame across an individual network link. |

### Public and Private Addresses

A **public IP address** is globally routable. An internet service provider (ISP) or hosting network can supply it. For an internet-facing service, a public address can belong to the server or to a front end such as a load balancer. Actual reachability also depends on routes, firewall rules, and a service listening on the requested port.

A **private IPv4 address** is meant for use inside a private network. A home or office **local area network (LAN)** can assign different private addresses to its devices. Separate LANs can reuse those same address ranges. Three blocks are set aside for this, `10.0.0.0/8`, `172.16.0.0/12` and `192.168.0.0/16`. The number after the slash says how many leading bits are fixed, so `192.168.0.0/16` runs from `192.168.0.0` to `192.168.255.255`. The similar-looking `192.158.1.38` in the packet example is outside all three. [Private IPv4 address ranges](https://www.rfc-editor.org/rfc/rfc1918.html)

In a typical home IPv4 setup, a router lets several private devices share a public-facing address using **network address translation (NAT)**. It tracks outbound connections so their replies can go to the right device. A port is the number that helps a computer direct traffic to the right program. In the diagram, a laptop and a phone both pick source port 51000. The router gives each connection its own public port, so the two replies come back distinguishable. The public addresses are from blocks reserved for documentation. [Documentation address blocks](https://www.rfc-editor.org/rfc/rfc5737.html)

```mermaid
flowchart TB
    subgraph LAN["Home network with private addresses"]
        direction LR
        L1["Laptop 192.168.1.10"]
        L2["Phone 192.168.1.11"]
    end
    L1 -->|"From 192.168.1.10:51000"| R["Router with NAT, public address 203.0.113.7"]
    L2 -->|"From 192.168.1.11:51000"| R
    R -->|"From 203.0.113.7:40001 and :40002"| S["Web server 198.51.100.20:443"]
```

| Inside the home | As the server sees it | Where the router sends a reply |
| --- | --- | --- |
| `192.168.1.10:51000` | `203.0.113.7:40001` | A reply to port 40001 goes to the laptop |
| `192.168.1.11:51000` | `203.0.113.7:40002` | A reply to port 40002 goes to the phone |

Devices on the LAN can reach one another by private address when the service listens on that interface and firewalls permit the traffic. Inbound connections from the internet require a reachable endpoint. A firewall controls which traffic is allowed, and port forwarding can direct an allowed connection to an internal service. [Traditional NAT](https://www.rfc-editor.org/rfc/rfc3022.html)

### Static and Dynamic Addresses

A **static IP address** stays fixed through configuration or a reservation, which is useful when clients need a stable destination. A **dynamic IP address** is assigned automatically, often through a **Dynamic Host Configuration Protocol (DHCP)** lease. The same address can be renewed or a different one assigned later. A home device usually works with a dynamic address, while a server can also use one if **Dynamic DNS** keeps its hostname's address record updated. A client can have a static address when it needs one.

### Ports and the Localhost Demo

An IP address gets traffic to a network interface. A **port** identifies a transport endpoint, letting the operating system direct traffic to the relevant application. TCP and UDP port fields are 16 bits, so they represent 0 through 65,535. Port 0 is reserved. Servers commonly listen on predictable ports, such as **80 for HTTP**, **443 for HTTPS**, and **22 for SSH**. A URL such as `https://google.com` can omit `:443` because the scheme supplies the default. [IANA service names and port numbers](https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml)

When a browser opens a connection to a server's port 443, the client OS usually chooses a temporary **ephemeral source port**, such as 51000. The responses come back to that client endpoint. The two IP addresses and two port numbers distinguish one TCP connection from another, so a server can handle many clients through the same listening port.

Imagine a development server listening only on the IPv4 loopback address `127.0.0.1`, port 4200. Loopback traffic stays on your machine.

1. Open `http://127.0.0.1:4200` and the server can answer.
2. Change only the port to `4201`. If nothing listens there, the connection fails even though the machine is the same.
3. Try `http://localhost:4200`. The name `localhost` can resolve to `127.0.0.1` or its IPv6 counterpart `::1`. A client that tries only IPv6 would miss this IPv4-only server.

Port 4200 is the default for Angular's development server, which `ng serve` starts. [Angular CLI serve reference](https://angular.dev/cli/serve)

## TCP and UDP

**TCP** and **User Datagram Protocol (UDP)** are transport protocols in the **Internet Protocol Suite**, also called **TCP/IP**. The name of the suite includes TCP even though UDP also runs over IP. IP forwards packets between hosts. The transport protocol determines what the receiving application can expect about delivery, ordering, and message boundaries. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/4)

### TCP Reliability and Ordering

TCP gives applications a reliable, ordered **byte stream** in each direction. The sender splits the stream into segments, and sequence numbers identify positions in the stream. The receiver tracks which bytes arrived and sends acknowledgments. If part of the data is missing, the sender can detect the gap or an acknowledgment timeout and retransmit the missing bytes without resending the entire transfer. The receiver can hold later bytes until the gap is filled, then deliver the data in order and discard duplicates.

**Trace one lost segment.** The receiver has every byte up to 1000 and expects byte 1001 next. The segment carrying 1001–2000 is lost and the one carrying 2001–3000 arrives. The receiver keeps the later bytes in a buffer, but its acknowledgment still names 1001, the first byte it is missing. Once the retransmitted segment fills the gap, the acknowledgment jumps to 3001, and the application receives 1001–3000 in order. A real sender usually has many segments in flight at once and may resend after a timeout or after several repeated acknowledgments.

```mermaid
sequenceDiagram
    participant S as Sender
    participant R as Receiver
    S->>R: Bytes 1–1000
    R-->>S: ACK 1001, the next byte expected
    S-xR: Bytes 1001–2000, lost on the way
    S->>R: Bytes 2001–3000
    Note over R: Buffers 2001–3000 and waits for the gap
    R-->>S: ACK 1001 again
    S->>R: Retransmit bytes 1001–2000
    Note over R: Delivers 1001–3000 to the application in order
    R-->>S: ACK 3001
```

Mail tracking is a useful analogy. If a shipment is reported missing, the sender can replace that shipment. TCP likewise supplies feedback about what arrived. The acknowledgment refers to receipt by the peer's TCP stack. The application still needs its own response if it cares whether a request was processed successfully. If the connection fails and TCP cannot recover it, the application can receive an error. [TCP specification](https://www.rfc-editor.org/rfc/rfc9293.html#section-2.2)

### The TCP Three-Way Handshake

Before normal data exchange, TCP synchronizes the two endpoints' initial sequence numbers and establishes a connection that can carry data in both directions.

```mermaid
sequenceDiagram
    participant Client
    participant Server
    Client->>Server: SYN with client sequence number
    Server->>Client: SYN-ACK with server sequence number
    Client->>Server: ACK of server sequence number
```

1. **SYN.** The client starts the connection and announces its initial sequence number.
2. **SYN-ACK.** The server acknowledges the client's SYN and announces its own initial sequence number.
3. **ACK.** The client acknowledges the server's SYN. Both sides can now maintain the state needed for a bidirectional stream. [TCP connection establishment](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.5)

The handshake adds roughly one network round trip before the client can start a normal exchange on a new connection. Acknowledgments, connection state, buffering, and retransmissions add work. If later bytes arrive before missing earlier ones, the application may wait for the gap to be filled. These costs buy the ordered delivery that a web page, an email, or a message stream can depend on. Common TCP-based examples include HTTP/1.1, HTTP/2, **Simple Mail Transfer Protocol (SMTP)** for email, and traditional WebSockets. HTTP/3 uses **QUIC** over UDP, with QUIC providing the reliability needed above UDP. [HTTP/3 specification](https://www.rfc-editor.org/rfc/rfc9114.html)

### UDP Datagrams and Timely Delivery

UDP sends independent messages called **datagrams**. There is no UDP connection setup or three-way handshake, so a client can send a datagram and the server can immediately reply with one or more datagrams. UDP preserves message boundaries for datagrams that arrive and leaves delivery recovery and ordering to the application or a protocol above it. If the sender sends datagrams 1, 2, 3, and 4, the receiver might see **1, 3, 2**, with **4 missing**. UDP makes no automatic attempt to reorder those received or resend the missing one. [UDP specification](https://www.rfc-editor.org/rfc/rfc768.html)

- **Calls and other live conversations.** A video or audio packet can arrive too late to play. The application may discard late data, conceal a missing piece, and continue with the current feed. Skipping a missing frame keeps the call near live instead of making it wait for an old frame. The application can buffer briefly or recover losses when its latency budget allows.
- **Online games.** Frequent updates such as a player's position can become obsolete quickly. A newer update may be more useful than a retransmission of an older one. Events that must arrive can use a reliable mechanism.
- **DNS.** Traditional lookups often use UDP for a small request and response. DNS also supports TCP, for example when a server marks a UDP response as truncated and the resolver needs to retry for the full answer. [DNS transport requirements](https://www.rfc-editor.org/rfc/rfc7766.html#section-5)

**Watching a video is usually different.** Sites that stream to a large audience commonly cut the video into short files and send them over HTTP. The transport resends lost bytes, and a few seconds of video saved ahead in the player hide the wait. In an interview, avoid saying that a video site needs UDP because it serves video. Ask how much delay the viewer can accept. [HTTP Live Streaming](https://www.rfc-editor.org/rfc/rfc8216.html)

| Property | TCP | UDP |
| --- | --- | --- |
| What the application receives | An ordered stream of bytes | Individual datagrams that may arrive out of order |
| Initial exchange | Establishes a bidirectional connection | Can send a datagram immediately |
| Lost data | Transport detects and retransmits missing data | Recovery is up to the application or a higher-level protocol |
| Typical reason to choose it | All the data matters and byte order matters | A small exchange should start immediately, or newer data is more useful than waiting for missing older data |

UDP reduces transport overhead, especially setup and waiting for retransmissions. Actual speed depends on the network and the work handled above UDP. For an email, every sentence matters, so reliable delivery is useful. For a live call, recovery is useful only if the recovered data can still be played in time. These different requirements explain why both transport protocols exist.

## DNS

The **Domain Name System (DNS)** is a distributed, hierarchical system for looking up information about names. It lets users enter a hostname such as `google.com` instead of memorizing IP addresses. The lookup is like finding a contact's number in a phone book. Once the client has a usable address, it can connect to the web server and exchange requests and responses. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/5)

### Who Registers and Manages Domain Names

Registering a domain is like leasing a storefront. The mall's management coordinates the overall system, while the tenant uses a leasing office to request a particular space. On the internet, the registration process also has several roles.

| Role | Responsibility |
| --- | --- |
| **ICANN** | The Internet Corporation for Assigned Names and Numbers is a nonprofit that coordinates the global naming system and accredits registrars for generic top-level domains. |
| **Registry** | Operates a top-level domain such as `.com`, maintains its registration database, and publishes the DNS delegations that tell resolvers which name servers handle registered domains. |
| **Registrar** | Checks availability, submits a customer's registration to the appropriate registry, and helps manage renewals, transfers, and name-server settings. |
| **Registrant** | The person or organization holding the registration and deciding how the domain should be used. A name that is already registered, such as `google.com`, is unavailable to another registrant through ordinary registration. |
| **Authoritative DNS provider** | Hosts the domain's DNS records and answers queries for them. This can be the registrar's DNS service or a separate provider selected by the registrant. |

GoDaddy, Namecheap, and HostGator are examples of places to obtain domains. Google Domains was another until Squarespace acquired its registrations in 2023. The purchase or renewal goes through the registrar or reseller, while changes such as pointing a hostname at a server are made in the domain's DNS records. [ICANN on registration roles](https://www.icann.org/resources/pages/about-icann-faqs-2019-02-25-en) · [Google Domains migration](https://support.squarespace.com/hc/en-us/articles/17131164996365-About-the-Google-Domains-migration-to-Squarespace)

### How a DNS Lookup Works

1. The browser and operating system can reuse a cached answer for the hostname. When they need an answer from the network, the client asks its **recursive resolver**, which may be supplied by the ISP or configured separately.
2. If the resolver needs to work from the top of the hierarchy, it asks a **root name server** and learns which servers handle the top-level domain, such as `.com`. The top-level-domain server then refers it to the domain's **authoritative name servers**.
3. An authoritative server answers from the domain's DNS records. An **A record** maps a name to an IPv4 address. An **AAAA record** gives an IPv6 address. A **CNAME record** makes one name an alias for another, so the resolver looks up that other name next. Sites often point a name such as `www` or `images` at their CDN this way. The resolver returns the answer to the client. A hostname can have multiple addresses.
4. The client uses an address from the answer to connect to the application's port. The browser sends the web request to the application server. The DNS response supplies the destination information, and the web server supplies the requested content. [DNS concepts and resolution](https://www.rfc-editor.org/rfc/rfc1034.html) · [IPv6 DNS records](https://www.rfc-editor.org/rfc/rfc3596.html)

```mermaid
sequenceDiagram
    participant B as Browser and OS
    participant R as Resolver
    participant Root as Root server
    participant T as .com server
    participant A as Authoritative
    B->>R: Address for google.com?
    R->>Root: google.com?
    Root-->>R: Ask the .com servers
    R->>T: google.com?
    T-->>R: Ask Google's name servers
    R->>A: google.com?
    A-->>R: A record and its TTL
    R-->>B: The address, cached until the TTL ends
    Note over B: Connect to that address on port 443
```

The resolver can start from the closest useful answer it has cached. If it already knows the domain's authoritative servers, it can ask one directly. If it has a fresh address for the hostname, it can return that address without contacting any of the servers in the diagram.

You can run a lookup yourself. In a terminal, `nslookup google.com` prints the resolver's answer, such as `142.251.211.238`. The address can change over time and from place to place. Pasting it into a browser may reach Google. In general, a shared web server may need the original hostname to choose the site, and HTTPS certificates are usually issued for names.

A DNS answer has a **time to live (TTL)**, the amount of time it can be cached. The browser, operating system, and recursive resolver can each reuse applicable cached answers. This avoids repeating the full lookup for every visit. A cached address can remain in use until the TTL expires even if a record has changed. Static server addresses are convenient, and **Dynamic DNS** can update a record when its server's public address changes. [DNS caching and record TTLs](https://www.rfc-editor.org/rfc/rfc1034.html#section-3.6)

A public application needs an internet-reachable endpoint that accepts traffic on the intended port. That endpoint can be the server itself or a public load balancer that forwards to private servers. DNS publishes the address users should connect to. Routing and firewall rules determine whether the connection can reach it. A home router can have a public-facing address while its firewall blocks unsolicited inbound requests. A public web endpoint allows the intended traffic so the application can receive a request and respond.

### Anatomy of a URL

A **Uniform Resource Locator (URL)** identifies how and where a resource can be accessed. Take `https://domains.google.com/get-started`, an address from the former Google Domains site.

| Part | Example | Meaning |
| --- | --- | --- |
| **Scheme** | `https` | Specifies how to access the resource. HTTPS is HTTP over a secure connection. |
| **Hostname** | `domains.google.com` | The name the client resolves. |
| **Subdomain** | `domains` | A label under the registered domain. A subdomain can identify a different website or service with its own DNS records. |
| **Registered domain** | `google.com` | The name held by the registrant in this example. `google` is the second-level label and `com` is the top-level label. |
| **Top-level domain (TLD)** | `.com` | The rightmost part of the DNS hierarchy in the displayed hostname. Examples include `.com`, `.jp` for Japan, and `.io`, which is common among tech sites. |
| **Path** | `/get-started` | Identifies a resource or route on the chosen host. A path can have multiple slash-separated segments. |

A subdomain appears in the hostname, such as `domains.google.com`. A subdirectory or application route appears in the path, such as `google.com/get-started`. One registration can support many subdomains. The web server or application defines the content available at each path. `www` is a conventional subdomain, and the site can configure it to redirect to the main hostname. A URL can also contain query parameters after `?`, such as `?lang=en`. The client resolves the hostname and sends the path and query to the application. [URI syntax](https://www.rfc-editor.org/rfc/rfc3986.html)

An explicit port appears after the hostname, as in `http://localhost:8080`. Without one, HTTP defaults to 80 and HTTPS defaults to 443. Other schemes illustrate how the parts are interpreted.

- `ftp://ftp.example.com/pub/file.txt` names an FTP server and the file `file.txt` inside its `pub` directory. **File Transfer Protocol (FTP)** is used to transfer files between computers.
- `ssh://username@example.com:22` identifies a **Secure Shell (SSH)** connection to `example.com` on port 22 under the account `username`.
- `file:///C:/path/file.txt` identifies a local file on a Windows C drive. This scheme can access a file without connecting to a web server.

For a web visit, the scheme determines how to communicate, DNS looks up the host, IP routes traffic to the destination, the transport and port identify the service endpoint, and the HTTP path selects the requested resource.

### Put the Pieces Together

Suppose you open `https://neetcode.io/courses` with no cached answers or open connections. This example uses HTTP/1.1 over TCP. TLS (Transport Layer Security) lets the browser check the server's identity and set up an encrypted connection.

```mermaid
sequenceDiagram
    participant B as Browser
    participant D as DNS resolver
    participant S as neetcode.io server
    B->>D: Address for neetcode.io?
    D-->>B: IP address, with a TTL
    B->>S: TCP SYN to port 443
    S-->>B: SYN-ACK
    B->>S: ACK, then the TLS handshake begins
    S-->>B: Certificate for neetcode.io and key agreement
    B->>S: GET /courses, encrypted
    S-->>B: 200 OK with the HTML, encrypted
    Note over B: Parse the HTML and request its scripts, styles, and images
```

| Step | Protocol | Covered in |
| --- | --- | --- |
| Turn the hostname into an address | DNS, usually over UDP | [[#How a DNS Lookup Works]] |
| Open a reliable connection to port 443 | TCP | [[#The TCP Three-Way Handshake]] |
| Check the server's identity and agree on keys | TLS | [[#HTTPS, TLS, and the NeverSSL Demo]] |
| Ask for the page and read the status | HTTP | [[#Requests, Responses, and Endpoints]] |

**Count the waits.** With TLS 1.3, the TCP handshake, the TLS handshake and the page request each take one round trip. If a round trip takes 80 ms, the HTML starts arriving after about 240 ms, plus the DNS lookup and the server's own work. A server closer to the viewer shortens all three.

A second visit can reuse a cached address or an open connection. A fresh browser cache entry can even save the web request. With HTTP/3, QUIC integrates the TLS handshake into its connection setup, which saves one of those round trips. [Using TLS to secure QUIC](https://www.rfc-editor.org/rfc/rfc9001.html)

> **Try it.** The browser opens `https://api.example.com/videos/42` over a new TCP connection. Which part does DNS look up? Which port does the browser use? Who decides what `42` means?

DNS looks up `api.example.com`. HTTPS supplies the default port `443`. The browser sends `/videos/42` in the HTTP request, and the app interprets `42` as the video ID.

# APIs

## HTTP

**Hypertext Transfer Protocol (HTTP)** defines how a client asks a server to act on a resource and how the server reports the result. A browser loading a page, a mobile app submitting a form, and one backend calling another can all use HTTP. It is an application-layer protocol, where developers decide what operations to expose, what the requests carry, and how the responses describe success or failure. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/6)

### Clients, Servers, and Remote Calls

The **client** is the caller in an exchange. It initiates a request for a resource or a service. The **server** is the callee. It listens for requests, performs the requested work if permitted, and sends a response. A browser on a laptop is one example of a client. A phone app, email program, command-line tool, or backend service can fill the same role. A web server serves pages and API responses, an email server handles mail, and a database server serves requests for stored data.

These roles describe a particular exchange. For example, a browser calls Google, and Google could then call a third-party service while building its response. Google serves the browser and acts as the client of that third party. A peer-to-peer application can act as both caller and callee in different exchanges.

A **remote procedure call (RPC)** asks code running elsewhere to execute a procedure. Imagine a browser calls `listVideos("neetcode")` to look up videos or populate a feed. The browser code collects the search term and renders the result. The server code has access to the video index, executes the lookup, and returns the matching records. A client library can expose the request as an ordinary-looking function call. The underlying call still crosses a network and can fail or time out. In the broad sense, any request for remote work is an RPC. An RPC-style API specifically exposes named operations, while HTTP also supports resource-oriented APIs.

### HTTP and the Transport Beneath It

IP provides best-effort delivery of packets to a destination. TCP adds connection setup and retransmission and delivers an ordered stream of bytes. HTTP supplies the application meaning of those bytes, including the method, target, headers, content, and response status. HTTP/1.1 and HTTP/2 run over TCP. HTTP/3 carries the same HTTP semantics over QUIC, which runs over UDP and provides reliable streams. [HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110.html) · [HTTP/2](https://www.rfc-editor.org/rfc/rfc9113.html) · [HTTP/3](https://www.rfc-editor.org/rfc/rfc9114.html)

HTTP is **stateless** at the message level. A request has a meaning of its own, and multiple request-response exchanges can share one transport connection. Applications can still store resources and carry user context through mechanisms such as cookies or credentials supplied with a request. Libraries and browsers handle connection setup and reuse, while the server application handles the request and returns an application-level outcome.

### YouTube Search in Chrome DevTools

1. Open `https://youtube.com`, right-click the page, choose **Inspect**, and open **Network**. With the panel open, search for **neetcode**. One page action can produce a document request and many supporting requests for scripts, stylesheets, images, data, or telemetry.
2. Read the request table. **Name** identifies the network item, **Status** shows the HTTP result or a browser outcome such as blocked or canceled, **Type** distinguishes a document, script, image, or API request, and **Initiator** shows what triggered it. **Size**, **Time**, and the **Waterfall** show transfer or cache information and the timing of requests. Expect background fetches too, and resources supplied by a service worker or memory cache.
3. Right-click the table's column headings and enable **Protocol**. If the results document shows `h3`, it came over HTTP/3. The URL scheme is still `https`. Chrome reports the protocol in use for each recorded request.
4. Open `results?search_query=neetcode` and inspect **Headers**. The **General** summary shows the complete request URL, method `GET`, and response status `200 OK`. In **Request Headers**, the HTTP/3 pseudo-headers `:authority`, `:method`, `:path`, and `:scheme` show the destination and request control data. The path is `/results` and the query parameter is `search_query=neetcode`. The browser's `Accept` header lists supported formats including HTML. Look for accepted encodings and language, cookies, and browser identification through headers such as `User-Agent` or client hints.
5. In **Response Headers**, inspect `Content-Type: text/html; charset=utf-8`, then check **Response** for the HTML document. `Accept` describes what the client can consume. `Content-Type` describes the representation that the server sent. You may also see Brotli compression via `Content-Encoding: br`, cache controls, and an `Alt-Svc` advertisement for HTTP/3. A response can use `Set-Cookie` to ask the browser to store or change a cookie and `Cache-Control` to specify caching behavior.
6. Select a background `POST`, such as a YouTube `/api/stats/…` request. **Payload** lets you inspect submitted data separately from URL query parameters. Telemetry can use that body, and so can an account form, a comment, or an upload. The particular requests and values depend on the visit. [Chrome DevTools Network reference](https://developer.chrome.com/docs/devtools/network/reference/)

Enter the `http` form of the YouTube URL and you still land on the secure site. **HTTP Strict Transport Security (HSTS)** lets a site declare that the browser must use HTTPS. After learning the policy over HTTPS, or getting it from a preload list, the browser can rewrite the URL locally before sending a request. A server-side redirect is a separate mechanism that sends a redirection response after receiving a request. Landing on HTTPS alone leaves both mechanisms possible. [HSTS specification](https://www.rfc-editor.org/rfc/rfc6797.html)

### Requests, Responses, and Endpoints

Here is a simplified HTTP/1.1 version of the search exchange, shown before encryption. Each message starts with a line of text and header fields, followed by a blank line. The optional body can contain text or binary data. HTTP/2 and HTTP/3 encode the same information in binary frames. [HTTP/1.1 message format](https://www.rfc-editor.org/rfc/rfc9112.html#section-2.1)

```http
GET /results?search_query=neetcode HTTP/1.1
Host: www.youtube.com
Accept: text/html
Cookie: PREF=hl=en

HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Content-Length: 21
Cache-Control: no-cache, no-store

<title>Search</title>
```

| Message Part | What It Tells the Receiver |
| --- | --- |
| **Request method** | The operation the client wants to perform, such as `GET` or `POST`. |
| **Request target** | The resource identified by the URL. Its host selects the service, and the path and optional query identify what the client is asking for. |
| **Request fields** | Metadata about the client or message, such as credentials, accepted formats, and the content type of a submitted body. |
| **Request body** | Optional content, such as JSON, a form submission, or a file. The method and endpoint contract determine how to interpret it. |
| **Response status and fields** | The status indicates the outcome. Fields describe the response content, caching, cookies, and other metadata. |
| **Response body** | A returned representation or error details when the response has content. A web page can be HTML, and an API response can be JSON. |

A **route** is a URL path or path pattern that the application handles. An **endpoint** is commonly specified as an HTTP method plus a route. The same path can serve distinct operations. Imagine `GET /` returning the YouTube homepage and a hypothetical `POST /` creating an account. Both target the same path but select different server behavior.

### Methods, Idempotence, and Caching

The usual CRUD mapping is **Create** with `POST`, **Read** with `GET`, **Update** with `PUT` or `PATCH`, and **Delete** with `DELETE`. HTTP defines the methods more precisely than this mapping. `PUT` can create a resource at a known target as well as update it. `POST` asks the target to process the submitted content, which can create a comment, register an account, submit analytics, or upload a video.

| Method | Expected Use | Effect of Repeating the Same Request |
| --- | --- | --- |
| `GET` | Retrieve the current representation, such as the homepage or search results. Supply ordinary read parameters in the path or query. | **Safe** and **idempotent**. The client requests a read, and the data can still change between reads because of other activity. |
| `POST` | Submit data for processing. Creating a resource is a common case. | The method offers no idempotence guarantee. Sending the same create-comment request twice can create two comments unless the API adds a deduplication mechanism. |
| `PUT` | Set the target resource to the supplied representation. A new target can be created. | **Idempotent**. Setting the same email address repeatedly has the same intended effect as setting it once. |
| `PATCH` | Apply a partial change to a resource. | Depends on the change. Setting a title to “Morning Walk” twice has the same effect as doing it once. Appending a word twice can change the title twice. [PATCH semantics](https://www.rfc-editor.org/rfc/rfc5789.html#section-2) |
| `DELETE` | Remove the association with the targeted resource. | **Idempotent**. The first call might return `200` or `204` and a later call `404`. The intended end state is that the target is gone. |

**Idempotence** describes the intended effect on the server after one or several identical requests. It leaves room for different response bodies or status codes, and for incidental effects such as logging. **Safety** describes the read-only operation the client asks for. A `GET` that creates an account breaks that contract, even if a server can be programmed that way. A `GET` body has no generally defined HTTP semantics and some implementations reject it. A search can safely put ordinary filter values in the query string. Credentials belong in the appropriate request body or authorization field over HTTPS because URLs are often stored in histories, logs, and other shared places. TLS provides in-transit protection for both the request target and the body. [HTTP methods](https://www.rfc-editor.org/rfc/rfc9110.html#section-9) · [Sensitive information in URIs](https://www.rfc-editor.org/rfc/rfc9110.html#section-17.9)

**Cacheability** is a separate property. `GET` responses are commonly cached when the policy permits it. Cache controls, freshness, and request context determine whether a stored response can be reused. `POST` responses are cacheable only with the specific freshness and `Content-Location` conditions defined by HTTP, and such caching is uncommon. Responses to `PUT` and `DELETE` are non-cacheable, and successful writes can invalidate a stored response for the target. [HTTP method definitions](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.3) · [HTTP caching rules](https://www.rfc-editor.org/rfc/rfc9111.html)

### HTTP Status Codes

Status codes let clients tell whether they should use the result, follow another location, correct the request, or handle a service failure. A successful transport exchange can carry an HTTP error response. Choose the status that describes the outcome so callers can respond correctly.

| Class | Meaning and Representative Codes |
| --- | --- |
| **1xx** | An interim message. `100 Continue` tells a client that sent `Expect: 100-continue` that it can proceed with its request body. `101 Switching Protocols` accepts an upgrade, as in a traditional WebSocket handshake. |
| **2xx** | Success. `200 OK` succeeded and can carry the requested representation. `201 Created` means the request created a resource, for example a new comment or a newly created `PUT` target. `204 No Content` succeeds without response content. |
| **3xx** | The client takes further action to complete or reuse the result. `300 Multiple Choices` offers alternatives. `301 Moved Permanently` supplies a new permanent URI. The class also covers temporary redirects and cases such as `304 Not Modified` for reusing cached content. |
| **4xx** | The request cannot be fulfilled as submitted. `400 Bad Request` can report invalid syntax or parameters, such as an input string an endpoint rejects. `401 Unauthorized` means valid authentication credentials are missing. `403 Forbidden` fits a signed-in user trying to delete someone else's video. `404 Not Found` means the resource was unavailable at the target or the server chose to conceal it. `429 Too Many Requests` asks a caller over its rate limit to slow down, and a `Retry-After` header can say for how long. |
| **5xx** | The server or a gateway failed to fulfill the request. `500 Internal Server Error` is a general server failure, `502 Bad Gateway` means a gateway received an invalid upstream response, `503 Service Unavailable` can indicate temporary overload or maintenance, and `504 Gateway Timeout` means the upstream didn't answer in time. |

For a protected endpoint, `401` and `403` answer different questions. Authentication establishes who the caller is. Authorization determines what that caller may do. A `201` describes creation specifically. An update of an existing resource can instead return `200` or `204`. After a `504`, the upstream may still have finished the work, so treat a retried write with the same care as one whose response was lost. [HTTP status code definitions](https://www.rfc-editor.org/rfc/rfc9110.html#section-15) · [429 Too Many Requests](https://www.rfc-editor.org/rfc/rfc6585.html#section-4)

### HTTPS, TLS, and the NeverSSL Demo

Plain HTTP resembles mailing valuables in a transparent box. Someone in a position to observe the connection could read its contents, and an intermediary could tamper with them. Picture a password submitted this way on public Wi-Fi. **HTTPS** protects the HTTP exchange using **Transport Layer Security (TLS)**. In the usual web setup, the browser validates the server's certificate for the hostname, the endpoints agree on session keys, and authenticated encryption protects the data against reading or modification in transit. Encryption is reversible by the endpoints holding the appropriate keys. A hash serves a different purpose and the server does not decrypt a hash to recover the original request. **Secure Sockets Layer (SSL)** is TLS's obsolete predecessor, although the older name still appears in conversation and product labels. [TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446.html) · [Deprecation of SSL 3.0](https://www.rfc-editor.org/rfc/rfc7568.html)

Visit `http://neverssl.com`, a site kept on plain HTTP, and Chrome shows a **Not secure** label. The label describes the connection. Content and form input on such a connection can be observed or modified in transit. An HTTPS connection gives applications a reliable way to recognize the server and protect their exchanges while keeping the HTTP request-response interface.

## WebSockets

**WebSocket** gives a client and server an open message channel. The client initiates the connection, then either side can send data independently while it stays open. This is **full-duplex** communication. It suits a group chat where the server needs to deliver messages immediately and each viewer can send a message at any moment. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/7)

### Other Application Protocols

| Protocol | Purpose and Typical Transport |
| --- | --- |
| **HTTP** | Web pages and API exchanges. Plain HTTP defaults to port 80 and HTTPS to 443. HTTP/1.1 and HTTP/2 use TCP, and HTTP/3 uses QUIC over UDP. |
| **FTP** | **File Transfer Protocol** transfers files. The traditional TCP control connection uses port 21, and a separate connection carries file data. |
| **SMTP** | **Simple Mail Transfer Protocol** transfers email. TCP port 25 is the usual server-to-server relay port. |
| **SSH** | **Secure Shell** gives authenticated access to a remote machine, for example to run an interactive shell. Its usual TCP port is 22. |
| **WebSocket** | A persistent two-way message channel. The classic protocol is layered over TCP. |
| **WebRTC** | Real-time audio, video, and data. WebRTC commonly uses UDP to keep media latency low and has TCP relay or connection options for networks where direct UDP is unavailable. |

The transport choice depends on delivery and latency needs. Email and file transfers need accurate delivery. In real-time audio or video, getting current media quickly can be more valuable than waiting for every delayed piece. [IANA port registry](https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml) · [SMTP specification](https://www.rfc-editor.org/rfc/rfc5321.html) · [WebRTC transports](https://www.rfc-editor.org/rfc/rfc8835.html)

### A Chat App With Polling

HTTP works for loading the Twitch page, listing streamers, and fetching initial data. To keep the chat current using ordinary request-response calls, the browser could ask for new messages every minute. A message posted just after one poll waits almost a full interval to appear. Polling once a second improves responsiveness but makes every active viewer send requests even when nobody has posted. A slowly changing feed, such as a Twitter timeline checked every few seconds, can tolerate polling. A busy live chat can produce hundreds of messages each minute, and their display order also matters.

Repeated polling consumes request and response work even on a reused connection. HTTP/1.1 supports persistent connections and HTTP/2 can multiplex requests. A new TCP connection is therefore only a possible cost of polling. The recurring checks, headers, processing, and delay still remain. [HTTP/1.1 persistence](https://www.rfc-editor.org/rfc/rfc9112.html#section-9.3) · [HTTP/2 streams](https://www.rfc-editor.org/rfc/rfc9113.html#section-5)

### Long Polling and Server-Sent Events

Two other options keep using HTTP. With **long polling**, the server holds each request open until it has news, replies, and the client asks again. With **server-sent events (SSE)**, one response stays open and the server writes events to it as they happen. If the connection drops, the browser reconnects by itself and can send the ID of the last event it received, so the server can fill the gap. [HTTP long polling](https://www.rfc-editor.org/rfc/rfc6202.html) · [Server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html)

| Approach | How news reaches the client | Good fit |
| --- | --- | --- |
| **Polling** | It waits for the client's next timed request. | A feed that changes slowly |
| **Long polling** | The server answers the waiting request as soon as it has news. | Occasional updates where a long-lived stream isn't an option |
| **SSE** | The server writes to one open response at any time. The client sends with ordinary requests. | Notifications, live scores, progress of a long job |
| **WebSocket** | Either side sends at any time on one connection. | Group chat, multiplayer games |

Ask who needs to speak. If only the server has news, SSE is often enough. If both sides send often, use WebSocket.

### The WebSocket Handshake and Message Flow

1. The client opens the connection and sends an HTTP/1.1 `GET` handshake with headers such as `Upgrade: websocket`, `Connection: Upgrade`, `Sec-WebSocket-Key`, and `Sec-WebSocket-Version`.
2. If the server supports WebSocket and accepts the request, it replies with `101 Switching Protocols` and handshake fields including `Sec-WebSocket-Accept`. The same connection then carries WebSocket frames.
3. The browser can send several chat messages without waiting for a response to each one. The server can send messages from other viewers while the browser is idle or concurrently sending its own messages. The application decides whether a message needs an acknowledgment. The client can stop making periodic checks. [WebSocket handshake and framing](https://www.rfc-editor.org/rfc/rfc6455.html#section-4)

```mermaid
sequenceDiagram
    participant A as Viewer A
    participant S as Chat Server
    participant B as Viewer B
    A->>S: GET with WebSocket upgrade
    S-->>A: 101 Switching Protocols
    Note over S,B: Viewer B already has an open connection
    A->>S: Send first chat message
    A->>S: Send second chat message
    B->>S: Send a chat message
    S-->>A: Deliver Viewer B's message
    S-->>B: Deliver Viewer A's messages
```

The default ports are **80** for `ws://` and **443** for `wss://`, which uses TLS. Chrome, Firefox, and Edge expose a browser WebSocket API. Common server environments can support the other end, for example a Node.js WebSocket server library, Django Channels, or ASP.NET Core. The network path also matters. An intermediary or firewall can block an upgrade or drop a long-lived connection. The server tracks open connections and subscriptions, and the application needs a recovery strategy if the connection breaks. Reconnecting and asking for events since the last received message ID can fill a gap when the server retains the history. TCP preserves order on one connection. Ordering across users and reconnections depends on how the application labels and distributes events. [WebSocket schemes and abnormal closure](https://www.rfc-editor.org/rfc/rfc6455.html)

HTTP/2 multiplexes concurrent exchanges and allows streaming data on HTTP streams. Some applications can therefore stream updates using HTTP. WebSocket still provides its own message framing and browser API for independent two-way sends. HTTP/2 and HTTP/3 can even carry WebSocket over an extended `CONNECT` stream when both endpoints support the extension. The `GET` and `101` shown above are specific to the HTTP/1.1 handshake. Use the communication shape to choose a design. A busy group chat, interactive game, or streaming app's live controls can benefit from full duplex. [HTTP/2](https://www.rfc-editor.org/rfc/rfc9113.html) · [WebSocket over HTTP/2](https://www.rfc-editor.org/rfc/rfc8441.html) · [WebSocket over HTTP/3](https://www.rfc-editor.org/rfc/rfc9220.html)

### Twitch Chat in Chrome DevTools

1. Open a live stream and reload with **Network** recording. Filter for `ws` to find `irc-ws.chat.twitch.tv`. Confirm the type and protocol say `websocket`, since a text filter can also match other requests. The open connection can appear as **Pending**.
2. Select that row and open **Headers**. Expect a chat URL on `irc-ws.chat.twitch.tv`, method `GET`, and status `101 Switching Protocols`. This is the initial HTTP exchange that established the WebSocket, before the chat frames started flowing.
3. Open **Messages**. New rows show message data, length, and arrival time. The IRC-style payload includes metadata such as display name, badges, and color, followed by a `PRIVMSG` identifying the channel and message text. Pick one message and find the same text in the stream chat. The frame delivered it without a fresh fetch from the browser.

Twitch can change how its site carries chat. Its IRC developer docs list `wss://irc-ws.chat.twitch.tv:443` for secure WebSocket clients and point new chatbot integrations to EventSub and the Twitch API. [Twitch IRC concepts](https://dev.twitch.tv/docs/chat/irc/) · [Twitch chat migration guide](https://dev.twitch.tv/docs/chat/irc-migration/)

## API Paradigms

An **Application Programming Interface (API)** defines the operations another program can use, the inputs each operation expects, and the results it supplies. A class's public methods are an API. So are the browser's `localStorage.getItem()` and `localStorage.setItem()` methods, which an application could use to remember a light or dark theme for that origin on that browser. A network API applies the same idea across processes or machines. This lesson compares **REST**, **GraphQL**, and **gRPC** for network APIs. It also mentions XML-based **SOAP** and **webhooks**, where a service calls a registered URL when an event occurs. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/8) · [Web Storage standard](https://html.spec.whatwg.org/multipage/webstorage.html) · [SOAP specification](https://www.w3.org/TR/soap12-part1/)

### REST, Resources, and Stateless Requests

**Representational State Transfer (REST)** is an architectural style. A service that follows its constraints is **RESTful**. Web APIs commonly implement it over HTTP. Client-server separation gives the client responsibility for its interface and the server responsibility for its resources, so they can evolve independently within the contract. A uniform interface gives operations predictable semantics. Fielding's full style also includes cache constraints, layered components, and optional code on demand. Its uniform interface includes identifying resources, manipulating them through representations, self-descriptive messages, and using hypermedia to guide available transitions. HTTP alone leaves these design choices open. [Fielding's REST dissertation](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm)

Name **resources** with nouns and use HTTP methods for actions. In an illustrative YouTube API, `GET /videos` lists videos, `GET /videos/{videoId}` retrieves one, and `GET /videos/{videoId}/comments` retrieves its comments. The placeholder `{videoId}` is a **path parameter**, replaced with a concrete identifier such as `abc123`. A **query parameter** after `?` supplies options such as filters or paging. Use `&` between query parameters. `POST /videos` can submit a new video to the collection. The method communicates the action without needing route names such as `/getVideos` or `/uploadVideo`.

**Statelessness** means the server can interpret each request using the information in that request and the resources it manages. A server can store videos, comments, user records, and permissions in a database. The design constraint concerns conversational state left by earlier requests. A client can send its current position and credentials with each request. Cookies, browser session storage, and local storage are different mechanisms for keeping client information. A cookie containing only a key into a server-held conversation still leaves the server dependent on that conversation.

### Paging Through a Video Feed

Suppose the homepage initially shows ten videos, with another ten loaded on scroll or when the viewer switches pages. In a stateful design, server A could remember that this viewer already received page one. If a load balancer sends the next request to server B, B needs that history through shared session state or traffic affinity. In the stateless design, the client supplies the page position each time.

| Request Target | Work for Any Server Instance |
| --- | --- |
| `/videos?offset=0&limit=10` | Start at the beginning of the chosen sort order and return up to ten videos. |
| `/videos?offset=10&limit=10` | Skip the first ten and return up to ten more. |

The client keeps the current position and can request a different page size within the service's allowed bounds. Each server can independently interpret a request using the same video data. A load balancer can distribute consecutive calls across replicas, which makes adding application servers easier. Replicas still need suitable access to the underlying data. The list also needs a defined ordering to make offsets meaningful.

### JSON Representations

REST APIs often accept and return **JavaScript Object Notation (JSON)** because it is portable, readable, and easy to inspect. It resembles a JavaScript object literal but has its own grammar, and REST can carry other declared media types. In a JSON object, property names are double-quoted strings. A value can be a double-quoted string, number, boolean, `null`, object, or array. Arrays can contain scalar values or objects. JSON has one number syntax that supports both whole numbers and fractional forms. A decoder chooses how to represent them in its own language. Single quotes and comments are invalid in standard JSON. [JSON specification](https://www.rfc-editor.org/rfc/rfc8259.html)

This profile combines names, a boolean, a number, a nested address, an array of phone-number objects, an array of children's names, and a null spouse field. Postal codes and phone numbers stay strings because they are identifiers and may contain leading zeroes, spaces, or punctuation.

```json
{
  "firstName": "John",
  "lastName": "Smith",
  "isAlive": true,
  "loginCount": 27,
  "address": {
    "streetAddress": "21 Second Street",
    "city": "New York",
    "state": "NY",
    "postalCode": "10021"
  },
  "phoneNumbers": [
    { "type": "home", "number": "212 555-0100" },
    { "type": "office", "number": "646 555-0100" }
  ],
  "children": ["Catherine", "Thomas", "Trevor"],
  "spouse": null
}
```

Text encodings send characters for field names and values. A binary schema-based encoding can be more compact. The REST contract can still document or validate a schema for a JSON representation.

### Over-Fetching and Under-Fetching

Imagine rendering a video with five comments. Each comment card needs the comment body, the author's username, and the author's profile image.

| Problem | How It Appears in the Comment List |
| --- | --- |
| **Over-fetching** | A complete user record includes country, join date, and other fields the card never displays. The network carries those fields for every user fetched, and the client discards them. |
| **Under-fetching** | A video endpoint provides the video, a comments endpoint gives comments, and a user endpoint supplies each author's name and image. The UI has to combine several calls, some of which depend on IDs from earlier responses. An endpoint that serves only one field per call produces an even larger fan-out. |

```mermaid
sequenceDiagram
    participant C as Client
    participant R as REST API
    participant G as GraphQL API
    C->>R: GET /videos/42
    R-->>C: The whole video record
    C->>R: GET /videos/42/comments
    R-->>C: Five comments with author IDs
    C->>R: GET /users/{id}, once per author
    R-->>C: Five full user records
    C->>G: POST /graphql with one query
    G-->>C: Video, comments, and each author's name and image only
```

Assume five different authors. This REST design makes **seven requests** for one video, one comment list and five authors. The client already knows video ID 42, so it can request the video and comments together. Once the comments reveal the author IDs, it can fetch all five authors in parallel. That takes two rounds of requests if the client can run them concurrently. The GraphQL design uses one client request, but the server may still perform all seven lookups.

A REST API can offer purpose-built representations, sparse fieldsets, or optional expansion. Each option needs a documented server contract. Repeatedly adding view-specific endpoints can make that contract harder to maintain. GraphQL makes field selection and following relationships part of the query interface.

### GraphQL and the SpaceX Explorer

**GraphQL** is a query language and runtime built around a typed schema. Facebook developed it for its mobile applications in 2012 and published it in 2015. A client can request the comment body and just the two author fields it needs, along with video fields, in one operation. The server validates the selection against the schema and uses field resolvers to supply the data. One client request can still trigger multiple backend lookups, so resolving and batching efficiently are server responsibilities. Smaller result payloads and fewer client round trips can help mobile clients on slower links. [Facebook's GraphQL introduction](https://engineering.fb.com/2015/09/14/core-infra/graphql-a-data-query-language/) · [GraphQL execution](https://graphql.org/learn/execution/)

| Operation | Purpose |
| --- | --- |
| **Query** | Read fields and related objects. |
| **Mutation** | Create, change, or delete data and select fields to return from the result. |
| **Subscription** | Receive a stream of results as events occur. |

A deployment commonly exposes one `/graphql` endpoint. An HTTP `POST` can carry a JSON body with a `query` string and optional `variables` and `operationName`. The query string has GraphQL syntax, while the response is usually JSON. The GraphQL-over-HTTP draft requires support for `POST` and permits `GET` for queries as well, with the operation in URL parameters. Mutations require a method with write semantics. Sending every operation as a `POST` leaves fewer opportunities for ordinary URL-keyed HTTP caching. Queries served by `GET` can use HTTP caching when permitted, and GraphQL clients can also cache data by object identity. [GraphQL specification](https://spec.graphql.org/September2025/) · [GraphQL over HTTP](https://http-spec.graphql.org/draft/#sec-Request) · [GraphQL caching](https://graphql.org/learn/caching/)

Many GraphQL services offer an **Explorer**, a page that lists the fields in the schema and builds a query as you tick boxes. This example uses a community API containing SpaceX launch data. `launchesPast(limit: 10)` asks for up to ten past launches. The API chooses the default ordering unless the request supplies a supported sort. The query below selects values such as mission name, local launch date, site name, article and video links, and rocket name. [Community SpaceX GraphQL project](https://github.com/apollographql/spacex)

```graphql
query PastLaunches {
  launchesPast(limit: 10) {
    mission_name
    launch_date_local
    launch_site {
      site_name_long
    }
    links {
      article_link
      video_link
    }
    rocket {
      rocket_name
    }
  }
}
```

The response puts a list at `data.launchesPast` and mirrors the field selections inside each item. The FalconSat launch, for example, carries a nested `"rocket": { "rocket_name": "Falcon 1" }` value. The site and links are nested in the same manner.

1. Uncheck `rocket` to remove the entire rocket selection. Re-enable it to choose individual fields.
2. Narrow `rocket` to `first_stage` and drill into its `cores`. An object selection needs subfields, so choosing a bare object produces a validation error. Keep `status` and leave out items such as reuse count and flight if you don't need them.
3. Toggle other selections, such as missions, the launch's flight number, or ships. A client can bring related data into the same response and skip sections it does not need.
4. Look through other schema entries such as launch pads. A Tesla field would fail validation if the schema has no such field. The Explorer's ability to browse choices comes from the schema. Mutations also use typed selections, while their root fields invoke changes on the server.

### gRPC and Protocol Buffers

**gRPC** is an open-source framework for calling named procedures on a remote service. Its FAQ expands the name recursively as **gRPC Remote Procedure Calls**. Google and collaborators announced the project in 2015, and it reached 1.0 in 2016. The client calls an operation such as `SayHello` on a generated stub. The server receives the typed request, executes its implementation, and sends back typed data or a status. A client and server can use different languages. [gRPC FAQ](https://grpc.io/docs/what-is-grpc/faq/) · [gRPC 1.0 announcement](https://grpc.io/blog/ga-announcement/)

Native gRPC runs over **HTTP/2**. Multiple calls can share a connection, and one call can exchange multiple messages on its stream. gRPC commonly uses **Protocol Buffers**, a language-neutral schema and serialization system. A `.proto` file defines message fields and service methods. Tools generate the bindings in languages such as Python, Go, and Java. The wire data is compact binary and gets decoded into typed objects. This can reduce bytes and serialization work compared with text JSON. Performance also depends on payloads, compression, deployment, and how much work each operation does. Server-to-server calls are a common fit because both sides can adopt the same contract and tooling. [gRPC core concepts](https://grpc.io/docs/what-is-grpc/core-concepts/) · [Protocol Buffers language guide](https://protobuf.dev/programming-guides/proto3/)

| Call Shape | Message Flow |
| --- | --- |
| **Unary** | One request and one response. |
| **Server streaming** | One request opens a stream of responses. |
| **Client streaming** | The client sends a stream of requests and gets one response. |
| **Bidirectional streaming** | Both sides send messages independently on the same RPC. Message order is preserved within each direction of the call. |

Browser JavaScript generally uses **gRPC-Web**, often with a translating proxy such as Envoy, because standard browser APIs expose limited control over the underlying HTTP/2 exchange. The official gRPC-Web client supports unary calls, with streaming limited to the server-to-client direction in text mode. For open-ended two-way browser messaging, the WebSocket API provides that channel directly. The generated code, typed schema, and browser proxy can add setup work alongside the benefits of a shared contract. [gRPC-Web support](https://github.com/grpc/grpc-web#streaming-support) · [gRPC FAQ on browsers](https://grpc.io/docs/what-is-grpc/faq/#can-i-use-it-in-the-browser)

The application outcome uses standardized **gRPC status codes**, such as `OK`, `INVALID_ARGUMENT`, `NOT_FOUND`, and `UNAVAILABLE`, with optional error text or details. A normal gRPC exchange can carry HTTP `200` while its `grpc-status` trailer reports a failed operation. HTTP status still matters for transport, proxy, or protocol failures. The service can supply its own details while using the established status vocabulary. [gRPC status codes](https://grpc.io/docs/guides/status-codes/) · [gRPC over HTTP/2](https://github.com/grpc/grpc/blob/master/doc/PROTOCOL-HTTP2.md)

### From a Proto Schema to a Remote Call

The search example defines a **message** with a query string, page number, and requested results per page.

```proto
syntax = "proto3";

message SearchRequest {
  string query = 1;
  int32 page_number = 2;
  int32 result_per_page = 3;
}
```

The numbers are stable wire identifiers for the fields. They let a decoder recognize each field and must be kept compatible when a schema evolves. Declaration order in the file does not dictate wire order. This file uses the `proto3` syntax. Protocol Buffers also has Editions. In Python, compiling `search.proto` gives an importable message type.

```python
from search_pb2 import SearchRequest

request = SearchRequest(query="neetcode", page_number=1, result_per_page=10)
```

The Greeter walkthrough defines two RPC operations and reuses the same request and reply schemas. The request carries a name and the reply carries a greeting string.

```proto
syntax = "proto3";

service Greeter {
  rpc SayHello(HelloRequest) returns (HelloReply) {}
  rpc SayHelloAgain(HelloRequest) returns (HelloReply) {}
}

message HelloRequest {
  string name = 1;
}

message HelloReply {
  string message = 1;
}
```

Generating the bindings produces client and server code around these definitions. The client supplies a `HelloRequest` to a stub method. The stub serializes it and sends it to the remote service. The server deserializes it, runs the handler implemented in the server's language, then serializes a `HelloReply` or returns an error. The `.proto` contract defines the shape of the exchange. The handler decides what greeting to produce. An RPC method name identifies an action, while a REST route identifies a resource and the HTTP method supplies the action. [Proto field numbers](https://protobuf.dev/programming-guides/proto3/#assigning) · [Protobuf Editions](https://protobuf.dev/editions/overview/) · [gRPC Python walkthrough](https://grpc.io/docs/languages/python/quickstart/)

```mermaid
sequenceDiagram
    participant App as Client code
    participant Stub as Generated stub
    participant Srv as Server runtime
    participant H as Your handler
    App->>Stub: SayHello(HelloRequest(name="Ada"))
    Stub->>Srv: Protobuf bytes on an HTTP/2 stream
    Srv->>H: Decoded HelloRequest
    H-->>Srv: HelloReply(message="Hello, Ada")
    Srv-->>Stub: Protobuf bytes, then grpc-status 0 (OK)
    Stub-->>App: HelloReply object
```

Only the two outer boxes are code you write. The generated stub and the server runtime handle encoding, the HTTP/2 stream, deadlines, and status codes, which is why the call looks local even though it can time out like any network request.

| Paradigm | What the Client Specifies | Strength and Design Cost |
| --- | --- | --- |
| **REST** | A resource URL, HTTP method, and any parameters or content. | Familiar for public web APIs and can leverage ordinary HTTP caching. Different views can require custom representations or several requests. |
| **GraphQL** | An operation and a typed selection of fields and relationships. | Different clients can get their own response shapes. The server must manage query cost, field resolution, and caching. |
| **gRPC** | A named service method and typed message, possibly with streaming. | Shared schemas, generated clients, and compact transport suit many service-to-service calls. Schema evolution, code generation, and browser integration add work. |

## API Design

An **API contract** is the observable behavior clients rely on. It includes operations, required and optional inputs, return types and fields, errors, and rules such as authentication, pagination, and rate limits. Think of a function signature with network behavior attached. Clients can build an integration once they know what to send and what they will receive. The API can change its database or internal implementation as long as it honors that contract. This topic designs a simplified Twitter API and then compares it with the real public API, now documented by X. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/9)

### Model Entities and Operations

Start with **entities** and their relationships. Users author tweets, like tweets, and follow other users. A tweet can be a reply to another tweet. A home feed contains a list of tweets. Creating and reading tweets, editing or deleting them, and supporting likes or reposts represent different client needs. CRUD groups basic data operations into create, read, update, and delete. A REST interface couples an HTTP method with a resource path, while an RPC interface could expose named functions such as `createTweet`, `getTweets`, `editTweet`, and `deleteTweet`.

In an interview, concise signatures such as `createTweet(userId, content, parentId?) → Tweet` or `listTweets(userId, limit?, cursor?) → Page<Tweet>` communicate the inputs and output. Include the intended error cases and clarify who can perform each operation. Use concrete routes where the choice of URI, method, or parameters is part of the design discussion.

### Create a Tweet and Add Replies

The teaching design starts with `createTweet(userId, content)`. An illustrative HTTP endpoint is `POST https://api.twitter.com/v1.0/tweet`, with the inputs in a JSON body. A successful response returns the tweet, while a failed request returns an error the integration can handle.

| Field | Who Supplies It in the Teaching Design |
| --- | --- |
| `userId` | The creator's identifier in the illustrative input. A real service must check it against the authenticated caller or derive it from that identity. |
| `content` | The text supplied by the client. |
| `parentId` | An optional existing tweet ID supplied when creating a reply. |
| `tweetId` | A unique identifier assigned by the server. One author can have many tweets. |
| `createdAt` | The server's recorded creation time. Taking it from the server avoids depending on a client's clock. |
| `likes` | A server-managed count initialized to zero. Like and unlike operations can change it after creation. |

Old callers send only `userId` and `content`. A newly required `parentId` would invalidate those requests and make an ordinary tweet require a parent. Keeping `parentId` optional preserves the original behavior. Its presence signals a reply and its absence continues to create a standalone tweet. This is **backward compatibility**. Existing callers can keep sending the old request and relying on its established result as other callers adopt the feature.

**A retried create can post twice.** If the response to `POST /tweet` is lost, the client cannot tell whether the tweet was created. Retrying blindly can publish it twice. A common remedy is an **idempotency key**. The client generates one ID for each logical action and sends it with every retry of that action. The server stores the first result under the key and returns that same result for a repeat. Stripe documents this pattern with an `Idempotency-Key` header. [Stripe idempotent requests](https://docs.stripe.com/api/idempotent_requests)

### Change a Public Contract Deliberately

Public APIs may support hundreds or thousands of integrations deployed independently of the server. A required parameter, a removed response field, or a changed meaning can break an existing client. Prefer additive changes that preserve prior behavior. When a breaking change is necessary, a new version lets the two contracts coexist while clients migrate. Publish the changes, deprecation timing, and migration path so integrations can update before retirement.

Versions can appear in a path, as in the illustrative `/v1.0/…` or the actual X `/2/…`. Stripe's URLs use paths such as `/v1/…` and its documentation also describes choosing a dated API version through account configuration or the `Stripe-Version` header. A version controls which behavior the caller gets. An API key or token identifies an application or provides access, depending on the authentication scheme and scopes. A security incident can require credential rotation or revocation under an existing API version. [Stripe versioning](https://docs.stripe.com/api/versioning) · [X create endpoint authorization](https://docs.x.com/x-api/posts/create-post)

### Retrieve One Tweet or List a User's Tweets

Keep resource identifiers and operations unambiguous. A single tweet has its own ID, and the user who authored it has a different ID. A single-tweet lookup takes the tweet ID. A user timeline takes the user ID and returns a collection. [X single-post lookup](https://docs.x.com/x-api/posts/get-post-by-id) · [X user posts](https://docs.x.com/x-api/users/get-posts)

| Illustrative Method and Path | Contract |
| --- | --- |
| `POST /v1.0/tweet` | Create a new tweet from the body and return it or an error. |
| `GET /v1.0/tweet/{tweetId}` | Retrieve one tweet, including one written by another user when visibility permits it. A batch lookup would have its own input contract for multiple IDs. |
| `DELETE /v1.0/tweet/{tweetId}` | Delete the identified tweet if the caller has permission. The server verifies identity and ownership before acting. |
| `GET /v1.0/users/{userId}/tweets?limit=10&offset=0` | Retrieve a page of tweets written by the identified user. The path names the author and the query controls paging. |

Treat placeholders such as `{tweetId}` and `{userId}` as variables to replace with values. Using one `GET /tweet/{id}` contract for both identifiers leaves the server and client with an ambiguous resource. A university homepage embedding its official account's recent posts is a good case for the author collection. The client can load the subset it displays even if the account has published thousands of posts.

For **offset pagination**, choose an order such as newest first and use a consistent tie-breaker when timestamps match. `offset=0&limit=10` requests the first ten, and `offset=10&limit=10` requests the next ten. An offset can jump to a position such as 2500. `limit` is an upper bound. An account with one tweet can return one result when the limit is ten. Defaults such as offset zero and a sensible page size of 20 or 50 keep parameters optional and prevent an unbounded response. Enforce a maximum page size to bound network, browser, and server work. If new items arrive between offset-based requests, positions can shift and expose duplicates or skipped items.

`GET` is safe and idempotent. Repeating it should never change a tweet because of the read. Another user can create or edit data between calls, so a timeline response can legitimately differ. HTTP caches may reuse an eligible `GET` response or revalidate it according to its cache policy. Use an operation with write semantics for creation or edits because callers and intermediaries can repeat or satisfy reads from cache. [HTTP safe and idempotent methods](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2) · [HTTP caching](https://www.rfc-editor.org/rfc/rfc9111.html)

### Twitter API V2 Walkthrough

X's public API puts the version `2` before the resource path. Its base host is now `api.x.com`, formerly `api.twitter.com`. The steps below show how the method, inputs, authorization, response schema, and limits come together in a contract.

1. **Create.** `POST /2/tweets` acts on behalf of the authenticated user, whose identity comes from the authorization context. The server supplies the new tweet ID. The deletion route, `DELETE /2/tweets/{id}`, takes the existing tweet's ID in the path. The same `POST` endpoint can edit a post when `edit_options` is present, which the simplified design above leaves out. [X Manage Posts quickstart](https://docs.x.com/x-api/posts/manage-tweets/quickstart) · [Create or edit a post](https://docs.x.com/x-api/posts/create-post) · [Delete a post](https://docs.x.com/x-api/posts/delete-post)
2. **Create payload and result.** The docs list optional JSON fields with types and conditions. Examples include a direct-message deep link, an audience restriction for Super Followers, geolocation with a `place_id`, and a `media` object with uploaded `media_ids`. A text-only request supplies `text`. A reply adds `reply.in_reply_to_tweet_id`, the real counterpart to the optional `parentId` above. A successful creation returns `data.id` and `data.text`. [X Manage Posts quickstart](https://docs.x.com/x-api/posts/manage-tweets/quickstart) · [X request and response reference](https://docs.x.com/x-api/posts/create-post)
3. **Authorization and rate limits.** Creating a post needs a user's authorization, through OAuth 2.0 Authorization Code with PKCE or OAuth 1.0a. Rate limits bound workload and abusive spikes. As of 2026-12-26, X documents 100 per user per 15 minutes and 10,000 per app per 24 hours for `POST /2/tweets`. A caller can receive `429 Too Many Requests` and should use the published limit and reset information. API docs can be generated from descriptions and schemas, and useful docs explain body and path fields, validation, permissions, examples, and limits. [X authentication quickstart](https://docs.x.com/x-api/posts/manage-tweets/quickstart) · [X rate limits](https://docs.x.com/x-api/fundamentals/rate-limits)
4. **User timeline.** `GET /2/users/{id}/tweets` lists one user's posts. The required path parameter is the user's ID, a string. The optional `max_results` query parameter accepts five through one hundred. A response may contain fewer than requested. The timeline covers up to the user's 3,200 most recent posts. Rate limits apply separately to the app and to each user. Mentions and the authenticated user's reverse-chronological home timeline have endpoints of their own. [X timeline overview](https://docs.x.com/x-api/posts/timelines/introduction) · [X user posts parameter reference](https://docs.x.com/x-api/users/get-posts)
5. **Follow the next page.** Start without a token. Take `meta.next_token` from the response and pass it back as the `pagination_token` query parameter with the same listing options. Repeat with each new token until the service stops returning one. Treat the token as opaque. It can encode or refer to a position in the server's ordering, and a client should pass it through without interpreting it as a count. The timeline also exposes options to select fields or expand related objects such as authors, mentioned users, referenced posts, media, polls, and places. [X pagination](https://docs.x.com/x-api/fundamentals/pagination) · [X user posts reference](https://docs.x.com/x-api/users/get-posts)

```text
GET /2/users/42/tweets?max_results=10
  -> data: first page, meta.next_token: TOKEN_A

GET /2/users/42/tweets?max_results=10&pagination_token=TOKEN_A
  -> data: next page, meta.next_token: TOKEN_B if another page exists
```

### Offset and Cursor Pagination

The two schemes above, `offset` and `limit` in the simplified design and `pagination_token` in X's API, behave differently once data changes between requests. A cursor usually encodes the position of the last item returned, such as the `(created_at, id)` of the oldest tweet on the page. The next query asks for items strictly after that position in the sort order.

| | Offset pagination | Cursor pagination |
| --- | --- | --- |
| **Request** | `?offset=20&limit=10` | `?limit=10&cursor=TOKEN` |
| **How the server finds the page** | Counts past the first 20 items in the sort order | Seeks to the position in the token, using an index on the sort key |
| **The list changes between pages** | Inserts or deletions before the offset can repeat or skip an item | Changes before a stable cursor leave its position intact. An item whose sort key changes can still cross the cursor |
| **Jump to page 250** | Supported | Not directly. Follow the tokens in order |
| **Cost deep in a long list** | The database still has to compute skipped rows | With a matching index, the database can seek to the cursor and read the next page |

Try a newest-first feed of IDs `[5, 4, 3, 2, 1]` with two items per page. You read `[5, 4]`, then tweet 6 arrives. Skipping two items now returns `[4, 3]`, repeating 4. Asking for IDs below 4 still returns `[3, 2]`. Here IDs increase with time. If sorting by creation time, include the ID as a tie-breaker and use both values in the cursor. [PostgreSQL on ordering and offset cost](https://www.postgresql.org/docs/current/queries-limit.html)

### Stripe's Expandable Customer Field

Stripe's **PaymentIntent** object shows how a REST API can offer control over related data. When a PaymentIntent has an associated customer, `customer` normally gives the customer's ID. A client retrieving the PaymentIntent can request `expand[]=customer`, or the equivalent `expand: ["customer"]` in an SDK, to receive the customer object at the same field. A consumer that only needs the identifier asks for the default representation. Expansion covers relationships the API explicitly declares as expandable. It can reduce another round trip and is one way a REST API can address the over-fetching and under-fetching trade-off. [Stripe PaymentIntent fields](https://docs.stripe.com/api/payment_intents/object) · [Stripe expansion guide](https://docs.stripe.com/expand)

Public API references are good examples to study. Compare how they describe operations, resource identifiers, input placement, optional fields, response examples, and errors. The design priorities are clear endpoints, backward compatibility, and bounded, documented pagination. [Reddit API](https://www.reddit.com/dev/api/) · [Instagram API](https://developers.facebook.com/docs/instagram-platform/) · [Facebook developer docs](https://developers.facebook.com/docs/) · [Stripe API](https://docs.stripe.com/api)

> **Try it.** You send `GET /videos/42` to fetch the title and `POST /videos/42/comments` to publish “Great walk!” Both responses time out. Which request could create a duplicate on retry?

You can repeat the read. The comment might already be saved, so a second `POST` could create another copy. If the API supports [[#Create a Tweet and Add Replies|idempotency keys]], send the same key on the original post and every retry of that comment.

# Caching Basics

## Caching

A **cache** keeps a faster-to-access copy of selected data so that repeated requests can skip some storage, computation, or network work. Keeping the frequently accessed subset, or **working set**, in a faster tier can lower **latency** per request and increase **throughput** across requests. If the cache can answer locally, fewer bytes and requests travel to the upstream system. The design depends on what fits, how long a copy remains useful, and what happens when the underlying data changes. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/10)

### Caching at Different Layers

| Layer | What the Cache Does | Main Constraint |
| --- | --- | --- |
| **CPU** | Small, fast on-chip caches hold lines from the memory hierarchy so the processor can often access them faster than DRAM. Processor hardware normally handles line fills and replacements. | Fast cache capacity is limited. Ordinary DRAM and CPU caches are volatile, while an SSD or disk provides persistent storage. |
| **Browser** | Memory can hold resources for quick reuse, and the browser's disk cache can save responses across visits. A disk hit can avoid a full network fetch even though disk is slower than RAM. | The browser needs a matching response that it is allowed to reuse. Memory, disk, and network are a useful mental model. HTTP leaves the choice of local storage tiers to the implementation. |
| **Application server** | An in-memory key-value store can serve a frequently requested subset of records from the durable database. | Capacity, expiration, eviction, and updates all affect which version callers can read. A shared cache adds a network hop of its own. |

Two copies of mutable data can diverge when someone updates just one of them. CPU caches have hardware coherence mechanisms. An application cache has to make its own decisions about invalidating, refreshing, and ordering writes to the database and cache. [Intel memory hierarchy and cache behavior](https://cdrdv2-public.intel.com/821614/356477-Software-Optimization-Manual_V2.pdf#page=34) · [HTTP cache reuse](https://www.rfc-editor.org/rfc/rfc9111.html#section-4) · [Microsoft Cache-Aside pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)

### NeetCode JavaScript in Chrome DevTools

1. Open NeetCode in Chrome and open **DevTools → Network**. With **Disable cache** cleared, reload and filter for `main`. Look for a bundled script with a name like `main.cf2a0447c0ac9f9e.js`. The code in the middle changes when the file's contents change, so a new build gets a new name and an old cached copy can't be mistaken for it. Select the script and inspect **Response** to see the JavaScript sent to the browser. It powers UI behavior such as the sign-in dialog. The same build serves the same bundle to different visitors.
2. Check **Headers → General** for the request URL and **Status Code**, then check **Size** in the request table. A disk hit shows `200` with a disk-cache note. Two sample runs took about **8 ms** and **11 ms**. DevTools shows a resource row even when Chrome can supply it locally.
3. Select **Disable cache** and reload with DevTools open. The browser fetches the bundle over the network. In one run this transferred roughly **265 kB** in **123 ms**. Clear the checkbox and reload to compare. These are observations for that site and connection. A page can load requests concurrently, so the difference across many assets depends on the number of bytes, contention, and which requests block later ones. Inspect the **Waterfall** to see which requests overlap and which ones hold up rendering. [Chrome DevTools Network reference](https://developer.chrome.com/docs/devtools/network/reference/) · [Chrome network dependency tree](https://developer.chrome.com/docs/performance/insights/network-dependency-tree)
4. In **Response Headers**, look for `Cache-Control`. A value of `max-age=3600` gives the response a freshness lifetime of 3,600 seconds subject to applicable HTTP rules. A response can be evicted sooner or retained for later validation. A response header can report a hit too. An upstream cache can report its own hit even when Chrome makes a network request. Use Chrome's **Size** or **Status Code** annotations to identify a browser disk or memory hit, and response headers such as `Cache-Status`, when present, to identify the cache that reported an upstream result. [HTTP freshness and validation](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.2) · [Cache-Status specification](https://www.rfc-editor.org/rfc/rfc9211.html)

### Hits, Misses, and Freshness

Think of a browser loading an image. It can use a matching in-memory response, reuse a usable disk copy, or fetch over the network. The first eligible response can populate the cache. Later requests can use it without a round trip while it is fresh and the reuse rules permit it. Images, CSS, and versioned JavaScript work well because the same bytes satisfy many requests. HTTP can also cache generated HTML or an API response when the policy and request context allow it. The cache matches the request to a stored response, typically using the method and target URI, with fields such as `Vary: Accept-Encoding` to distinguish variants. [HTTP storage and matching rules](https://www.rfc-editor.org/rfc/rfc9111.html#section-3)

| Result | What Happens |
| --- | --- |
| **Hit** | The cache has a matching response it can use. For a fresh local browser hit, the browser can skip the network request. |
| **Miss** | The entry is absent, was evicted, or otherwise cannot satisfy the request. The request goes upstream, and a cacheable response can fill the cache for the next request. |
| **Stale entry** | The cache still has the bytes, but the freshness lifetime has passed. If it has an `ETag`, it can ask upstream with `If-None-Match`. A `304 Not Modified` lets it reuse the existing body after validation. A changed representation can come back as a new `200` response. Some explicitly permitted policies can serve stale while refreshing or during an error. |

An expired copy is a miss for **immediate fresh reuse**. A conditional request can still save transferring the body. **Expiration** determines when a copy stops counting as fresh, **eviction** frees capacity, and **invalidation** removes or marks a copy unusable because something changed. [HTTP cache validation and stale responses](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.2.4) · [HTTP invalidation](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.4)

The **request hit ratio** for a cache is `hits / (hits + misses)`. Multiply by 100 for a percentage. If a cache answers 95 of 100 lookups, its hit ratio is 95%. A high ratio helps when the cache is fast and misses are expensive. Measure at the tier in question since a browser hit never reaches the CDN and an edge miss can still hit another cache upstream.

### Server-Side Reads With a Tweet Cache

In a simplified Twitter design, the application stores all tweets in a durable database and keeps some in a Redis-style key-value cache. `getTweet(id)` first looks up a key such as `tweet:42`. If the cache has the record, the app can return it immediately. On a miss it queries the database by ID, fills the cache with the result, and returns the tweet. The next read can reuse the copy. This is **cache-aside** because the application manages the lookup and fills. In **read-through** caching, the cache layer performs the backing-store fetch on a miss. [Microsoft Cache-Aside pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)

```mermaid
flowchart TB
    R["getTweet by ID"] --> A["Application"]
    A --> C{"Usable cache entry?"}
    C -->|Hit| T["Return tweet"]
    C -->|Miss| D["Read from database"]
    D --> F["Fill cache"]
    F --> T
```

One celebrity's viral tweet can attract repeated reads while much of the total corpus is rarely requested. The durable store has to accommodate the full set, but the most-read records can occupy a much smaller cache. For a sense of the write volume, Twitter Engineering reported about 5,700 new tweets per second on average in August 2013. A rough comparison gives one database server thousands of reads per second and an in-memory cache about a hundred thousand. Real figures depend on the operation, indexing, hardware, network, and concurrency. Redis keeps its working data in memory and can be configured to persist via snapshots or an append-only log. [Twitter Engineering's 2013 throughput report](https://blog.x.com/en/engineering/new-tweets-per-second-record-and-how) · [Redis benchmarking](https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/benchmarks/) · [Redis persistence](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/)

**What if a popular entry expires?** Suppose `tweet:42` gets 1,000 reads per second and a database lookup takes 50 ms. Before the first miss can refill the cache, about 50 requests have missed and sent the same query. This is a **cache stampede**, also called a **thundering herd**. Let one request fetch the value while the others wait for its result or use the old copy. When many keys are filled together, vary their expiry times a little so they don't all expire at once. [AWS on caching strategies](https://aws.amazon.com/builders-library/caching-challenges-and-strategies/)

### Write-Around, Write-Through, and Write-Back

| Policy | What Happens on a Write | Effect on the Tweet Example |
| --- | --- | --- |
| **Write-around** | Write to the backing store and leave the new item out of the cache. A read miss can load it later. | Creating a tweet consumes no cache capacity. The first read pays for a database lookup. A tweet that goes viral is admitted when readers start asking for it. |
| **Write-through** | Update the cache and backing store on the write path and acknowledge after both succeed. | A new tweet can be served from memory immediately after a successful write. Every write incurs the cost of both updates and can use cache space for records that nobody reads. |
| **Write-back**, also called **write-behind** | Write to the cache first and flush the dirty data to the backing store asynchronously, for example periodically, on a threshold, or before discarding a dirty entry. | Tweet creation or an engagement update can return quickly and a subsequent cache read sees it. The database lags, and a failure before flush can lose acknowledged writes if the cache is volatile. |

```mermaid
sequenceDiagram
    participant A as App
    participant C as Cache
    participant D as Database
    alt Write-around
        A->>D: Insert the tweet
        D-->>A: Committed
        Note over C: No copy until a read misses
    else Write-through
        A->>C: Store the tweet
        A->>D: Insert the tweet
        D-->>A: Committed
        Note over A: Acknowledge only after both succeed
    else Write-back
        A->>C: Store the tweet
        C-->>A: Acknowledged while only the cache has it
        C->>D: Flush later, often in a batch
    end
```

The policies differ in who has the newest copy when the write is acknowledged. Write-around trusts the database alone, write-through keeps both in step, and write-back trusts the cache until it flushes.

For a write-around **update or delete**, an existing cached copy needs an invalidation or a deliberate expiration policy. A common cache-aside sequence commits the database change and then invalidates the cached key. Removing the key before the database write can let a concurrent miss reload the old value. With write-through, the normal successful path aligns the two copies, but partial failures, out-of-order updates, and writers that bypass the cache still need handling. [Microsoft Cache-Aside pattern and update order](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside) · [AWS write-through caching](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html)

In the simplified write-back scenario, a crash can erase a just-posted tweet before the durable store sees it. Like or dislike activity is a case where a product might accept more lag or some loss. That is a product decision about durability. If acknowledgement promises durability, the system needs a durable write path or durable buffering before it replies. The cache reaching capacity is only one possible flush trigger. An independent write-back process can flush while there is still room. [Redis on write-behind and consistency](https://redis.io/blog/cache-consistency-strategies/) · [Linux bcache write-back controls](https://docs.kernel.org/admin-guide/bcache.html)

### Eviction Policies

When a read miss finds a tweet in the database but the cache is full, insertion requires space. The eviction policy decides what to remove. It tries to keep entries whose presence will help future requests. The tweet remains in the backing store after its cached copy is evicted in the cache-aside example.

| Policy | Victim | Consequence |
| --- | --- | --- |
| **Random** | An eligible entry chosen at random. | Simple and cheap to decide. It can discard a heavily requested tweet. |
| **FIFO — First In, First Out** | The entry that has been in the cache the longest. | Maintain an insertion queue. Reading the oldest entry leaves its position unchanged, so a still-viral tweet can be removed. |
| **LRU — Least Recently Used** | The entry that has gone the longest without use. | A hit promotes the entry to the most-recent end. Active tweets tend to stay, and stale interest tends to fall out. A large stream of one-off reads can still displace useful entries. |
| **LFU — Least Frequently Used** | The entry with the lowest recorded use count. | Store access counts along with the keys. Repeatedly requested entries stay. Unaged counters can keep formerly popular content long after its readership fades. |

- **FIFO and LRU walkthrough.** Fill three slots with A, B, and C in that order. Read A and then insert D. FIFO evicts A because it was inserted first. In LRU, the read makes A most recent and B becomes least recent, so B goes. With no intervening reads, the policies would have picked the same victim.
- **LRU structure.** An LRU cache uses a map for lookup and a doubly linked list for recency. Each key maps to its own list node. With the head at the most-recent end, its example order is `1 → 2 → 9 → 12`. Adding 13 to a full cache removes the tail, 12, and makes 13 the new head. A hit unlinks and moves that entry's node to the head. The map and list support constant-time lookup on average and constant-time relinking once the node is known.
- **LFU walkthrough.** Suppose X, Y, and Z have counts of 10, 4, and 12. To admit A to the three-slot cache, evict Y and initialize A's count to zero in this example. If A gets no hits, it is the next eviction candidate. Real implementations need a tie rule and can use decay so that past traffic loses influence. Twitter's fast-moving interest is a reason to favor recency in this design, while an aged LFU policy also adapts. Redis uses approximate LRU and approximate LFU, with decay in the LFU counter. [Redis eviction policies](https://redis.io/docs/latest/develop/reference/eviction/)

### Build an LRU Cache

LRU needs two operations to be fast: find an entry by key, and find the entry used least recently. A hash map answers the first and a doubly linked list kept in recency order answers the second. Each map value points at its entry's list node, so a hit can unlink that node and move it to the head in constant time, and an eviction removes whatever node sits at the tail. The diagram shows the cache from the walkthrough above after 13 arrives and 12 leaves from the tail.

```mermaid
flowchart LR
    M["Hash map from key to list node"] --> N13
    M --> N1
    M --> N2
    M --> N9
    subgraph L["Doubly linked list, most recent at the top"]
        direction TB
        H["Head"] <--> N13["13"] <--> N1["1"] <--> N2["2"] <--> N9["9"] <--> T["Tail"]
    end
```

Python's `OrderedDict` already pairs a hash table with a linked list of its keys, so `move_to_end()` and `popitem(last=False)` give both operations directly. The example replays the FIFO and LRU walkthrough with three slots. [Python OrderedDict](https://docs.python.org/3/library/collections.html#collections.OrderedDict)

```python
from collections import OrderedDict


class LRUCache:
    def __init__(self, capacity: int):
        if capacity < 1:
            raise ValueError("Capacity must be positive")
        self._capacity = capacity
        self._entries: OrderedDict[str, str] = OrderedDict()  # Least recent first.

    def get(self, key: str) -> str | None:
        if key not in self._entries:
            return None                                       # A miss.
        self._entries.move_to_end(key)                        # A hit becomes most recent.
        return self._entries[key]

    def put(self, key: str, value: str) -> str | None:
        """Store the value and return the key evicted to make room, if any."""
        self._entries[key] = value
        self._entries.move_to_end(key)
        if len(self._entries) > self._capacity:
            evicted, _ = self._entries.popitem(last=False)    # The least recent.
            return evicted
        return None

    def keys(self) -> list[str]:
        return list(self._entries)                            # Least recent first.


cache = LRUCache(3)
for key in "ABC":
    assert cache.put(key, f"tweet {key}") is None
assert cache.get("A") == "tweet A"       # A is now the most recent.
assert cache.put("D", "tweet D") == "B"  # So B, not A, is evicted.
assert cache.keys() == ["C", "A", "D"] and cache.get("B") is None
```

Remove the `move_to_end()` call in `get()` and the example evicts A. This matches FIFO for these calls. Updating an existing key with `put()` would still move it to the end.

## CDNs

A **content delivery network (CDN)** distributes delivery across edge servers near users. The **origin** is the authoritative source for content, such as the application's web server or an object-storage bucket. When an edge has a usable copy, the user can get it without an origin round trip. A site whose application runs in one region can serve images, JavaScript, CSS, public HTML, and video from many regions. The JavaScript bundle from the previous topic can be cached both at an edge and in the browser, each saving work on a different part of the path. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/11)

### Origin, Edge Locations, and Availability

Picture one origin in Europe and edge locations around the world. A viewer far from the origin could use a nearby edge to fetch the same Eiffel Tower photo as viewers elsewhere. A deployment may have hundreds of locations or more, and an edge **point of presence (PoP)** can contain multiple servers. It works like bananas grown in an exporting country such as Ecuador and stocked in local grocery stores. Many customers can use nearby stock while the original producer stays in one place.

The selected edge is usually close in **network latency**, which depends on routing and connectivity as well as geography. An edge hit reduces travel time, origin bandwidth, and work at the origin. Serving requests from several edge locations also adds throughput. If an edge fails, the network can route around it. The replacement location still needs a usable copy or a working upstream path. Cached public assets can stay available during some upstream failures, while a cold miss or an authenticated operation can still depend on the origin. Some providers put regional caches between edge locations and the origin, so an edge miss can be filled upstream without going all the way to the origin. [CloudFront delivery and regional edge caches](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/HowCloudFrontWorks.html) · [CloudFront origin failover](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/high_availability_origin_failover.html)

```mermaid
flowchart TB
    U1["Viewer in Tokyo"] --> E1["Tokyo edge"]
    U2["Viewer in Osaka"] --> E2["Osaka edge"]
    U3["Viewer in Paris"] --> E3["Paris edge"]
    E1 -->|"Miss"| RC["Regional cache in Asia"]
    E2 -->|"Miss"| RC
    RC -->|"Miss"| O["Origin in Europe"]
    E3 -->|"Miss"| O
```

The Eiffel Tower photo crosses from Europe to Asia once, to fill the regional cache. After that, both Japanese edges can fill from a cache in their own region, and each viewer's request travels only as far as the nearest edge that has a fresh copy.

### Push and Pull CDN Walkthrough

Consider a Twitter-style app. The application handles writes such as creating or deleting tweets. A user uploads a profile picture to the origin, and profile pages request the image by URL. The image bytes are reusable across viewers until the user changes the picture. **Push** and **pull** determine how copies of those bytes arrive at the edge.

| | Push CDN | Pull CDN |
| --- | --- | --- |
| **When the edge gets a copy** | The publisher uploads or prepositions the asset via the CDN before viewers request it. | The CDN fills its cache on demand when an eligible request misses. |
| **First viewer** | Gets an edge hit if the chosen edge has received the right version and can reuse it. | Waits for the edge to fetch or revalidate upstream on a cold or stale lookup. |
| **Later viewers** | Reuse the copy while it is available and fresh under the policy. | Reuse a filled copy. An edge serving a different audience may never have needed that object. |
| **Good fit** | A predictable release, such as a stable video expected to be watched worldwide. The publisher chooses and maintains the assets it distributes. | Large volumes of user-generated content and demand that varies by region. The CDN copies only the assets people actually request at each edge or cache tier. |
| **Cost** | Proactive copying consumes storage and transfer capacity, even in regions that never use the file. The publisher must coordinate upload, updates, and publication. | Misses add upstream work and latency. Expired or evicted copies may need another fill. |

```mermaid
sequenceDiagram
    participant U as Viewer
    participant E as CDN edge
    participant O as Origin
    alt Push before demand
        O->>E: Preposition profile picture
        U->>E: Request picture
        E-->>U: Serve the prepositioned copy
    else Pull on demand
        U->>E: Request picture
        E->>O: Fetch on cache miss
        O-->>E: Return picture
        Note over E: Save an eligible copy
        E-->>U: Return picture
        U->>E: Request the same picture again
        E-->>U: Serve from cache
    end
```

Only the pull branch has a cold first request. In the push branch the copy is already at the edge when the first viewer asks. In a pull CDN the edge acts on the viewer's behalf, going upstream on a miss and filling the cache for later matching requests. A popular account may warm the cache in one region without consuming space in a region where nobody requests its photo. Proactive prefetch can also warm selected assets in a pull-based system. Warming can take time, and later requests can still miss if the rollout is incomplete, the entry expires or is evicted, or the request maps to a different variant. [Alibaba Cloud CDN prefetch](https://www.alibabacloud.com/help/en/cdn/user-guide/refresh-and-prefetch-resources) · [Cloud CDN caching and eviction](https://docs.cloud.google.com/cdn/docs/caching)

For an updated picture, pointing the profile at a new versioned URL lets both the edge and browser request the new object immediately when they see the new URL. If the URL stays the same, expiry and revalidation refresh the copy, or the operator can request a CDN invalidation for an earlier update. Browser caches follow their own policy. Teams often deploy the application to the origin and configure the CDN's cache rules, asset publishing, and invalidations alongside it. [CloudFront file versioning](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/UpdatingExistingObjects.html) · [Cloud CDN cache invalidation](https://docs.cloud.google.com/cdn/docs/cache-invalidation-overview)

### Twitter and Apple's Sign-In Script in Chrome DevTools

1. Sites that offer Sign in with Apple can load a script from `appleid.cdn-apple.com`. Twitter's homepage did this when the course was made, though a current X visit can differ. Look for the script under **DevTools → Elements**. Opening its URL directly shows a bundled JavaScript file. The static client library can be served separately from the sign-in requests and account-specific data. Apple still documents embedding its hosted `appleid.auth.js` framework. [Apple's Sign in with Apple webpage setup](https://developer.apple.com/documentation/signinwithapple/configuring-your-webpage-for-sign-in-with-apple)
2. In **Network**, filter for `cdn`, select `appleid.auth.js`, and inspect **Headers**. **Request URL** identifies Apple's host. In one visit the script came from the browser's disk cache, with a `Cache-Control` header of `public` and a freshness lifetime of about a day. The script can be hosted and maintained by Apple, while Twitter's servers handle the application data needed for its own experience.
3. Follow the bytes separately. The browser requests the site and account-specific data from the application's serving path. It can request the Apple script from Apple's CDN or reuse the local copy. The CDN can reuse a shared copy for multiple browsers. On a cold pull, it fetches upstream and applies the response directives and its cache policy to decide whether to store the response for future requests. The host, local-cache annotation, and storage permission each describe a different part of that flow. [Chrome DevTools Network reference](https://developer.chrome.com/docs/devtools/network/reference/) · [HTTP response storage rules](https://www.rfc-editor.org/rfc/rfc9111.html#section-3)

### What a Shared Cache Can Reuse

An edge serving multiple viewers is a **shared cache**. The browser cache is usually a **private cache**. Read `public` as permission to cache the file, not as an order. The cache can choose whether to store an eligible response according to its policy, and many responses already qualify for shared caching without an explicit `public` directive. [HTTP storage requirements](https://www.rfc-editor.org/rfc/rfc9111.html#section-3) · [HTTP Cache-Control directives](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.2)

| Response Directive | Effect |
| --- | --- |
| `public` | Explicitly allows storage by caches, including a shared CDN cache, subject to HTTP storage rules. It can permit shared reuse even for a request carrying `Authorization`. |
| `private` | With the unqualified directive, a shared cache must leave the response out of its cache. A private browser cache may still store it if allowed by the other rules. |
| `max-age=N` | Sets the freshness lifetime to N seconds, measured using the response's age. |
| `s-maxage=N` | Sets a shared-cache freshness lifetime, overriding `max-age` or `Expires` for that cache. |
| `no-cache` | In its unqualified form, requires successful validation before using the stored response for another request. |
| `no-store` | Directs caches to avoid storing the request or response. |

An authenticated feed can contain different records for each viewer even when the URL is the same. The default design for that scenario keeps the feed outside the shared response cache while allowing common assets to be reused. A generated response that is safe to share, such as a public catalog with one representation per language, can be cached when the policy and cache key distinguish the variants it returns. Include the inputs that change the representation, such as an effective language or a relevant query parameter. Unnecessary variations fragment the cache and lower reuse. [HTTP Vary matching](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.1) · [CloudFront cache keys](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/understanding-the-cache-key.html)

### Edge Compute and Horizontal Scaling

Static resources are straightforward to distribute, and current CDNs also forward dynamic requests and offer edge compute. CloudFront Functions run lightweight JavaScript at the edge, for example to rewrite a request using a device or country hint. A platform may generate or select a response using device type, viewer location, or time of day and cache it where doing so is safe, with a key and freshness suited to the variants. More involved application logic can still run at the origin, and services such as Lambda@Edge support additional edge workloads. Delivering a static JavaScript file for a browser to run and running code on the edge server are separate capabilities. [CloudFront edge functions](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/edge-functions.html) · [CloudFront cache keys](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/understanding-the-cache-key.html)

> **Try it.** The app caches the title of video 42 under `video:42`. Of 100 title requests, 95 hit this cache. Each miss makes one database query. How many queries reach the database? What if the creator renames the video?

Five queries reach the database. After saving the new title, the app can invalidate `video:42` so the next miss fetches the update. If a CDN also cached the title response, that separate copy could still show the old title until it expires or is invalidated.

# Proxies

## Proxies and Load Balancing

A **proxy** is an intermediary. It receives traffic on one side and communicates on the other side on behalf of a client or service. A **forward proxy** represents clients making outbound requests. A **reverse proxy** represents servers accepting inbound requests. A load balancer can use the reverse-proxy pattern to offer a single entry point for several backends. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/12)

### Forward and Reverse Proxies

| | Forward Proxy | Reverse Proxy |
| --- | --- | --- |
| **Who sets it up** | A client or its organization configures an intermediary for outbound traffic. | The service operator puts an intermediary at the service's public endpoint. |
| **What the client addresses** | The client specifies the destination website and asks the proxy to reach it. | The client addresses the service hostname. The proxy decides how to satisfy the request and which origin to contact if needed. |
| **What each side sees** | The origin sees the proxy as its immediate network peer. The proxy sees the connecting client. | The client sees the service-facing endpoint. The backend may receive original client information from the proxy. |
| **Typical work** | Enforce outbound access rules, cache eligible responses, or provide a different network egress point. | Route inbound traffic, distribute it across backends, cache content, or apply security controls before traffic reaches the origin. |

```mermaid
flowchart LR
    subgraph Outbound["Forward proxy — client-side intermediary"]
        direction LR
        C1["Client with a destination in mind"] --> F["Forward proxy"]
        F --> S1["Destination site"]
    end
    subgraph Inbound["Reverse proxy — service-side intermediary"]
        direction LR
        C2["Client using the public hostname"] --> R["Reverse proxy"]
        R --> S2["Selected origin or backend"]
    end
```

For a **forward proxy**, imagine asking a friend to mail your letter in a new envelope with their return address. They receive the reply and pass it back to you. A company or school proxy can apply rules to outbound requests, such as denying access to YouTube or a particular resource. If the destination is unreachable directly but reachable from the proxy's network, the two hops can give different reachability. A proxy can also answer a repeat request using a reusable cached response, saving the upstream hop. The diagram shows the proxy making a separate call toward the website. Each arrow can cross a network, and a managed network can also intercept traffic without explicit proxy settings on the client. [HTTP intermediaries](https://www.rfc-editor.org/rfc/rfc9110.html#section-3.7) · [HTTP cache reuse](https://www.rfc-editor.org/rfc/rfc9111.html#section-4)

The proxy's egress IP describes the connection the website receives. Request data can still identify the user, for example through account cookies or a forwarded address. A VPN also changes the visible egress IP. It can route IP packets through a tunnel, while a conventional HTTP forward proxy handles HTTP messages or relays a connection. With HTTPS over HTTP `CONNECT`, the tunnel relays encrypted traffic and cannot reuse the encrypted page as an HTTP cache entry. [Forwarded HTTP header and privacy](https://www.rfc-editor.org/rfc/rfc7239.html#section-8) · [HTTP CONNECT](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.3.6) · [IP tunneling and VPN use cases](https://www.rfc-editor.org/rfc/rfc9484.html#section-1)

For a **reverse proxy**, the browser opens the service's public hostname. The proxy can forward the request to an upstream, receive the response, and relay it to the browser. The browser can use that same hostname as the operator changes servers behind it. The backend can learn the original address through a header such as `Forwarded` if the proxy includes it. For identity or access decisions, the backend needs a trusted forwarding path since a caller can supply its own headers. [HTTP reverse proxies](https://www.rfc-editor.org/rfc/rfc9110.html#section-3.7) · [Trusting the Forwarded header](https://www.rfc-editor.org/rfc/rfc7239.html#section-8.1)

A **CDN** is a reverse proxy when the site's hostname sends viewers to its edge. On a cache hit, the edge serves a reusable copy. On a pull miss, it fetches upstream and can save an eligible response before returning it. The client knows the public service endpoint in both cases. An edge can also shield an origin from some DDoS traffic when mitigation is enabled and direct access to the origin is restricted. The protection depends on the edge's controls and capacity, and on which routes to the origin remain exposed. [CloudFront delivery path](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/HowCloudFrontWorks.html) · [Cloudflare origin protection](https://developers.cloudflare.com/fundamentals/security/protect-your-origin-server/)

### Scaling Behind a Load Balancer

When one application server reaches capacity, run multiple instances of the same API and let the load balancer select a backend for each request or flow. This is **horizontal scaling**. The public endpoint stays stable as backends join or leave. If a health check detects a failing backend, the balancer can send new traffic to healthy members. The surviving instances need spare capacity, and an in-flight request or an established connection can still fail. The simple replica design works when any eligible backend can handle a request. In REST, statelessness means the request carries the context required to process it. An implementation can store durable application data separately and still use local caches as an optimization. [Fielding's REST constraints](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm#sec_5_1_3) · [Google Cloud health checks](https://docs.cloud.google.com/load-balancing/docs/health-check-concepts)

```mermaid
flowchart TB
    C["Clients use one address, api.example.com"] --> LB["Load balancer"]
    LB --> A["Server A, healthy"]
    LB --> B["Server B, healthy"]
    LB -.->|"Health check failed: no new requests"| X["Server C"]
    A --> DB[("Shared database")]
    B --> DB
    X --> DB
```

For the examples below, assume C has recovered and all three servers are healthy.

| Selection Strategy | Walkthrough | When It Works Well |
| --- | --- | --- |
| **Round robin** | In order, the five arrivals labeled 6, 7, 8, 9, and 10 go to A, B, C, A, and B. The next arrival goes to C. The labels stand for client IPs, but position in the cycle determines the destination. | Backends have comparable capacity and the requests cost roughly the same. Equal request counts can still leave unequal work in progress. |
| **Weighted round robin** | With weights `10:5:5` or `2:1:1`, A gets about 50% of selections, B and C about 25% each. One valid schedule sends 6 and 7 to A, 8 to B, and 9 to C. Over eight selections the intended split is four, two, and two. Implementations can interleave the choices while preserving the proportions. | Backends have different effective capacity. Weight according to the workload's limiting resources, such as CPU, memory, disk, or network. The weights express configured capacity while each backend's live load can vary. |
| **Least connections** | A first request is slow and still ties up A after B's shorter request finishes. If B is now idle and is the least-connected eligible server, send the next connection to B. | Connection count is a reasonable measure of in-flight work, especially when durations vary. If connections carry very different traffic volumes or multiplex many requests, outstanding-request counts may be a better signal. |
| **Location-based routing** | With A in Asia, B in Europe, and C in North America, a policy can map clients to the corresponding region using an estimate of user location. | A regional choice can shorten the network path. Latency-based routing uses measured network paths, which can favor a physically farther region. |
| **Hash-based selection** | Hash a stable request attribute such as a client IP, user ID, or resource key to choose a backend. Repeating that key can reuse a warm backend cache when the mapping is stable. | The system benefits from affinity. The key and membership-change policy determine which requests stay together. |

Shopping traffic at a peak shows why equal request counts can mean unequal load. A browse, a filtered search, a cart update, a payment, and a subscription all cost different amounts. Suppose A holds three active checkouts, C holds one subscription, and B is idle. Least connections sends arrival 10 to B. If B were ineligible, C would win with one connection against A's three. If A, B, and C serve different endpoints, route the request to its service pool first and compare active connections only among replicas in that pool. NGINX's `least_conn` also accounts for weights and uses weighted round robin to break ties. [NGINX upstream groups and least connections](https://nginx.org/en/docs/http/ngx_http_upstream_module.html#least_conn) · [AWS load-balancing algorithms](https://docs.aws.amazon.com/wellarchitected/latest/framework/perf04-bp04.html)

Region selection and backend selection can happen at different points. A Route 53 latency policy can answer DNS with a regional load balancer's address using latency data. That regional balancer can then choose a healthy backend. The location-based rule in the table is a simpler policy, and an IP location is an estimate. [Route 53 routing policies](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/traffic-policies.html) · [Route 53 latency-based routing](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-latency.html)

### Layer 4 and Layer 7

| | Layer 4 — Transport | Layer 7 — Application |
| --- | --- | --- |
| **Inputs** | TCP or UDP flow information, commonly the protocol, source and destination IP addresses, and ports. IP addresses come from Layer 3 and can be used alongside Layer 4 fields. | Parsed HTTP information such as hostname, path, method, headers, or query parameters. Body inspection depends on the product and its configuration. |
| **Unit of routing** | Typically a connection or flow. An established TCP flow stays on its selected backend. | An HTTP request can be routed to a matching backend pool. Several requests can share an existing upstream connection. |
| **Example** | Distribute connections for one host and TCP port among instances of the same service. | Route `/tweets` to tweet servers, `/users` to the user/profile service, and `/auth` to authentication. Requests 6 and 7 for `/tweets` go to the tweet pool, 8 for `/auth` to authentication, and 9 for `/users` to the user service. |
| **Processing cost** | Flow routing can skip HTTP parsing and can pass encrypted application traffic through. | Parsing, rules, and TLS termination can add work. A balancer needs access to plaintext HTTP to route on its contents. |

```mermaid
flowchart LR
    C["Clients"] --> L7["Layer 7 balancer reads the path"]
    L7 -->|"/tweets"| T["Tweet service pool"]
    L7 -->|"/users"| U["User service pool"]
    L7 -->|"/auth"| A["Auth service pool"]
    C2["Clients"] --> L4["Layer 4 balancer reads IPs and ports"]
    L4 -->|"Whole connection"| P1["API server 1"]
    L4 -->|"Whole connection"| P2["API server 2"]
```

Rewriting packet addresses on the way through is one way to build a Layer 4 balancer. A transport proxy can maintain separate downstream and upstream connections, and a passthrough balancer can preserve packet addresses and let the backend reply directly. Some Layer 4 products terminate TLS and continue routing at the transport layer. On the Layer 7 path, client-side and backend-side connections are separate. Connection reuse and multiplexing let several requests share the same backend connection. The usual trade-off is less processing for transport routing and more routing context for application routing. Actual latency and throughput depend on the implementation, connection handling, and workload. [Google Cloud proxy and passthrough modes](https://docs.cloud.google.com/load-balancing/docs/load-balancing-overview) · [AWS Network Load Balancer flow selection](https://docs.aws.amazon.com/elasticloadbalancing/latest/network/) · [AWS transport listeners and TLS](https://docs.aws.amazon.com/elasticloadbalancing/latest/network/load-balancer-listeners.html#listener-configuration) · [AWS HTTP connection handling](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html) · [AWS application listener rules](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/rule-condition-types.html)

### Keeping the Entry Point Available

A single load balancer can fail even when every application server is healthy. With **active-active** replicas, an upstream mechanism distributes traffic among healthy balancers. With an **active-standby** pair, the standby takes over the entry point when the active instance fails. In both cases, clients need a route to a surviving instance, and the pool needs capacity after the failure. A production balancer can sustain high throughput and can still saturate through bandwidth, connection-state, or processing limits. Active connections, bytes processed, and rejected connections help show where capacity is running out. [AWS load balancer nodes and Availability Zones](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html) · [AWS Application Load Balancer metrics](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-cloudwatch-metrics.html)

Google's **Maglev** is a distributed software load balancer that uses consistent hashing and connection tracking. **NGINX** is an open-source example with multiple selection policies. Managed services such as **AWS Elastic Load Balancing** and **Google Cloud Load Balancing** provide these entry points as infrastructure services. [Google's Maglev paper](https://research.google/pubs/maglev-a-fast-and-reliable-software-network-load-balancer/) · [NGINX HTTP load balancing](https://nginx.org/en/docs/http/load_balancing.html) · [AWS Elastic Load Balancing](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html) · [Google Cloud Load Balancing](https://docs.cloud.google.com/load-balancing/docs/load-balancing-overview)

## Consistent Hashing

**Consistent hashing** assigns keys to members of a pool while limiting how many assignments change when a member is added or removed. It is useful when requests benefit from returning to the same backend or when the backend owns the requested data. Start with ordinary modulo routing to see why a deterministic mapping can still cause widespread reassignment. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/13)

### Modulo Routing and Cache Affinity

Pick a **routing key**, such as a video ID. A hash function turns the key into a number and gives the same result each time for the same input. The modulo operator (`%`) gives the remainder after division by the number of backends. Use the result as an index in a stable, ordered backend list. To keep the arithmetic visible, treat small numbers as the hash results. With three backends numbered 0, 1, and 2, `6 % 3 = 0`, `7 % 3 = 1`, and `8 % 3 = 2`. Repeated requests with key 6 go to server 0 while the hash function, backend order, and count stay the same. An approximately uniform key hash can distribute distinct keys evenly. Traffic volume also depends on how frequently each key is requested.

Suppose every API replica has its own Redis cache. The first request for key 6 misses, and server 0 fetches or computes the data and caches it. The next request for 6 can reach that warm copy. Round robin may send the next request to another replica, which does the work again and can fill its own cache with duplicate data. If all replicas use one shared cache, they can reuse that entry from any backend. A local cache can be disposable while the API remains stateless for correctness. The benefit here is faster repeat access through **cache affinity**.

Choose the key that represents the work you want to keep together. A user ID or stable session identifier fits user-specific affinity. An object ID or cache key fits shared content. A newly generated request ID changes the routing key on every call, so successive calls from one user can land on different backends. An IP key is available before the request identifies a user. Several users can share one public IP through address translation, and a user's address can change. Heavy keys or groups sharing a key can overload one backend even when the hash distributes distinct keys well. [IETF on shared IP addresses](https://www.rfc-editor.org/rfc/rfc6269.html) · [Envoy hash-based load balancing](https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/load_balancing/load_balancers.html#ring-hash)

### What Changes When the Modulus Changes

Now take keys 9, 10, and 11. Server 2 leaves because it has crashed or the pool is scaling down. Changing the divisor from three to two recomputes the assignment for every key.

| Key | Three Servers | After Server 2 Leaves | Cache Consequence |
| --- | --- | --- | --- |
| 9 | `9 % 3 = 0` | `9 % 2 = 1` | Its old entry can still exist on healthy server 0 while requests now go to server 1. |
| 10 | `10 % 3 = 1` | `10 % 2 = 0` | Requests leave the warm copy on healthy server 1. |
| 11 | `11 % 3 = 2` | `11 % 2 = 1` | Its owner departed, so it needs a surviving backend. |

All three keys in this sample move. Servers 0 and 1 effectively exchange the first two example keys, and server 1 also takes 11. Two other keys, 14 and 17, also start on server 2 since both leave remainder 2 modulo three. Under modulo two, 14 goes to 0 and 17 to 1. A sufficiently varied set of hashes can still spread across the two survivors. A backend can end up with a fair share of requests and still get a surge of cold misses that cause it to fetch or compute the data again. The goal is to preserve the healthy backends' assignments and reassign the departed backend's share.

### Walk the Ring Clockwise

Treat the output of a hash function as a **fixed circular space**. In this toy model, angles are integers from 0 to 359 and wrap back to 0. A request's key has a position in that space. Each backend, called a **node**, has one or more positions called **tokens**. A routing table keeps those tokens in sorted order. [Original consistent hashing paper](https://people.csail.mit.edu/karger/Papers/web.pdf) · [Amazon's Dynamo partitioning design, section 4.2](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf#page=5)

1. Hash the request's routing key into the fixed space. Place nodes using stable tokens, for example by hashing each node's name.
2. Find the first token equal to or greater than the key position. A binary search over the sorted tokens implements the clockwise lookup. If the key is beyond the last token, wrap to the first. By convention here, an exact hit belongs to the node at that token.
3. Keep the hash function and surviving token positions stable as membership changes. With one token per node, each node owns the interval from just after its predecessor up to and including its own token.

Place node 0 at 0°, node 1 at 120°, and node 2 at 240°. A key hashed to 100° reaches node 1. A key at 200° reaches node 2. A key at 300° wraps around and reaches node 0. Suppose clients 9, 10, and 11 hash to positions owned by nodes 0, 1, and 2 respectively.

```mermaid
flowchart TB
    N0(["Node 0 at 0°"]) -->|"Clockwise: keys in 1°–120° go to node 1"| N1(["Node 1 at 120°"])
    N1 -->|"Keys in 121°–240° go to node 2"| N2(["Node 2 at 240°"])
    N2 -->|"Keys in 241°–359° wrap around to node 0"| N0
    K1["Key at 100°"] -.-> N1
    K2["Key at 200°"] -.-> N2
    K3["Key at 300°"] -.-> N0
```

| Membership Change | Interval That Changes Owner | Effect on Existing Assignments |
| --- | --- | --- |
| **Remove node 2 at 240°** | The interval `(120°, 240°]` passes to node 0, the next clockwise survivor. | Clients 9 and 10 stay at nodes 0 and 1. Client 11 now goes to node 0. Node 0 owns two-thirds of the circle and node 1 one-third. With evenly spread hashes, those are the expected shares of distinct keys. |
| **Add node 3 at 180° to the original three-node ring** | Only `(120°, 180°]` transfers from node 2 to node 3. For example, a key at 160° changes owner while a key at 200° stays with node 2. | Node 3 receives a slice of the old owner's range. The original positions of the other nodes stay fixed, so their other keys keep their assignments. |

The ring's size `M` is not the server count. Its coordinate range stays fixed as servers come and go, as in the 360-position example, and that fixed range is what spares the other keys when one server leaves. `hash(key) % M` can map a nonnegative result into a fixed range when one is needed, or the hash's native output can supply the whole range. The modulo step bounds the result. Computing the hash safely depends on its implementation, and the spread depends on hash quality, token placement, and request patterns. A cryptographic hash such as SHA-256 works. Consistent routing can also use a non-cryptographic hash, such as the xxHash Envoy uses by default to place host tokens. [Dynamo's fixed circular hash space](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf#page=5) · [Envoy ring hash configuration](https://www.envoyproxy.io/docs/envoy/latest/api-v3/extensions/load_balancing_policies/ring_hash/v3/ring_hash.proto)

### Virtual Nodes and Uneven Load

The two-thirds share after node 2 leaves shows that low reassignment and even load are different properties. A single token can leave long intervals owned by one server, and all of a departed node's interval goes to its successor in the one-token model. The remedy is to give each server several positions around the circle. These **virtual nodes** are tokens that point back to the same physical backend. A new backend can take several small slices from different owners. Removing a backend with tokens across the ring can spread its old intervals across several survivors. For unequal backend capacity, a larger backend can receive a larger share of tokens. [Dynamo virtual nodes, section 4.2](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf#page=5) · [Envoy ring placement and weights](https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/load_balancing/load_balancers.html#ring-hash)

With a well-balanced ring of equally weighted nodes and uniformly distributed keys, removing one of `N` nodes typically moves about `1/N` of keys. Adding one to a pool of `N` typically moves about `1/(N + 1)` to the newcomer. Those are estimates for balanced ownership. A hot key is still routed to one owner under the basic algorithm, and a cold cache on the new owner can create a temporary burst of misses. Routers must share the same key encoding, hash, and current token map if they are expected to agree on ownership. [Original consistent hashing paper](https://people.csail.mit.edu/karger/Papers/web.pdf) · [Dynamo partitioning and membership](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf#page=5)

### Build a Hash Ring

A ring is a sorted list of tokens and a binary search. Each node places 100 virtual tokens by hashing its name with a counter. A lookup hashes the key and takes the first token at or after it, wrapping past the end to the first token. The hash comes from `hashlib` because Python's built-in `hash()` of a string changes from one process to the next, and every router must agree on every position. [Python hashlib](https://docs.python.org/3/library/hashlib.html) · [Python bisect](https://docs.python.org/3/library/bisect.html)

```python
from bisect import bisect_left
from hashlib import sha256


def position(text: str) -> int:
    """A stable spot on a ring of 2**32 positions, the same in every process."""
    return int.from_bytes(sha256(text.encode()).digest()[:4], "big")


class HashRing:
    def __init__(self, nodes: list[str], vnodes: int = 100):
        self._vnodes = vnodes
        self._tokens: list[tuple[int, str]] = []  # (position, node), kept sorted.
        for node in nodes:
            self.add(node)

    def add(self, node: str) -> None:
        self._tokens += [(position(f"{node}#{i}"), node) for i in range(self._vnodes)]
        self._tokens.sort()

    def remove(self, node: str) -> None:
        self._tokens = [token for token in self._tokens if token[1] != node]

    def owner(self, key: str) -> str:
        if not self._tokens:
            raise LookupError("The ring has no nodes")
        i = bisect_left(self._tokens, (position(key), ""))  # First token at or after the key.
        return self._tokens[i % len(self._tokens)][1]      # Past the last token, wrap to the first.


keys = [f"user:{n}" for n in range(10_000)]
ring = HashRing(["cache-a", "cache-b", "cache-c"])
before = {key: ring.owner(key) for key in keys}

ring.remove("cache-c")
moved = [key for key in keys if ring.owner(key) != before[key]]
assert all(before[key] == "cache-c" for key in moved)  # Only c's keys changed owner.
assert len(moved) == 3_218                             # About a third of 10,000.

by_modulo = [key for key in keys if position(key) % 3 != position(key) % 2]
assert len(by_modulo) == 6_603                         # Modulo would move two-thirds.

ring.add("cache-c")
assert all(ring.owner(key) == before[key] for key in keys)  # c gets its keys back.
```

With three nodes, cache-c owned 3,218 of the 10,000 keys, and removing it moved exactly those keys. Modulo routing over the same hashes would have moved 6,603, including keys whose servers never changed. Adding cache-c back restores every original assignment, because its tokens land in the same places. 

Virtual nodes keep the shares even. This table counts the keys each node owns when the same code runs with fewer tokens.

| Tokens per node | cache-a | cache-b | cache-c | After cache-c leaves |
| ---: | ---: | ---: | ---: | --- |
| 1 | 1,159 | 6,651 | 2,190 | cache-a takes all 2,190 and has 3,349. cache-b still has 6,651 |
| 10 | 3,306 | 3,108 | 3,586 | cache-a has 5,500 and cache-b has 4,500 |
| 100 | 3,315 | 3,467 | 3,218 | cache-a has 5,015 and cache-b has 4,985 |

To reproduce a row, change `vnodes` and count `before.values()` with `collections.Counter`. Remove the `assert` for 3,218 first, since it holds only with 100 tokens.

### Where Consistent Routing Pays Off

| Use Case | Choose a Key and Follow the Data |
| --- | --- |
| **Application replicas with local caches** | Hash a stable user ID or other relevant key to reuse local results. If any replica can cheaply serve any request and there is little locality to preserve, round robin or weighted round robin can be sufficient. |
| **CDN or distributed web caches** | Geography or latency can select the region. Within a cache tier, a URL or cache key can select a cache so viewers of the same object share the warm copy. Apache Traffic Server can use a consistent URL hash to choose a parent cache. [Apache Traffic Server parent selection](https://docs.trafficserver.apache.org/en/latest/admin-guide/files/parent.config.en.html) |
| **Partitioned databases** | A stable partition key such as user ID finds the shard that owns the records. If three shards each own a share of users, the routing layer sends a profile lookup to its owner or an eligible replica. On membership changes, the routing map specifies where ownership should move. Data still needs to be copied, or served from existing replicas during a failure. Dynamo describes partitioning and replication as separate steps. [Dynamo partitioning and replication, sections 4.2–4.3](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf#page=5) |

**Rendezvous hashing**, also called **highest random weight hashing**, provides the same kind of stable affinity without a ring. Compute a deterministic score for each pair of request key and eligible node ID, then choose the node with the highest score. Adding a node changes the assignments only for keys it wins. Removing a node changes its old keys to their next-highest scoring survivor. The straightforward lookup scores all nodes, while a ring with sorted tokens can use binary search. [Thaler and Ravishankar's original rendezvous hashing paper](https://www.cs.kent.edu/~javed/DL/web/p1-thaler.pdf)

> **Try it.** Three app servers each have a local cache. Server B holds the only cached copy of video 42's title. B fails. What happens when a new request reaches A? Would consistent hashing save the lookup?

A misses and reads the saved title from the database. Consistent hashing limits how many *other* keys change servers. It cannot recover the copy that B held.

# Storage

## SQL

**SQL** stands for **Structured Query Language**. A relational database management system uses tables to represent data and relationships, and SQL defines those tables, reads them, and changes them. A table's **schema** specifies columns, types, and constraints. Each row holds one record. The database organizes durable storage so it can locate the records it needs without loading the entire dataset into RAM. Memory can cache data and index pages while persistent storage keeps committed data through a restart, subject to the engine's durability settings. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/14) · [ISO SQL framework](https://www.iso.org/standard/76583.html) · [PostgreSQL write-ahead log settings](https://www.postgresql.org/docs/current/runtime-config-wal.html)

### B+ Trees and Indexes

If you need the title of video 42, you could check every row until you find it. An **index** gives the database a shortcut from a search key, such as the video ID, to the matching data. A **B+ tree** is one way to build that shortcut. The database reads the tree in blocks called **pages**.

Each branch can lead to many children. This is called high fan-out. An internal node with *m* children uses *m* − 1 separators to route a search. With many children per page, a lookup can descend through fewer levels and visit fewer pages than a binary tree with the same number of entries. Internal nodes hold separators and child pointers. Leaf nodes hold the data entries in key order, and links between leaves let a range scan continue without descending from the root again. A classical B-tree can also keep records or record pointers in internal nodes. [Douglas Comer's B-tree and B+ tree descriptions](https://khoury.northeastern.edu/home/pandey/courses/cs7270/fall25/papers/trees/p121-comer.pdf#page=10)

```mermaid
flowchart TD
    R["Separators 2 and 5"] --> L["Leaf with 0 and 1"]
    R --> M["Leaf with 3 and 4"]
    R --> H["Leaf with 6 and 7"]
    L -->|next leaf| M
    M -->|next leaf| H
```

In this three-way tree, a lookup for 4 takes the middle branch. A range from 3 through 6 reads 3 and 4 there, follows the link, reads 6, and stops before 7. The 2 and 5 in this drawing are routing boundaries. An implementation defines which child receives a search equal to a separator, and an actual data entry for that key would reside in a leaf. Leaf entries can hold rows or point to them, depending on the engine and index. For example, InnoDB keeps row data in the clustered index and uses the primary key to locate rows from secondary indexes. PostgreSQL keeps table rows separately and offers B-tree among several index types. [Comer on separator values](https://khoury.northeastern.edu/home/pandey/courses/cs7270/fall25/papers/trees/p121-comer.pdf#page=11) · [InnoDB clustered and secondary indexes](https://dev.mysql.com/doc/refman/8.4/en/innodb-index-types.html) · [PostgreSQL B-tree implementation](https://www.postgresql.org/docs/current/btree.html#BTREE-IMPLEMENTATION)

For a phone book, an index on name supports lookups by name and ordered scans, such as finding names in the B range under the applicable sort order. The phone number can still be a different key used to identify a record in the toy model. An index can cover several columns, for example `(name, phone_number)`, whose sort order starts with `name`. Maintaining additional indexes consumes storage and adds work to inserts, deletes, and updates. Start with the lookups the application will actually perform. [PostgreSQL multicolumn indexes](https://www.postgresql.org/docs/current/indexes-multicolumn.html)

### Tables, Keys, and Joins

Suppose Alice and Bob are rows in `People`, and addresses are rows in `Homes`. Alice's `123-456-7890` pairs with `134 Vine St` and Bob's `123-456-7891` with `1933 Ingram Road`. A **primary key** uniquely identifies a row and can consist of one or several columns. People may share a name, so this example uses the phone number as the key. Use a stable person ID when real phone numbers can change, be shared, or be reassigned. Phone numbers are identifiers, so the code below uses text to preserve punctuation, leading zeros, or an international prefix. A `varchar` column accepts strings up to the declared length.

```sql
CREATE TABLE people (
    phone_number varchar(32) PRIMARY KEY,
    name varchar(100) NOT NULL
);

CREATE TABLE homes (
    phone_number varchar(32) PRIMARY KEY REFERENCES people (phone_number),
    address varchar(255) NOT NULL
);

INSERT INTO people (phone_number, name) VALUES
    ('123-456-7890', 'Alice'),
    ('123-456-7891', 'Bob');

INSERT INTO homes (phone_number, address) VALUES
    ('123-456-7890', '134 Vine St'),
    ('123-456-7891', '1933 Ingram Road');

SELECT p.name, h.address
FROM people AS p
JOIN homes AS h ON h.phone_number = p.phone_number;
```

```mermaid
erDiagram
    PEOPLE ||--o| HOMES : "has at most one"
    PEOPLE {
        varchar phone_number PK
        varchar name
    }
    HOMES {
        varchar phone_number PK, FK
        varchar address
    }
```

The **foreign key** checks that each home's phone number refers to an existing person. A foreign key alone would still let two homes name the same person and let a home name nobody, since the column could repeat or be null. Making the same column the primary key of `homes` makes the reference unique and non-null. Each home row then belongs to exactly one person, and each person can have zero or one home row. Requiring a home for every person needs an additional invariant or a schema that stores a required address on the person row. The **inner join** returns the two matching name and address pairs and omits any person without a home record. A `LEFT JOIN` from `people` would retain such a person with a null address in the result. [PostgreSQL primary and foreign key constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) · [PostgreSQL join examples](https://www.postgresql.org/docs/current/tutorial-join.html)

### ACID and the Bank Transfer

A **transaction** groups operations into a unit. For example, `BEGIN`, two balance updates, and `COMMIT` form one transfer. A transaction can contain reads, inserts, updates, or deletes. `ROLLBACK` abandons its pending work. [PostgreSQL transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html)

| Property | What It Means in the Transfer |
| --- | --- |
| **Atomicity** | Alice starts with $1,000 and Bob with $500. Debiting $500 and crediting $500 belong in one transaction. A successful transfer leaves Alice with $500 and Bob with $1,000. If the database crashes after the debit but before commit, recovery gives the original balances. Otherwise, a debit committed on its own could make $500 disappear. |
| **Consistency** | A valid transaction preserves the rules enforced by the database and the application. Examples include a required account name, a unique account identifier, a foreign key to an existing customer, and a nonnegative balance when overdrafts are forbidden. Use both `NOT NULL` and `CHECK (balance >= 0)` if null balances are invalid. A rule such as conserving the total across both accounts also depends on writing the transaction correctly. |
| **Isolation** | Concurrent operations observe results according to the chosen isolation level. At **Serializable**, committed outcomes match some serial order, even when work overlaps. Lower levels can allow other anomalies while still preventing dirty reads. |
| **Durability** | Once a durable commit is acknowledged, the two balance changes survive a crash within the database's durability guarantees. Until commit, the application has no durable transfer to rely on. |

Now suppose a separate transaction wants to deposit $200 into Alice's account. Imagine a database that allows a **dirty read**, where one transaction sees another's uncommitted change. The deposit reads $500 and calculates a new balance of $700. Before it saves that number, the transfer rolls back. What should Alice have after the deposit?

```mermaid
sequenceDiagram
    participant T1 as Transfer
    participant DB as Database
    participant T2 as Deposit
    T1->>DB: BEGIN, set Alice to 500, not yet committed
    T2->>DB: Read Alice's balance
    DB-->>T2: 500, an uncommitted value
    T1->>DB: ROLLBACK restores Alice to 1,000
    T2->>DB: Save the calculated 700 and COMMIT
    Note over DB: Alice has 700 instead of 1,200
```

Only the deposit succeeded, so Alice should have $1,000 + $200 = **$1,200**. The deposit used a balance that never became final. If both transactions had succeeded, $700 would have been correct.

PostgreSQL's default **Read Committed** prevents dirty reads. A **nonrepeatable read** can still occur when a second read sees a committed change to a row. A **phantom** occurs when repeating a search returns a different set of matching rows. A **serialization anomaly** is a result that no serial order of the same transactions could have produced. [PostgreSQL isolation levels and anomalies](https://www.postgresql.org/docs/current/transaction-iso.html)

| Isolation level | Dirty read | Nonrepeatable read | Phantom read | Serialization anomaly |
| --- | --- | --- | --- | --- |
| Read Uncommitted | Allowed by the standard. PostgreSQL never allows it | Possible | Possible | Possible |
| Read Committed | Prevented | Possible | Possible | Possible |
| Repeatable Read | Prevented | Prevented | Allowed by the standard. PostgreSQL prevents it | Possible |
| Serializable | Prevented | Prevented | Prevented | Prevented |

PostgreSQL, Oracle, and SQL Server default to Read Committed, and MySQL's InnoDB defaults to Repeatable Read. [MySQL transaction isolation levels](https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html)

**Read Committed can still lose an update.** Alice has $1,000. Two deposits, of $200 and $100, each read that committed balance and add to it in the app. One saves $1,200, then the other saves $1,100. Both commit, neither saw a dirty value, and $200 has vanished. The balance should be $1,300. Let the database do the sum instead.

```sql
UPDATE accounts SET balance = balance + 200 WHERE account_id = 1;
```

In PostgreSQL, a second deposit on the same row now waits for the first to finish and then adds to the updated balance. Sometimes the app has to read before it decides, such as checking that a balance covers a transfer. `SELECT … FOR UPDATE` locks the row until the transaction ends, so nobody can change it in between. PostgreSQL's Repeatable Read and Serializable levels also stop the overwrite by failing one of the transactions, which the app must then retry. [PostgreSQL row locks](https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-ROWS)

Durable commits, constraint checks, and stronger isolation can cost I/O, index lookups, coordination, or retries. A foreign-key check can use an index on the referenced key instead of scanning both tables. Redis illustrates a different trade-off. It serves working data from RAM and can run with persistence disabled, with snapshots, or with an append-only file. Its crash-loss window depends on the configuration. Memory residency alone says little about the guarantees of an acknowledged write. [PostgreSQL foreign keys](https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK) · [Redis persistence modes](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/)

## NoSQL

**NoSQL**, commonly expanded as **Not Only SQL**, covers several data models and query interfaces. Each design makes some access patterns natural by organizing data around them. Many products were built to distribute work across machines, but the data model, query language, replication settings, and transaction guarantees are separate choices. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/15)

### Four Data Models

| Model | How to Think About It | Examples |
| --- | --- | --- |
| **Key-value** | A unique key retrieves a value, much like looking up an entry in a map. The application can encode different shapes under different keys. Supported key types, value types, persistence, and field-level operations depend on the product. | `user:123` holds a profile, `product:456` holds a product and price, and `order:789` holds a customer ID, product IDs, and total. Fetch the known order key, then retrieve the referenced products with their keys if needed. Redis and Memcached fit fast lookups and caching. etcd is a durable distributed key-value store, often used for configuration. [Redis persistence](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/) · [etcd API guarantees](https://etcd.io/docs/v3.5/learning/api_guarantees/) |
| **Document** | A collection holds identifiable JSON-like documents. A document can embed objects, arrays, and arrays of objects. Documents in a collection can have different fields, and a product may allow indexing or filtering by fields within a document. | An order document can hold the delivery address and a list of items, so one read returns the whole order. MongoDB stores BSON, has a document identifier, and offers optional schema validation and joins through `$lookup`. [MongoDB documents](https://www.mongodb.com/docs/manual/core/document/) · [MongoDB schema validation](https://www.mongodb.com/docs/manual/core/schema-validation/) · [MongoDB lookup](https://www.mongodb.com/docs/manual/reference/operator/aggregation/lookup/) |
| **Wide-column** | Model around a partition or row key and the slices the application will read. High write throughput and efficient keyed reads can fit event, telemetry, messaging, or search-related workloads. The usefulness of a query depends on the keys and clustering order. | Suppose you group temperatures by location and time. In Cassandra, a practical CQL table can use `(location_id, day)` as the partition key and `observed_at` as a clustering column, with `temperature` as a regular column. This supports a day or time-range lookup for one location and limits growth of one location's partition. Google Bigtable organizes data around sorted row keys and column families. [Cassandra query-driven modeling](https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/data-modeling_rdbms.html) · [Bigtable storage model](https://docs.cloud.google.com/bigtable/docs/overview) |
| **Graph** | Nodes describe entities. Typed relationships connect them, can have direction, and may carry properties. Traverse one or more hops to answer relationship queries. | Suppose Justin is friends with Anna and Marner. Anna likes books, while Marner likes movies. Traverse a friendship edge and then a likes edge to find friends' interests. In a directed follow graph, A can follow B without B following A. A two-hop traversal can discover friends of friends or mutual connections. [Neo4j nodes and relationships](https://neo4j.com/docs/getting-started/appendix/graphdb-concepts/) |

Older descriptions of Cassandra draw each timestamp in a time series as if it were a new column. Modern CQL can express the same access pattern as sorted rows within the partition, with the timestamp as a clustering value. A wide-column database can serve fast reads when they match its key design. An analytical columnar warehouse such as BigQuery physically organizes columns to scan selected fields across many records. These are different design choices. [Cassandra query-driven modeling](https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/data-modeling_rdbms.html) · [BigQuery columnar storage](https://docs.cloud.google.com/bigquery/docs/storage_overview)

Graph data can also live in relational tables. For example, people, addresses, and cities can be joined by IDs, and a follow table can store pairs of users. Multi-hop queries can then use repeated joins or recursion. A graph model exposes the relationships directly, which is especially useful when exploring several kinds of connections, such as friends, likes, comments, or shares. The value depends on the query shape and workload. [PostgreSQL join examples](https://www.postgresql.org/docs/current/tutorial-join.html) · [Neo4j graph modeling](https://neo4j.com/docs/getting-started/appendix/graphdb-concepts/)

### Scale, Coordination, and BASE

**Vertical scaling** gives a machine more CPU, memory, disk, or I/O capacity. **Horizontal scaling** spreads work over machines. Suppose you split one dataset into two halves. A request must contain a usable routing key or first find where its data lives. A query needing both halves has to contact both, and an invariant involving both halves needs some form of cross-node coordination. Co-locating data that is read or updated together can keep those operations local. A document model can embed related information, and a keyed workload can often route directly to one partition. Relational systems can scale horizontally too, including sharded MySQL through Vitess. MongoDB supports multi-document ACID transactions, including across shards, with guarantees subject to read and write concerns. [Vitess sharding](https://vitess.io/docs/reference/features/sharding/) · [MongoDB transactions](https://www.mongodb.com/docs/manual/core/transactions/)

**BASE** stands for **Basically Available, Soft state, Eventual consistency**. The idea is to keep useful operations available when possible, allow state such as a replica's view to change through background propagation, and have copies converge when updates cease and delivery and repair can complete. It gives no universal staleness bound. ACID consistency is about keeping rules and invariants intact, while eventual consistency describes the relationship between copies. An application can use transactions for local changes and still allow stale reads on some replicas. [Amazon's Dynamo paper, sections 2 and 4](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf) · [MongoDB transaction guarantees](https://www.mongodb.com/docs/manual/core/transactions/)

### Follow a Write Through the Replicas

Suppose a profile shows 10 followers. Someone follows the account, raising the count to 11. Node 1 is the database **leader** that accepts the write. Node 2 is a **replica** that copies changes from the leader. When should the leader tell the writer that the update succeeded? Watch where the `OK` falls in each sequence.

```mermaid
sequenceDiagram
    participant W as Writer
    participant N1 as Node 1, leader
    participant N2 as Node 2, follower
    participant R as Reader
    alt Reply early
        W->>N1: Follow, count 10 becomes 11
        N1-->>W: OK
        R->>N2: Read the count
        N2-->>R: 10, stale
        N1->>N2: Replicate 11 shortly after
    else Wait for node 2 to apply
        W->>N1: Follow, count 10 becomes 11
        N1->>N2: Replicate 11
        N2-->>N1: Applied
        N1-->>W: OK
        R->>N2: Read the count
        N2-->>R: 11
    end
```

| Path | Message Order | What a Reader Can Observe |
| --- | --- | --- |
| **Reply early** | Node 1 replies without waiting for node 2 to apply the change. | The write can finish sooner. A reader on node 2 may still see 10 until the replica catches up. |
| **Wait for node 2 to apply the change** | Node 2 applies the change and confirms it before node 1 replies. | A subsequent fresh read on node 2 sees 11 in this example. The writer waits longer. Another replica could still be behind. |

This architecture works for both relational and nonrelational systems. An acknowledgement that the log arrived or was flushed can precede replay of that log. A guarantee such as **read your writes** can instead route a particular read to the leader or wait for an eligible replica to reach the needed position. In PostgreSQL, `remote_apply` waits until the configured synchronous standbys have replayed the commit and it is visible to their queries. [PostgreSQL synchronous commit modes](https://www.postgresql.org/docs/current/runtime-config-wal.html#GUC-SYNCHRONOUS-COMMIT)

## Replication and Sharding

**Replication** puts copies of the same data on different machines. **Sharding** distributes ownership of different subsets of data across machines. A system can do both by replicating each shard. Start with the bottleneck. A read-heavy database can spread reads across replicas. A single server that is running out of storage or write throughput can benefit from dividing the dataset and routing writes to different owners. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/16)

### One Leader and Read Replicas

The client here is the application's database connection. It sends writes to the **leader**, also called the **primary**. It can send reads to the leader or to eligible **followers**, also called **standbys** or **read replicas**. The leader ships changes to followers. Some engines can cascade replication through a follower to other followers. Application writes still go through the designated writer, which establishes the stream of changes. Accepting independent writes at a follower in this design would leave the other copies without a way to incorporate them. [PostgreSQL standby and cascading replication](https://www.postgresql.org/docs/current/warm-standby.html)

```mermaid
flowchart TB
    W["Application writes"] --> L[("Leader")]
    R["Application reads"] --> L
    R --> F1[("Follower 1")]
    R --> F2[("Follower 2")]
    L -->|"Stream of changes"| F1
    L -->|"Stream of changes"| F2
```

[[#Follow a Write Through the Replicas]] traces one write through the asynchronous and synchronous paths compared below.

| Mode | Client 1 Writes to the Leader | Client 2 Reads From the Follower | Trade-Off |
| --- | --- | --- | --- |
| **Asynchronous** | The leader can acknowledge after the required local commit without waiting for the follower. Replication often streams changes continuously. | A query arriving before replay can return the old value. | Lower acknowledgement latency and fewer remote dependencies. If the leader fails, an eligible replacement may lack some acknowledged changes. |
| **Synchronous** | The leader waits for the configured standby acknowledgement before replying. A distant standby adds network latency, and a missing required acknowledgement can block commits. | A read from the follower is up to date only once the follower has applied the commit. An acknowledgement for receiving or flushing the log can arrive before the change is queryable. | A suitably acknowledged copy improves failover durability. The wait depends on which standbys must respond and what they must confirm. |

In a failover, identify and promote a suitable standby, move the write endpoint, and prevent an old primary from continuing to accept conflicting writes if it returns. Synchronous replication can protect acknowledged commits when the promoted node has those commits and the relevant copies survive. Asynchronous lag determines which writes may be missing. Replication helps with failures and read capacity, while independent backups cover recovery from mistakes or corruption that replication could copy too. [PostgreSQL failover and replication](https://www.postgresql.org/docs/current/warm-standby.html) · [PostgreSQL acknowledgement stages](https://www.postgresql.org/docs/current/runtime-config-wal.html#GUC-SYNCHRONOUS-COMMIT)

### Several Leaders

In a multi-leader setup, two writable leaders exchange changes in both directions, each with followers of its own. One leader can accept reads and writes in the west while the other serves the east.

```mermaid
flowchart TB
    subgraph West["West region"]
        direction TB
        LW[("Leader West")] --> FW1[("Follower")]
        LW --> FW2[("Follower")]
    end
    subgraph East["East region"]
        direction TB
        LE[("Leader East")] --> FE1[("Follower")]
        LE --> FE2[("Follower")]
    end
    LW <-->|"Asynchronous exchange, so conflicts are possible"| LE
```

Local writes can avoid a cross-region round trip when leaders replicate asynchronously. Readers who travel or switch regions can see an older value until the new region catches up. If two leaders change the same record before exchanging updates, the system needs a conflict policy, such as deterministic last-writer-wins, application merging, or assigning each record to a regional writer. The model distributes where writes are accepted. Each replicated copy can still have to apply incoming writes, so gains depend on the workload and replication mode. Coordination on the write path can strengthen guarantees and increase latency. [DynamoDB multi-active global tables and consistency modes](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/GlobalTables.html)

### No Leader and Quorums

Some databases, such as Amazon's Dynamo design and Cassandra, have no leader. The client, or a node acting for it, sends each read or write to several replicas. The operation succeeds once enough of them answer. Three numbers describe the setup.

- **N** is how many replicas hold each record.
- **W** is how many must confirm a write.
- **R** is how many must answer a read.

Take N = 3, W = 2 and R = 2. A follower count changes from 10 to 11 while replica 3 is unreachable. Replica 3 then comes back with its old value.

```mermaid
sequenceDiagram
    participant C as Client
    participant R1 as Replica 1
    participant R2 as Replica 2
    participant R3 as Replica 3
    C->>R1: Write 11
    C->>R2: Write 11
    C-xR3: Write 11, never arrives
    R1-->>C: OK
    R2-->>C: OK
    Note over C,R1: Two confirmed, so the write succeeds
    C->>R2: Read
    C->>R3: Read
    R2-->>C: 11, newer version
    R3-->>C: 10, older version
    Note over C,R1: Two answered. Use the newer 11
```

Any two replicas the reader picks must include replica 1 or 2, so at least one answer has the new value. The rule is **R + W > N**. Here 2 + 2 is greater than 3.

| With N = 3 | What you get |
| --- | --- |
| W = 2, R = 2 | A read overlaps the latest successful write. Reads and writes both work with one replica down. |
| W = 3, R = 1 | Reads need only one replica. One unreachable replica blocks every write. |
| W = 1, R = 1 | Both are fast and stay available. A read can miss the latest write, since 1 + 1 is less than 3. |

Overlap has limits. Two clients writing at once still need a rule for which value wins, and a write that failed after reaching one replica may still show up in a later read. [Amazon's Dynamo paper, section 4.5](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf) · [Cassandra tunable consistency](https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html#tunable-consistency)

### Pick a Shard Key and Route the Query

A **shard key** is the field or combination of fields a router uses to find the owner. Each shard has the table structure and only a subset of the rows. Machines can use their own CPU, I/O, and storage for local work. A query with the shard key often needs one machine. A lookup with no usable routing key can require a scatter to multiple shards, and the slowest shard may determine latency. [Vitess sharding and routing](https://vitess.io/docs/reference/features/sharding/)

```mermaid
flowchart TB
    Q1["WHERE name = 'Jane'"] --> RT["Router holding the shard map"]
    Q2["WHERE age > 30, no shard key"] --> RT
    RT -->|"A–L, for Jane"| S1[("Shard 1: Bob, Jane")]
    RT -->|"M–Z"| S2[("Shard 2: Marner, Xavier, Zerka")]
    RT -.->|"Scatter the age query to every shard, then gather"| S1
    RT -.-> S2
```

| Strategy | Walkthrough | Trade-Off |
| --- | --- | --- |
| **Range** | Route IDs 1–25, 26–50, 51–75, and 76–100 to four shards. With names as the key, route A–L to one shard and M–Z to another. Bob and Jane land on shard 1, and Marner, Xavier, and Zerka on shard 2. | Queries covering a range can zero in on the relevant shards. A popular range or a growing tail can become hot. Similar row counts can still produce different read and write loads. |
| **Category** | Route by a field with a few fixed values, such as free and paid accounts. | A key with very few possible values gives few independent partitions and can produce skew. |
| **Hash** | Hash a stable key such as a user ID. The shard map assigns hash ranges to owners. Consistent hashing with a stable token space can limit the keys that change owner when membership changes. | Hashing can spread distinct keys across shards, while a single popular key can still be hot. Adjacent original keys can land on different shards, making ordered range scans harder. Moving ownership also requires moving data and updating the routing map. [Amazon's Dynamo partitioning, section 4.2](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf#page=5) |

Suppose `accounts` and `orders` are both sharded by `account_id` using the same mapping. A request for one account can join that account to its orders on one shard. Sharding orders by `order_id` can spread related records and turn the same join into cross-node work. Global uniqueness checks, foreign keys, transactions, and aggregates may need a coordinator or a different data model. Built-in single-machine table partitions can help prune scans, while distributed sharding also needs routing, placement, and rebalancing. Vitess supplies a sharding layer for MySQL, and Citus distributes PostgreSQL data with co-located tables. Transactions and replica consistency depend on system features and settings. Sharding and eventual consistency can be chosen independently. [Citus co-location and distributed queries](https://docs.citusdata.com/en/stable/sharding/data_modeling.html) · [Vitess sharding](https://vitess.io/docs/reference/features/sharding/) · [MongoDB transactions across shards](https://www.mongodb.com/docs/manual/core/transactions/)

## CAP Theorem

**CAP** addresses what a distributed read/write service can guarantee when members lose contact. In the formal model, a replicated object cannot guarantee both linearizable operations and availability for every request during a network partition. This applies to replicated data in SQL and NoSQL systems alike. The word **partition** means a network communication failure here. Sharding the dataset into ranges is a different operation. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/17) · [Gilbert and Lynch's CAP proof](https://groups.csail.mit.edu/tds/papers/Gilbert/Brewer6.pdf)

### What the Three Guarantees Mean

| Guarantee | How to Read It |
| --- | --- |
| **Consistency** | The formal guarantee is **linearizability**. Each operation appears to take effect at one point between its invocation and response. A read that begins after a write succeeds must see that write or a later one. Concurrent operations can be ordered in ways consistent with real time. Copies can have different physical contents while the system coordinates access to present the required behavior. |
| **Availability** | Every valid request received by a working node must eventually complete with the operation's result. A service refusal or timeout counts as a failure to complete the request. Uptime percentages and response-time targets are separate service objectives. |
| **Partition tolerance** | The system's stated guarantee must survive cases where the network loses messages between groups of nodes, even though those nodes can still be running and reachable from their own clients. |

CAP consistency concerns observable ordering across operations. ACID consistency concerns the rules the data must satisfy. Serializable transaction isolation concerns equivalence to some serial order, while linearizability also imposes real-time ordering for the operations it covers. The popular Venn diagram has regions labeled CA, CP, and AP. Treat CP and AP as descriptions of behavior for an operation under a partition. CA describes a setting that rules partitions out of its guarantees. A design can provide both consistency and availability when communication works, and the impossibility result does not promise that an implementation will provide either one in every failure. [Gilbert and Lynch's definitions and proof](https://groups.csail.mit.edu/tds/papers/Gilbert/Brewer6.pdf) · [Eric Brewer on Spanner and CAP](https://cloud.google.com/blog/products/databases/inside-cloud-spanner-and-the-cap-theorem) · [Martin Kleppmann's critique of CP and AP labels](https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html)

### Walk Through a Network Partition

Both copies start with a follower count of 10. The link breaks and both clients can still reach their own nodes. Client 1 writes 11 to the leader and receives success, because this leader doesn't wait for the follower. A later read at the leader can see 11. The follower receives Client 2's read, but it cannot tell whether the leader accepted a write on the other side of the break.

```mermaid
sequenceDiagram
    participant C1 as Client 1
    participant L as Leader
    participant F as Follower
    participant C2 as Client 2
    Note over L,F: The link between the nodes breaks. Both keep running
    C1->>L: Set the follower count to 11
    L-->>C1: Success
    L-xF: Replicate 11, never arrives
    C2->>F: Read the follower count
    alt Favor availability
        F-->>C2: 10, which is stale
    else Favor consistency
        F-->>C2: Error or timeout, since it cannot confirm the latest value
    end
```

| Serving Policy | Client 2's Result | Guarantee Given Up |
| --- | --- | --- |
| **Favor availability for this read** | The follower returns its local value of 10. The service can continue answering the display request using data it already has. | The read is stale and violates linearizability because the write of 11 already completed. A system that gives CAP availability for both reads and writes needs a way to complete valid writes at reachable, working nodes too. The diagram demonstrates the read case. |
| **Favor consistency** | The follower stops serving this read, waits for a path to an authoritative node, or reports that it cannot answer. | Client 2 can be unable to complete the operation even though its replica is alive. The leader can serve Client 1 in this example. A real leader may also have to stop writes if it cannot confirm it still has authority, such as when it loses a required quorum. |

A stale social count is often acceptable. An LMS can accept an assignment on the reachable side and display the grade later if the submission is durably recorded and can be reconciled. A bank may block a balance-changing operation that cannot check the authoritative balance. A clinical system may block decisions that depend on current records while offering a clearly identified read-only view for suitable workflows. Choose the behavior per operation. Cassandra, for example, lets a coordinator wait for different numbers of replicas. A higher response requirement can prevent completion on an isolated side, while a lower one can make a stale read possible. [Cassandra consistency levels](https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html#tunable-consistency) · [Gilbert and Lynch's CAP proof](https://groups.csail.mit.edu/tds/papers/Gilbert/Brewer6.pdf)

### PACELC and Normal Operation

**PACELC** extends the design discussion. If there is a **partition**, the trade-off is **availability** versus **consistency**. **Else**, while the network works, the trade-off is often **latency** versus **consistency**. For example, a nearby follower can answer quickly from its current state, or the read can wait for that replica to apply a write or contact the leader. A write can likewise wait for remote acknowledgements or complete locally under weaker replication guarantees. CAP explains the constraint under the partition, and PACELC adds the coordination cost during normal operation, which is when most requests are served. [Daniel Abadi's original PACELC paper](https://ilyasergey.net/CS6213/_static/02-consensus/pacelc.pdf#page=7)

## Object Storage

**Object storage** keeps byte payloads such as photos, videos, exports, and database backups behind a network API. An object has data, metadata, and a key in a storage namespace, typically a bucket or container. A **BLOB** is a *binary large object*. Media and backups are common large payloads, and small text files can also be stored as objects. Examples include Amazon S3, Google Cloud Storage, and Azure Blob Storage. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/18) · [Amazon S3 storage model](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html)

### Files, Rows, and Objects

| Interface | How You Find and Work With Data |
| --- | --- |
| **File system** | Open a path in a real directory tree. File APIs can support operations such as editing at an offset or renaming a directory. Google Drive and Dropbox are familiar file-browser analogies for the user experience. |
| **Database** | Query or update fields, apply rules, and combine results. A media catalogue can filter by owner, title, tag, upload status, or other indexed metadata. Storing large bytes in the same database can add I/O, storage, and backup work, and serving them through the application makes the application carry that traffic. |
| **Object store** | Fetch a payload by its full key or list objects by prefix. Standard object APIs offer operations such as `PUT`, `GET`, and `HEAD`. They can return bytes and metadata over HTTPS, and a client can request a byte range for a large download or media seek. [S3 GetObject](https://docs.aws.amazon.com/AmazonS3/latest/API/API_GetObject.html) · [S3 object key naming](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-keys.html) |

In a general-purpose S3 bucket, `videos/2026/demo.mp4` is the complete key. The console can group it under `videos/` and `videos/2026/` using prefixes and delimiters. Looking up the full key resembles using a map. The abstraction leaves placement and scale to the service, and actual access includes a network request. Some object stores also offer genuine folder resources, such as Google Cloud Storage buckets with hierarchical namespace enabled. [S3 object key naming](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-keys.html) · [Google Cloud Storage hierarchical namespace](https://docs.cloud.google.com/storage/docs/hns-overview)

### Naming and Replacing Objects

The key identifies an S3 object **within its bucket**. Two buckets can use the same key. **Bucket names** follow a stricter rule. A general-purpose bucket created in the shared global namespace needs a name unique across accounts and regions within an AWS partition. AWS also offers an account-regional namespace. Versioning can retain multiple versions at one object key, and different keys can hold identical bytes. [S3 object keys](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-keys.html) · [S3 bucket naming rules](https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucketnamingrules.html) · [S3 Versioning](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html)

An ordinary S3 `PUT` at an existing key replaces the whole payload or creates a new version in a versioned bucket. That makes write-once media and backups natural fits. If content changes, write a replacement or create a new key and update the catalogue pointer. S3 provides strong read-after-write consistency for object PUTs, overwrites, and deletes. AWS also supports append operations for S3 Express One Zone objects in directory buckets. These are more precise rules than treating every object store as immutable. [S3 PutObject](https://docs.aws.amazon.com/AmazonS3/latest/API/API_PutObject.html) · [S3 data consistency](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html#ConsistencyModel) · [S3 directory-bucket append](https://docs.aws.amazon.com/AmazonS3/latest/userguide/directory-buckets-objects-append.html)

### Serve an Image or Video

1. Assign the media an application ID and an object key. Keep searchable information such as the owner, title, tags, content type, and storage key in the catalogue. Store the media bytes in a private bucket.
2. Use the catalogue to find the media and authorize the request. An application can then fetch the object over HTTPS with service credentials and relay the response. It only has to request the known key.
3. When the application can delegate delivery, it can issue a short-lived presigned URL after checking access. The client can fetch the bytes directly without receiving the application's credentials or requiring public access to the bucket. Restrict the URL to the intended operation and object. [S3 presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html)

```mermaid
sequenceDiagram
    participant C as Client
    participant A as App server
    participant DB as Catalogue
    participant S as Private bucket
    C->>A: GET /videos/42
    A->>DB: Owner, visibility, and object key for video 42
    DB-->>A: videos/2026/demo.mp4
    Note over A: Check that this caller may watch it
    A-->>C: Presigned URL for that key, valid for 5 minutes
    C->>S: GET the presigned URL, with a byte range when seeking
    S-->>C: Video bytes
```

The app server handles a few small requests and never carries the video itself. Uploads can use the same idea in reverse, with a presigned `PUT` that lets the client send the file straight to the bucket.

> **Try it.** The creator renames video 42. The leader confirms the edit, but the creator still sees “Morning Walk.” All caches are bypassed. How could that happen? Would moving the video file help?

A read replica may still have the old title. For the creator's next read, ask the leader or wait for a replica to apply the edit. The title is in the catalogue, so the video bytes can stay where they are.

# Big Data

## Message Queues

A **message queue** holds work between a **producer**, which publishes a message about an event or a task, and a **consumer**, which receives and processes it. A broker manages the queue and delivery. The producer and consumer can run in separate services and at different rates. For example, a game server can publish gameplay events while a separate analytics service consumes them and writes to a logs database. The services still share a message contract, including what an event means and which fields it contains. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/19)

### Buffer a Surge and Process Work Asynchronously

During a sale, a checkout service may receive payment requests faster than its payment workers can complete them. Synchronous processing keeps each request open through the payment call and database update, increasing the risk of slow responses and timeouts. Scaling up a server or adding more instances can increase throughput, with a capacity cost. If checkout can accept an order before its payment outcome is known, publish work for the payment service and return a pending state. A worker can then charge the customer, record the transaction, and update the order status. Analytics or archival work can run separately if it has different latency requirements.

A queue absorbs a temporary difference between the arrival rate and processing rate. If 1,000 messages arrive per second and workers can handle 600, the backlog grows by 400 per second during the surge. It drains once workers can process more than the ongoing arrival rate. Sustained overload calls for more consumer capacity or lower intake. Queue depth and the age of the oldest unprocessed message tell you how much work is waiting and whether it is falling behind. [RabbitMQ queue metrics](https://www.rabbitmq.com/docs/queues) · [Google Cloud Pub/Sub pull troubleshooting](https://docs.cloud.google.com/pubsub/docs/pull-troubleshooting)

Picture a queue that saves messages to disk and hands them out first in, first out (**FIFO**). Actual persistence depends on the broker and configuration. For example, RabbitMQ recovers a durable queue and its persistent messages after a node restart. Transient messages in that queue are discarded during recovery. Quorum queues add replication for tolerance of node failure. FIFO dequeue order also has a narrower meaning than processing order. Parallel consumers can finish out of order, and priorities or redelivery can change what consumers observe. If a business rule needs ordering, define its scope, such as events for one order ID. [RabbitMQ queue durability and ordering](https://www.rabbitmq.com/docs/queues) · [RabbitMQ quorum queues](https://www.rabbitmq.com/docs/quorum-queues)

### Pull and Push Delivery

In both models the publisher sends a message to the broker. Pull and push describe who initiates the next leg, between the broker and the application server.

```mermaid
sequenceDiagram
    participant P as Publisher
    participant B as Broker
    participant A as App server
    P->>B: Publish a message
    alt Pull
        A->>B: Fetch up to 10 messages
        B-->>A: The messages available now
    else Push
        B->>A: POST the message to the app's endpoint
        A-->>B: 200 OK
    end
```

| Delivery Model | What Happens | Trade-Off |
| --- | --- | --- |
| **Pull** | The application server checks the queue and requests messages when it has capacity. The broker returns available messages on that request. | The consumer can control how much work it takes on. Short polling can waste requests on an empty queue and add a wait until the next poll. A long-lived streaming pull is another option. |
| **Push** | The broker initiates delivery to a consumer, for example by making an HTTP request to an application endpoint. | Delivery can begin promptly as work arrives. An endpoint can fall behind during a burst, so the broker's delivery limits and retry behavior matter. |

The choice of transport is separate from the fan-out pattern. Google Cloud Pub/Sub, for example, offers both pull and push subscriptions. A pull client can set flow-control bounds on outstanding work, and the managed push service adjusts its rate based on endpoint responses. [Google Cloud subscription types](https://docs.cloud.google.com/pubsub/docs/subscriber) · [Google Cloud subscriber best practices](https://docs.cloud.google.com/pubsub/docs/subscribe-best-practices)

### Acknowledgements, Retries, and Duplicate Work

1. The producer publishes a message. A **publisher confirm**, where supported, signals that the broker accepted it under the configured guarantees. The producer can use that signal before reporting that asynchronous work was accepted.
2. The broker delivers the message to a worker. The worker processes it, commits any required state change, then sends an application-level **acknowledgement**, or **ACK**. A network-level acknowledgement concerns transmission. A consumer ACK under this policy signals successful handling.
3. If the worker disconnects or misses an acknowledgement deadline, the broker may make the message available again, depending on the service. A retry policy can space out retries and route repeatedly failing messages to a dead-letter queue or topic for investigation. The broker's retention limits still apply while work is pending. [RabbitMQ confirms, ACKs, and requeueing](https://www.rabbitmq.com/docs/confirms) · [Google Cloud subscription properties](https://docs.cloud.google.com/pubsub/docs/subscription-properties) · [Google Cloud dead-letter topics](https://docs.cloud.google.com/pubsub/docs/dead-letter-topics)

```mermaid
sequenceDiagram
    participant P as Producer
    participant B as Broker
    participant W1 as Worker 1
    participant W2 as Worker 2
    P->>B: Publish "charge order 42"
    B-->>P: Confirmed, stored durably
    B->>W1: Deliver order 42
    Note over W1: Charges the card, then crashes before its ACK
    Note over B: The acknowledgement deadline passes
    B->>W2: Redeliver order 42
    Note over W2: The idempotency key finds the earlier charge
    W2-->>B: ACK
```

A missing ACK means the broker lacks confirmation. The worker may have crashed before processing, or it may already have completed the work and lost the ACK. For example, the payment can succeed just before the worker crashes. With **at-least-once delivery**, another worker can receive the same message and attempt the charge again. Give the logical payment attempt a stable idempotency key and reuse it when retrying the provider call. Record the outcome durably and make repeated order updates safe. Broker guarantees have a specific scope. For example, Google Cloud Pub/Sub offers exactly-once delivery for eligible pull subscriptions within a region, with redelivery still possible before a successful acknowledgement. Payment and order updates still need their own retry handling. [Google Cloud exactly-once delivery](https://docs.cloud.google.com/pubsub/docs/exactly-once-delivery) · [Stripe idempotent requests](https://docs.stripe.com/api/idempotent_requests)

### Fan Out With Topics and Subscriptions

In **publish/subscribe**, multiple producers can write to a named **topic** such as `OrderPlaced`, and each interested service has a **subscription** through which it receives that topic's messages. The broker routes the events and tracks delivery for each subscription independently. A service can read more than one subscription. For example, Billing and Inventory each need the `OrderPlaced` event so one can charge the customer and the other can update stock. A payments topic could have one subscription for processing payments and another for writing a copy to a database or warehouse. Unrelated analytics events can go to a separate topic, where one subscription feeds the analytics service and its logs database. Add a new subscription to attach another service without changing where producers publish. [Google Cloud Pub/Sub service overview](https://docs.cloud.google.com/pubsub/docs/pubsub-basics)

```mermaid
flowchart TB
    A["Publisher A"] -->|A| T["Topic"]
    B["Publisher B"] -->|B| T
    T -->|A and B| S1["Subscription 1"]
    T -->|A and B| S2["Subscription 2"]
    S1 -->|B| W1["Worker 1"]
    S1 -->|A| W2["Worker 2"]
    S2 -->|A and B| W3["Worker 3"]
```

The two arrows out of the topic show **fan-out**. Both subscriptions get A and B. The two arrows out of Subscription 1 show **load balancing**. In this delivery, its two workers split the messages, while the single worker on Subscription 2 receives both. Which worker gets a particular message can vary, including on redelivery. Give Billing and Inventory separate subscriptions if both must see each order. Give several instances of Billing the same subscription if they are sharing Billing's work. A temporarily offline service can catch up while its backlog is retained. Reading events published before a subscription existed depends on retention and replay support. [Google Cloud fan-out and load balancing](https://docs.cloud.google.com/pubsub/docs/pubsub-basics) · [Google Cloud replay and retention](https://docs.cloud.google.com/pubsub/docs/replay-overview)

| System | Delivery and Storage Model |
| --- | --- |
| **RabbitMQ** | A broker with exchange-based routing to queues. Workers receive messages from a queue and can acknowledge them after handling. [RabbitMQ queue documentation](https://www.rabbitmq.com/docs/queues) |
| **Apache Kafka** | A distributed event log. Topics are partitioned, and consumers can read records again while they are retained. Reading a record advances consumer progress independently of retention. Kafka guarantees record order within a partition. [Apache Kafka introduction](https://kafka.apache.org/intro/) |
| **Google Cloud Pub/Sub** | A managed topic-and-subscription service. Separate subscriptions get independent delivery, and consumers can share one subscription to split work. [Google Cloud Pub/Sub service overview](https://docs.cloud.google.com/pubsub/docs/pubsub-basics) |

## MapReduce

**MapReduce** is a programming model for parallel batch computation and the name of the distributed implementation described by Jeffrey Dean and Sanjay Ghemawat at Google in 2004. The program supplies functions for transforming input records and aggregating related results. The runtime divides work into tasks, runs them across workers, brings related intermediate data together, and retries failed tasks. It lets a cluster process datasets on the scale of terabytes or petabytes. [NeetCode lesson and written notes](https://neetcode.io/courses/system-design-for-beginners/20) · [Google's MapReduce paper](https://research.google/pubs/mapreduce-simplified-data-processing-on-large-clusters/)

### Batch, Stream, and Micro-Batch Processing

Suppose a dataset has a billion rows containing names and Social Security numbers, with some records also carrying addresses, dates of birth, or financial fields. To create an export with names alone, split the input into three portions and have workers independently project each record down to its name. A single machine can do the same transformation if the completion target permits it. Because each output row depends only on its input row, a Hadoop job can use **map-only** execution and write the transformed records directly. A cross-record operation such as deduplicating names would need a way to bring matching keys together. [Hadoop MapReduce tutorial, Reducer NONE](https://hadoop.apache.org/docs/current/hadoop-mapreduce-client/hadoop-mapreduce-client-core/MapReduceTutorial.html)

| Processing Model | Input and Execution | Example |
| --- | --- | --- |
| **Batch** | Process a bounded set of data in one run. A job can run once or on a schedule and finish when its input is exhausted. | Count every word across a book or the seven Harry Potter books. A recurring example is a Monday job that generates a report for the previous week's transactions. |
| **Stream** | Keep processing as new events arrive from an input with no defined end. A queue or retained event log can supply the records and let the producer and processor run independently. | Each card swipe generates a transaction event. Remove the last name or card expiration date before forwarding the result if a downstream operation needs the redacted record promptly. |
| **Micro-batch** | A streaming query groups new arrivals into small, bounded batches and processes those batches incrementally. Each batch trigger contributes to the time before output is visible. | If the freshness target allows it, collect arrivals on a half-minute cadence and process each group together. End-to-end latency also includes backlog and execution time. |

Streams can be durably recorded, processed in groups, and aggregated over windows. The distinguishing property is that the stream keeps producing input and the job processes new data incrementally. A batch job can use a fixed slice of the same source. Spark Structured Streaming uses micro-batches by default, and Apache Flink supports stateful processing over both unbounded and bounded input. [Apache Spark Structured Streaming](https://spark.apache.org/docs/latest/streaming/index.html) · [Apache Flink architecture](https://flink.apache.org/what-is-flink/flink-architecture/) · [Apache Kafka storage model](https://kafka.apache.org/intro/)

### Split, Map, Shuffle, Sort, and Reduce

| Stage | What the Program and Runtime Do |
| --- | --- |
| **Split and schedule** | Read a bounded input from a distributed file system, object storage, or other storage the workers can access. The runtime divides it into logical input splits and schedules a map task for each split. Where storage and compute are colocated, it can place tasks near their data. With three map tasks, each receives a portion of the pages. |
| **Map** | Run the programmer's map function on input records and emit intermediate key-value pairs. For word count, the word is the key. A basic mapper emits `(word, 1)` for each occurrence. An optional **combiner** can sum a mapper's occurrences locally before the transfer, so a mapper can contribute `(the, 3)` in place of three `(the, 1)` pairs. |
| **Partition, shuffle, and sort** | Assign each intermediate key to a reducer partition, for example by hashing the key. The shuffle transfers the matching data from the map tasks to the reducers. Sorting and grouping put the values for each key together. Each reducer can receive many different keys, and all values for any one key go to the same reduce task. The partitions need not contain equal amounts of work. |
| **Reduce and write** | Run the programmer's reduce function for each grouped key. A word-count reducer sums the group's values and emits `(word, total)`. Each reducer writes its result partition, usually as a separate file in the output dataset. Treat the files together as the job's result. The storage destination depends on the implementation and output format. |

The names come from functional programming. Adding one maps `[5, 10]` to `[6, 11]`, and summing the results reduces them to `17`. The distributed interface is more general. A mapper can emit zero, one, or multiple pairs per input record. The reducer gets the list or iterator of intermediate values for one key and can emit results for that key. Sum is safe as a word-count combiner because summing partial sums gives the same total. A plain average of partial averages would weight groups incorrectly if they were different sizes. To combine an average, carry each group's sum and count. [Google's MapReduce paper, sections 2 and 4](https://www.usenix.org/legacy/events/osdi04/tech/full_papers/dean/dean.pdf) · [Hadoop MapReduce tutorial](https://hadoop.apache.org/docs/current/hadoop-mapreduce-client/hadoop-mapreduce-client-core/MapReduceTutorial.html)

### Walk Through Word Count

Decide what counts as a word before mapping. For the book example, a case-insensitive count can lowercase tokens so `The` and `the` share a key. For the diagram below, keep the capitalization as shown. Each line goes to a different map task.

| Input Split | Mapper Output |
| --- | --- |
| `System Design` | `(System, 1)`, `(Design, 1)` |
| `Design Data Algorithms` | `(Design, 1)`, `(Data, 1)`, `(Algorithms, 1)` |
| `Advanced Algorithms` | `(Advanced, 1)`, `(Algorithms, 1)` |

```mermaid
flowchart TB
    M1["Map 1: System Design"] -->|"System 1, Design 1"| R3["Reduce 3: Design 2, System 1"]
    M2["Map 2: Design Data Algorithms"] -->|"Design 1"| R3
    M2 -->|"Data 1"| R2["Reduce 2: Data 1"]
    M2 -->|"Algorithms 1"| R1["Reduce 1: Advanced 1, Algorithms 2"]
    M3["Map 3: Advanced Algorithms"] -->|"Advanced 1, Algorithms 1"| R1
```

Each arrow is part of the shuffle. A mapper splits its output by key and sends each part to the reducer that owns the key, so the two `Design` pairs meet at reducer 3 even though different mappers emitted them.

| Reduce Partition in the Diagram | Values After Shuffle and Grouping | Output |
| --- | --- | --- |
| 1 | `Advanced → [1]`, `Algorithms → [1, 1]` | `(Advanced, 1)`, `(Algorithms, 2)` |
| 2 | `Data → [1]` | `(Data, 1)` |
| 3 | `Design → [1, 1]`, `System → [1]` | `(Design, 2)`, `(System, 1)` |

`Design` from the first two tasks meets at one reducer, and `Algorithms` from the last two tasks meets at another. Larger values work the same way. If three map tasks see `the` 100, 7, and 3 times, one reducer receives all three partial counts and emits `(the, 110)`. The occurrences of `cat` can go to another reducer. A single reducer can cover both `Design` and `System`, so even a vocabulary with millions of distinct words does not require one reducer or machine per word.

The whole pipeline fits in a few lines on one machine, which makes each stage's job concrete. The partition function uses `crc32` because every mapper must send a given word to the same reducer, and Python's built-in `hash()` of a string differs between processes. It groups the words differently from the diagram, which is fine. Any deterministic function works if every mapper uses the same one. [Python zlib.crc32](https://docs.python.org/3/library/zlib.html#zlib.crc32)

```python
from collections import defaultdict
from zlib import crc32


def map_task(line: str) -> list[tuple[str, int]]:
    return [(word, 1) for word in line.split()]


def combine(pairs: list[tuple[str, int]]) -> list[tuple[str, int]]:
    totals: dict[str, int] = defaultdict(int)  # Optional: sum inside the mapper first.
    for word, count in pairs:
        totals[word] += count
    return list(totals.items())


def owner(word: str, reducers: int) -> int:
    return crc32(word.encode()) % reducers  # Every mapper must agree on the owner.


def reduce_task(word: str, counts: list[int]) -> tuple[str, int]:
    return word, sum(counts)


splits = ["System Design", "Design Data Algorithms", "Advanced Algorithms"]
reducers: list[dict[str, list[int]]] = [defaultdict(list) for _ in range(3)]
for split in splits:                                  # Each split is one map task.
    for word, count in combine(map_task(split)):
        reducers[owner(word, 3)][word].append(count)  # The shuffle.

result = dict(
    reduce_task(word, counts)
    for partition in reducers
    for word, counts in sorted(partition.items())     # Each reducer sorts its keys.
)
assert result == {"Advanced": 1, "Algorithms": 2, "Data": 1, "Design": 2, "System": 1}
```

In a cluster, one worker can run many map tasks. The shuffle moves data over the network when a reducer needs output from another machine. Each reducer typically writes its own output file.

### Coordination, Recovery, and Scaling

The **job** is the full computation. A **task** is one map over a split or one reduce over a partition, and a worker can execute several tasks over its lifetime. Google's original implementation uses a coordinator to assign map and reduce tasks, track task state, and tell reducers where to fetch each mapper's intermediate output. In Hadoop on YARN, these responsibilities are split across a cluster-wide `ResourceManager`, `NodeManager` processes on the workers, and an `MRAppMaster` for the application. The developer supplies the functions and the job configuration while the runtime handles individual placements and retries. [Google's MapReduce paper, section 3](https://www.usenix.org/legacy/events/osdi04/tech/full_papers/dean/dean.pdf#page=3) · [Hadoop MapReduce tutorial](https://hadoop.apache.org/docs/current/hadoop-mapreduce-client/hadoop-mapreduce-client-core/MapReduceTutorial.html)

For example, in Google's implementation a mapper writes intermediate files to its local disk. If that worker becomes unavailable, the coordinator can rerun completed map tasks on a healthy worker so reducers can fetch the missing partitions. Finished reduce output in the shared file system can survive the worker failure. A task can therefore run more than once. Pure transformations are straightforward to retry, while a task that writes to an external system needs replay-safe writes. Recovery also depends on what failed. The original implementation described aborting the job if the coordinator itself failed. [Google's MapReduce paper, sections 3.3 and 4.5](https://www.usenix.org/legacy/events/osdi04/tech/full_papers/dean/dean.pdf)

Three equally fast workers with equally sized splits can ideally finish the parallel map work in about a third of the time of one worker. The full job also pays for scheduling, reading and writing storage, and moving and sorting intermediate results. A frequent key can make its reducer slower than the others, and a slow worker can delay the completion of the job. The local word-count combiner reduces network traffic for repeated words. Good performance depends on how evenly work is distributed and on how much data the stages exchange. [Google's MapReduce paper, sections 3 and 4](https://www.usenix.org/legacy/events/osdi04/tech/full_papers/dean/dean.pdf)

### Limits and Where Spark and Flink Fit

Classic MapReduce fits scans, per-record transforms, and aggregations expressible as grouping by a key. A more complex pipeline can chain jobs by using one job's output as the next job's input. That adds job startup and typically materializes intermediate output in storage at each boundary. It can be costly for multi-step or iterative computations. Google publicly documented one concrete shift away from batch execution when it adopted Percolator to update its web search index incrementally. Hadoop continues to document MapReduce as a supported execution engine. [Hadoop MapReduce tutorial, job control](https://hadoop.apache.org/docs/current/hadoop-mapreduce-client/hadoop-mapreduce-client-core/MapReduceTutorial.html) · [Google's Percolator paper](https://research.google/pubs/large-scale-incremental-processing-using-distributed-transactions-and-notifications/)

Apache Spark is a general distributed engine for batch and streaming workloads. It can run on Hadoop YARN and read HDFS, so a Spark application can use Hadoop's resource management and storage while using Spark's execution engine. Spark Structured Streaming provides micro-batch execution by default and also offers continuous execution modes with support that depends on the query and version. Apache Flink is another distributed engine and can process bounded datasets as well as long-running, stateful streams. In a design discussion, start with whether the data is bounded, when results must be available, and where records need to move between workers. [Apache Spark FAQ](https://spark.apache.org/faq.html) · [Apache Spark Structured Streaming](https://spark.apache.org/docs/latest/streaming/index.html) · [Apache Flink architecture](https://flink.apache.org/what-is-flink/flink-architecture/)

## Trace a Video Request

> **Try it.** Draw the three boxes from [[#Study Approach]] from memory. Now the same public video gets thousands of requests for its title, its file is too large to send through the app efficiently, and the creator wants a daily count of playback starts. What would you add for each requirement?

Here is one possible design. Follow the three numbered arrows separately.

```mermaid
flowchart TB
    B["Browser"] -->|"1. Ask for the title"| LB["Load balancer"]
    LB --> A["App servers"]
    A -->|"Look up video 42"| C[("Title cache")]
    A -->|"On a miss"| D[("Catalogue database")]
    B -->|"2. Fetch video bytes"| E["CDN edge"]
    E -->|"On a miss"| O[("Object storage")]
    B -->|"3. Report playback start"| T["Analytics API"]
    T -->|"Publish event"| Q["Message queue"]
    Q --> W["Worker records starts"]
```

1. **Read the title.** A load balancer picks an app server. On a cache miss the server reads the catalogue, fills the cache and returns the title. A later hit skips the database.
2. **Play the video.** The browser uses the public video URL to fetch bytes from the CDN. A nearby edge can serve many viewers after fetching the file from object storage.
3. **Count starts.** When playback begins, the browser reports a start with a unique event ID. A worker records each ID once, even if the queue delivers it twice. A daily job can group those records by video ID and count them.

**One last check.** The worker stops for ten minutes while the queue keeps accepting events. What does the viewer notice? Playback can continue. The count may lag until the worker catches up. If you can explain why, you're ready for System Design Fundamentals on the [high-level course list](https://souravas.com/systemdesign/#high-level).
