---
author:
tags: [learn/system-design]
type: study-note
status: in-progress
difficulty:
rating:
completed:
url:
created: 2026-11-27
---

# Module 1 — Foundations of System Design

## Study Approach

For a first pass, trace a browser request in [[#Client-Server Architecture]], then follow a read and a write in [[#URL Shortener]]. When a design introduces a cache, a replica, or a queue, identify who owns the data and what happens if that component disappears. The named products in the case studies are design prompts. Their workloads, targets, and proposed architectures are assumptions you can change.

For revision, use [[#Interview Rehearsal]] to work a prompt against the clock. Before looking up a solution, write down the user-visible promise, draw the smallest design that can keep it, and try to break it with a concurrent request or a failed dependency.

| If you want to learn… | Start here | Check that you can explain… |
| --- | --- | --- |
| How a request gets served | [[#TCP/IP & HTTP Basics]], then [[#Load Balancing — Intro and Techniques]] and [[#Caching Advanced]] | Which machine receives the request, what is cached, and what happens on a miss |
| How a write stays correct | [[#Choosing a Data Model]], [[#Transactions and Concurrent Writes]], then [[#Replication Advanced]] | What two concurrent clients can see and which failures an acknowledged write survives |
| How work continues after a response | [[#Consumer Groups, Replay, and Side Effects]], then [[#Distributed Notification]] | How a worker resumes after a crash without applying the same effect twice |
| How to defend a design in an interview | [[#Back-of-the-Envelope Estimates]], one case study, then [[#Interview Rehearsal]] | Which estimate changed the design and which promise you would relax first |


## Evolution of System Design

A retailer that calculates payroll overnight and serves shoppers throughout the day has two different workloads. Its overnight job can accumulate records and process them in batches. Its checkout must respond while the shopper waits. The same business can use several of the following architectures at once.

| Architecture | Example | Design consequence |
| --- | --- | --- |
| Centralized batch processing | Read employees' hours, calculate pay, and produce a payroll file overnight | Share compute across jobs and schedule them so a long report cannot delay payroll |
| Modular monolith | Catalog, cart, and orders run in one application with a relational database | One deployment and local transactions simplify changes. A busy catalog can force the whole application to scale |
| Microservices | Give catalog search and payments separate deployments, data owners, and capacity | Teams scale independently. A checkout that calls both services now has network and partial-failure cases |
| Event-driven processing | Publish `OrderPlaced` after checkout commits. Fulfillment and email each subscribe | The shopper can leave before email arrives. Subscribers need durable progress and duplicate handling |
| Serverless functions | Create a thumbnail when an image arrives in object storage | The provider scales executions. Cap concurrency to protect the image database and make retries safe |
| Machine learning systems | Train on past plays, then rank tracks for a listener during a request | Train and serve on different schedules. Keep a fallback ranking when fresh features are unavailable |

## System Design Roadmap

Treat a prompt like designing Twitter in 45 minutes as a conversation about how to build something. Break the problem into manageable parts, reason through the trade-offs, and explain your choices as you go. Aim for the clarity you would use with a colleague.

### Design Interview Sequence

1. **Clarify requirements.** Ask a few focused questions about what you are building, which functionality is core, who will use it, and the anticipated scale. A system for a thousand users may look very different from one for a billion. Get enough clarity to proceed and keep the discussion moving.
2. **Sketch a high-level design.** Start with a client, a server, and a database if needed. Walk through a concrete path. The user opens the app, the client sends a request, the server fetches data from the database, and the response goes back to the client.
3. **Find bottlenecks and failure points.** Ask what can go wrong and what will break as the user base grows. Connect each addition to a specific issue. If heavy read traffic is hitting the database, put a cache in front of it to take repeated reads off the database. Load balancing distributes requests across servers. Database scaling gives the storage tier more capacity.
4. **Explain trade-offs.** Name the benefit and the new work or limitation. Caching reduces database load and requires cache invalidation. Splitting the application into services requires deciding how those services communicate. A NoSQL database can offer flexibility, with consistency guarantees that depend on the database and its configuration.
5. **Prepare to go deeper.** Be ready to go one or two levels deeper on major components if the interviewer asks how you would implement a message queue or replicate data across regions. If your design relies on a database, know its basic operation and what happens when it receives more writes than it can handle.

### A Reference Architecture

Most designs in this note are variations on one layout. Add each piece only when a requirement or a bottleneck calls for it, but know where it would go.

```mermaid
flowchart TB
    U["Browser or mobile app"] -->|Look up the name| DNS["DNS"]
    U -->|Images, scripts, video| CDN["CDN"]
    U -->|API requests| LB["Load balancer"]
    CDN -->|Miss| OS[("Object storage")]
    LB --> App["Stateless app servers"]
    App -->|Hot reads| Cache[("Cache")]
    App -->|Writes| DB[("Database primary")]
    App -->|Reads on a miss| RR[("Read replicas")]
    DB -->|Replication| RR
    DB -->|Committed events| Q["Message queue"]
    Q --> W["Workers: receipts, search, thumbnails"]
```

**Trace a read.** A shopper opens a product page. The browser resolves the hostname through DNS, fetches images from the CDN, and sends the API request to the load balancer. Any app server can answer, because none keeps the shopper's session in its own memory. The server checks the cache and, on a miss, reads a replica and fills the cache.

**Trace a write.** At checkout the app server commits the order on the primary, together with an `OrderPlaced` event in the same transaction, as in [[#Transactional Outbox Protects Committed Events]]. Workers consume the event to send the receipt and update the search index, so the shopper's request does not wait for them.

| Component | Job | Where this note covers it |
| --- | --- | --- |
| DNS | Turn a hostname into an address, possibly the nearest one | [[#DNS]] |
| CDN | Serve static files and media from near the user | [[#CDN]] |
| Load balancer | Spread requests across healthy app servers | [[#Load Balancing — Intro and Techniques]] |
| Stateless app servers | Run the business logic and keep no user state between requests, so any server can serve any request | [[#Routing Policies]] |
| Cache | Answer repeated reads from memory | [[#Caching Advanced]] |
| Primary and replicas | Hold the source of truth and spread the reads | [[#Replication Advanced]], then [[#Sharding]] when writes outgrow one primary |
| Message queue and workers | Do slow or retryable work after the response | [[#Pub/Sub & Event-Driven Architectures]] |
| Object storage | Keep photos, videos, and backups | [[#Blob Storage]] |

### How to Practice

- Learn databases, caches, load balancers, and message queues individually, along with the fundamentals of scalability, reliability, and consistency. Then watch for how they fit together in a complete design.
- Attempt each case study from its requirements first. Compare the two designs at one specific decision, such as what a redirect returns when its cache is empty.

### Back-of-the-Envelope Estimates

Start with one action. Suppose **2 million daily active users** each load a feed **10 times/day** and publish **one 1 KB post/day**. Assume the busiest second is **5×** the daily average and each feed response is **20 KB**. Use decimal KB and GB, and 86,400 seconds/day. These estimates cover text and metadata. Size photos or video separately.

| Quantity | Working | What it tells you |
| --- | --- | --- |
| Peak read traffic | 20M reads/day ÷ 86,400 ≈ 231/s average, about 1,160/s peak | Load-test the read API at the peak, including slow requests |
| Peak post traffic | 2M writes/day ÷ 86,400 ≈ 23/s average, about 116/s peak | Budget durable writes separately from downstream timeline updates |
| Storage for 30 days | 2M × 1 KB × 30 = 60 GB logical, or 180 GB with three copies | Add indexes, retained logs, backup copies, and free space separately |
| Peak response bandwidth | 1,160/s × 20 KB ≈ 23.2 MB/s ≈ 186 Mb/s | Count responses delivered to users even when a cache supplies the bytes |
| Concurrent feed reads | At a stable 1,160/s and **mean** response time of 0.2 s, about 232 requests are in flight | **Little's law**, average in flight = throughput × mean time spent in the measured system. Include queue time if the boundary starts at admission |

**Turn the number into a decision.** If a load-tested instance serves 400 reads/s within the latency target, three healthy instances barely cover 1,160/s. Four cover the loss of one instance under evenly distributed traffic. Check the database at the same time. With a 90% hit rate and one fetch per miss, about 116 reads/s still reach storage. If the cache goes cold, that can jump to 1,160/s.

**Change one assumption.** A newly active publisher has two million followers. Even if only one post arrives, copying its ID to every follower requires two million writes. Average post QPS alone cannot size a fan-out worker. See [[#Home Timeline]].

### Reference Numbers for Estimates

An estimate becomes a decision when you compare it with what one component can handle. These are rough starting figures for an interview. State the figure you assume and say you would load-test it, since payload size, hardware, and the work per request move every one of them.

| Quantity | Rough figure | Use it to |
| --- | --- | --- |
| Seconds in a day | `86,400 ≈ 10⁵`. One million events/day ≈ 12/s. One billion/day ≈ 11,600/s | Convert daily totals into rates quickly |
| Powers of two | `2¹⁰ ≈ 10³` (thousand, KB), `2²⁰ ≈ 10⁶` (million, MB), `2³⁰ ≈ 10⁹` (billion, GB), `2⁴⁰ ≈ 10¹²` (trillion, TB) | Multiply a count by a record size and name the unit |
| Network link | 1 Gbps ≈ 125 MB/s. 10 Gbps ≈ 1.25 GB/s | Check whether a server's network card limits a media or replication flow |
| Application instance | Hundreds to a few thousand requests/s, set by the work each request does | Turn peak requests/s into an instance count, as in the estimate above |
| Redis or Memcached node | On the order of 100,000 simple operations/s | Decide whether a cache needs more shards for throughput or only for memory |
| Relational primary | Thousands to tens of thousands of indexed point queries or short transactions/s on one large machine | Decide when to add a cache, read replicas, or shards |
| Kafka | Plan on about 10 MB/s per partition and hundreds of MB/s per broker | Choose partition and broker counts |
| Persistent connections | 100,000 or more mostly idle WebSocket connections on a tuned server. Memory per connection and message rate set the real limit | Size a chat or notification gateway |
| Disk | An NVMe SSD serves hundreds of thousands of random 4 KB reads/s. A hard disk serves about 100–200 | Explain why random-access data lives on SSDs, while hard disks hold sequential or cold data |
| Object storage | Amazon S3 supports at least 3,500 writes/s and 5,500 reads/s per partitioned key prefix | Spread very hot objects across prefixes |

**Apply them.** The [[#URL Shortener]] peaks at 40,000 redirects/s, each needing one cache read. One cache node at about 100,000 operations/s could carry that rate, so its four cache nodes are sized for the 120 GB working set and for surviving a node loss, not for throughput. An event stream of 100,000 events/s at 1 KB each is 100 MB/s, so it needs at least 10 Kafka partitions at 10 MB/s each, and more if its consumers need extra parallelism. [Amazon S3 request rates](https://docs.aws.amazon.com/AmazonS3/latest/userguide/optimizing-performance.html)


## Client-Server Architecture

### Request and Response

Open `https://amazon.com/` in a browser. The browser is the **client**. It needs an address for the hostname, a connection to an endpoint, and an HTTP response containing the page. Loading the page can trigger separate requests for images, scripts, or product data. A CDN or load balancer can answer at the public address and forward work to an application behind it.

### DNS and IP Addresses

Try `nslookup google.com` twice. For example, one lookup might include `172.217.1.206` and another might include `142.250.188.46`. You might also get the same answer twice, several addresses at once, or IPv6 addresses. The resolver can reuse a cached record until its time to live (TTL) expires. Different resolvers or locations can receive different answers.

For example, an IPv4-only lookup on a home network could look like this.

```text
> nslookup -type=A google.com
Server:  router.home
Address: 192.168.1.1

Non-authoritative answer:
Name:    google.com
Address: 172.217.1.206
```

Read the output in two parts. If the **Server** or first **Address** line says `192.168.1.1`, that is the local DNS resolver or forwarder answering your computer. The **Name** and **Addresses** in the answer identify the host you asked about. **Non-authoritative answer** means the responding server is answering as a resolver rather than as the authority for that DNS zone. With `dig`, try `dig google.com A` for IPv4 or `dig google.com AAAA` for IPv6. Follow [[#Example DNS Lookup]] to see where a fresh answer comes from.

### HTTP, Packets, and Ports

A destination **IP address** lets routers forward a packet toward an endpoint. A **port** lets the receiving machine deliver the traffic to the right transport endpoint. HTTPS normally uses destination port **443**, HTTP **80**. The browser chooses a temporary source port, such as **51000**. The server's reply reverses the addresses and ports as seen at that endpoint.

## TCP/IP & HTTP Basics

### Internet Protocol — IP

Think of sending a product photo over an established HTTPS connection using HTTP/1.1. An HTTP response carries the photo bytes, TLS encrypts records, and TCP divides that byte stream into segments. An IP packet carries a segment toward the browser. A TLS record or HTTP message can span multiple segments.

```text
One IPv4 packet on the return path (simplified, no IP or TCP options)

| IPv4 header, 20 B       | TCP header, 20 B        | TCP data, up to 1,460 B |
| server IP → browser IP  | port 443 → port 51000   | part of the TLS stream  |
| length, TTL, protocol   | sequence, ACK, flags    | encrypted response bytes|
|                         |<-------------- IPv4 payload -------------------->|
|<-------------------------- at most 1,500 B on this path ------------------>|
```

The **maximum transmission unit (MTU)** limits the size of an IP packet a link can carry intact. On a path with a 1,500-byte IP MTU, the headers above leave `1,500 − 20 − 20 = 1,460` bytes for TCP data. Options, tunnels, and different link types change this budget. IPv4's 16-bit total-length field allows up to 65,535 bytes including the header. Routers use the destination IP to select the next hop and decrement TTL to bound the life of a packet. IP provides best-effort delivery. [IPv4 header specification](https://www.rfc-editor.org/rfc/rfc791#section-3.1)

On this path the **destination IP** stays with the packet as routers forward it. The local link framing changes at each hop. For this diagram, assume direct routing with no address translation or proxy. At the destination the layers are unpacked in reverse order.

```mermaid
flowchart TB
    H["HTTP response: headers and photo"] --> T["TLS encrypts the response bytes"]
    T --> S["TCP segment: ports and byte sequence"]
    S --> P["IP packet: addresses, TTL and segment"]
    P --> F["Link frame: deliver to next hop"]
```

### Transmission Control Protocol — TCP

TCP sets up a connection with **SYN → SYN-ACK → ACK**. Sequence numbers identify byte positions. An acknowledgment reports the next byte expected in order. If bytes go missing, the sender can retransmit them. The receiver can buffer later bytes until it fills the gap, so a single loss can delay an application even when other packets arrive on time. [TCP specification](https://www.rfc-editor.org/rfc/rfc9293)

**Trace one lost segment.** Suppose the browser expects byte 1001 of the photo. Bytes 1001–2000 arrive, bytes 2001–3000 are lost, and bytes 3001–4000 arrive. The browser can buffer the last segment, but its cumulative acknowledgment still says **2001**, the first missing byte. Once the retransmitted segment arrives, the acknowledgment can advance to **4001**, and TCP can deliver the remaining bytes to TLS in order.

```mermaid
sequenceDiagram
    participant B as Browser
    participant S as Web server
    B->>S: SYN
    S-->>B: SYN and ACK
    B->>S: ACK
    B->>S: TLS handshake begins
    S-->>B: Server authentication and key agreement
    B->>S: Finish handshake and send encrypted HTTP request
    S-->>B: Encrypted HTTP response in the TCP stream
```

**UDP** sends independent datagrams. It supplies ports and preserves message boundaries. Applications choose how to handle loss, reordering, or duplication. A live game can discard an outdated position when a newer one arrives. **HTTP/3** runs over QUIC, which implements reliable streams and congestion control over UDP. Loss on one stream need not hold up delivery on another. [HTTP/3 transport](https://www.rfc-editor.org/rfc/rfc9114#section-2)

### Hypertext Transfer Protocol — HTTP

For a small shop, a request might start with `GET /products/42 HTTP/1.1` and include `Host: shop.example`. The server might reply `200 OK` with an HTML product page, or `404 Not Found` if the product does not exist. HTTP defines the method, target, headers, status code, and body. TLS protects the exchange in transit. A TCP acknowledgment only confirms receipt of bytes. The application response tells the shopper whether the operation succeeded. That distinction matters when retrying a checkout after a timeout.

**Why the HTTP version matters.** A product page may need a description, ten thumbnails, and a price. With HTTP/1.1, browsers commonly use several connections to load resources concurrently. HTTP/2 can interleave several request and response streams on one TCP connection. A missing TCP segment can delay all streams sharing that connection. HTTP/3 maps requests to QUIC streams, so a gap in the bytes of one stream can leave unrelated streams free to progress. The store's method, status, and retry semantics still apply across versions. [HTTP/2 streams](https://www.rfc-editor.org/rfc/rfc9113#section-5) and [HTTP/3 requests](https://www.rfc-editor.org/rfc/rfc9114#section-4.1)

## Real-Time Updates

A chat app, a live score, and a delivery tracker all show changes the user did not ask for. HTTP is request and response, so a server cannot start a conversation with a browser on its own. Clients get around that in four ways. When the receiver is another server, the sender can call it directly with a **webhook**.

### Short Polling

The client sends a fresh request every few seconds and gets whatever exists at that instant. It suits a weather display, where the reading changes and the screen can lag a little.

Polling trades delay against load. Poll a chat every **30 seconds**, and a message that arrives just after a poll waits almost 30 seconds. Poll every **0.1 seconds**, and each client makes **10 requests/s** even when nobody is typing. At 100,000 connected clients, polling once a second costs 100,000 requests/s while nothing happens.

### Long Polling

1. The client sends a GET, and the server holds it open until it has new data or a timeout such as 30 seconds passes.
2. When data arrives, the server answers and the request completes.
3. The client immediately sends the next request. A timeout with no data also ends in a fresh request.

An update reaches the client as soon as it exists, provided a request is waiting. A message that arrives between one response and the next request must wait on the server, so the client sends the ID of the last message it received and the server returns everything after it. Each update still costs a full request. Long polling works through any proxy that allows ordinary HTTP.

### Server-Sent Events

The client makes one GET with `Accept: text/event-stream`. The server keeps the response open and writes each event into it as it happens.

```text
id: 1042
event: score
data: {"match": 77, "home": 2, "away": 1}
```

A blank line ends each event. Events flow **one way**, from server to client. The browser's `EventSource` reconnects on its own and sends `Last-Event-ID: 1042`, so the server can resume after the last event delivered. SSE suits feeds, notifications, live scores, progress bars, and streaming a model's generated text. The client sends everything else through ordinary requests. Over HTTP/1.1 a browser opens only about six connections to one host, shared by all its tabs, so serve SSE over HTTP/2, which carries many streams on one connection.

### WebSockets

1. The client sends an HTTP request with `Upgrade: websocket`. The server answers `101 Switching Protocols`, and from then on the connection carries WebSocket messages instead of HTTP.
2. Both ends keep one **persistent, full-duplex TCP connection** and can send messages independently. A server-side **WebSocket handler** keeps the connections of active users so the server can reach them as updates arrive.
3. Chat, multiplayer games, collaborative editing, and trading screens send frequent messages in both directions over the open connection. Fetching history or loading a page once still uses ordinary HTTP.

Each open connection holds memory and a file descriptor on its server, so a gateway is sized by concurrent connections rather than requests per second. See [[#Reference Numbers for Estimates]]. Because a connection lives on one server, a message for a user must be routed to the gateway that holds that user's connection, and when a gateway dies its clients reconnect elsewhere. [[#Chat and Offline Delivery]] traces both.

### Choosing a Delivery Method

| Method | Direction | Connection | Delay for a new event | Cost while idle | Fits |
| --- | --- | --- | --- | --- | --- |
| Short polling | Client asks on a timer | A new request each interval | Up to one interval | One request per client per interval | Dashboards and status pages that can lag |
| Long polling | Client asks, server answers when it has data | A held request, reissued after each answer | Near zero while a request waits | One held request per client | Updates where SSE and WebSockets are blocked |
| Server-sent events | Server to client | One long HTTP response | Near zero | One open connection per client | Feeds, live scores, progress, streamed text |
| WebSockets | Both ways | One upgraded TCP connection | Near zero | One open connection per client | Chat, games, collaborative editing, trading |
| Webhooks | Server to server | A new request per event | Near zero, plus retries | Nothing | Payment results and other events sent to a partner's server |

Choose the simplest method that meets the delay the user needs. Server-to-client updates rarely need a WebSocket. A phone app often adds a **push notification** through APNs or FCM to wake a closed app, which then catches up over its own connection, as in [[#Chat and Offline Delivery]]. [[#Webhooks]] covers signing, retries, and duplicates for server-to-server calls.

## Caching

A **cache** keeps a copy of data or a computed result close to its consumers. A product page might reuse a price from an application cache or an image from a CDN edge.

### Why Cache

1. **Reduce network calls.** The uncached path is **Client → Server → Data Store → Server → Client**. After fetching the data once and retaining a copy, the server can respond to the next request locally and skip the trip to the data store.
2. **Avoid computationally expensive repeat work.** A server can keep the result of an expensive calculation and return the same result for the same input on later requests. The cache saves the work even when no remote database call was involved.
3. **Prevent data hotspots.** When an Instagram-style photo goes viral, many clients ask five application servers for the same popular object. If each server reads from the same backing store, traffic concentrates on the popular data. Keeping the object near each server lets them answer locally and removes repeated reads from the shared store.

### Cache Read and Write Strategies

- When someone creates a post, the database ordinarily holds the **source of truth** and the cache holds a copy. Decide who loads the cache on a miss, when to acknowledge a write, and what a reader can see if one layer fails.

| Strategy | Flow | Trade-Off |
| --- | --- | --- |
| **Cache-aside** (lazy loading) | The application reads the cache. On a miss it reads the database and fills the cache. Writes go to the database and invalidate the cached entry | Only requested data is cached, and a cache outage falls back to database reads. Each key's first read is slow, and a race can refill an old value. See [[#A Cache Miss During a Flash Sale]] |
| **Read-through** | The application reads only the cache. On a miss, the cache layer loads the value from the database itself | Behaves like cache-aside with the loading logic in one place instead of in every caller |
| **Write-through** | The application writes to the cache and through to the backing store synchronously before acknowledging | Readers can use the updated cache and the backing store already has the update. The client waits for the storage write |
| **Write-back** | The application writes to the cache, acknowledges to the client, and writes to the backing store asynchronously | Lower acknowledgment latency. The backing store can temporarily be stale and a cache failure before the flush can lose pending writes |
| **Write-around** | Writes go straight to the backing store and skip the cache. A later read loads the cache on a miss | Keeps data that is written once and rarely read, such as logs, from crowding out hot entries. A read right after a write misses |
| **Refresh-ahead** | The cache reloads a popular entry shortly before its TTL expires | Hot keys stay warm instead of expiring in front of users. Refreshing keys nobody reads again wastes backing-store work |

## Hashing

- A **hash function** converts an input into a numeric value. For example, a document might hash to `10,000`. The same input gives the same hash when the function and its parameters stay fixed.
- A **load balancer** distributes incoming network traffic to servers. With **random selection** or **round robin**, two requests from the same client can reach different servers. Suppose client C1's first request reaches A and warms its local cache. The next request goes to B, which has to perform the expensive work again.
- **Hash-based routing** chooses a stable key such as username or IP address and calculates `hash(key) % server_count`. The remainder indexes the server array. With the same key and server pool, subsequent requests can reach the server that already cached the result.

| Client | Hash | Three Servers — A, B, C | Four Servers — A, B, C, D |
| --- | --- | --- | --- |
| C1 | 11 | `11 % 3 = 2` → C | `11 % 4 = 3` → D |
| C2 | 12 | `12 % 3 = 0` → A | `12 % 4 = 0` → A |
| C3 | 13 | `13 % 3 = 1` → B | `13 % 4 = 1` → B |

- Select a fast, stable routing hash with good distribution. If one key accounts for half of all requests, its owner can still become a hotspot even when every shard has the same number of keys.
- Adding D changes the divisor and moves C1 to a cold cache. Adding or removing servers can remap many keys and increase recomputation and backing-store load while caches warm up.

## Latency & Throughput

### Latency

- **Latency** is elapsed time. If a game needs 20 ms to acknowledge a move on one connection and 250 ms on another, the second player waits a quarter of a second for feedback.
- A request spends time crossing the network, waiting in queues, and accessing memory or disk. These illustrative timings distinguish the cost of moving bytes from the cost of reaching a distant endpoint.

| Operation | Example Latency |
| --- | --- |
| Read 1 MB from RAM | 250 μs |
| Read 1 MB from an SSD | 1 ms |
| Transfer 1 MB on a 1 Gbps network | 10 ms |
| Read 1 MB from a hard disk | 20 ms |
| Round trip for a packet, California → Netherlands → California | 150 ms |

- State the operation's deadline. A voice call is sensitive to delays between syllables. A traveler may wait longer for a confirmed seat if the booking screen acknowledges progress.

### Throughput and Scaling

- **Throughput** is completed work per unit time. A shared 100 Mbps link limits aggregate data transfers. For a web server, count completed requests per second at a stated payload size and latency target.
- At **500 requests per second**, a server rated for **1,000 requests per second** can respond quickly. At an incoming **1,200 requests per second**, it receives work faster than it can complete it. The queue grows and users wait longer. Watch both metrics as load approaches capacity.
- **Vertical scaling** upgrades a single server with more CPU, more RAM, or a faster disk. **Horizontal scaling** adds more servers behind a load balancer so they can handle requests in parallel.

### Why Latency Rises Before a Server Is Full

A server rated for 1,000 requests/s does not stay fast until request 999. Requests arrive unevenly, so some arrive while others are still being served and have to wait. The busier the server, the more often that happens.

Suppose each request needs **10 ms** of work and requests arrive at random. **Utilization** is the arrival rate times the work per request, so 70 requests/s × 10 ms keeps one worker 70% busy. For a single queue with random arrivals and service times, the average time a request spends waiting plus being served is about `work per request ÷ (1 − utilization)`.

| Utilization | Average time in the system | With 10 ms of work |
| --- | --- | --- |
| 50% | 2× the work | 20 ms |
| 70% | 3.3× | 33 ms |
| 80% | 5× | 50 ms |
| 90% | 10× | 100 ms |
| 95% | 20× | 200 ms |
| 99% | 100× | 1 s |

The last 20% of capacity costs more latency than the first 80%, and p99 climbs sooner than the average. A server with many workers can run hotter before the curve bends, but it still bends. That is why services often aim for 50–70% utilization at peak, start scaling well before full, and shed load near the top, as in [[#Autoscale Before You Shed]].

### Latency and Throughput Together

| Latency | Throughput | Implication |
| --- | --- | --- |
| Low | High | Ideal for systems that need quick responses under substantial load |
| Low | Low | Each operation can be quick within a limited workload |
| High | Low | Slow responses and little work completed |
| High | High | Suitable for some batch jobs, where total completed work matters more than the wait for a single item |

- Holding hot data in memory or a cache can lower individual response time. Batching can raise throughput by processing multiple items together, with a delay while the batch fills.

## Mastering Latency Metrics

- A public API can fan out to several components, some with their own databases. Different request paths and component timings produce a distribution of end-to-end response times. For example, ten response times in milliseconds might be `1, 3, 5, 5, 7, 11, 15, 21, 41, 87`.
- **P90, P95, and P99** are the response times at or below which 90%, 95%, and 99% of requests finish. The higher percentiles reveal how slow requests behave near the tail of the distribution.
- A **P99 latency SLA of 100 ms** means at least 99 out of 100 requests should finish within 100 ms. The remaining one can take longer. Measure elapsed time from the HTTP request to the response, including any service and database work on that path.
- Sort the response times in ascending order. For 100 measurements, the nearest-rank positions are `100 × 0.90 = 90`, `100 × 0.95 = 95`, and `100 × 0.99 = 99`. Interpret each as a position in the sorted list. For other sample sizes use `ceil(percentile × count)`, with the percentile as a fraction.
- The **median** is the middle value of the sorted measurements. Take `42, 36, 27, 65, 31, 28, 48, 54, 58, 40` and sort the values to get `27, 28, 31, 36, 40, 42, 48, 54, 58, 65`. With an even count, the median is `(40 + 42) / 2 = 41`. Nearest rank gives P90 of 58 and P95 and P99 of 65. Ten samples give the highest percentiles very little resolution.
- Plot p50, p90, p99, and maximum latency for the same windows. If p99 rises while p50 stays flat, investigate which requests became slow before tuning every request path.

### Tail Latency at Scale

A delay that is rare on one server becomes common when a request needs many servers. Suppose a search fans out to 100 shards. Each answers within 10 ms, except for 1% of calls that take a full second because of a garbage-collection pause or a busy disk. The search waits for its slowest shard, so it is slow whenever any shard is: `1 − 0.99¹⁰⁰ ≈ 63%` of searches.

| Technique | How it works | Cost |
| --- | --- | --- |
| Hedged request | Send the call to one replica. If no answer arrives within the 95th-percentile time, send a copy to a second replica, use whichever answers first, and cancel the other. | About 5% more calls. Only for reads and other calls that are safe to repeat. |
| Tied request | Queue the call at two replicas at once, each told about the other. The first to start the work tells the other to drop it. | Extra messages, but little duplicated work. |
| Partial results | Answer with the shards that replied by the deadline and mark the result incomplete. | Results can miss items. Fits search and feeds, not balances. |
| Steadier servers | Reduce fan-out, keep background work such as compaction off serving machines, and take slow instances out of rotation. | Work on the servers rather than in the caller. |

In Google's measurements, hedging after 10 ms a request that read 1,000 keys spread over 100 servers cut the 99.9th-percentile latency from 1,800 ms to 74 ms while sending just 2% more requests. [The Tail at Scale](https://research.google/pubs/the-tail-at-scale/)

## Replication

- **Replication** keeps copies of data on multiple nodes. Multiple application servers can still lose access to data if they all rely on a single database.
- In **primary–secondary replication**, application servers send writes to the primary, which propagates changes to the secondary. Keeping the secondary up to date gives the app another usable copy. Replicas can also serve reads if the design allows it.
- On primary failure, promote the secondary and redirect application servers to it. When the failed node returns, resynchronize it with the current primary before it resumes serving as part of the database setup.
- For a professional network, accept posts in a US database and replicate them to India. A reader in India saves a cross-region round trip and may briefly see an older feed.

## Single Point of Failure

- A **single point of failure** is a component whose failure stops the system or a critical operation. For each component, ask whether the rest of the system can continue serving users if it fails.
- Suppose two application servers share a database. A load balancer can route around the loss of one application server. If the database is their only copy, losing it stops both from serving stored data.
- An **availability zone** is a failure domain. A power outage, network failure, or data center issue can take out both application servers if they share the same zone.
- Health checks let a redundant load balancer stop sending requests to an unhealthy instance. They also need to confirm the remaining instances can carry the traffic.
- To survive an entire region failing, keep a standby in another region, establish how to promote it safely, and route traffic to a healthy application deployment there.
- Redundancy adds the costs of multiple gateways, multiple load balancers, multiple servers, and cross-region database replication. Choose the setup based on what downtime costs. A business that can lose millions in revenue has a stronger reason to build for failover than a personal blog that can tolerate an outage.
- **Configuration errors** can break the entire setup through a shared misconfiguration. **Shared infrastructure** can overload and fail across several components. **Dependency issues** can break the system if it relies on an unstable external component.

## Pre-signed URLs

- Sending a large upload through the application server transfers the file twice. **Browser → Application Server → Cloud Storage** consumes bandwidth and processing power on the server, and millions of concurrent uploads can overwhelm it.
- A **pre-signed URL** grants temporary permission to upload or download one object. The hotel key card analogy parallels access to one room, expiration at checkout, and no access to the master key. The client can perform the signed operation without storage credentials. Choose a window long enough to start the transfer, for example 15 minutes for an upload.

### Direct Upload Flow

1. The user chooses a video to upload. The browser sends a lightweight request with file metadata to the application server.
2. The application authenticates and authorizes the user. The storage signing flow generates a URL for a particular object path and method. For example, sign a **PUT** upload with a **15-minute expiration**.
3. The application server returns the URL. The browser sends the video straight to object storage using the URL.
4. Storage verifies the signature and expiration before accepting and storing the video.

### Signature and Access Scope

- The signing input includes the object path, HTTP method, expiration, and other signed request details, such as the content type. For example, a storage service can compute a keyed cryptographic signature with **HMAC-SHA256** and append the signature as a query parameter.
- Changing a signed field, such as the object path, makes the signature mismatch, so storage rejects the request. A party who obtains the original URL can use the signed permission until expiry, subject to its conditions.
- **Control plane.** Application servers handle lightweight work such as authentication, authorization, metadata, URL generation, and business logic. **Data plane.** Videos, images, and documents flow directly between the user and object storage without an intermediate application server.

### Benefits and Use Cases

- **Scalability.** Application servers can handle more lightweight requests when file transfers use storage bandwidth. **Cost.** One direct transfer avoids forwarding the same file through the server and can reduce application infrastructure needs.
- **Performance.** Object storage such as S3 handles large numbers of parallel transfers. Direct uploads remove an application hop. **Security.** Each grant is time-limited and scoped to one action and object, and clients receive no storage credentials.

| Use Case | Example Applications |
| --- | --- |
| Content platforms — large videos, images, and other media | YouTube, Vimeo, TikTok |
| File sharing — temporary access links | Dropbox, Google Drive, WeTransfer |
| Photo storage — direct uploads from mobile and web clients | Instagram, Google Photos, iCloud |
| Data science — large datasets, models, and training data | Kaggle, Jupyter, AWS SageMaker |

### Upload Edge Cases

- **Interrupted upload.** Retry from the client. Use resumable uploads where the storage service supports continuing from the point of failure.
- **URL requested, file never uploaded.** Run periodic cleanup for pending uploads and monitor how many URLs were generated versus how many uploads completed.
- **Very large files, such as over 100 GB.** Split the file into parts. Give each part its own signed URL and upload parts in parallel using multipart upload.

```mermaid
sequenceDiagram
    participant C as Browser
    participant A as Application
    participant S as Object storage
    C->>A: Request permission to upload a video
    A-->>C: Short-lived URL for one object
    C->>S: PUT video bytes using signed URL
    S-->>C: Upload accepted
    C->>A: Request finalization
    A->>S: Verify object identity and size
    A-->>C: Mark video ready for processing
```

An application that bills for storage or publishes the media should verify completion before marking the asset ready. A client can disconnect between upload and finalization. Retry finalization by object ID or reconcile pending records with storage events.

## Heartbeat

- A **heartbeat** is a periodic liveness signal. If server A sends one to B every five seconds, a missed heartbeat can mean A crashed, paused, or lost connectivity. A **readiness check** can additionally verify that A can serve new work.
- Suppose five servers send heartbeats every five seconds. The load balancer uses them to decide which servers can handle new requests. Server 3 crashes, misses its first beat at 5 seconds and its second at 10 seconds, and is marked down after its third miss at 15 seconds. The load balancer reroutes traffic to the four healthy servers. When restored, server 3 resumes heartbeats. Waiting for several misses helps avoid failover on a temporary network glitch.

### Implementation Approaches

| Approach | Behavior and Trade-Off |
| --- | --- |
| Push-based | Servers send heartbeats proactively. Frequent pushes can detect failure quickly and raise network overhead |
| Pull-based | A monitor asks whether each server is alive. Longer polling intervals reduce probe traffic and delay detection |
| With acknowledgment | The receiver confirms the signal reached it. A reply validates connectivity and adds one return message per heartbeat |
| With quorum | A majority agrees that a server has failed. This reduces false positives and adds coordination overhead |

### Frequency and Other Patterns

- Detection time depends on both the interval and the missed-beat threshold. With three misses as the threshold, a **2-second interval** detects failure in about **6 seconds** with high overhead, a **5-second interval** in about **15 seconds** with moderate overhead, and a **60-second interval** in about **3 minutes** with low overhead. Choose the interval against the recovery budget and the risk of reacting to a temporary pause.
- **Ping-based** checks use a request and a response, often called ping and pong. **Gossip** spreads health information from one neighbor to another. **Leader-based** monitoring centralizes checks at a leader that monitors the followers.

## DNS

A **recursive resolver** does the lookup on the client's behalf. An **authoritative nameserver** publishes records for a zone. DNS can return an IPv4 address (**A**), an IPv6 address (**AAAA**), or an alias (**CNAME**) that the resolver must follow. A hostname can direct users to a CDN edge close to them.

### Example DNS Lookup

Suppose a browser needs an IPv4 address for `www.example.com`. With empty caches, resolution follows delegations from the root to the nameserver responsible for the name.

```mermaid
sequenceDiagram
    participant B as Browser and OS
    participant R as Recursive resolver
    participant Root as DNS root
    participant T as .com server
    participant A as Authoritative
    B->>R: www.example.com A?
    R->>Root: Who serves .com?
    Root-->>R: .com nameservers
    R->>T: Who serves example.com?
    T-->>R: Its nameservers
    R->>A: www.example.com A?
    A-->>R: Address and TTL
    R-->>B: Address
```

The resolver caches records and delegations for their respective TTLs. A warm lookup can finish after the first exchange. DNS-based failover changes the answer future lookups receive. A browser with a cached address or an existing connection may keep using the old endpoint, so account for that delay when planning recovery. [DNS resolution and caching](https://www.rfc-editor.org/rfc/rfc1034#section-5.3.3)

# Module 2 — Non-Functional Requirements

## Availability

**Availability** measures how reliably users can access a service. It can be measured as the percentage of time the service is operational or the percentage of eligible requests or transactions that succeed. In a design interview, ask about the availability requirement early. Define success from the user's perspective and agree on a measurement window. Hardware breaks, networks partition, and data centers go down. Set an achievable target and design for how the system handles those failures.

### Number of Nines

`Allowed downtime = measurement window × (1 − target availability)`

| Availability | Approximate Downtime per Year | Approximate Downtime per Month |
| --- | --- | --- |
| 99% | 3.65 days | 7 hours |
| 99.9% | 8.76 hours | 43–44 minutes |
| 99.99% | 52 minutes | 4 minutes |
| 99.999% | 5.26 minutes | 26 seconds |
| 99.9999% | 31.5 seconds | 2.6 seconds |

- A 30-day month contains 43,200 minutes. At 99.9% uptime, `43,200 × 0.001 = 43.2 minutes` of downtime spends the whole budget.

### SLI, SLO, and SLA

| Term | Meaning | Examples |
| --- | --- | --- |
| **SLI — Service Level Indicator** | The measurement that tells you how the system is actually doing | Request success rate of 99.95%, a system responding 99.9% of the time, or an error rate below 0.1% |
| **SLO — Service Level Objective** | The target the team sets internally for a measured service level | Maintain 99.95% availability, serve 99% of API requests within 100 ms, or process 99.9% of writes successfully |
| **SLA — Service Level Agreement** | The commitment to customers, often backed by a financial remedy | 99.9% uptime or a 10% credit, a 25% refund below 99%, or 99.95% API availability backed by compensation |

- Set an internal objective above the customer commitment to leave a buffer. Suppose the measured success rate is **99.97%**, above an internal **99.95% SLO**. An SLO and SLA both set at 99.9% give operations no buffer against a customer breach.

**Error budget = 100% − SLO.** Multiply that percentage by the denominator of the indicator over the measurement window. At a **99.9% SLO**, the budget is **0.1%** in either example below.

| Availability Indicator | Error Budget at 99.9% |
| --- | --- |
| Minutes available ÷ total minutes | `0.001 × 43,800 minutes ≈ 43.8 minutes` of downtime in an average month. |
| Successful transactions ÷ eligible transactions | `0.001 × 1,000,000 transactions = 1,000` failed transactions in a window with one million eligible transactions. |

Each unavailable minute or failed eligible transaction spends part of the corresponding budget. Deployments, maintenance, and unexpected failures can contribute to either. If a 43.8-minute budget has already spent 16.3 minutes, another 13-minute incident leaves 14.5 minutes. A transaction-based budget can be spent quickly during a traffic spike because it counts failed transactions.

### Payment Processing Interview Example

- The prompt is to design a payment processor handling millions of transactions per day. Start by asking how availability is measured and whether **99.99% or higher** is required. At **99.99% time-based availability**, the budget is roughly **four minutes of downtime per month**.
- For a different customer commitment, choose an internal **99.95% SLO**, a **0.05% error budget**, and a customer **99.9% SLA**. The internal budget allows about **22 minutes of downtime** for an average month measured by uptime, or **500 failed transactions** in a window with one million eligible transactions measured by success rate. These figures illustrate the buffer. If 99.99% is confirmed as a requirement, the targets must reflect it.
- Measure **successful transactions divided by total transactions** at multiple points. The API gateway, payment service, and database layer help show where failures originate. Backend uptime alone can conceal failed transactions.
- In the interview, explain what is measurable in production, how the SLA–SLO buffer buys operational flexibility, how you track reliability at multiple layers, and which architecture decisions follow from the target.

### How the Target Changes the Architecture

Suppose a booking API must accept new reservations **99.99% of the time over 30 days**. Its budget is `43,200 × 0.0001 = 4.32 minutes`, about **259 seconds**. During a failover drill, all writes stop. Detection takes 30 seconds, promoting a standby takes 60 seconds, and clients take another 30 seconds to reconnect. One such outage costs **120 seconds**. Two in the same window leave about **19 seconds** for every other outage. Repeat the drill at peak load and time the first successful bookings through the public API.

Trace which dependencies can actually stop a booking. If every confirmation requires a synchronous seat check, an inventory outage counts against the booking budget. If email is sent from a durable queue after confirmation, an email outage can delay receipts while bookings continue. Give receipt delivery its own objective. Two regions can still fail together during a bad deployment or an outage at a shared dependency. [Google SRE on modeling dependencies](https://sre.google/workbook/implementing-slos/)

### Database Strategy by Availability Target

| Failure the design must survive | Candidate design | What to verify |
| --- | --- | --- |
| A host or availability zone fails. Every confirmed booking must survive. | Run a single writer with a standby in another zone. Acknowledge a booking after its commit is durable in both zones. Fence the old writer before promotion. | Can the standby serve peak traffic? With only two copies, what happens to new confirmations while one zone is down and the acknowledgment rule requires both? |
| The whole region fails. The business accepts up to five minutes of lost updates. | Keep a warm standby in another region and replicate asynchronously. Track the last durable recovery point there. | Replication lag can exceed five minutes. If five minutes is a hard bound, stop acknowledgments before crossing it or require a remote acknowledgment. Time routing, recovery, and client reconnects separately. |
| A deployment deletes valid bookings everywhere. | Restore a separate database to just before the deletion and reconcile affected records. | Can operators recover the deleted bookings while preserving legitimate later purchases? How long do users lose access? |

Ask two questions separately. **How long can booking be unavailable?** This sets a recovery-time objective. **Which acknowledged bookings may disappear?** This sets a recovery-point objective. Requiring a remote acknowledgment protects data if the local region is lost, and can pause confirmations when the remote region is unreachable. See [[#Recovery Objectives and Checkpoints]].

### Design Example — Instagram at 99.99%

- A critical platform used at global scale can justify about **four minutes of downtime per month**, or under an hour per year.
- Deploy in multiple regions for geographic redundancy. Use **global DNS** for multi-region routing, **load balancers across availability zones with health checks**, and **auto-scaling app servers**.
- Use a replicated database with automatic failover. For a photo feed, an edge CDN can serve images and a Redis cluster can cache popular posts.
- Add **circuit breakers** to isolate failures and stop them from cascading, and **rate limiting** to keep abuse from taking down the system. Review the entire architecture for single points of failure.

### Design Example — URL Shortener at 99.9%

- About **43 minutes of downtime per month** allows more flexibility to optimize for simplicity and cost. Deploy to one region with application capacity in multiple availability zones as needed.
- One region with multiple application instances and a database standby can be enough for this workload. If the cache is a single node, decide how many misses the database can serve while the cache restarts.
- Use basic monitoring and health checks, simpler failover procedures, and asynchronous replication if the resulting data-loss window is acceptable. The larger error budget allows faster feature delivery with less operational overhead.

### Trade-Offs and Interview Mistakes

- **Cost and availability.** Going from 99.9% to 99.99% can require paying for otherwise idle failover capacity. More regions and availability zones, more replicas, more sophisticated monitoring, more operational overhead, and a larger on-call team all contribute. Compare the added cost with the business impact of downtime.
- **Consistency and availability.** During a network partition, a social feed can keep serving slightly stale posts using eventual consistency. A payment flow can preserve strong consistency by rejecting requests it cannot safely complete. This is the CAP trade-off under a partition.

| Common Mistake | What to Do |
| --- | --- |
| Skipping the availability question | Clarify the target early, since it shapes deployment, database design, and operations |
| Promising 100% availability | Choose a realistic target and quantify the associated downtime |
| Over-engineering | Ask about the business impact of downtime before building a four-nines design for a workload that can tolerate a lower target |
| Leaving single points of failure | Check the load balancer, DNS, API gateway, database, and every other component on the critical path |
| Ignoring dependencies | Include the database, cache, message queue, DNS provider, and third-party APIs. For a payment gateway, ask about its SLA and whether you need a circuit breaker |
| Confusing SLA, SLO, and SLI | Measure performance with an SLI, track it against an SLO, and leave a buffer above the SLA |

## Latency

- **Latency** is the time from request to response. For an online shop, measure product-page loading and checkout confirmation separately. Each has different dependencies and a different cost when users abandon it.
- Track **p50** for the median, **p95** for the time within which 95% of requests finish, and **p99** for the time within which 99% finish. An average of 100 ms can hide a p99 of two seconds. A p99 of 200 ms means 99% of requests finish within 200 ms.

### Workload Targets and User Perception

| Workload | Example Target |
| --- | --- |
| Real-time systems such as online games, stock trading, and voice assistants | p99 below 50 ms |
| Interactive systems such as search, social feeds, and e-commerce | p99 below 200 ms |
| Standard web apps such as dashboards, content sites, and CRUD tools | p99 below 1 second |
| Background processing such as reports, analytics, and batch jobs | Seconds to minutes |

- Budget latency for the action the user experiences. A 200 ms product response followed by a two-second wait for the main image can still make a page feel slow.

### Architecture and Latency Targets

| Design Choice | 50 ms Example | 500 ms Example |
| --- | --- | --- |
| Database | In-memory data access, such as Redis | Standard database, such as PostgreSQL |
| Caching | Aggressive caching across layers | Simpler caching |
| Deployment | Multiple regions worldwide, with services close to users | One region with standard load balancing |
| Static content | CDN for all static content | Basic CDN for static assets |

- The latency target influences database choice, geographic strategy, caching intensity, the number of network hops a monolith or microservices design introduces, and spending on infrastructure, monitoring, and operations.

### Geographic Distribution

- Light travels through fiber at roughly 200,000 km/s. Over a 4,000 km route, propagation alone costs about **20 ms one way**, or **40 ms round trip**, before queuing, processing, or detours.
- The **global p99 below 100 ms** example uses multiple regions near users, a CDN for static content, and latency-based routing. For **p99 below 500 ms**, consider a single region, a CDN for static assets, and standard load balancing where they meet the target.

### Caching Strategy

| Operation | Illustrative Latency |
| --- | --- |
| RAM access | 100 ns |
| SSD read | 100 µs |
| Network round trip within one data center | About 0.5 ms or less |
| Internal service call, including serialization and the callee's work | 1–5 ms |
| Indexed point read from a database, such as a primary-key lookup | 1–5 ms |
| Database query that scans, joins, or sorts many rows | 10–50 ms or more |
| Cross-region call | 50–200 ms |

- For **p99 below 100 ms**, one possible design combines **Redis or Memcached**, application-level caching, and CDN edge caching, with a cache hit rate above **95%**. For **p99 below 500 ms**, it uses less aggressive caching, allows more misses, and simplifies invalidation. Check miss latency and the actual percentile independently of the hit-rate target.

### Database Selection

| Hot-path query | First design to test | Measure under peak load |
| --- | --- | --- |
| Fetch a product by ID | Indexed primary-key lookup. Add cache-aside for a hot, stale-tolerant catalog. | p99 hit and miss latency, working-set size, and concurrent database connections |
| Fetch recent messages for a conversation | Partition or index by conversation and order by sequence. Fetch one bounded page. | Rows examined per returned row and load on the busiest conversation |
| Scan a year of sales by region | Maintain an asynchronous analytical projection or a columnar warehouse. | Data scanned, projection lag, report completion time, and impact on checkout |

### Synchronous and Asynchronous Processing

- The **Twitter** example takes **2 seconds** if the service stores the tweet, updates all followers, sends notifications, and then returns success. The asynchronous version stores the tweet and returns success in **50 ms**. Workers update feeds and send notifications later through Kafka or SQS. For a **p99 below 200 ms**, move heavy work outside the request path where the operation permits it.

### Service Communication

- Suppose a call to another service in the same data center takes **1–5 ms** once serialization, authentication, and the callee's own work are included. The network round trip itself is usually under a millisecond. Ten sequential calls at **5 ms** each spend **50 ms** waiting on other services. For **p99 below 100 ms**, minimize service hops, evaluate gRPC for low-overhead internal calls, and run independent calls in parallel.

### Trade-Offs

- **Consistency.** A Redis cache can return fast results while a feed shows posts a few seconds late. A payment system may accept **200 ms instead of 50 ms** to coordinate with replicas and preserve strong consistency.
- **Cost.** A 50 ms target for global reads might require regional copies, in-memory capacity, and engineers to operate both. Compare the cost per served request and the business benefit against a simpler 200 ms design.
- **Complexity.** Additional cache layers need invalidation and monitoring. Multiple regions need data synchronization and conflict resolution. Asynchronous jobs complicate debugging and tracing. More components increase operational overhead and the team's learning curve. Fewer cache layers, one region, and synchronous processing simplify maintenance when they meet the target.

### Common Mistakes

| Mistake | What to Check |
| --- | --- |
| Giving only an average | Report percentiles, such as a 100 ms p99 and a 50 ms median |
| Ignoring distance | A 50 ms global target may require multiple nearby regions |
| Ignoring the full request chain | Five sequential calls of 50 ms add up to 250 ms. Budget for the whole critical path and parallelize independent calls |
| Forgetting cache misses | A 50 ms hit can become a 500 ms miss. Plan for cache warming, cold starts, and invalidation |
| Over-engineering | The dashboard comparison pairs a 10 ms, multi-region, in-memory design with a simpler 1-second target using PostgreSQL, one region, and basic caching. Start simple, measure, and optimize to meet the actual requirement |

## Scale

- For prompts such as designing **YouTube** or **WhatsApp**, ask early how many users and requests per second to support. A small workload from **1,000 users** can fit a simple design with one server and database and no dedicated cache. **100 million users** can call for a distributed system, sharded databases, multiple cache layers, and global infrastructure.

### Four Dimensions of Scale

| Dimension | Lower Example | Middle Example | Higher Example |
| --- | --- | --- | --- |
| User scale — daily active users, or DAU | 10,000 — small application | 10 million — growing startup | 1 billion — global platform |
| Request scale — requests per second, or RPS | 100 — small traffic volume | 10,000 — medium traffic volume | 100,000 — high-scale system |
| Data scale — volume stored and processed | 100 GB — single database | 10 TB — distributed storage | 1 PB — warehouse scale |
| Growth rate — increase over time | 10% per year — steady growth | 3× per year — rapid growth | 10× per year — viral growth |

- **100 million users making one request per day** and **1 million users making 100 requests per day** both generate 100 million daily requests. User count, traffic and storage are separate inputs. A design that works for 10,000 users can fail at 10 million, and small inefficiencies multiply into large costs. Leave a path for 10×–100× growth so rising demand does not require a full rebuild.

### Architecture by Scale

| Component | Small Scale | Medium Scale | Large Scale |
| --- | --- | --- | --- |
| Database | Single PostgreSQL or MySQL database | Read replicas to distribute reads | Sharding or a distributed store such as Cassandra or DynamoDB |
| Caching | No dedicated cache where a small workload fits | Cache-aside with Redis or Memcached | Multiple cache layers such as a CDN and Redis clusters. At 95% hits, the backing store still sees 5% of lookups |
| Request routing | One server | Multiple app servers behind a load balancer | Geographic load balancing and independently scalable services |
| File storage | Files on the server | Object storage such as Amazon S3 | Global CDN and hot and cold storage tiers |
| Background work | Synchronous processing | Message queues for heavy operations | Event-driven processing with Kafka or SQS |

- **Scale up** by adding resources to one machine. It is simpler but eventually hits hardware limits. **Scale out** by adding machines. It gives more headroom at the cost of distributing work and coordinating state.
- **Skipping scale questions** leaves the design without a workload target. **Over-engineering** pays for capacity you may never need. **Ignoring growth** leaves too little headroom. Size spare capacity for the measured peak, growth, and the time it takes to add more. **Ignoring the read-to-write ratio** leads to poor cache and database choices. **Treating all scale alike** conflates 100 million users, 100 million requests per second, and 100 TB of data.

## Consistency

- **Consistency** defines what data users see and when. A new profile photo can appear immediately for its owner and **30 seconds later** for a friend. For a **$100 bank transfer**, checking decreases by $100 and savings increases by $100 atomically, and reads after completion see the updated balances.

### Strong and Eventual Consistency

| Model | What Users See | Workloads | Trade-Off |
| --- | --- | --- | --- |
| Strong (linearizable for one item) | Each operation appears to take effect at a single instant between its invocation and response, respecting real-time order | Banking, ticket sales, flight booking, inventory, and authentication | Coordination can add latency, slow writes, and reduce availability during a partition |
| Eventual | Replicas converge after writes stop and updates propagate. Reads can return older data while replicas catch up | Social feeds, product catalogs, view counts, profiles, and analytics | Faster local writes, more availability under some failures, and easier scaling when brief staleness is acceptable |

When a network partition cuts replicas off from each other, each operation must either wait to stay consistent or answer from local data to stay available. [[#CAP Theorem]] works through that choice.

### Consistency Models Between Strong and Eventual

Most products need something between the two. Suppose Priya comments on a photo and Arjun replies to her comment. Each model below rules out one surprise that eventual consistency allows.

| Model | Promise | Surprise it prevents | How to provide it |
| --- | --- | --- | --- |
| Linearizable | Every read returns the latest completed write, as if there were one copy. | A friend has already told Arjun about Priya's comment, but his own screen still lacks it. | Read and write through one leader that confirms it still leads before answering, as consensus protocols such as Raft do. Costs a round trip to coordinate. |
| Causal | A write that depends on another appears after it everywhere. Unrelated writes can appear in any order. | A reader sees Arjun's reply before Priya's comment. | Track which writes each write depended on, for example with version vectors, and hold back a write until those arrive. Keeping a thread in one partition gives the same order cheaply. |
| Read-your-writes | A user always sees their own completed writes. | Priya posts, refreshes, and her comment is gone. | Read the user's own data from the leader for a short time after a write, or from a replica that has applied the user's last write. |
| Monotonic reads | A user never sees data go backward. | Priya's comment appears, then vanishes on the next refresh, because that read hit a replica further behind. | Pin each user's reads to one replica, for example by hashing the user ID. |
| Eventual | Replicas converge once writes stop. | None on its own. Any of the surprises above can happen for a while. | Asynchronous replication with a rule from [[#Conflict Resolution]]. |

Read-your-writes and monotonic reads are **session guarantees**. They constrain only what one user sees, so routing can provide them cheaply. A social app usually needs those two plus causal order within a thread. A seat or an account balance needs linearizability for the operations that change it.

### Database, Cache, and Replication Choices

| Component | Strong Consistency Example | Eventual Consistency Example |
| --- | --- | --- |
| Database | PostgreSQL, MySQL, Spanner, and CockroachDB. Use a read path that provides the required consistency, with leader coordination or synchronous replication where needed | Cassandra, DynamoDB, and Riak. Designs can allow multiple writers or tune consistency per operation |
| Cache | Use a read path with the required guarantee. An ordinary cache-aside or write-through cache can race with concurrent reads and invalidations | TTL-based cache-aside, for example with 30–60 seconds of expiration |
| Replication | Read from the current primary. To serve the latest value from a replica, establish the latest committed position at the start of the read and wait for that replica to apply through it. | After the primary commits, a replica can serve its local state while it catches up. |

**Which node can show a customer their withdrawal?** A customer withdraws **$50** from a **$200** balance. The primary commits and the standby acknowledges that it has flushed the change to disk. A new query on the standby can still show **$200** until it applies the change. For read-your-writes, route the next balance check to the primary or wait until the chosen replica has applied the withdrawal. That guarantees the read includes this customer's write. If the screen promises the latest balance across all writers, its read must also include any later deposits or withdrawals completed before the read began. See [[#Read Scaling and Replication Lag]] and [PostgreSQL's synchronous commit modes](https://www.postgresql.org/docs/current/runtime-config-wal.html#GUC-SYNCHRONOUS-COMMIT).

### Conflict Resolution

| Strategy | Example and Behavior |
| --- | --- |
| Last-write-wins — LWW | Alice writes `Red`, Bob writes `Blue` one second later, and Bob's value wins. The earlier update is discarded. Clock skew can make timestamp order disagree with real-time order |
| Vector clocks | Alice's `[A:1, B:0]` precedes Bob's `[A:1, B:1]` because Bob saw Alice's update. `[A:2, B:1]` and `[A:1, B:2]` are concurrent because each includes an increment missing from the other. The application chooses how to resolve them |
| Conflict-free replicated data types — CRDTs | Independent increments of 5 and 3 merge to a counter of 8. Independent additions of an apple and banana merge to a set containing both. The merge rule lets replicas converge automatically for supported operations |
| Application-level merge | The Amazon shopping-cart example combines headphones added on a phone with a keyboard added on a laptop. Business logic keeps both additions instead of losing one update |

## Durability

- **Durability** is the guarantee that acknowledged data survives the failures the system is designed for. For a **$10,000 payment**, the server crashes after reporting success, and the payment record must remain recoverable. Name the failure scope explicitly. It can include process crashes, power loss, disk failures, and data center or regional disasters.

### Failure Scope and Storage Choices

| Failure to Survive | Approach | Examples |
| --- | --- | --- |
| Process restart | Write data to local persistent storage. This costs little and remains vulnerable to hardware failure | Redis RDB snapshots, SQLite, single-node PostgreSQL, and local file writes |
| Server failure | Replicate to other machines so another node can take over. Copies and coordination add cost and latency | PostgreSQL with replicas, MongoDB replica sets, MySQL replication, and Cassandra with multiple replicas |
| Regional disaster | Replicate across independent regions so data survives the loss of a region. This adds the most coordination and cost | DynamoDB Global Tables, Spanner, CockroachDB, and Aurora Global Database |

| Storage Design | Survivability and Example Timing |
| --- | --- |
| In-memory only | No disk wait. About 1 µs for memory inside the process, or roughly 0.2–1 ms for a round trip to a networked store such as Memcached or Redis with persistence disabled. All volatile state is at risk on failure |
| Single disk | About 5 ms. Flushed writes survive process crashes, with zero replicas if the disk fails. Examples include SQLite and single-node PostgreSQL configured for durable commits |
| Synchronous replication | About 10–20 ms and a goal of zero loss of acknowledged data for covered server or disk failures. Account for network and disk latency at the replicas required to acknowledge |
| Asynchronous replication | About 5–10 ms. The primary responds before the replica catches up, leaving a potential loss window that depends on replication lag |
| Multi-region replication | One design uses three or more regions to survive a regional disaster and gives 50–200 ms as an illustrative latency. It names Spanner and CockroachDB |

### Write-Ahead Log and Fsync

- **Write-ahead log (WAL).** Before flushing a changed data page, persist the log records describing its changes. With durable local commit, acknowledge after the commit record is flushed. If the process crashes before the new page reaches disk, recovery replays the log. A committed row can therefore survive without forcing its entire data page to disk at commit time.
- **`write()`** can return after copying file data into the operating system's RAM buffer. **`fsync()`** flushes buffered writes to persistent storage and waits for the storage operation. This adds latency but reduces the chance of losing acknowledged changes on power loss.

| Configuration | Flush Policy | Durability and Performance |
| --- | --- | --- |
| PostgreSQL with synchronous commit | Wait for the WAL flush at commit | Strong local durability with added commit time |
| MongoDB | Configurable journaling and write concern | Majority acknowledgment with the appropriate journal configuration strengthens durability at moderate cost |
| Redis AOF `everysec` | Flush approximately once a second | Fast with roughly a one-second data-loss window under normal conditions |
| Redis AOF `always` | Flush each write | Stronger local durability and slower writes |
| Redis AOF `no` | Leave flushing to the operating system | Lower flush overhead, with durability dependent on OS writeback |

- The payment example waits for a flush on every write commit. A replenishable cache can tolerate losing a second of updates and batch its flushes.

### Recovery Objectives and Checkpoints

- **RPO — Recovery Point Objective** is the maximum acceptable gap between the last recoverable state and the failure. Possible targets include **zero** for financial data with synchronous replication, **five minutes** for social media with asynchronous replication, and **one hour** for analytics with hourly snapshots.
- **RTO — Recovery Time Objective** is the maximum acceptable time from failure until service is restored. Examples are **five seconds** with a hot standby and automatic failover, **five minutes** with a warm standby and manual failover, and **one hour** to restore from a cold backup. Tighter targets can increase latency and cost.
- **Checkpointing** flushes changed database pages to disk periodically and records where recovery can begin in the WAL. After a crash, start from the latest valid checkpoint. If only five minutes of WAL follow the checkpoint, recovery can avoid replaying older history. Recovery time also depends on the volume of changes and replay throughput. Spread checkpoint writes over time to avoid I/O spikes. For the recovery procedure after accidental deletion, see [[#Observability and Disaster Recovery]].

### Banking and Analytics Examples

- **Banking system.** Synchronously replicate across **three or more availability zones**, flush the log on every commit, and retain enough history for the example's **seven-year point-in-time recovery** requirement. The example adds **10–15 ms** of write latency.
- **Analytics dashboard.** Keep aggregates in memory, flush Redis AOF about once per second, and asynchronously persist results to a warehouse. The example achieves **sub-millisecond** response time by accepting relaxed durability on the live aggregates.

## Read Write Ratio

- The **read-to-write ratio** compares operations that retrieve data with operations that change it. It informs the storage engine, cache policy, indexing, schema, and when to compute results. A blog post may be written once and read by hundreds or thousands of people. A logging system ingests new events continually and queries them less often.

| Pattern | Example Ratio | Workloads | Common Design |
| --- | --- | --- | --- |
| Read-heavy | 9:1, or 90% reads | Social feeds and real-time analytics reads | B-tree access, CDN, Redis cache, read replicas |
| Balanced | 1:1, or 50% reads and 50% writes | Collaborative tools and trading platforms | Hybrid storage and optimization, selective indexes, and moderate caching. For a catalog, a 5–15 minute TTL may fit the freshness budget |
| Write-heavy | 1:9, or 90% writes | Log aggregation, IoT sensor data, time-series databases, and event streaming | High-throughput ingestion, batching, and eventual consistency where appropriate |

### B-Tree and LSM-Tree Storage

- A **B-tree** provides an ordered path from the root to the target key, which supports fast random access and range reads. Inserts and updates maintain the tree and may require rearranging pages. Both PostgreSQL and MySQL support B-tree indexes.
- An **LSM tree — log-structured merge tree** batches writes in memory, writes sorted runs sequentially, and merges those runs in background **compaction**. Reads may check more than one run. Cassandra and RocksDB use this family of structures. Budget for compaction I/O, temporary disk space, and read amplification.

**Trace a write and a read in an LSM tree.** A write of `user:42` is appended to a commit log on disk, so it survives a crash, and inserted into the **memtable**, a sorted structure in memory. When the memtable reaches a set size, such as 64 MB, it is written out as a new **SSTable**, an immutable file sorted by key, and an empty memtable takes its place. An update writes a newer version, and a delete writes a marker called a **tombstone**. Older files keep the stale copies until **compaction** merges files, keeps the newest version of each key, and drops overwritten and deleted entries. A read of `user:42` checks the memtable first, then the SSTables from newest to oldest, skipping any file whose [[#Bloom Filters|Bloom filter]] says the key is absent.

```mermaid
flowchart TB
    W["Write user:42"] --> L["Append to the commit log on disk"]
    W --> M["Insert into the memtable in memory"]
    M -->|When full| S["Flush as a new sorted SSTable"]
    S --> C["Compaction merges SSTables in the background"]
    R["Read user:42"] -->|1. Check first| M
    R -->|2. Then newest SSTable first| S
```

No file is ever updated in place, which is why an LSM tree absorbs heavy write traffic. The cost comes later: compaction rewrites the same data several times, and a read may consult several files.

### Read-Heavy Design

- **Cache across layers.** For a catalog, combine a CDN with static content cached for hours to days, a Redis or Memcached application cache with a TTL of about **30 minutes or more**, and a database as the source of truth. Query-result caching is another option. Infrequent writes make invalidation simpler.
- **Spread reads across replicas**, use eventual consistency for data that tolerates brief staleness, and **denormalize** to avoid joins on hot queries. With **fan-out on write**, precompute results and pay the cost when data changes. The social-feed example writes a post into follower timelines so reads are fast.
- At 100,000 reads/s, a 95% cache hit rate leaves 5,000 reads/s for the database. Check whether it can handle that miss rate and what happens when a popular key expires.

### Write-Heavy Design

- **Batch and buffer writes** to amortize fixed costs. The example uses Kafka for buffering and Cassandra or RocksDB for high-throughput LSM-style storage. **Normalize** where duplication would multiply updates, and index only fields needed for important queries.
- With **fan-out on read**, write the canonical data once and compute results when someone queries it. This shifts work to the less frequent operation.
- An item can be a cache hit and still be stale. Suppose the cache holds a $20 price for 30 seconds. A price change to $18 one second after a cache fill can leave readers seeing $20 for another 29 seconds. Send invalidations on writes and recheck the authoritative price at checkout.

### Indexing, CQRS, and Measurement

- Extra indexes can speed up reads. Inserts, updates, and deletes must also maintain affected indexes, which causes write amplification. Choose indexes that justify their cost for the measured traffic pattern.
- **CQRS — Command Query Responsibility Segregation** separates create, update, and delete commands from reads, searches, and filters. The write model optimizes validation and consistency. It publishes events such as `InventoryUpdated`. The read side subscribes and updates denormalized views optimized for queries. This can suit workloads with very different read and write needs.
- Estimate the ratio from product behavior and measure the live workload. In PostgreSQL, inspect `pg_stat_user_tables` for table-level activity such as sequential scans, index scans, and row changes. Use query or application operation counts when you need a ratio of actual read and write requests, since table scans and row modifications count different units.

## High Availability and Fault Tolerance

| Requirement | What the System Does | Mechanisms to Discuss |
| --- | --- | --- |
| High availability | Minimizes downtime by detecting a failure quickly and routing around it | Redundancy, replication, load balancing, health checks, and fast failover |
| Fault tolerance | Continues operating without user-visible interruption for the specified faults | Synchronous replication, hot standbys, multi-primary setups where appropriate, and consensus protocols |
| Resilience | Handles unexpected situations gracefully by containing the impact and recovering | Graceful degradation, circuit breakers, bulkheads, timeouts, retries, rate limiting, and chaos engineering |
| Reliability | Remains available, returns correct results, and responds within the required time | Data integrity, consistency, monitoring, and verification of correctness and response times |

### Recovery and Continued Operation

- At 99.9% uptime the yearly downtime budget is about 8.8 hours. At 99.99% it is about 53 minutes, and at 99.999% about five minutes. Compare this with measured failover time and incident frequency.
- If a database takes five seconds to promote a new primary, writes may fail during those seconds. To hide that interruption from a caller, the end-to-end deadline must allow recovery and any retry must be safe.
- A system can meet an uptime target with short interruptions. Specify which faults must be invisible to the user and whether brief recovery is acceptable. Redundancy, synchronization, and more sophisticated software increase the cost of masking faults.

### Resilience Patterns

- Planned failure scenarios include **server crashes**, **disk failures**, **network partitions**, and **data center outages**. Unexpected cases include a **10× traffic spike**, malformed data, cascading dependency failures, and a novel attack.
- **Circuit breakers** temporarily stop calls to a failing dependency. **Bulkheads** isolate resources and limit the blast radius. **Timeouts** cap how long work can wait, and retries with **exponential backoff** avoid hammering a struggling dependency. **Rate limits** throttle spikes. **Graceful degradation** preserves core features while affected features operate with reduced functionality.
- Reliability needs all three properties. A service unavailable during peak hours fails on availability, a reachable service that returns wrong data fails on correctness, and a service that takes **30 seconds** when the user needs a timely answer fails on timeliness. A payment system must perform the correct transaction, and a trading system must answer within its time budget.

### Chaos Engineering and Game Days

- **Chaos engineering** tests how the system actually behaves under planned stress. Terminate a selected instance or inject delay into a dependency, watch a user-facing indicator, and stop the experiment if it crosses a predefined limit.
- **Game days** are scheduled disaster simulations for the whole team. The sample simulates a **US-East-1 outage** and full data center failover affecting **40% of traffic**. The SRE lead coordinates the incident, backend monitors service health, platform handles infrastructure failover, and product manages status communication. The sample records **4 minutes 32 seconds to recover** against a **5-minute target** and a **2.4% error rate** against a **less than 1% target**. Recovery time passed while error rate missed its target.

## Maintainability and Cost

### Operational Readiness

- Before launch, arrange **monitoring and alerts**, **documented runbooks**, **load testing**, **a verified rollback procedure**, and **scheduled on-call coverage**.

| Topic | Questions to Answer |
| --- | --- |
| Failure modes and mitigations | What happens to the rest of the system if a component fails? How does it handle a network partition today, and what behavior do we want? |
| Monitoring | How do we track system health? When a fault occurs, how do we identify exactly what broke? |
| Testing | How do we test each component and the end-to-end data flow? |
| Deployment | How do we roll out changes safely and roll back bad changes quickly? |

### Total Cost

`Total cost = engineering cost + maintenance cost + resource cost`

| Cost | What It Includes | Interview Relevance |
| --- | --- | --- |
| Engineering | Design, implementation, testing, and deployment | A detailed estimate is unlikely in a short interview. It requires a task breakdown, enough time, and detailed knowledge of the system |
| Maintenance | Finding and fixing bugs, adding features, improving performance, increasing test coverage, and writing documentation | Discuss ongoing work and where automation reduces repeat effort |
| Resources | Hardware such as physical machines, load balancers, and networking devices. Software such as public cloud, in-house, and third-party services | Estimate capacity and discuss which design choices raise or lower usage and spending |

### Cloud Cost Drivers

- Estimate **resource cost** from hardware plus usage charges for **requests made**, **bytes transferred**, and **bytes stored**. Virtual machines and managed load balancers still consume underlying hardware. Translate capacity estimates into the provider's billing units when calculating an actual cost.

| Driver | Design Effect |
| --- | --- |
| Hardware | Higher availability can require redundant machines or devices. Elasticity releases idle resources when demand falls |
| Requests made | Long polling can reduce empty repeated polls. Batching combines operations into fewer requests |
| Bytes transferred | Compression can reduce network transfer volume |
| Bytes stored | Replication for durability increases the number of stored copies. Use fast hot storage for frequent access and cheaper cold tiers for rarely used data. For example, choose an object storage archive tier and account for retrieval time |

- Learn the operational practices and cost techniques in advance, then recognize which ones apply to the design. Explain the trade-off when a stronger non-functional requirement raises spending.

## Performance

- **Latency** is the time to process an operation. **Throughput** is the work completed per unit of time. Fast content delivery matters for video streaming. Processing millions of reactions efficiently illustrates a throughput goal. Identify which target the system needs before optimizing.

### Where Latency Comes From

- When asked to improve latency, clarify whether the target is **network delay**, **service time**, or **end-to-end response time**. Each calls for a different set of measurements and changes.

| Location | Factors and Techniques |
| --- | --- |
| Network | Network path, protocols, and the affected layer of the OSI model |
| Server | Faster algorithms, memory versus disk access, thread pools, parallel processing, and a local cache |
| Client-perceived response | Blocking versus non-blocking I/O, message formats, compression, a CDN, and external caches |

### Parallel Work and Throughput

- **File processing.** Four mappers can process four chunks independently. Group records by output key and send each group to one of two reducers to combine the partial results.
- **Messaging.** One queue can feed multiple consumers. Scale out consumers when processing capacity is the bottleneck. If the queue becomes the bottleneck, **partition** the incoming message stream across multiple queues or partitions and process them in parallel.

### Bandwidth and Measured Throughput

- **Bandwidth** is the maximum data-transfer rate of a path, measured in bits per second. **Throughput** is the rate actually achieved. On a 1 Gbps path delivering 500 Mbps of useful data, the measured throughput is 500 Mbps. Measure the achieved rate when evaluating the bottleneck.

### Read Throughput Through Replication

- In a replicated cache, an application server sends **writes to a cache leader**, which replicates them to **two followers**. The application spreads reads across the followers to increase read capacity. This design still concentrates writes at the leader and adds replication work. If updates replicate asynchronously, followers can serve older values until they catch up.

## Observability and Disaster Recovery

Suppose checkout misses its **p99 under 500 ms** objective while CPU stays at 40%. Start with what the shopper experienced. Measure latency and errors by operation and region. Compare traffic with saturation signals such as database pool waits, queue age, and exhausted worker slots. A CPU graph alone cannot tell whether the request spent 450 ms waiting on an external payment call. [Google SRE on monitoring distributed systems](https://sre.google/sre-book/monitoring-distributed-systems/)

| Signal | Question it answers | Checkout example |
| --- | --- | --- |
| Metrics | How many requests are affected and for how long? | Histogram of checkout latency and rate of eligible failures by region. Avoid a time series per order ID. |
| Traces | Which operations consumed the end-to-end budget? | Carry a trace ID from the gateway to inventory, the database, and the payment provider boundary. Compare a slow trace with a healthy one. |
| Structured logs | What happened to this particular attempt? | Log the request ID, order ID, transition, duration, and result. Exclude bearer tokens, full card details, and other secrets. |

**Alert on budget burn.** With a 99.9% success SLO, a 1% error rate among eligible requests burns the request budget at 10× its planned rate while that rate persists. Pair a short and a long window to catch a sustained incident. Use a runbook that names the affected operation, a safe mitigation, and a way to verify recovery through a real user path.

**Recover from deletion as well as hardware failure.** Suppose an accidental delete at 10:20 reaches every replica. A 10:00 snapshot and archived transaction logs through 10:19 can restore a separate copy to just before the delete. Validate row counts and business invariants, reconcile legitimate writes after the restore point, then switch traffic or restore the affected rows. Restrict backup deletion separately from production access. Rehearse the restore and measure the achieved recovery point and time, including verification and cutover.

**Deploy under load.** Choose how a new version reaches users. Each strategy below runs the old and new versions against the same data for a while, so the old application must still understand newly written records. [[#Online Migration and Resharding]] describes the expand, migrate, contract sequence for schema changes.

| Strategy | How the release reaches users | Rollback and cost |
| --- | --- | --- |
| Rolling | Replace instances a few at a time behind the load balancer. | Needs no spare fleet. Both versions serve during the rollout, and rolling back is another rolling deployment. |
| Blue-green | Start a complete new fleet (green) beside the current one (blue), test it, then switch traffic at the load balancer. | Switching back is immediate while blue keeps running. Doubles capacity during the cutover. |
| Canary | Send a small share of traffic, such as 1–5%, to the new version and compare its errors and latency with the old version before widening. | Limits how many users a bad release reaches. Needs per-version metrics and enough traffic to compare. |
| Feature flag | Deploy code switched off, then enable it per user, tenant, or percentage at runtime. | Separates deploying from releasing and turns a feature off without a deployment. Stale flags need cleanup. |

Roll back or stop a rollout as soon as the user-facing objective deteriorates. Test at peak traffic with one failure domain unavailable, and verify that retries, queued work, and reconnects fit within surviving capacity.

# Module 3 — Core Building Blocks

## System Design Trade Offs

A cached catalog trades freshness for a fast, available read. Charging a shopper against a shared balance calls for a different choice. Name the operation and its correctness requirement before choosing how to scale it. The best-known trade-off, consistency against availability during a partition and against latency the rest of the time, has its own topic in [[#CAP Theorem]].

### Six Design Dimensions

| Dimension | Question |
| --- | --- |
| Consistency | Do readers see the same data? Which operations need strong consistency, and which tolerate eventual consistency? |
| Availability | Which requests must the system keep serving during failures? |
| Latency | How quickly should a single request receive its response? |
| Scalability | How does the system keep up as load grows? |
| Cost | What does it cost to meet those goals? |
| Simplicity | How easy is the system to operate? |

### Workload and Interview Examples

- **Banking.** Money must be exactly right. Protect consistency for operations that change or depend on balances. A temporary failure or additional wait can be safer than accepting a conflicting operation against stale data.
- **Social feed.** A stale like count is acceptable. Keep the feed available and fast, and let replicas converge. Tolerating a few seconds of staleness lets the system scale reads horizontally with less coordination.
- Explain the choice in terms of the requirement and the concession. For example, choose eventual consistency because users tolerate brief staleness and the design needs horizontal read scaling. Naming Cassandra alone leaves the design rationale unstated.
- Also consider **batch versus stream**, **SQL versus NoSQL**, and **scale up versus scale out**. Evaluate each against what the system has to deliver.

## CAP Theorem

Suppose the link between a New York and a London data center fails. Both sides keep running and receiving requests, but neither learns about the other's writes. This is a **network partition**: groups of nodes that are each reachable but cannot exchange updates. A cable cut, a router failure, or a firewall change can cause one.

### The Guarantees

| Guarantee | What It Means During a Network Failure |
| --- | --- |
| **Consistency** | Successful reads see the latest completed write, as if the system were a single up-to-date copy. This is the linearizable model in [[#Consistency Models Between Strong and Eventual]]. |
| **Availability** | Every request to a non-failed node gets a successful response, which can reflect stale state. |
| **Partition tolerance** | The system has defined behavior when messages between groups of nodes are delayed or lost. |

**CAP**, stated by Eric Brewer in 2000, describes the choice a partition forces. A replica that keeps answering cannot know about a write just accepted on the other side. It can withhold the operation until it can establish a consistent answer, or answer from its local state. With working links, consistency and availability coexist. A distributed system cannot rule partitions out, so the practical question is what each operation does while one lasts.

### CP, AP, and CA

| Choice | Behavior During a Partition | Design Implication |
| --- | --- | --- |
| **CP** | Refuse, delay, or route away operations when the authoritative state cannot be established. | A payment service refuses a debit it cannot coordinate. A delay is preferable to independently committing conflicting payments. |
| **AP** | Keep serving reachable clients even when data is stale or replicas diverge. | A nearby feed replica serves its last known posts. Conflicting writes are resolved with a rule from [[#Conflict Resolution]] when communication returns. |
| **CA** | Possible only when there is nothing to partition, such as one database that every client reaches. | A single copy is consistent while it is reachable. It has no replica-to-replica partition to tolerate and can still suffer a host or network outage. |

Choose **per operation**, not per system. One application can refuse a debit during a partition while its feed keeps serving from a stale replica. The actual behavior depends on the deployment, the coordination protocol, and the operation.

### Offline To-Do List

The app lets the user add or check off tasks such as `Eat` while a server holds the shared list. Suppose the phone loses its network connection while the user edits the task.

| App Behavior | Consequence |
| --- | --- |
| Show **No connection, try later** | Decline to treat the local edit as committed. The app preserves the authoritative shared view but the edit is unavailable during the outage. |
| **Save changes when connection is back** | Accept the edit locally so the user can keep working. The local and server lists can differ until the connection returns and changes are synchronized. |

The first behavior is CP and the second is AP. An offline write needs a way to reconcile if another client changes the same list while the first is disconnected. Once the link returns, the replicas can exchange changes.

### PACELC — The Trade-Off Without a Partition

**PACELC**, stated by Daniel Abadi in 2010, adds normal operation. If there is a **P**artition, choose between **A**vailability and **C**onsistency. **E**lse, choose between **L**atency and **C**onsistency. A write that waits for a replica in another region pays that round trip on every request, even when the network is healthy, because propagation time has a physical lower bound. Cassandra at consistency level `ONE` answers from a single replica without coordinating, so it stays available under a partition and fast otherwise (PA/EL). Spanner waits for a majority of replicas on every write, so it stays consistent under a partition and pays the latency otherwise (PC/EC).

## Load Balancing — Intro and Techniques

### Why Put a Load Balancer in Front of Servers

- In the basic request-response model, a client sends a request to a server and receives the reply. As more clients share that one server, its resources can become saturated. **Vertical scaling** increases the capacity of the existing server. **Horizontal scaling** adds servers.
- If clients are tied directly to particular servers, they need to know which server to use and traffic may pile up on one server. A **load balancer** gives the clients a common entry point and directs traffic to the server pool. Its routing policy can distribute the work and redirect traffic when a backend is unavailable.
- A load balancer can act as a **reverse proxy** in front of the servers. The client sends its request to the proxy, which chooses a backend and passes the response back. Load balancers can also distribute calls to downstream services called by the first tier.

A **Layer 4** balancer can select a backend using transport information such as destination port and the connection tuple. A **Layer 7** reverse proxy can route `/images` to a media service and `/checkout` to an order service after processing HTTP. TLS termination gives the proxy access to the request. **Service discovery** keeps the set of healthy backend addresses current as instances join and leave. During shutdown, stop admitting new work and allow existing requests to drain until a deadline.

### DNS and Load Balancer Implementations

- Two clients can resolve the same public IP and still have their requests served by different application instances. DNS identifies an entry point. The proxy or load balancer there chooses a backend.
- **DNS-level balancing** can distribute DNS resolutions among different endpoints. A proxy load balancer distributes incoming traffic after the client connects. DNS answers can be cached, so the two mechanisms make decisions at different points in the request path.

| Implementation | Characteristics |
| --- | --- |
| Hardware appliance | Dedicated physical device, limited customization, and expensive. |
| Software load balancer | Cost effective and highly customizable. |

### Routing Policies

| Policy | How It Chooses a Server |
| --- | --- |
| Round robin | Cycles through S1, S2, and S3 in order. Useful when the servers and request costs are similar. |
| Weighted round robin | Gives stronger servers a bigger share by selecting them more often. With weights 2 and 1, two healthy servers receive roughly two-thirds and one-third of requests respectively. |
| Least connections | Sends each new request or connection to the backend with the fewest active ones. Suits work whose duration varies, such as uploads or long-lived WebSocket connections. |
| Least response time | Prefers backends with the lowest recent latency, often combined with their connection counts. Steers traffic away from a host that has slowed down. |
| Power of two choices | Picks two backends at random and sends the request to the less loaded of the pair. Gets close to least-connections balance without every balancer tracking every backend's exact load. |
| IP-based routing | Hashes the client's IP to choose a backend. Requests from the same IP can keep landing on the same server while the mapping is stable. |

**Sticky sessions or stateless servers.** IP- or cookie-based affinity keeps a user on one server, so session data held in that server's memory keeps working. If that server fails, the user loses the session, and one busy client can overload its server. Keeping application servers **stateless**, with session data in a shared store such as Redis or in a signed token, lets any instance serve any request. The balancer can then use any policy, and autoscaling can add or remove instances freely. Reserve affinity for work tied to a connection or a warm local cache, such as a WebSocket. See [[#Sessions or Self-Contained Tokens]].

## CDN

A **content delivery network (CDN)** serves eligible content from distributed points of presence. A viewer in Tokyo can fetch a popular video segment locally even when the origin is in Virginia.

### Why Use a CDN

- **Fast content delivery.** Serving locally avoids repeated long-distance round trips. Cache misses still pay the upstream latency.
- **Reduced server load.** If an edge serves 850 of 1,000 requests from cache, only 150 reach the origin, assuming each miss requires one fetch.
- **DDoS protection.** The distributed CDN edge can absorb or filter some unwanted traffic before it reaches the origin. For system design interviews, connect the CDN to **performance** through lower latency, **scalability** through handling higher traffic volumes, and **reliability** through redundancy and better uptime.

### How It Works — YouTube Example

1. The user enters `youtube.com` in a browser.
2. The DNS resolver follows the site's CDN alias.
3. DNS returns the CDN load balancer's IP address.
4. The browser sends its request to the CDN load balancer.
5. The CDN selects an edge server using **user location, server capacity, and network traffic**.
6. The request is routed to the selected CDN edge server.
7. The edge checks its cache. A hit can be served immediately. On a miss, the edge fetches the asset upstream, ultimately from the origin if required.
8. The edge caches eligible content with a **time to live (TTL)** and sends the response. The TTL determines when the cached copy expires or needs refreshing.
9. The player buffers the segment and begins playback when it has enough data.

### CDN Server Tiers

| Tier | Role | Examples |
| --- | --- | --- |
| 1 — Origin | Main source of the content. | Primary data center |
| 2 — Regional servers | Intermediate distribution and caching layer between origin and edge. | North America, Europe, Asia Pacific |
| 3 — Edge servers | Closest to end users. Serve requests using copies near them. | New York, Los Angeles, London, Paris, Tokyo, Sydney |

An edge miss can be satisfied by a regional cache. If the regional layer also misses, it can fetch from the origin. This hierarchy lets multiple edge locations reuse a regional copy and limits repeated origin fetches.

### Choosing What to Cache at the Edge

A video segment with a content hash in its filename can have a long TTL. Publishing a new version changes the URL. A product description can tolerate a short TTL and explicit invalidation. An authenticated order history is private. Configure shared-cache eligibility and cache keys so a response can only reach its intended audience.

When comparing CDN providers, measure hit ratio, first-byte latency in the regions where users live, origin egress on a miss, and the time a purge takes to reach the edges. A high global hit ratio can conceal a slow first request in a small region.

## Caching Advanced

### Server-Local and Shared Caches

- A video's comment section illustrates repeatedly requested data. Application servers can retain a cached copy so repeated reads do less database work.
- Suppose client C1 reaches app server S1 and client C2 reaches S2. Both app servers can query the same database, but each has its own local cache. Loading an item on S2 does not warm S1's cache, so S1 can still have to fetch it from the database. A local copy can become stale after the database changes, and the two servers can return different values.
- With a shared Redis cache, **S1 and S2** reach the same entries, and the database remains the source of truth. A value cached by one server can be reused by the other. A miss requires a database fetch and cache population. The shared service adds a network hop and needs its own availability and capacity planning.

### Data Accuracy and Invalidation

- Decide how accurate each read must be. Static data is an easier caching candidate. Mutable data makes the cache and database copies diverge unless there is a policy to synchronize, invalidate, or refresh the entry.
- Trace every path that can modify a cached record. A controlled write path can update the database and invalidate or update the relevant cache key. Writes through other paths also need a way to trigger that change.
- **Invalidation** discards a stale copy so the next read can reload from the database. A TTL can bound how long a cached entry normally remains eligible to serve if invalidation does not remove it sooner.

### A Cache Miss During a Flash Sale

```mermaid
sequenceDiagram
    participant A as Catalog API
    participant C as Shared cache
    participant D as Catalog database
    A->>C: Get product 42
    C-->>A: Miss
    A->>D: Read price and version
    D-->>A: Price 18 at version 8
    A->>C: Cache product 42 with expiry
    C-->>A: Entry ready for later reads
```

**Cache-aside** puts the application in charge of loading misses. If 2,000 requests miss on the same popular product at once, they can start 2,000 identical database reads. This is a **cache stampede**, also called a thundering herd. Coalesce concurrent loads for that key so followers wait for one fetch. Jitter the TTLs of different keys to spread expirations. During an outage, serve a bounded stale description if the product permits it, and cap concurrent origin requests to keep a cache failure from taking down the database.

**Why clearing the key can still serve an old price.** Reader A misses and reads version 7. Writer B commits version 8 and invalidates the key. A then fills the empty cache with version 7. A TTL bounds the normal lifetime of that stale fill. For stronger freshness, maintain a version fence that survives invalidation and rejects older fills, or read the authoritative price on the operation that needs it. A cart display and a final charge can make different choices.

### Cache Failure Modes

Each failure below sends a burst of traffic past the cache to the database.

| Failure | What happens | Example | Fix |
| --- | --- | --- | --- |
| Stampede | One popular key expires, and every concurrent request misses and reloads it. | 2,000 requests for product 42 start 2,000 identical database reads. | Let one request reload while the others wait for its result, refresh hot keys shortly before they expire, or serve the stale value while one request refreshes it. |
| Penetration | Requests ask for keys that do not exist, so they miss every time. | A scraper requests random product IDs, and each one reaches the database. | Cache the "not found" answer with a short TTL, check requested keys against a Bloom filter of existing keys (see [[#Bloom Filters]]), and reject malformed IDs at the edge. |
| Avalanche | Many keys expire at once, or the cache restarts empty. | Entries loaded together during a deploy all expire an hour later. | Add random jitter to TTLs, warm the cache before shifting traffic, replicate cache nodes, and cap concurrent database requests. |
| Hot key | One key gets more traffic than the node that owns it can serve. | A viral short link hashes to a single Redis shard. | Keep a copy in each app server's memory, or store copies under several keys and read one at random. See [[#Cache Sizing and Viral Links]]. |
| Stale fill | A slow reader refills the cache with an old value after a writer invalidated it. | The version 7 and version 8 race above. | Reject fills older than the stored version, or read the source of truth for operations that need the latest value. |

### Cache Eviction Policy

The cache holds a subset of the database. When space is limited, the eviction policy decides which entries to discard.

| Policy | What It Evicts | What It Favors |
| --- | --- | --- |
| **LRU** — Least Recently Used | The entry that went longest without an access. | Recently accessed data |
| **LFU** — Least Frequently Used | The entry with the lowest access count under the policy's counting rules. | Frequently accessed data |

Eviction manages capacity. Invalidation handles stale copies after a change, and expiration removes eligibility to serve an entry after its TTL.

## Forward Proxy & Reverse Proxy

A proxy forwards traffic on behalf of one side of a connection. Identify whose policy it enforces.

| Proxy | Whom It Represents | Request and Response Path |
| --- | --- | --- |
| Forward proxy | The client or a group of clients. It controls outbound access to origin servers. | Client → forward proxy → origin server. The origin replies to the proxy, which passes the response to the client. |
| Reverse proxy | The server or a pool of backend servers. It is the entry point for inbound requests. | Client → reverse proxy → backend. The backend replies to the proxy, which passes the response to the client. |

### Forward Proxy Uses

- The origin typically sees the proxy as its connection peer. A client organization can use the proxy to apply outbound access rules.
- A VPN typically tunnels network traffic. An application-level forward proxy handles the traffic sent to it under its proxy protocol.

### Reverse Proxy Uses

- **Load balancer.** Choose among backend servers behind a common endpoint. The client does not need to know which backend handled the request.
- **Cache static files.** Serve eligible files at the proxy so the application does less work.
- **Security.** Keep backend addresses behind the public entry point and apply filtering there.

### Reverse Proxy, Load Balancer, API Gateway, and Service Mesh

These four overlap, and one product such as NGINX or Envoy can play several of the roles. What differs is the job.

| Component | Where it sits | Main job | Examples |
| --- | --- | --- | --- |
| Reverse proxy | In front of one application | Terminate TLS, compress and cache responses, and hide backend addresses | NGINX, HAProxy |
| Load balancer | In front of a pool of identical instances | Spread connections or requests across healthy instances. Layer 4 sees addresses and ports, and layer 7 sees HTTP | AWS Network and Application Load Balancers, HAProxy |
| API gateway | At the edge, in front of many services | Route `/orders` and `/users` to different services, authenticate callers, enforce rate limits and quotas, and present one public API | Kong, Amazon API Gateway, Apigee |
| Service mesh | Beside every service instance, as a sidecar proxy | Carry service-to-service calls with mutual TLS, retries, timeouts, circuit breaking, and per-call metrics, all configured centrally | Istio with Envoy proxies, and Linkerd |

A typical path uses several of them. Public traffic reaches a load balancer, which forwards it to the API gateway. The gateway authenticates the caller and routes the request to a service, and calls between services pass through the mesh's sidecars. **Service discovery**, a registry such as Consul or Kubernetes' built-in DNS, tells each of them which instances are healthy right now. A gateway can also act as a **backend for frontend (BFF)**: a mobile gateway combines three service calls into one small response for a phone screen, while the web gateway returns more.

## Scale Cube

The **Scale Cube** describes three independent ways to scale an application. They can be combined in the same design.

| Axis | What Is Split | Routing and Example |
| --- | --- | --- |
| **X-axis — Replication** | Run multiple identical instances of the application. | A client connects to a load balancer, which distributes requests among application instances 1, 2, through N. Each instance can handle the same operations. |
| **Y-axis — Functional decomposition** | Split the application by responsibility. | For example, separate **Order Service**, **Customer Service**, and **Payment Service**. Route by operation or capability. |
| **Z-axis — Partitioning** | Divide the users or data handled by otherwise similar instances. | A router inspects the user ID and sends the request to the instance responsible for that subset. Three instances might own user ranges **a–h**, **i–p**, and **q–z**. |

- The X-axis is horizontal scaling by cloning. It can increase application capacity without changing service boundaries. A bottleneck in a shared database can still limit the replicas.
- Apply X-axis scaling within a service by putting identical order instances behind their own load balancer. Each service can be scaled according to its own traffic.
- The Z-axis differs from unrestricted balancing because the key determines which partition owns the request. For example, extract the user ID from a request containing it. Changing the partition mapping requires coordinating where the affected users' data and requests go.

## Idempotency

An **idempotent operation** has the same intended effect when performed multiple times as it does when performed once. Pressing the third-floor button several times still selects the same floor. A payment request that creates a charge on every call has a different outcome and needs protection against duplicate execution.

### Why Retries Need an Operation ID

- Network problems in a distributed system can hide the result from the client. The request may have been lost, the response may have been lost after the server performed the operation, or the operation may still be pending.
- **Idempotency keys** are unique identifiers for operations. The client generates one key per intended operation, often a **UUID** (universally unique identifier), and includes it in every retry of the same operation. A genuinely new operation gets a new key.
- If a checkout times out after the payment provider charges the card, the shopper has no receipt yet. Look up the original attempt or retry with its saved key to recover the result.

### PayPal Request Example

- To create a $100 order, save a UUID with the shopper's order attempt and send it as the provider's request ID. Reuse that ID if the response is lost. Generating a fresh UUID on each network attempt defeats deduplication.
- PayPal calls the header `PayPal-Request-Id` on supported endpoints. Other APIs use `Idempotency-Key`. Define what happens if a caller reuses a key with a different amount, such as rejecting it with a conflict.

### Server-Side Request Processing

1. Receive the request and extract the idempotency key from the header.
2. Look up the key. A cache can accelerate lookup. A durable unique record arbitrates concurrent attempts.
3. If the operation is already recorded, return the recorded result or current status. If it is new, execute the operation and store the result against the key.
4. Return a **payment ID** for success, an **error code** for failure, or a **pending** status if the outcome is still being resolved.

Concurrent requests with the same key can race. Claiming the key atomically, for example with a unique database constraint and an in-progress state, ensures that only one request starts the side effect. The durable payment record and the idempotency record need a recovery path if the server stops between performing the operation and recording the result.

### Retry Strategy

| Topic | Retry Policy |
| --- | --- |
| Payment failures | Network glitches, temporary service outages, and insufficient funds. A timeout makes the outcome uncertain. A confirmed business error such as insufficient funds needs a different response. |
| Immediate retry | Reuse the same key because the first request may already have executed. |
| Exponential backoff | Increase the delay between attempts. For example, use successively longer delays of 1, 2, 4, and 8 seconds, with jitter and a total deadline. |
| Maximum retries | Limit retries to prevent endless loops and avoid adding load to a struggling service. |
| Error handling and notification | Return the appropriate error to the merchant when the request can't succeed or the retry budget runs out. |
| Client-side controls | Make retry behavior configurable and monitor retry rates. Alert on a spike. |

### Key Lifespan

- Keep the key and outcome for at least the period when valid retries are expected. If clients can retry for 24 hours, retain keys for at least that long. Retaining every key indefinitely consumes storage and can affect database performance.
- Once the key has expired, the server may treat a submission with the same value as new. If the result is still uncertain after the retry window, reconcile with the original operation before submitting another payment.

## Bloom Filters

A **Bloom filter** is a compact, probabilistic data structure for checking membership in a set. It answers **definitely absent** or **possibly present**. A possible match can be confirmed in the backing store. A definite absence can skip that lookup.

### Library Example and Hash Functions

- Finding one title in an unorganized library requires searching book by book. Checking **96 books** takes **9.6 seconds at 10 books per second**. An exact hash table speeds up searches but needs space for the entries.
- A hash function maps input to a fixed-length output. Suppose a toy hash maps *Think Like Da Vinci* and *Creative Thinking* to hash `02`, *The War of Art* to `01`, and *Made to Stick* to `04`. Sharing a hash value does not establish equality.
- Useful properties include **determinism** (the same input gives the same output), **uniform distribution** (outputs spread across buckets to avoid clustering), and **collision resistance** (finding two inputs with the same hash is difficult for an appropriate cryptographic hash). Bloom filters need repeatable, well-distributed bit positions. Their small bit array can still map different items to the same bits.

### Insert and Look Up

1. Start with an array of `m` bits set to 0 and choose `k` hash functions that select array positions. Suppose there are three functions and eight bits.
2. **Insert.** Pass the item through all `k` hash functions and set the selected bits to 1. The eight-bit example changes `0 0 0 0 0 0 0 0` to `1 0 0 1 0 0 1 0`. Inserting again sets the same bits.
3. **Look up.** Use the same functions and check the selected bits. **Any 0** means the item is definitely absent from the set represented by the filter. **All 1s** means possibly present because other items may have set those bits.

| Item in the 13-Bit Example | Hash Positions | Effect or Result |
| --- | --- | --- |
| Banana | 6, 2, 9 | Inserting it turns on bits 2, 6, and 9. |
| Apple | 10, 9, 4 | Inserting it adds bits 4 and 10. Bit 9 was already 1. |
| Orange | 2, 7, 12 | Looking it up sees a 1 at bit 2, but 0s at 7 and 12. It is definitely absent. |
| Cherry | 4, 10, 6 | All three bits were set by banana and apple. The filter says possibly present, but storage contains only banana and apple. This is a **false positive**. |

- Looking up the inserted apple finds ones at 10, 9, and 4. A false positive occurs when the lookup for an uninserted item happens to find all the right bits on. A correctly maintained standard Bloom filter has **no false negatives for inserted items**.
- There is no simple deletion in the standard bit-array design. Clearing a bit for one item can clear evidence for another item that shares it. If an application relies on negative lookups to skip storage, it also needs to keep the filter current with all relevant inserts.

### Tuning Time, Space, and False Positives

| Technique | What Changes |
| --- | --- |
| Choose the right number of hash functions | Too few provide weak discrimination. Too many add computation and turn on more bits. For independent uniform positions, the approximate optimum is `k = ln(2) × m / n`, where `m` is the bit-array length and `n` the expected number of inserted items. |
| Increase the size of the bit array | More positions for the same number of items reduce crowding and false positives at the cost of more memory. As the filter fills beyond its design capacity, its false-positive rate rises. |
| Use more than one filter to cross-check | Check a possible match with a second filter. If both cover the same set, a definite absence in either rules it out. The gain depends on independent positions, filter sizes, and the extra memory and work allocated. |

- Lookup and insert each touch **O(k)** positions. For independent hashes the false-positive probability is approximately `(1 − exp(−kn/m))^k`. Ten bits per inserted item and seven hashes give about 0.8%. Inserting more distinct items into the same array raises the rate.

### Where a Negative Lookup Saves Work

| System | How the Filter Is Used |
| --- | --- |
| Apache Cassandra | Check an SSTable's Bloom filter for the requested key before reading the file. A definite absence skips the disk read. A possible match still needs a lookup. |
| Database lookup | If most requested keys are absent, a filter in front of a costly lookup can save I/O. Measure negative lookups and false positives that still reach storage. |
| Local URL reputation check | A client can rule out most addresses locally. A possible match requires confirmation against authoritative data before the client treats the address as unsafe. |
| Cache admission | Remember keys seen recently and admit a value to cache on a second request. Occasional false positives let a few one-off items through. |
| Bitcoin wallets | A historical example of lightweight blockchain synchronization. A filter identifies potentially relevant transactions so the wallet can request a subset instead of downloading everything. |
| Network routers | The defensive example places a fast membership check in the request path to screen some unwanted traffic before more expensive processing. |

### Interview Scenarios

| Scenario | Fast Check | Next Step on a Possible Match |
| --- | --- | --- |
| URL shortener | If reads for missing codes dominate, a filter that covers all visible mappings can skip expensive misses. A lagging filter must fall back to storage for an authoritative answer. | Look up the mapping. Writers enforce uniqueness at insertion. |
| Rate limiting | Check if a caller could belong to a set of repeat offenders or active quota keys. | Check the authoritative counter or rule before rejecting. |
| Cache system | Check whether the requested key could exist. | Read the cache or backing store as needed. A definite absence avoids an unnecessary lookup and can reduce load from repeated misses. |
| File deduplication | Hash a file and check whether that content hash may have been seen. | Confirm in the file index and, if required, compare content before treating the upload as a duplicate. |

## Approximate Counting and Top-K

A Bloom filter answers whether an item might be in a set. Analytics, trending, and abuse detection ask two related questions: **how many distinct items** appeared, and **how often each item** appeared. Exact answers need memory that grows with the number of distinct items. A **sketch** answers within a known error in a fixed amount of memory.

### Distinct Counts With HyperLogLog

Suppose a dashboard shows unique visitors per page per day for **one million pages**, and a popular page sees **100 million** distinct visitors. An exact set of 8-byte user IDs for that one page takes `100M × 8 B = 800 MB`. A **HyperLogLog** counter uses about **12 KB** however many visitors arrive, with a standard error of about **0.81%** in Redis's implementation. A true count of 1,000,000 typically reads within about ±8,000.

1. Hash each visitor ID to 64 bits. A returning visitor produces the same hash, so repeats cannot change the estimate.
2. Use the first 14 bits to choose one of **16,384** registers. In the remaining bits, count the leading zeros.
3. Each register keeps the longest run of zeros it has seen. A hash that begins with 20 zero bits turns up about once in 2²⁰ distinct values, so long runs indicate many distinct inputs.
4. Combine the registers with a harmonic mean, which limits the effect of one unusually long run, and scale the result into an estimate.

HyperLogLogs **merge** by taking the maximum of each register. Merge seven daily counters to get weekly unique visitors without storing a single ID. A HyperLogLog cannot remove an item, and estimating the overlap of two sets is much less accurate than estimating their union. Redis exposes `PFADD`, `PFCOUNT`, and `PFMERGE`.

### Frequencies With a Count-Min Sketch

Suppose a search service wants the hourly count for each of millions of distinct query strings. A **Count-Min Sketch** keeps `d` rows of `w` counters, with an independent hash function for each row.

| Operation | What happens |
| --- | --- |
| Add a query | Hash it once per row and increment one counter in each row. |
| Estimate its count | Read the same `d` counters and take the **minimum**. Collisions only add other queries' counts, so the estimate is never below the true count. |

With `w = ⌈e / ε⌉` and `d = ⌈ln(1 / δ)⌉`, an estimate exceeds the true count by at most `ε × N` with probability at least `1 − δ`, where `N` is the total of all counts. For `ε = 0.001` and `δ = 0.01`, the sketch needs `2,719 × 5 = 13,595` counters, about **54 KB** at 4 bytes each. With **10 million** queries in the hour, the overcount stays below **10,000** with 99% probability. That margin is small next to a query asked 500,000 times and meaningless for one asked 50 times. Use a sketch to find frequent items, not to count rare ones.

### Top-K and Heavy Hitters

Suppose posts mention **100,000 hashtags/s** and the product shows the **top 100** over the last five minutes.

| Approach | How it works | Trade-off |
| --- | --- | --- |
| Exact batch | Count by hashtag per window in Spark or MapReduce, then sort each window. | Exact, but the answer arrives only after the batch runs. |
| Partitioned stream | Partition events by hashtag across **20 workers**, about 5,000 increments/s each. Each worker sums one-minute buckets for the last five minutes and keeps a min-heap of its top 100. A merger combines 20 lists of 100. | Exact for the window, because each hashtag's whole count lives on one worker. A viral hashtag concentrates on one partition, so pre-aggregate on the producers for a second or two before sending. |
| Sketch and heap | Feed a Count-Min Sketch and keep a heap of the 100 hashtags with the highest estimates. Counter-based algorithms such as Space-Saving or Misra–Gries instead keep a fixed number of candidate counters. | Fixed memory for any number of distinct hashtags, with approximate counts. |

Merge local top-K lists only when each key's full count lives in one place. If events were partitioned by user instead, a hashtag in 150th place on every worker could have the highest total and still appear on no worker's list. A common design serves an approximate live ranking from the stream and replaces it when the exact batch result for that window arrives. See [[#Batch and Stream Processing]].

## Pub/Sub & Event-Driven Architectures

**Publish/subscribe** lets services exchange events asynchronously through topics. Producers can publish without knowing which consumers receive the events. Subscribers choose the streams they need and process messages independently.

| Term | Role |
| --- | --- |
| Publisher | Produces a message and publishes it to a topic. |
| Subscriber | Registers interest in one or more topics and consumes matching messages. |
| Topic | Named channel for a category of messages. It decouples where an event comes from and where it goes. |
| Message | The payload representing an update or event. |

### Retention and Asynchronous Delivery

- **Persistent storage.** A broker or associated store can retain messages even while a consumer is offline. A chat service pushes new messages to online users and keeps them for disconnected users to fetch later. Actual availability for replay depends on retention and the subscription or consumer position.
- **Asynchronous operation.** A publisher can continue after the broker accepts a message. It can receive an acknowledgment of publication without waiting for each subscriber to finish processing. This decouples the publisher from subscribers' processing latency and lets subscribers progress at different rates.
- **The last hop.** How an event finally reaches a browser or phone, by polling or over an open connection, is covered in [[#Real-Time Updates]].

### Topics, Fan-Out, and Filtering

- Email and fulfillment can each subscribe to every order event. A publisher and subscriber do not need a direct connection. A subscriber can attach to more than one topic, and one topic can deliver the same event to multiple independent subscriptions.
- **Multiple topics** organize streams by type, such as **Stock Prices** and **News Alerts**. Subscribers can choose one stream or combine several.
- **Content-based filtering** uses message attributes. A subscriber interested in one stock symbol can receive only price changes for that symbol from the price topic.

### Delivery, Duplicate Processing, and Message Order

| Topic | Design Implication |
| --- | --- |
| At-least-once delivery | The broker can redeliver when a consumer fails or an acknowledgment is missing. An event may therefore reach the same consumer more than once. |
| Idempotency | Suppose a lost acknowledgment causes event **M1** to arrive twice. Use a stable message ID and persist processed IDs or make the state change itself idempotent. A retry should preserve the outcome of the first successful processing. |
| Acknowledgment timing | Acknowledge after completing the durable work. A crash between completing it and acknowledging it is still possible. This is why the business operation must tolerate redelivery. |
| Message order | Suppose **M1** creates an order and **M2** cancels it. Check which ordering guarantee the broker provides. In a partitioned stream such as Kafka, events can be kept in order within one partition. Use the same key for events whose relative order matters. Multiple topics or partitions have no shared order by default. |

- Kafka implements publish/subscribe using partitioned logs. A durable log can let subscribers track their positions while retaining messages separately from individual consumers' processing progress.

### Consumer Groups, Replay, and Side Effects

A **work queue** distributes tasks among competing workers. A **retained log** stores ordered records in partitions. Each consumer group tracks its own offset (position) in each partition. For example, billing and analytics can independently read every order. Within the billing group, adding consumers improves parallelism only while partitions are available to assign.

```mermaid
flowchart TB
    O["Orders log, keyed by order ID"] --> B["Billing group: offset 120"]
    O --> A["Analytics group: offset 98"]
    B --> D["Ledger transaction"]
    A --> W["Warehouse"]
```

Suppose billing commits a ledger entry for event 121, then crashes before saving its offset. The replacement worker sees 121 again. Insert the event ID under a unique constraint **in the same transaction** as the ledger change, and advance the offset after success. If the offset moves first, a crash can skip the charge. For an external payment provider, use a stable provider key and reconcile ambiguous results. A broker's delivery guarantee alone cannot make an external charge happen exactly once.

Track the **age of the oldest unprocessed event** as well as the count. If arrivals are 500/s, workers process 600/s, and 30,000 events are waiting, the backlog drains at 100/s, requiring about five minutes under steady rates. A record that always fails can block a whole partition. After bounded retries, quarantine it with its ID and failure reason. Decide whether later events for that same order must wait. Replay after repair using the original ID.

### Choosing a Broker and a Delivery Guarantee

Kafka and a work queue such as SQS or RabbitMQ both move messages between services, but reading a message means different things in each.

| Question | Log-based broker, such as Kafka, Kinesis, or Pulsar | Work queue, such as SQS or RabbitMQ |
| --- | --- | --- |
| What a read does | Advances the consumer group's offset. The record stays until retention removes it. | Hides the message from other consumers. An acknowledgment deletes it. |
| Replay | Any group can rewind its offset and reprocess retained history, and a new consumer can start from the beginning. | An acknowledged message is gone. RabbitMQ streams add log-style replay. |
| Ordering | Within a partition. | No ordering guarantee in an SQS standard queue. SQS FIFO queues order within a message group. A RabbitMQ queue is ordered, but redeliveries and competing consumers can still process messages out of order. |
| Parallelism | At most one consumer per partition within a group. | Add consumers freely. Each message goes to one of them. |
| A message that keeps failing | Blocks its partition until it is retried successfully or moved aside. | Redelivery counts and a dead-letter queue handle each message on its own. |
| Fits | Event streams that several consumers read independently, replay, stream processing, and [[#Change Data Capture]]. | Task distribution such as sending an email or resizing an image, with retries per task. |

| Delivery guarantee | How a consumer gets it | What can go wrong |
| --- | --- | --- |
| At-most-once | Acknowledge or commit the offset **before** processing. | A crash after the commit loses the message. Acceptable for a metrics sample or a presence update that the next message replaces. |
| At-least-once | Process, **then** acknowledge. | A crash between the two redelivers the message. This is the usual default, so make handlers idempotent. |
| Effectively-once | At-least-once delivery plus a deduplicated or idempotent effect, so a repeat changes nothing. | This is what “exactly once” means in practice. The deduplication record and the effect must commit together. |

Kafka's **idempotent producer** tags each append with a producer ID and sequence number, so the broker drops a retried duplicate within a partition. **Transactions** let a job that reads from Kafka and writes to Kafka commit its output records and its input offsets atomically. A crash then neither loses nor double-counts records inside Kafka. Neither feature reaches outside Kafka: charging a card or sending an email still needs an idempotency key, as in the ledger example above. [Kafka message delivery semantics](https://kafka.apache.org/documentation/#semantics)

**What a Kafka acknowledgment promises.** Each partition has a leader and followers on other brokers. The followers that have caught up form the **in-sync replicas**. Suppose a topic has three replicas, the producer sets `acks=all`, and the topic sets `min.insync.replicas=2`. The leader acknowledges a record only after every in-sync replica has it, and at least two brokers must be in sync, so losing one broker loses no acknowledged record. If only the leader is still in sync, producers get errors instead of writes a single failure could erase. With `acks=1` the leader acknowledges on its own, and a leader that fails before a follower copies the record loses it. An acknowledgment means the record is in those brokers' memory, not necessarily flushed to disk: Kafka relies on copies in separate failure domains rather than an fsync per record. Keep `unclean.leader.election.enable=false`, so a replica that fell behind cannot become leader and discard acknowledged records.

## Monolith Vs Microservices

A small shop may fit in one deployment. If catalog traffic grows much faster than checkout traffic, splitting out search can let it scale independently. User count alone cannot tell you when to split.

### Evolution of Architecture

| Architecture | Structure | Consequence |
| --- | --- | --- |
| Tightly coupled monolith | UI, logic, and data access are interwoven in one application. | A small fix can affect several parts of the application. A payment bug that crashes the application's only process can also take down the UI. |
| Multi-tier layers | **Presentation** handles the UI, **logic** holds business rules, and **data** handles storage. | Clearer responsibilities improve organization. The example remains a centralized application with a shared lifecycle. |
| Microservices | **Auth**, **Payment**, **Order**, and **User** are separate services. Each service owns a database. | Services can be changed, deployed, and scaled independently. In the payment-fix example, the payment change can deploy while auth, user, and UI code keep running. |

A monolith can have well-defined internal modules. The distinction is the deployment and operational boundary. Additional instances can scale a whole monolith, and independently deployed services can scale selected capabilities.

### Service Communication

| Restaurant Service | Responsibility |
| --- | --- |
| Product Service | Product catalog, inventory, and pricing |
| Payment Service | Transaction processing and billing |
| Shipping Service | Delivery, shipment tracking, and logistics |

- Use **HTTP/REST APIs** for synchronous calls when the caller needs a response to continue. Use **message queues** to support asynchronous processing. These services remain self-contained and own their data.
- A synchronous service call crosses a network boundary and can add latency or fail independently. An asynchronous handoff can absorb bursts and decouple timing, while adding message delivery and consistency concerns.

### Benefits and Failure Isolation

| Benefit | Effect |
| --- | --- |
| Independent scaling | Allocate resources to the services that need them. |
| Faster deployment | Release individual updates without waiting for an application-wide deployment. |
| Better reliability | Unaffected capabilities can continue when a service fails, provided their dependencies allow it. |
| Team independence | Teams can work on different services in parallel. |
| Technology flexibility | Select a stack appropriate to each service's requirements. |
| Easier local debugging | Isolate and fix issues within a service. Finding the root cause of a cross-service failure still requires tracing across boundaries. |

- Suppose a payment module crashes the restaurant application's only process. Users lose reservations, menu viewing, and login. The microservices version isolates the payment outage, with reservations, menu viewing, auth, and inventory still working.
- **Cascading failures** can defeat isolation. The example chain is **Payment Service failing → Order Service degraded → Notification Service failing → User Service timing out**. Trace across services to locate the original failure. Circuit breakers and fallbacks can stop a failed dependency from causing repeated waits and knocking out unrelated work.
- **Service count creates overhead.** Hundreds or thousands of services require monitoring, logging, and distributed debugging. Each service needs deployment, tests, and maintenance.

### Tooling

| Tooling | Operational Role |
| --- | --- |
| Docker | Packages a service and its dependencies in a lightweight container. Services are isolated, containers can start in seconds rather than minutes, and deployment stays portable across development, staging, and production. |
| Kubernetes | Orchestrates containers and manages deployments and scaling. It can scale based on demand, restart failed containers, and balance traffic across instances. |
| Message brokers | Kafka and RabbitMQ illustrate indirect asynchronous communication. Brokers decouple services, buffer traffic spikes, and support delivery guarantees according to their configuration and acknowledgment rules. |
| CI/CD pipelines | Test before deploying, support rollback when a release causes issues, and allow teams to deploy services independently. |

### Local Restaurant and National Chain

| | Local Restaurant | National Chain |
| --- | --- | --- |
| Scale and requirements | **1 location**, **about 1,000 users**, low traffic, simple business logic. | **50 locations**, **around 1 million or more users**, high traffic spikes, complex business logic. |
| Features | View available tables, make reservations, send confirmation emails, check the menu and hours. | Multi-location reservations, kitchen inventory tracking, customer loyalty programs, online ordering, real-time table updates, and marketing campaigns. |
| Technical setup or requirements | Single codebase, one database, one server deployment, low infrastructure cost. | Independent team deployments, selective scaling by feature, high availability per service, and isolated failure domains. |
| Architecture proposed | One monolithic application, selected for simplicity, cost, and maintenance. | Separate **Reservation**, **Ordering**, **Inventory**, and **Loyalty** services. Scale and deploy them according to the needs of each capability. |

Use the workload and operational requirements to justify the architecture. More services buy independent scaling and releases when the workload needs them. They also add network communication, service boundaries, and operational work.

# Module 4 — Protecting Servers From Clients

## The Death Spiral

A healthy server can become overloaded by ordinary users or by other services calling it. Once slow calls trigger retries, the callers themselves become a major source of new demand.

### How a Healthy Service Becomes Overloaded

- Suppose a web service normally completes requests well within its clients' timeouts, with enough idle capacity for short bursts.
- **Black Friday** and a **flash sale** can bring a crowd at once. A **viral post** can cause a sudden, unplanned rise in demand. A **retry bug** can generate excess requests from the software itself.
- When too many requests arrive together, processing resources run out. Some calls slow down, time out, or fail. If the service keeps accepting work beyond what it can process, the service can go from **healthy** to **overloaded**, then **failing**, and finally **complete failure**.

### Retry Storm and Cascading Failure

1. **Start with ordinary traffic.** Services A, B, and C call the same downstream service. Suppose the callers send a total of **100 requests**.
2. **Some requests fail or time out.** Each caller may respond by retrying. What looks like a reasonable recovery for one caller adds more work when all three do it together.
3. **Retries join new traffic.** If 30 of the original 100 calls are retried once, the server receives **130 attempts**. The server has to handle new calls and repeat attempts at the same time.
4. Each timed-out attempt can trigger another retry while the original work is still running. Even healthy callers now spend most of their capacity waiting.
5. **The failure cascades.** Callers that need the overloaded service can become slow or fail themselves. The pattern can persist after the initial spike subsides if repeated attempts keep the server busy.

The result is a positive feedback loop.

```mermaid
flowchart LR
    T["More attempts"] --> Q["Longer queues, slower replies"]
    Q --> O["Callers time out"]
    O --> R["Callers retry"]
    R --> T
```

Stopping all incoming work abandons the service's purpose. Waiting for demand to fall leaves the service exposed to the loop.

**Deadlines and retry budgets.** Suppose checkout has 300 ms left from the caller's deadline. A payment attempt with a 500 ms timeout can keep consuming resources after the shopper has given up. Propagate the remaining deadline, reserve time for returning a response, and cancel abandoned work where possible. If three nested services each try three times including the initial attempt, one user request can create up to **27 calls** to the deepest dependency. Put bounded retries at the layer that knows whether the operation is safe, honor retry hints, and randomize delays. [Google SRE on cascading failures](https://sre.google/sre-book/addressing-cascading-failures/)

### Three Layers of Protection

| Layer | Job | How It Breaks the Loop |
| --- | --- | --- |
| **Autoscaling — Capacity** | Add capacity automatically when demand rises and remove it when demand falls. | More ready capacity can prevent saturation and the overload timeouts that would trigger retries. |
| **Load shedding — Triage** | Intentionally drop selected requests when the service cannot safely process all incoming work. | Keeps part of the traffic flowing and buys time for capacity to arrive. |
| **Rate limiting — Fairness** | Give each client an allowance and throttle calls above it. | Stops one noisy caller from consuming the resources needed by other clients. |

## Autoscaling

Autoscaling adjusts capacity in response to demand. For example, new checkout instances can spread a surge across more workers. During startup the old fleet still carries the load. If the bottleneck is a saturated database, adding application instances may only create more waiting connections.

### Manual Vs Automatic Scaling

| Approach | Work Involved | Consequences |
| --- | --- | --- |
| Manual | A person monitors the fleet, logs in, spins up servers, and waits for them to be ready. | Operationally expensive. Infrequent changes leave the fleet exposed to overload. Keeping spare servers running all the time costs money. |
| Automatic | A policy adds and removes resources as demand changes, without a person handling each change. | Better availability, lower idle-capacity cost, and fewer overnight scaling pages. |

Adding instances is **scale-out**. Removing them is **scale-in**. Keeping these decisions automatic allows a service to support busy periods and release spare capacity after traffic falls.

### When to Scale

| Policy | Trigger | Example |
| --- | --- | --- |
| **Metric-based scaling — Reactive** | A measured signal crosses a threshold. | Scale out when CPU rises above **80%** and scale in when CPU drops below **40%**. The separation between thresholds leaves room for ordinary variation. |
| **Schedule-based scaling — Proactive** | Set target capacity for known times or events. | Set **10 servers at 8 a.m.**, **3 at 10 p.m.**, and **20 on Black Friday**. |
| **Predictive scaling — ML-powered** | Forecast demand or utilization and scale before the expected increase. | Use historical demand to start extra instances before a recurring lunchtime rush. Keep reactive scaling for forecast errors. |

The three policies can work together. A schedule covers known demand patterns. Predictions can bring capacity online ahead of expected changes. Metrics catch departures from both the schedule and the forecast.

### What Can Scale

| Resource | Signal or Reason | Adjustment |
| --- | --- | --- |
| Servers | Incoming traffic or utilization rises or falls. | Add or remove serving instances. |
| Consumer instances | Messages are piling up in a queue. | Add consumers so more messages can be processed in parallel. Remove unneeded consumers as the backlog subsides. |
| Partitions | The workload needs more or less parallelism. | Split or merge partitions where the system supports it. More partitions provide more opportunities to process in parallel. |

Scale the resource that constrains throughput. Extra consumers can only help to the extent that the queue, its partitions, and downstream dependencies let them work concurrently.

### Database Connections Limit Scale-Out

Each app instance keeps a pool of open database connections, because opening one costs a TCP and TLS handshake plus authentication. PostgreSQL also starts a server process for every connection, and throughput falls once far more queries run at once than the machine has cores. Suppose 50 instances each keep a pool of 20 connections. The database holds 1,000 connections. Autoscaling to 100 instances doubles that, though the work arriving has not changed.

Size the need with Little's law from [[#Back-of-the-Envelope Estimates]]. At 5,000 queries/s and 4 ms per query, about `5,000 × 0.004 = 20` connections are busy on average. Put a pooler such as **PgBouncer** between the instances and the database. In **transaction mode** it lends a database connection to a client only for the length of one transaction, so thousands of client connections share a few dozen database connections. Session state then needs care: `SET`, session-level advisory locks, and `LISTEN` do not work in this mode, because consecutive transactions from one client can run on different database connections. [PgBouncer features](https://www.pgbouncer.org/features.html)

### The Autoscaling Pipeline

The control loop is **web service → monitoring → rule checker → message queue → provisioning → web service**. A **rules database** feeds the rule checker.

1. **Web service.** Serves traffic and emits metrics about load or utilization.
2. **Monitoring.** Collects the measurements and makes them available for checks.
3. **Rules database and rule checker.** The database holds scaling rules. The checker compares observations with those rules and creates a task when a rule fires.
4. **Message queue.** Carries the scaling task to provisioning. Evaluation can keep running while provisioning works at its own pace, and queued tasks can survive a temporary interruption if the queue is durable.
5. **Provisioning.** Carries out scale-out or scale-in. The changed fleet emits fresh metrics, closing the loop.

### Scaling the Rule Checker

Thousands of rules can overwhelm one checker. Adding workers requires a way to make sure that a rule is evaluated without duplicate actions or missed checks.

| Approach | How Rules Are Assigned | What to Account For |
| --- | --- | --- |
| **Leader election** | Elect a coordinator and distribute rules among workers such as **W-1**, **W-2**, and **W-3**. Consistent hashing helps minimize reassignment when workers join or leave. | The group needs to elect a replacement when the leader fails and make sure each worker knows which rules it owns. |
| **Distributed locks** | Workers try to lock a rule before checking it. If the rule is already claimed, move on. | The lock must expire or be released so another worker can take over after a failure. Coordination happens at the individual rule. |

Avoid running the same scaling action twice if a task is delivered again. A provisioning action that reconciles toward a recorded target is easier to retry than an unconditional instruction to add another server.

### How Long Scale-Out Takes

| Stage | Example Duration | What Happens |
| --- | --- | --- |
| Monitoring | **About 30 seconds** | Collect the readings that expose the rise in demand. |
| Detection | **About 15 seconds** | Evaluate the trigger and decide to scale. |
| Provisioning | **2–5 minutes** | Allocate and start the new capacity. |
| Deployment | **1–3 minutes** | Deploy and start the service on it so that capacity can serve traffic. |

Suppose detection, provisioning, and warm-up take **5–10 minutes** in total. During that interval the original fleet still handles the traffic. A sufficiently sharp increase can overwhelm it before the new servers are ready. That lag is the reason for the next layer.

## Load Shedding

Load shedding is the service's emergency valve. It intentionally drops selected work while overloaded so the remaining requests still have a chance to complete. This protects the service during the gap between a traffic spike and the arrival of new capacity.

### The 300 Requests per Second Example

| Incoming Load | Capacity | With No Shedding | With Shedding |
| --- | --- | --- | --- |
| **600 requests/s** | **300 requests/s** | Unbounded waiting can exhaust memory and crash the process, temporarily dropping completions to zero. | The server accepts **300 requests/s** and drops **300 requests/s**, preserving useful work. |

- **Determine capacity first.** Increase traffic under a load test. If latency starts climbing rapidly at 300 requests/s, set an admission threshold that leaves enough capacity for in-flight work.
- **Measure completed work.** As incoming load rises above capacity, long queues can drive useful throughput down. Rejecting excess arrivals keeps admitted work near the sustainable rate and avoids spending time on expired requests.
- Base the cutoff on a load test that represents the actual request mix. The amount of useful work a service can do depends on what the calls cost.

### Backpressure

A server writing to a slow database can reduce its intake and signal the producer to slow down. Propagating that signal upstream is **backpressure**. It bounds the work that can accumulate while the database catches up.

| Example | How It Applies Backpressure |
| --- | --- |
| **Consumer prefetch** | With **prefetch = 3**, the consumer receives **M1, M2, and M3** and the broker holds **M4, M5, and M6**. The next delivery can happen as outstanding messages are acknowledged and free up slots. |
| **TCP flow control** | The receiver advertises how much data it can accept. Suppose it advertises a **4 KB** receive window. An overwhelmed receiver can advertise **window = 0**, asking the sender to wait for room. |

Backpressure regulates how fast work is sent. Shedding discards work when the service cannot safely admit it. A queue or an upstream caller can respond to backpressure, while a service still needs a way to handle pressure from callers that keep sending.

### Which Requests to Shed

| Criterion | Example | Admission Decision |
| --- | --- | --- |
| **Priority** | Reserve a small amount of capacity for health probes and protect interactive requests ahead of background work. | Keep probes cheap enough to run during overload so routing can use their results. |
| **Cost** | Suppose a **cache read takes 1 ms**. An **analytics query takes 10,000 ms**. | Dropping or postponing expensive optional work can free substantially more capacity than rejecting a cheap read. |
| **Time already spent waiting** | Suppose one request **just arrived**, and three others have been waiting **2 s**, **15 s**, and **30 s**. The last is already timed out. | A **last-in, first-out** policy can serve fresh requests that still have time to finish during overload. Under **first-in, first-out**, stale work can sit ahead of fresh requests. Check deadlines to avoid spending capacity on work whose caller already gave up. |

Priority rules should preserve operations the service depends on to recover. For example, shedding health checks can cause a load balancer to remove instances and reduce the fleet's available capacity further. LIFO is an overload tactic for work with deadlines. When a workload requires ordered completion, the queue policy needs to preserve that requirement.

### Autoscale Before You Shed

A service might begin scaling at **70% CPU** and shedding at **90% CPU**. The gap is a **buffer zone**. Scaling starts while the existing fleet still has headroom. If utilization keeps climbing before new instances are ready, shedding protects the fleet at the higher threshold. When those instances join, more work can be admitted within safe limits. [[#Why Latency Rises Before a Server Is Full]] shows why 90% busy is already slow.

## Rate Limiting

A **rate limit** caps how many operations a caller may make in a period, such as 100 requests per minute. Rate limiting enforces that quota **per client**, so a noisy neighbor cannot take more than its share. Across multiple servers, each instance needs a consistent way to count the client's consumption.

### The Noisy Neighbor Problem

- **Client A sends 1 request/s** while **Client B sends 20 requests/s**. Suppose the service has capacity for **10 requests/s**. A general load shedder can drop work from **both** clients when B floods the service, even though A is making only one call per second.
- The rate limiter checks each client's allowance separately. A's **1 request/s** passes untouched. Set a quota of **10 requests/s** for B, so **10 of B's 20** are rejected each second. This is the per-client admission decision. Total admitted load can still exceed fleet capacity, which is why load shedding remains a separate layer.

### What the Limit Applies To

- **Per caller.** Key the counter by user, account, API key, or client IP, so one caller cannot spend everyone else's budget. A limit on a tenant or a region needs a key that names that scope.
- **Per operation.** Give expensive or sensitive endpoints their own budgets, such as **1,000/s for `/search`**, **100/s for `/checkout`**, and a few attempts per minute for login.
- **Globally.** Cap total work as well as each caller's share. Many well-behaved clients can together exceed what the database can handle.

One request can be checked against several limits at once, such as 500 requests/s for client A and 1,000 requests/s for all search traffic.

### Choosing an Algorithm

| Algorithm | State per key | Bursts | Accuracy | Fits |
| --- | --- | --- | --- | --- |
| Fixed window | One counter per window | Up to twice the limit across a window boundary | Exact inside a window, loose across boundaries | Simple quotas, such as 10,000 calls per day |
| Sliding window log | One timestamp per accepted request | None beyond the limit | Exact | Low limits where precision matters, such as five login attempts per 15 minutes |
| Sliding window counter | Two counters | A small error when the previous window's traffic was uneven | Close approximation | General API limits at high volume |
| Token bucket | A token count and the last refill time | Up to the bucket's capacity, then the refill rate | Exact for its rule | APIs that should allow short bursts. The usual default |
| Leaky bucket | A queue of waiting requests | Absorbed by the queue and released at a steady rate | Exact output rate | Feeding a downstream that needs a smooth rate, such as a payment provider |

### Fixed and Sliding Windows

A **fixed window** assigns each request to a preset interval. Suppose the limit is 10 per minute. A request at `12:01:45` belongs to the `12:01:00–12:02:00` window. If that window's counter already reads 10, the request is rejected, and the counter starts over at `12:02:00`. A client can send 10 requests at `12:01:59` and 10 more at `12:02:00`, so 20 arrive within about a second.

A **sliding window log** stores the time of each accepted request and counts those in the last minute. In Redis, keep the times in a sorted set: remove entries older than 60 seconds, count the rest, and add the new request if the count is below the limit. It is exact, and its memory grows with the limit.

A **sliding window counter** keeps only this window's count and the previous window's, and weights the previous count by how much of that window still overlaps the last 60 seconds.

```text
estimate = current_count + previous_count × (1 − elapsed_in_current_window ÷ window_length)
```

At `12:01:15`, a quarter of the current minute has passed. With 4 requests so far this minute and 8 in the previous one, the estimate is `4 + 8 × 0.75 = 10`, so a limit of 10 rejects the next request. The estimate assumes the previous minute's requests were spread evenly.

### Token Bucket

A bucket holds up to a maximum number of tokens and refills at a fixed rate. Each accepted request takes a token, or several for an expensive request. When too few tokens remain, the limiter rejects or delays the request. Tokens accumulate during quiet periods, so a burst can spend them at once. **The capacity sets the burst size, and the refill rate sets the long-run rate.**

Store four values per key: the tokens, the capacity, the refill rate, and the last refill time. Refill lazily when a request arrives, instead of on a timer.

```text
elapsedSeconds = (now - lastRefill) / 1000
tokens = min(maxTokens, tokens + elapsedSeconds * refillRate)
lastRefill = now
if tokens < cost: return false
tokens = tokens - cost
return true
```

**Worked example.** A 10-token bucket refills at **10 tokens/s** and starts full. A burst of six leaves **4**. After **200 ms**, refill adds **2**, and five requests leave **1**. One second later the bucket is back at its cap of **10**. Requests that keep arriving faster than the refill rate run the bucket down and receive `429` once the burst budget is spent.

Make the whole **refill → check → decrement** sequence atomic. Two requests that both read one remaining token would otherwise both pass.

### Leaky Bucket

- A gateway puts incoming requests in a queue and releases them at a configured rate. A brief burst waits in the queue.
- If arrivals outpace the drain rate, the queue grows. When the finite queue is full, further arrivals overflow and are rejected.
- Use a token bucket when the downstream service can handle bounded bursts. Use a leaky bucket when the downstream needs a steady flow and callers can tolerate the queueing delay.

### Count Per Client

1. Identify the client when a request arrives, from the verified token, the API key, or the IP address. For a fixed window, the counter's key combines the **client ID and the window**, such as `rl:B:12:01`.
2. Look up the client's current count. For example, Redis might hold **A = 1**, **B = 10**, and **C = 7** for the same window.
3. Check and increment the count atomically if it is below the quota. With a limit of 10 per window, A and C each have room for another request.
4. When the quota is exhausted, reject with **HTTP 429 Too Many Requests**. B's next request receives 429.

The check and the increment must happen together, or two simultaneous requests can both see the last free slot. In Redis, `INCR` returns the new count atomically, and an expiry on the key removes old windows. A token bucket needs several steps per request, so run them as one Lua script on the Redis node that owns the key.

### Why Dividing a Quota Across Servers Fails

Suppose Client A sends requests through a load balancer to **Server 1** and **Server 2**. A's global quota is **10 requests/s**. Dividing by two gives **5 requests/s per server**, which only works as intended if this client's traffic is distributed evenly.

| | Server 1 | Server 2 | Total |
| --- | --- | --- | --- |
| Local allowance | 5 | 5 | 10 |
| Requests received | 8 | 2 | 10 |
| Requests admitted under local limits | 5 | 2 | 7 |
| Requests rejected | 3 | 0 | 3 |

Client A sent exactly its global allowance but lost three requests, because Server 2's unused allowance could not be used by Server 1. Giving each server the full quota of 10 fails the other way and admits up to 20. A shared or synchronized view of the counter lets the servers spend one global budget.

### Sharing the Count Across Servers

| Design | How it works | Trade-off |
| --- | --- | --- |
| **Centralized store** | Every server updates the client's counter or bucket in Redis atomically. Shard the keys, for example clients **A–F**, **G–N**, and **O–Z**, so each client's counter always lives on one node. | One authority per key enforces the exact limit. Each decision adds a round trip, and the store's capacity and availability now gate admission. |
| **Gossip** | Servers count locally and periodically share their counts. Server 1 reports **8** and Server 2 reports **2**, so both learn the total is **10** and reject the next request. Send **snapshots**, not increments: if the message at `t=1` is lost, the snapshot at `t=2` carries the current total and corrects it. | No remote call on the request path. Propagation delay lets a burst overshoot the limit briefly. |
| **Full mesh** | Every server sends its counts to every other server. | Simple for a few servers. Messages grow with the square of the server count. |
| **Elected leader** | Servers report to a leader elected through ZooKeeper or etcd, which computes the global totals and broadcasts them. | Leader capacity, stale reports, and elections affect accuracy and availability. |
| **Sticky routing** | The load balancer always sends a client to the same server, which counts locally. | No coordination. A heavy client creates a hotspot, and adding or losing servers remaps clients and resets their counts. |

Most designs start with the centralized store and accept the round trip, about a millisecond inside one data center. If an approximate limit is enough, each server can take a batch of tokens from the store and spend them locally, trading a little accuracy for far fewer calls.

### How a Client Should Handle HTTP 429

| Strategy | Example | Why It Helps |
| --- | --- | --- |
| **Honor `Retry-After`** | A `429` with `Retry-After: 30` means wait 30 seconds before trying again. | The server knows when capacity returns. Retrying sooner only adds rejected requests. |
| **Exponential backoff with jitter** | Without a hint, wait approximately **1 s**, **2 s**, **4 s**, and **8 s** before successive attempts. Add a random offset. | Backoff reduces retry pressure. Jitter prevents many callers with identical retry policies from retrying at the same instant. |
| **Fall back gracefully** | Use **cached data**, **queue the work for later**, or **degrade** to a smaller set of features. | The caller can keep doing useful work without depending on an immediate new request to the overloaded service. |
| **Batch requests** | Replace ten separate calls such as `GET /item/1` through `GET /item/10` with one batch request, for example `GET /items?ids=1..10`. | Reduces request count and repeated per-request overhead when the endpoint supports batching. |

Retry automatically only operations that are safe to repeat, as in [[#Idempotency]].

## Putting It All Together — A Layered Defense

A rate limiter enforces fairness at admission. A load shedder rejects excess work quickly enough to preserve service for the rest. Autoscaling runs a separate feedback loop that changes how much work the fleet can admit.

```mermaid
flowchart TB
    C["Clients"] --> RL["Rate limiter: per-client quotas"]
    RL -->|Over quota: 429| C
    RL --> LS["Load shedder: protects capacity"]
    LS -->|Overloaded: 503| C
    LS --> S["Service instances"]
    S -->|CPU and queue metrics| AS["Autoscaler"]
    AS -->|Add or remove instances| S
```

### Three Traffic Scenarios

| Scenario | Rate Limiter | Autoscaler | Load Shedder | Outcome |
| --- | --- | --- | --- | --- |
| **Normal operation** | Active and letting requests within quota pass. | Idle because the current fleet has enough capacity. | Idle because admitted requests fit. | The server handles traffic normally. |
| **Rogue client** | Blocks the noisy caller's excess at the gate. Other callers pass. | Stays idle. | Stays idle. | The client's excess traffic is contained before it reaches the server. |
| **Broad traffic spike** | Remains active, but aggregate demand across many clients still grows. | Starts adding capacity as the earlier threshold is crossed. | Activates at the higher threshold if the fleet remains overloaded while scaling runs. | The layers work together to preserve useful throughput through the spike. |

### Tune the Layers Together

1. **Trigger autoscaling before load shedding.** Suppose the thresholds are **65% CPU** for autoscaling and **82% CPU** for shedding. At **77–78% CPU**, the autoscaler is active and the shedder is still below its trigger. Scaling is the more graceful action. Shedding is disruptive to individual requests, so reserve it for pressure the fleet cannot safely absorb.
2. **Set rate limits that reflect realistic usage.** A limit that is too strict blocks legitimate clients. A limit that is too loose gives little protection against abusive traffic.
3. **Shed intelligently.** Preserve work according to its operational and business value. The example ranks the following traffic classes from highest to lowest priority.

| Priority | Request Class | Treatment |
| --- | --- | --- |
| 1 | **Health checks** | Reserve capacity to run the probe. Its result must reflect whether the instance can serve the traffic it checks. |
| 2 | **Human requests** | Keep the service usable for people. |
| 3 | **Paid or SLA-backed traffic** | Honor service commitments. |
| 4 | **Free tier** | Best effort. |
| 5 | **Bots and scrapers** | Drop first. |

### Circuit Breakers

The previous layers protect a server against incoming work. A **circuit breaker** protects the caller when its downstream server is failing.

| State | What Happens |
| --- | --- |
| **Closed** | The downstream server is healthy and the breaker passes requests. |
| **Open** | The downstream server is failing. The breaker stops calls from reaching it, so the caller avoids repeated waits and the downstream has a chance to recover. |
| **Half-open** | The cooldown has elapsed. The breaker lets a limited number of probe calls through. If they succeed, it closes. If one fails, it opens again for another cooldown. |

```mermaid
flowchart TB
    C["Closed: forward calls"] -->|Failure threshold| O["Open: reject quickly"]
    O -->|Cooldown elapsed| H["Half-open: limit probes"]
    H -->|Probes succeed| C
    H -->|Probe fails| O
```

Viewed from either side of the same dependency, a service can limit and shed its own incoming traffic while opening a circuit on calls to an unhealthy dependency.

### Explaining the Design in an Interview

- Describe the **trade-offs**. Autoscaling adds capacity but takes time. Shedding protects throughput by accepting some failed requests. Rate limiting improves fairness but depends on the quota and the accuracy of distributed counters.
- Explain **how the layers interact**. Describe what runs during normal traffic, what catches one noisy caller, and what happens when many well-behaved clients raise demand together. Explain why a lower scaling threshold leaves room before shedding starts.
- Give **implementation details**. Describe what gets measured, how rules are distributed across autoscaler workers using approaches such as consistent hashing, how the rate limiter counts a client across servers, which requests are shed first, and how callers back off when told to slow down.

# Module 5 — Data Layer & Storage

## Choosing a Data Model

Write down the queries first. For a shop, “fetch order by ID,” “list my orders newest first,” and “reserve the last item” call for different keys and guarantees. A store that performs one well may need an index, projection, or transaction to support the others.

| Model | Natural access path | Cost to check |
| --- | --- | --- |
| Relational | Order header and line items joined by order ID. A foreign key links each line to its order. | Multi-row constraints and transactions are convenient. A missing or poorly ordered index makes a growing list expensive. |
| Document | Load one catalog product with its variable attributes as a unit. | Repeated copies of a seller's address can diverge. Unbounded arrays such as all product reviews eventually outgrow a single document. |
| Key-value or wide-column | Fetch a cart by user ID, or read a conversation partition in sequence order. | A query by a different key needs a maintained index, a second table, or a scan. One busy partition can set the throughput limit. |
| Object plus metadata | Store a photo under an object key and keep owner, permissions, and processing state in a database. | Plan for an upload that succeeds before the metadata commit. Reconcile or expire abandoned objects. |
| Search index | Map terms to matching product IDs using an **inverted index**. Intersect lists for multiple terms and rank candidates. | Update the index asynchronously and recheck authoritative price or permissions before acting on a result. |

**Normalization** stores a fact once, such as the current product name in the catalog. **Denormalization** copies it to accelerate a query and introduces maintenance work. A line item's price **at purchase** is a different fact from today's catalog price. Store it on the order so a later price change cannot rewrite the receipt.

**Transactions and analytics.** Checkout reads and writes a few rows by key, thousands of times a second. That is **OLTP**, online transaction processing. A quarterly report scans a year of orders but needs only `region`, `order_date`, and `total`. That is **OLAP**, online analytical processing. A **row store** such as PostgreSQL keeps each order's columns together, so fetching one order reads one page. A **columnar store** such as BigQuery, Snowflake, Redshift, or ClickHouse keeps each column together and compresses runs of similar values. Suppose 100 million orders have 40 columns of about 10 bytes each. A row scan reads about `100M × 40 × 10 B = 40 GB`, while reading three columns touches about 3 GB before compression. Copy data into the warehouse with batch ETL or [[#Change Data Capture]], and keep heavy reports off the checkout database.

## Transactions and Concurrent Writes

Two shoppers each see one unit in stock. If both read `1`, approve a purchase, and then write `0`, the database can end at zero with two confirmed orders. State the invariant first: **confirmed reservations for a SKU can never exceed the units supplied**.

```sql
UPDATE inventory
SET available = available - 1
WHERE sku = :sku AND available >= 1
RETURNING sku;
```

In PostgreSQL at Read Committed, the first updater locks the matching row. A competing updater waits and rechecks the predicate against the committed version. For the last unit, only one update returns a row. In the same transaction, insert the reservation if the update succeeded and then commit. Give each purchase attempt a unique request ID and save its outcome so retries can return the original reservation. Roll back the stock change if reservation creation fails. [PostgreSQL transaction isolation](https://www.postgresql.org/docs/current/transaction-iso.html#XACT-READ-COMMITTED)

```mermaid
sequenceDiagram
    participant A as Buyer A
    participant D as Inventory database
    participant B as Buyer B
    A->>D: Reserve SKU with one unit left
    B->>D: Reserve the same SKU
    D-->>A: Commit reservation and report success
    D-->>B: Recheck available units and report sold out
```

**ACID** describes four properties of a transaction. **Atomicity** makes the reservation and decrement succeed or roll back together. **Consistency** depends on the constraints and logic that preserve business invariants. **Isolation** controls the effects concurrent transactions can observe. **Durability** determines which failures an acknowledged commit survives. Replication consistency is a separate question about which committed version a reader can see.

| Concurrency problem | Example | Control |
| --- | --- | --- |
| Dirty read | A report reads a $500 debit that its transfer later rolls back. The report shows money that never moved. | Any isolation level above Read Uncommitted shows only committed data. |
| Non-repeatable read | Checkout reads a price of $20. Another transaction commits $18, and checkout reads $18 when it looks again. | Repeatable Read or snapshot isolation keeps one snapshot for the whole transaction. |
| Read skew (inconsistent read) | A report reads an account and then its transfers while another transaction commits between queries. | A snapshot for the transaction gives both queries the same committed view. Read Committed can give each statement a newer snapshot. |
| Phantom | A transaction counts the bookings for room 4 between 10:00 and 11:00. Another transaction inserts one in that range and commits. A repeated count, or a decision based on the first count, no longer matches the data. | A snapshot keeps a repeated count stable. A decision based on the absence of rows needs serializable isolation or a constraint, as in the booking example below. |
| Lost update | Two editors both start from document version 7. Saving the second draft overwrites the first. | Use **optimistic concurrency control**. Update only where version = 7 and increment it on success. On zero matches, reload and merge or report conflict. |
| Write skew | Two on-call doctors each observe that the other is available and update different rows to go off call. | Enforce the shared invariant through an explicitly locked common row or use **serializable** transactions and retry serialization failures from the start. |

**Isolation levels** decide which of these problems the database prevents for you. Most databases implement them with **MVCC**, multi-version concurrency control. A writer creates a new version of a row, and each reader sees the versions committed as of its snapshot, so readers and writers do not block each other. Two writers to the same row still conflict.

| Isolation level | Prevents | Still allows | Default in |
| --- | --- | --- | --- |
| Read Uncommitted | Almost nothing. A transaction may see another's uncommitted writes. | Every problem in the table above. | Rarely used. PostgreSQL treats it as Read Committed. |
| Read Committed | Dirty reads. Each statement sees only data committed before it began. | Non-repeatable reads, read skew, phantoms, lost updates from an application's read-modify-write, and write skew. | PostgreSQL, Oracle, and SQL Server |
| Repeatable Read or snapshot isolation | Non-repeatable reads and read skew. Every statement reads the snapshot taken at the transaction's first query. | Write skew. Lost updates depend on the engine: PostgreSQL aborts the second writer of a row, while MySQL's InnoDB lets an application's read-modify-write overwrite a concurrent change unless it locks the row or updates conditionally. | MySQL with InnoDB |
| Serializable | All of them. The result matches some one-at-a-time order of the committed transactions. | Transactions that would break that order wait on locks or fail with a serialization error and must be retried from the start. | Chosen per transaction where an invariant needs it |

**Two bookings for the same slot.** Suppose two clients book room 4 from 10:00 to 11:00 at the same moment. Each transaction checks for an overlapping booking, finds none, and inserts its own. Under Read Committed or snapshot isolation both commit. Neither changed a row the other read, because the conflicting row did not exist when either checked. Prevent it in one of three ways. Run the check and insert as **serializable** transactions and retry the one that fails. Let a **constraint** reject the overlap, such as a unique key on (room, slot) for fixed slots or an exclusion constraint on room and time range in PostgreSQL. Or **lock a row that always exists**, such as the room itself, with `SELECT ... FOR UPDATE` before checking. [PostgreSQL transaction isolation](https://www.postgresql.org/docs/current/transaction-iso.html)

**Pessimistic locking** takes a lock before deciding, which works well for short operations with frequent conflicts. A slow external payment call can hold that lock for seconds. Instead, commit a time-limited reservation, submit the payment with a stable key, and confirm or release the reservation when the payment outcome is known. [[#Booking, Payment, and the Saga]] follows both failure paths.


## Database Indexing

### Full Table Scan and Indexed Lookup

Imagine searching for a book about astronomy in a library with **10 million randomly shelved books**. In the worst case you inspect all 10 million. The same linear search happens when a database scans every row to find every user in New York. A catalog tells you where to go directly, much as a book index tells you to look on page 47 for a topic.

| New York Lookup | Work | Illustrative Time |
| --- | --- | --- |
| Without an index | Read every row and check its `city` | 8 seconds |
| With an index | Find the city in a compact lookup structure, then jump to rows 12, 459, and 1023 | 0.003 seconds |

An index is a separate, compact, searchable copy of selected column values with references to the corresponding data. The city index needs city values and row references. The main table holds the complete records, including ID, name, city, and age. Searching the B-tree takes logarithmic time to reach the matching entries. Reading the matching rows adds work proportional to the result size.

### B-Tree Search for New York

```mermaid
flowchart TB
    R["Root: choose city range"] --> L["A through M"]
    R --> N["N through Z"]
    N --> S["N through S: New York, Paris"]
    N --> T["T through Z: Tokyo, Toronto"]
    S --> P["New York row references: 12, 459, 1023"]
```

| Level | Search Decision |
| --- | --- |
| Root | Start at `M`. New York falls on the `N–Z` side. |
| Branch | Choose `N–S` within `N–Z`. The other branch covers `T–Z`. |
| Leaf | The sorted entries include New York → 12, 459, and 1023, followed by Paris → 88. |
| Table | Follow those row references to read the full records. |

Suppose the three New York rows are row 12, ID 45, Alice, age 28, row 459, ID 203, Bob, age 32, and row 1023, ID 788, Carol, age 25. Other leaves hold entries such as Austin, Berlin, and Boston under `A–F`, London under `G–L`, and Tokyo and Toronto under `T–Z`. The sorted order helps the engine locate a starting key and read an adjacent range of keys.

### Clustered, Secondary, and Global Secondary Indexes

| Index | What It Organizes | Example |
| --- | --- | --- |
| **Primary or clustered index** | The table's rows follow the clustered key. A table can have one clustered ordering. | With an InnoDB table clustered by primary key, `id INT PRIMARY KEY` orders the rows as `1 Alice`, `2 Bob`, `3 Charlie`, `4 Diana`. |
| **Secondary or nonclustered index** | A separate lookup structure. A table can have several. In a clustered table such as InnoDB, entries point back to the primary key. | `CREATE INDEX idx_email ON users(email)` lets an email search find Alice's `id = 1`, then fetch the full row using that ID. |
| **Global secondary index** | A separate distributed index spanning all partitions of the main table. It can use a different key from the main table. | Keep the main table partitioned by `user_id` while looking up all `Premium` users by `status`. |

The email lookup runs in four steps. Filter by email, search the email index, read the primary key stored in the matching index entry, and retrieve the complete row. The distinction between a primary key and the physical table organization depends on the storage engine. Here the primary key determines the clustered order.

Suppose a database splits the main table into **P0** for IDs 1000–2499, **P1** for 2500–4999, **P2** for 5000–7499, and **P3** for 7500–9999. A `Premium` query can use index entries pointing into P0, P2, and P3. The `Basic` example points into P1. US-East and EU-West illustrate region as another lookup dimension. Without an index on the alternate key, a query without the main partition key can require searching multiple partitions. Check whether a secondary index is partition-local or global and how soon it reflects a base-table write.

### Single-Column and Composite Indexes

`CREATE INDEX idx_city ON users(city)` supports `WHERE city = 'New York'`. In the four-row example Alice and Charlie are in New York, Bob is in San Francisco, and Diana is in Chicago.

An index on `(city, age)` groups by city first and sorts by age within each city. The leading column determines which predicates can efficiently find the starting point.

| Predicate | How the Composite Index Helps |
| --- | --- |
| `WHERE city = 'New York' AND age > 25` | Navigate to New York and use the age ordering for the range inside the city. |
| `WHERE city = 'New York'` | Use the leading city column and read the whole New York group. |
| `WHERE age > 25` | Age ordering restarts for each city. An age-only workload may need `CREATE INDEX idx_age ON users(age)`. |

### Specialized Indexes

| Type | Purpose | Example |
| --- | --- | --- |
| **Unique** | Enforces uniqueness on the indexed key. Primary key and unique constraints are commonly backed by indexes. | `CREATE UNIQUE INDEX idx_email ON users(email)` |
| **Full-text** | Supports text search operations such as word matching and relevance ranking. | A full-text index on a post's body. |
| **Covering** | Supplies every column the query needs from the index itself, avoiding a fetch of the base row when the engine can perform an index-only read. | An index on `(city, age, name)` for a query whose predicates and output are covered by those columns. |

### Read, Write, and Storage Costs

- Each index consumes storage for keys, row locators, and index pages. Five narrow indexes need a different amount of space from five indexes that include large projected columns. Measure the total against the base table.
- An insert writes the base row and adds an entry to each applicable index. A delete removes entries. An update to indexed values changes the affected index entries.
- Indexes also need upkeep. Measuring the write and storage overhead matters on a high-write table, and maintenance or rebuilds may be needed depending on the engine.

### Index Candidates by Query Pattern

| Query Pattern | Index to Consider |
| --- | --- |
| Frequent exact-match filter, such as `WHERE user_id = 123` or an email lookup | Single-column index on the lookup key. |
| Range query, such as `WHERE age BETWEEN 25 AND 35` | Ordered single-column index on `age`. |
| Frequent combined filters on city and age | Composite index in an order that matches the workload. |
| `ORDER BY created_at DESC` | Ordered index on `created_at` can supply rows in the requested order. |
| `orders o JOIN users u ON o.user_id = u.id` | Check both join columns. The users' primary key already has an index. Consider one on `orders.user_id`, the foreign key, for joins and finding dependent rows. |
| Search words in a text column | Full-text index. |
| Frequently requested columns can all fit in the index | Covering index for that query. |

| When to Reconsider | Why |
| --- | --- |
| Small table, such as 100 narrow rows | A full scan is already cheap. |
| Low selectivity, such as a field split 50%/50% between two values | Fetching half the rows through an index can cost more than a scan. |
| Rarely queried column, such as an annual report date | Rare read gains may fail to justify ongoing storage and write costs. |
| Frequently changed column | Maintaining the index on repeated writes can become a bottleneck. |

Start with the most frequent queries, profile them for bottlenecks, add indexes that match the actual predicates and sort order, then monitor the effect on read performance, writes, and storage. A selective B-tree lookup replaces linear search over all rows with a logarithmic search for matching keys.

## Geospatial Indexes

### Why Two Coordinates Need a Different Index

Suppose a user at Times Square, `40.7580, −73.9855`, asks for restaurants within **2 km**. A B-tree on latitude finds every place in a band 4 km tall that circles the whole globe. A composite index on (latitude, longitude) narrows longitude only within one exact latitude value, so it helps little more. The query needs an index that keeps places close in **both** dimensions close together.

The common answer divides the map into **cells**, gives each place the ID of its cell, and indexes that ID with an ordinary index or key-value store. A search looks up the cells that cover the circle, then computes the exact distance to each candidate and drops those outside the radius.

### Geohash Cells and Their Neighbors

A **geohash** halves the longitude range, then the latitude range, and so on, recording one bit per split. Every 5 bits become one base-32 character, and each extra character divides a cell into 32 smaller cells. Times Square encodes as `dr5ru` at five characters and `dr5ru7` at six.

| Characters | Cell width × height at the equator | At Times Square |
| --- | --- | --- |
| 4 | About 39 km × 19.5 km | About 30 km × 19.5 km |
| 5 | About 4.9 km × 4.9 km | About 3.7 km × 4.9 km |
| 6 | About 1.2 km × 0.61 km | About 0.93 km × 0.61 km |
| 7 | About 153 m × 152 m | About 116 m × 152 m |

Cells narrow away from the equator because lines of longitude converge. Places that share a longer prefix lie in the same, smaller cell, so a prefix query such as `geohash LIKE 'dr5ru%'` on a B-tree index returns one cell. Two places near each other can still fall in different cells, and cells that touch can share only a short prefix.

```text
Five-character cells around Times Square, north at the top

+-------+-------+-------+
| dr725 | dr72h | dr72j |
+-------+-------+-------+
| dr5rg | dr5ru | dr5rv |   the user is in dr5ru, 1.55 km from its west edge
+-------+-------+-------+
| dr5re | dr5rs | dr5rt |
+-------+-------+-------+
```

The cells directly north begin with `dr72`, not `dr5r`. The user stands 1.55 km from the west edge, so a 2 km circle also covers part of `dr5rg`. Choose the longest geohash whose cell is at least as wide and as tall as the radius, here five characters. Query the user's cell **and its eight neighbors**, then filter by distance. Six-character cells are only about 0.6 km tall, so a 2 km circle would reach beyond those nine cells.

### Quadtrees for Uneven Density

A fixed geohash length treats Manhattan and the open ocean alike. A **quadtree** splits a square into four children only when it holds more than a set number of places, for example 100. Dense downtown areas end in deep, small leaves, and empty areas stay as one large leaf. To search, descend to the leaf that holds the user and widen to neighboring leaves until enough candidates are found.

Suppose the index holds **200 million** places, each stored as an 8-byte ID and two 8-byte coordinates. The leaves hold `200M × 24 B = 4.8 GB`, and the internal nodes add comparatively little, so every search server can keep a full copy in memory. Places change slowly, so rebuild the tree periodically or apply new places in the background.

### S2 and H3 Cells

Google's **S2** library projects the sphere onto the faces of a cube and numbers the cells along a space-filling Hilbert curve. Each cell ID is a 64-bit integer, nearby cells usually have nearby IDs, and a circle can be covered by a few ranges of cell IDs that an ordinary index can scan. Uber's **H3** uses hexagons. Every neighbor of a hexagon is the same distance from its center, which suits rings of cells around a rider and supply and demand measured per area. PostGIS and Elasticsearch also offer geospatial indexes and radius queries directly. [H3 documentation](https://h3geo.org/docs/)

### Tracking Moving Drivers

Restaurants rarely move, but drivers do. Suppose **1 million** active drivers each report a position every **4 seconds**. The location service absorbs `1M ÷ 4 = 250,000 updates/s`.

1. Keep only each driver's **current** position in memory. Redis's `GEOADD` and `GEOSEARCH`, for example, store positions in a sorted set ordered by geohash, so a new report overwrites the driver's previous position. Use one set per city or region, and split a busy city by cell.
2. When a driver crosses into another set's area, remove it from the old set. Remove drivers whose reports stop, for example after three missed reports, as in [[#Heartbeat]].
3. Write the position history to a separate store asynchronously. Trip records and analytics can lag, while matching needs only the latest positions.
4. For a ride request, read the rider's cell and its neighbors, keep available drivers within the radius, and rank them by estimated arrival time rather than straight-line distance.

## Search Indexes and Typeahead

A search for “wireless headphones” cannot use a B-tree on the title column. `WHERE title LIKE '%headphones%'` has no fixed prefix, so the database scans every row, and it has no way to rank the matches. Search engines such as Elasticsearch and OpenSearch build an **inverted index** instead.

### Building an Inverted Index

Take three products.

| ID | Title |
| --- | --- |
| 1 | Wireless Noise-Cancelling Headphones |
| 2 | Wired Headphones with Mic |
| 3 | Wireless Mouse |

An **analyzer** turns each title into terms: it splits on spaces and punctuation, lowercases, and drops common words such as “with.” An English analyzer also **stems** words, so “cancelling” is stored as “cancel” and matches a search for “cancel.” The table below leaves stemming out. The index maps each term to a sorted **posting list** of the documents that contain it.

| Term | Posting list |
| --- | --- |
| cancelling | 1 |
| headphones | 1, 2 |
| mic | 2 |
| mouse | 3 |
| noise | 1 |
| wired | 2 |
| wireless | 1, 3 |

The query “Wireless headphones” goes through the same analyzer, giving `wireless` and `headphones`. Intersecting `[1, 3]` with `[1, 2]` returns product 1. Because posting lists are sorted by ID, the engine intersects them by walking both lists once, like the merge step of merge sort. An OR query takes the union and leaves the order to ranking.

### Ranking

The usual starting score is **BM25**. A term counts for more when it is rare across the collection, counts more the more often it appears in a document but with diminishing returns, and a match in a short field counts more than the same match in a long one. “Headphones,” found in two of the three titles, says less about a product than “mouse,” found in one. Production ranking adds signals such as sales, ratings, freshness, and personalization, often in a second stage that rescores only the top few hundred candidates, as in [[#YouTube Recommendation]].

### Scaling and Freshness

- **Shard by document.** Each shard indexes a subset of the products. A query goes to every shard, each returns its own top 10, and a coordinator merges them. Replicas of each shard add query capacity. Sharding by term would send a two-term query to just two shards, but a common term's whole posting list would sit on one busy shard, so search engines shard by document.
- **Near-real-time.** Elasticsearch makes new documents searchable at its next **refresh**, every second by default for indices that are being searched. Feed it from the database through [[#Change Data Capture]], and recheck price, stock, and permissions against the source of truth before acting on a result. [Elasticsearch near real-time search](https://www.elastic.co/guide/en/elasticsearch/reference/current/near-real-time.html)
- **Typos.** Fuzzy matching accepts terms within one or two edits, so “headphnes” still finds “headphones,” at the cost of checking more terms.

### Typeahead

As a user types “hea,” show the most popular completions within about 100 ms. Build a **trie** from recent queries, a tree with one node per prefix, and store each node's top completions on the node itself. Answering a prefix is then one walk down the tree, with no search below it.

```mermaid
flowchart TB
    R["Root"] --> H["h"] --> HE["he"] --> HEA["hea: stores headphones, heater, health"]
    HEA --> HEAD["head"] --> HP["headphones: 9,000 searches"]
    HEA --> HEAT["heat"] --> HT["heater: 4,000"]
    HEA --> HEAL["heal"] --> HL["health: 3,500"]
```

- **Build offline.** Count queries from the logs, for example hourly, build a new trie, and swap it in. Serving reads memory only.
- **Shard by prefix.** Split by the first letters, and split busy prefixes further, because English words do not start evenly across the alphabet.
- **Cut requests.** The client waits about 100 ms after the last keystroke before asking, and browsers and the CDN can cache popular prefixes briefly.
- **Filter.** Remove offensive or legally sensitive completions before publishing a new trie.

A rebuild every hour misses a query that started trending ten minutes ago. Count recent queries in a stream, as in [[#Top-K and Heavy Hitters]], and merge those into the suggestions.

## Consistent Hashing

### Routing to Shards

Sharding divides rows among servers so storage and traffic can scale horizontally. Suppose a store splits records for users 1–6 across `S1`–`S6`. An application or router receives a request containing the user ID and needs a deterministic way to send it to the shard that owns that user's data. The design goals are **even distribution**, adding shards as load grows, and redistributing ownership when a shard is removed or fails.

### Why Modulo Routing Moves So Much Data

Simple hashing chooses a shard with `id % n`, where `n` is the shard count. With 10 shards, ID 16 maps to shard 6 because `16 % 10 = 6`. A change in `n` changes the divisor for every ID. Requests can start going to a different shard even for keys on healthy machines, requiring a large redistribution to keep routing and stored data aligned.

### Number Line and Ring

1. Place the shards at positions `X1`, `X2`, `X3`, and so on in a fixed address space of size `P`. Valid positions are 0 through P − 1.
2. Map each user to a position in that same space. Compute `position = hash(user_id) % P`. Crucially, `P` is the size of the address space and stays fixed as the shard count changes.
3. Assign the key to the first shard position at or after the key. A key left of `X1` on the number line goes to `X1`.
4. Join the ends of the line to form a ring. A key beyond the last shard wraps past `P` to `0` and continues to the first shard. Each shard owns the clockwise interval from its predecessor, exclusive, to itself, inclusive.

### What Changes When a Shard Leaves

Place `X1`, `X2`, `X3`, and `X4` in that clockwise order. The four intervals end at their respective owners. When `X3` fails, the interval **`(X2, X3]`** is the portion whose owner changes. `X4`, the next shard clockwise, takes it on top of its existing interval `(X3, X4]`. The other intervals keep their owners. Conversely, inserting a shard between two existing positions takes a slice from its clockwise successor. Membership changes alter nearby boundaries while key hashes outside the affected range keep the same owner. Routing assigns an owner. Recovering records from a failed node also requires a replica or other recoverable copy.

```text
Positions 0-99, increasing clockwise

                    0
        X4@85 . . . | . . . X1@10
           .                 .
        .                       .
   75 --.                       .-- 25
        .                       .
           .                 .
        X3@60 . . . | . . . X2@35
                  ^ 50
              key 52
```

| Arc, from the previous shard to the owner | Owner | Owner after X3 leaves |
| --- | --- | --- |
| `(85, 10]`, wrapping past 0 | X1 | X1 |
| `(10, 35]` | X2 | X2 |
| `(35, 60]`, which holds key 52 | X3 | X4 |
| `(60, 85]` | X4 | X4 |

Key 52 belongs to X3 at 60, the first shard clockwise from it. Remove X3 and the key's next owner is X4 at 85, while keys in the other three arcs stay where they are. Add several **virtual nodes** per physical shard to spread ownership changes across machines. This balances ranges more smoothly, although a single very popular key still needs its own read or write scaling strategy.

## Key-Value Stores

### Data Model and Lookup

A key-value store is a nonrelational data model that associates a key with a value. The application starts with an exact key and retrieves or replaces its associated value. A relational payment table might instead expose **Customer Name**, **Country/Region**, **Payment Date**, and **Amount**, where each row follows the same modeled set of columns.

| Key | Value | Value Type |
| --- | --- | --- |
| `Foo` | `7000` | Integer |
| `Bar` | `hello` | String |
| `Baz` | `[1, 2, 3]` | Array |

The example uses strings for keys and different types for values. The actual value types and query features depend on the store. Under a basic key-value interface, the application locates a record by key and interprets the value. Access patterns centered on arbitrary value fields or relationships require a different query capability or additional structures maintained by the application.

### Caching

Place Redis between the application and its data store. The client can look up a known key in memory and return the value on a hit. A miss goes to the underlying data source and can populate the cache so later requests avoid repeating that work. The key-value model works here because the lookup identifier is known before the request and speed matters.

### Dynamic Configuration

For a feature flag, store the key `isLaunched` with a `True` or `False` value. The client fetches that key and uses the result to decide whether the feature is active. Storing the flag in a shared store lets an operator change the value centrally while application instances keep the same code. The change becomes effective when the client reads or refreshes the flag.

### Store Examples and Trade-Offs

| Technology | Typical Role |
| --- | --- |
| **DynamoDB** | A durable key-based database for serving application records. |
| **Redis** | An in-memory store suited to low-latency cache lookups. |
| **ZooKeeper** | A coordination service that can keep small configuration values. Its znodes are hierarchical even though a simple key-value model is commonly flat. |

A relational design can represent parent-child relationships with keys and constraints. A flat key-value lookup can return a record directly, while joins and other cross-record operations require additional modeling or application work.

## Blob Storage

### Specialized Storage

Blob stores retrieve files. Time-series stores organize measurements and events by time. Graph databases query connected entities by following their relationships.

### Blob Stores

A **blob** is a binary large object. The examples are **photos, audio, video, large text files, and executables**. The store handles the contents as an object. An application can keep searchable fields such as the item's title or owner in a database and use an object key to retrieve the contents separately. Key-value interfaces also retrieve by key, but systems such as DynamoDB, Redis, and ZooKeeper are used for records, caching, or coordination. A large file has different storage and retrieval needs.

| Blob Store or Service | Example |
| --- | --- |
| **GCS**, Google Cloud Storage | YouTube |
| **S3**, Simple Storage Service | Netflix |
| **Azure Blob Storage** | Listed as a cloud blob-storage option |
| **Tectonic** | Facebook's distributed storage system |

### Block, File, and Object Storage

| Type | What the application sees | Access | Examples | Fits |
| --- | --- | --- | --- | --- |
| Block | A raw disk of numbered, fixed-size blocks, attached to one machine | A file system or database reads and rewrites blocks in place, with low latency | Amazon EBS, a local NVMe SSD | Database storage and boot disks |
| File | Directories and files, shared over the network | Open, seek, and append through a file protocol such as NFS or SMB | Amazon EFS, an NFS server | Files that several machines share, and software written for a file system |
| Object | A flat namespace of keys, each holding a whole object and its metadata | `PUT` and `GET` over HTTP. An object is replaced as a whole, not edited in place | Amazon S3, Google Cloud Storage, Azure Blob Storage | Media, backups, logs, and data lakes, at large scale and low cost |

A database keeps its files on block storage because it rewrites pages in place. Photos and videos go to object storage, which scales to billions of objects and serves them over HTTP to a CDN, while their searchable fields live in a database.

### Replication or Erasure Coding

Three full copies survive the loss of any two and store `3×` the data, 200% extra. **Erasure coding** gets similar protection for less space. Start with the smallest case. Store data blocks A = `0110` and B = `1010` on two disks, and their XOR, P = `1100`, on a third. If the disk holding B fails, `A XOR P = 0110 XOR 1100 = 1010` rebuilds B. Three disks hold two blocks of data and survive one loss.

**Reed–Solomon** codes extend this to several parity fragments. RS(10, 4) splits an object into 10 data fragments and computes 4 parity fragments, and any 10 of the 14 rebuild the object.

| Scheme | Raw storage for 1 PB of data | Losses survived | Cost |
| --- | --- | --- | --- |
| Three replicas | 3 PB | Any 2 copies | A read uses one copy. Repair copies one replica. |
| RS(10, 4) | 1.4 PB | Any 4 of the 14 fragments | A read that needs a lost fragment fetches 10 others and decodes. Repair reads 10 fragments to rebuild one, and encoding costs CPU. |

Spread the fragments across racks or availability zones, or one failure can take out several at once. Large, rarely changed objects suit erasure coding. Small, hot data stays replicated, and some systems replicate new objects first and erasure-code them once they cool.

### Time-Series Databases

A time series consists of observations indexed by time. To graph checkout health, select the payment service's latency measurements from the last hour and group them into one-minute intervals. InfluxDB and Prometheus support time-oriented metrics queries. Retention, aggregation, and the number of distinct series determine storage and query cost.

### Graph Databases

A graph models entities as **nodes** and relationships as **edges**. An order links to a customer and several products. Each product links to suppliers. To find which customers are affected by a supplier recall, follow supplier → product → order → customer. A relational design traverses the same relationships with joins.

For a movie catalog, connect each actor to the films they appeared in. To find co-stars, follow actor → film → other actors, remove the starting actor, and return distinct names. To extend the search to friends of co-stars, bound the depth and track visited nodes so cycles do not cause unbounded traversal. Neo4j is an example of a graph database.

## Partitioning

### Splitting a Large Dataset

Partitioning divides data into smaller sections a database can manage separately. A library might group its books into **Fiction**, **Non-Fiction**, and **Reference**. Organizing books by genre limits a lookup to the relevant section and makes the collection easier to maintain.

Suppose a shop has 20 orders from 2020–2023 and 12 fall in 2023. A full scan examines 20 rows to return 12. With a partition per year, the planner can skip older partitions and examine only the 12 rows in 2023.

| Benefit | How It Works |
| --- | --- |
| **Query speed** | The database can skip partitions that cannot contain matching records. |
| **Parallel processing** | Suppose one worker takes eight seconds to scan all data. Four workers with independent I/O and equal partitions could finish in about two seconds. The numbers illustrate the effect of parallel work. Shared resources and the slowest worker affect real speedup. |
| **Easier maintenance** | Back up data, rebuild an index, or archive old records **one partition at a time**. For date-based retention, dropping or detaching an old partition can avoid deleting its rows individually. |
| **Scalability** | Breaking out sections lowers the amount of work a targeted query or maintenance operation performs. Spreading those sections across servers can extend capacity beyond a single machine. |

### Horizontal, Vertical, and Functional Partitioning

| Type | Unit of the Split | Example |
| --- | --- | --- |
| **Horizontal** | Rows. Each partition has the same columns and a different subset of records. | User rows for Alice and Bob go to North America, Charlie and Diana to Europe, and Ethan and Fiona to Asia. Date-based ranges also split rows horizontally. |
| **Vertical** | Columns. Frequently accessed fields can be kept together and bulky, infrequently accessed fields can be read separately. | Hot order data includes order ID, customer name, order date, and total amount. Cold data includes the invoice PDF, full transaction log, shipping label image, and customer signature. Separating a 2 MB PDF lets the order list read only a small row. Keep a shared order identifier so a lookup can retrieve the cold part when needed. |
| **Functional** | Business domain or purpose. Each section stores data owned by a different part of the application. | User profiles contain username, email, password hash, avatar, preferences, and settings. Transaction history contains transaction ID, amount, timestamp, status, payment method, and receipt. This is common when different microservices own different domains. |

**Range-based partitioning** uses boundaries such as years or months. It is useful for logs, time-series data, lifetime-based archiving, and queries that specify dates. A query that covers multiple ranges can still require work in every matching partition.

### Partitioning Compared With Sharding

A database on one machine can partition customer rows into A–M and N–Z for maintenance and selective queries. Place those partitions on separate machines and the system is sharded. The router must now find the owner, and queries crossing both ranges pay for network calls and result merging.

### Partition Pruning in SQL

The example uses one table with `order_id`, `customer_name`, `order_date`, `total_amount`, `payment_method`, and `status`. The rows with IDs **101–103** are stored in `orders_2023`, **201–203** in `orders_2024`, and **301–303** in `orders_2025`. The application queries the logical `orders` table.

```sql
SELECT *
FROM orders
WHERE order_date BETWEEN '2025-01-01' AND '2025-12-31';
```

The date predicate lets the database discard `orders_2023` and `orders_2024` before scanning. The matching subset is Acme Studios, ID 301, amount 899.00, Daniel Clark, ID 302, amount 49.99, and Neha Sharma, ID 303, amount 180.25. A busier shop might use monthly partitions to manage retention more precisely. Old partitions can be archived as a unit while newer partitions stay online.

### Local and Global Indexes

| Index Scope | How It Works | Benefits | Costs |
| --- | --- | --- | --- |
| **Local** | Each monthly partition, January, February, and March 2025, maintains its own indexes on `user_id` and `order_date`. | Faster partition-specific queries, easier maintenance, and useful alongside pruning. | A cross-partition search may have to check multiple indexes. |
| **Global** | One index spans all partitions. `user_id` entries route to partition 1, 2, or 3. | A single lookup can find data across partitions and speed up global searches. | More complex to maintain. Updates can be expensive. |

### Multi-Partition Queries, Global Index Maintenance, and Skew

- **Multi-partition queries.** `WHERE year = 2023` can scan one partition of **250,000 rows**. `WHERE amount > 1000` can match orders in **2020, 2021, 2022, and 2023**, so the example scans all four partitions, about **1 million rows**. This adds I/O and can offset the query-speed gains. Choose the partition key from the application's common filters so its most frequent queries touch as few partitions as possible.
- **Global index maintenance.** The global index tracks data from all four partitions. A write affecting an indexed value has to maintain the shared index as well as the base partition, adding overhead and coordination. Prefer local indexes where queries already target a partition, and use global indexes when the cross-partition lookup requires them. Denormalizing selected data can avoid some cross-partition lookups. Asynchronous index updates are an option for queries that tolerate stale index entries.
- Suppose a balanced table has **250,000 rows in each of P1–P4**. A skewed distribution might have **50,000**, **100,000**, **300,000**, and **550,000** rows respectively. P4 becomes the hotspot. Skew undermines parallel processing because the largest partition can set the completion time, leaves some servers underused while others are overloaded, makes query performance uneven, and can fill one disk while others have capacity.
- Choose a key that serves the common lookup paths and distributes the load. Check the distribution of both stored rows and requests. Equal storage does not guarantee equal traffic if a small subset of keys gets most of the reads or writes.

## Sharding

### Why Split Data Across Servers

Suppose a store splits its customers across five shards. Each shard handles a share of the requests and stores a share of the data. Requests to independent shards can run concurrently, improving performance and aggregate throughput when the work is well distributed.

| Scaling Approach | How It Handles Reads and Writes |
| --- | --- |
| **Vertical scaling** | Add RAM, CPU, or faster storage such as an SSD to the existing database. Reads and writes still depend on that machine's capacity. |
| **Read replicas** | Route reads from the API service, web app, and mobile app to three replicas. The primary still handles writes and replicates changes. |
| **Sharding** | Split rows among nodes. The primary of each shard can handle writes for the keys it owns while the other shards handle theirs. Replication can still protect and serve reads for each shard. |

### Payments Table and Shard-Key Choices

| Customer Name | Country or Region | Payment Date | Amount |
| --- | --- | --- | --- |
| Alex Morgan | North America | `06/10/2021` | $100 |
| Dev D | Asia | `02/06/2009` | $100,000 |
| Grace Frankie | North America | `04/06/2022` | $1,000 |
| Zoey Gates | Europe | `06/11/2022` | $112 |

- **Name ranges.** For example, place `A–F` on Shard 1 and `U–Z` on Shard 5. Alex Morgan and Dev D fall in the same name range. The distribution depends on how many records and requests fall into each range.
- **Geographic routing.** Shard 1 is America, Shard 2 Asia, Shard 3 Europe, Shard 4 Africa, and Shard 5 Australia. Alex Morgan and Grace Frankie go to America, Dev D to Asia, and Zoey Gates to Europe. Regional queries can target the corresponding shard, but an especially busy region can make one shard a hotspot.
- **Hash routing.** The application sends a request with a key such as **customer ID**. A hash function maps the key to one of the shards. Each shard owns its storage, indexes, and replicas. Hashing spreads distinct keys, while all requests for one hot key still go to its owner unless the design changes how that key is stored or served.

### Characteristics of a Good Shard Key

| Characteristic | Reason |
| --- | --- |
| **High cardinality** | Many distinct values give the routing scheme enough keys to spread records across the shards. |
| **Even distribution** | Spread the data and traffic so each shard is used effectively. Check which keys are most popular as well as how many rows each holds. |
| **Stability** | A record can stay on the same shard when unrelated fields change. A changed shard key can require migration. |

Consider **user IDs, account IDs, and region identifiers** as candidate keys. Pick the key that matches common queries and expected traffic. Region is useful if the application normally queries by region, but a few busy regions may require further subdivision. Storing data that is often read or written together on the same shard reduces cross-shard operations.

### Hot Keys on the Write Path

A good shard key spreads many keys, but one key can still be too hot. Suppose a celebrity's post gets **50,000 likes/s**, and every like runs `UPDATE posts SET likes = likes + 1 WHERE id = 42`. Each update holds the row's lock until its commit is flushed. If that takes about 1 ms, the row accepts at most about **1,000 increments/s**, however many servers send them, and the rest queue.

**Split the counter.** Store the count in 64 rows keyed by `(post_id, slot)`, and have each like add 1 to a random slot. Each slot then sees about `50,000 ÷ 64 ≈ 780` updates/s. A read sums the slots, and a cache can hold the sum for a second.

```sql
-- :slot is a random number from 0 to 63
UPDATE post_like_slots SET likes = likes + 1
WHERE post_id = 42 AND slot = :slot;

SELECT SUM(likes) FROM post_like_slots WHERE post_id = 42;
```

**Or batch the increments.** Each app server adds up likes in memory and writes `likes = likes + 312` once a second. The row then sees one update per server per second, and a crash loses up to a second of counts, so batch only counts that may be approximate. The record of who liked what is written separately.

Split only the keys that need it. Most posts get a handful of likes, and summing 64 rows for every post would slow every read. The read side of the problem, one hot key overwhelming its cache shard, is in [[#Cache Sizing and Viral Links]].

### Routing, Replication, and Rebalancing

1. The client sends a query to the routing layer. The shard map can live in application code or in a routing service.
2. The router uses the shard key to forward the query to the owning shard. Queries that do not include a usable key may need a global lookup or fan-out to multiple shards.
3. For example, deploy **three shards**, each with **one primary and two replicas**. The primary replicates to the copies, and a replica can take over through the shard's failover mechanism. Each shard's replication protects that shard's own subset.
4. A query spanning shards adds network hops, result merging, and dependency on multiple shard responses.
5. When a new shard is added, existing data and routing have to agree on the new placement. To add a fourth shard to the original three, use **consistent hashing** to change ownership only for the affected key ranges. During migration the routing layer must continue to find the data as placement changes.

### Operational Trade-Offs

| Concern | Mechanism and Trade-Off |
| --- | --- |
| **Cross-shard transactions** | A distributed transaction protocol such as **two-phase commit** can enforce atomicity across shards. Participants prepare, then follow a coordinated commit or abort decision. Coordination adds latency and recovery complexity. |
| **Global secondary indexes** | A global index allows lookups by a value other than the shard key. The system must maintain entries that point to data across many shards, adding coordination on updates. |
| **Monitoring** | Monitor each shard individually. An aggregate CPU, latency, or request-rate metric can hide a single overloaded shard, an uneven key distribution, or lagging replicas. |

The design sequence is to pick a key that distributes the data, build routing around it, and plan how the cluster will handle cross-shard work, failures, and changes in shard membership.

## Unique ID Generation

Every order, message, and post needs an ID that no other record shares. On one database an auto-increment column is enough. Once writes spread across shards and regions, the generator must not become a bottleneck or a single point of failure, and IDs should still sort roughly by creation time, so recent records are easy to page through.

### Five Ways to Generate IDs

| Method | How it works | Size | Sorts by time | Coordination | Watch out for |
| --- | --- | --- | --- | --- | --- |
| Auto-increment | The database hands out 1, 2, 3, and so on | 64 bits | Yes | Every insert goes through one counter | One database is the bottleneck. IDs reveal volume: order 10,500 tells a competitor how many came before it |
| Range allocation | A central service hands each server a block, such as 1,000 IDs, and the server spends it locally | 64 bits | Roughly | One call per block | A server that dies leaves a gap. Two servers' IDs interleave, so order is only approximate |
| UUIDv4 | 122 random bits | 128 bits | No | None | Random keys land on random pages of a B-tree index, which slows inserts once the index outgrows memory |
| UUIDv7 or ULID | A millisecond timestamp followed by random bits | 128 bits | Yes, to the millisecond | None | Twice the size of a 64-bit ID. Reveals when the record was created |
| Snowflake | A millisecond timestamp, a machine ID, and a per-machine sequence | 64 bits | Yes, to the millisecond | Each machine gets a unique ID once | Clocks that move backward, and limits on machines and IDs per millisecond |

### Snowflake Layout

```text
A 64-bit Snowflake ID

| 1 bit  | 41 bits                         | 10 bits    | 12 bits  |
| unused | milliseconds since a set epoch  | machine ID | sequence |
```

- **41 bits of milliseconds** last `2⁴¹ ms ≈ 69.7 years` from the chosen epoch.
- **10 bits** allow 1,024 machines. Assign the numbers from configuration or a coordinator such as ZooKeeper, so no two machines share one.
- **12 bits** allow 4,096 IDs per millisecond on each machine, about four million per second. A machine that runs out waits for the next millisecond.

The timestamp is in the high bits, so sorting IDs sorts records by creation time, to the millisecond and to the extent the machines' clocks agree. If a machine's clock moves backward, for example after a time sync, it could reissue an ID it already used. Refuse to generate IDs until the clock passes the last timestamp issued. See [[#Leases, Fencing, and Clocks]].

### Why Random Keys Slow Inserts

A B-tree keeps its keys sorted. Time-ordered IDs always land at the right edge of the index, so inserts touch the same few pages, which stay in memory. Random UUIDv4 keys land anywhere. Once the index is larger than memory, many inserts must first read a random page from disk, and page splits happen all over the tree. Prefer UUIDv7 or Snowflake IDs for primary keys, and use random IDs where an ID must not be guessable or reveal timing. [UUID formats, RFC 9562](https://www.rfc-editor.org/rfc/rfc9562)

A short public code, such as a seven-character link, is a different problem. See [[#Code Generation and Collision Handling]].

## MapReduce & Distributed Processing

### Why MapReduce

Google described MapReduce in the **2004** paper *MapReduce: Simplified Data Processing on Large Clusters* by Jeffrey Dean and Sanjay Ghemawat. Processing very large files on many machines raises recurring problems around splitting the work, moving data, coordinating tasks, and handling failures. The MapReduce library lets application code describe the map and reduce operations while the framework manages execution on the cluster. **Hadoop** implements the same processing model.

### Split, Map, Shuffle, and Reduce

| Stage | What Happens |
| --- | --- |
| **Split input** | Divide a dataset held in a distributed file system into pieces. Five input splits can run as five map tasks. |
| **Map** | Each worker processes its input independently and produces intermediate `(key, value)` pairs. Schedule the task near its input where possible. This can reduce input transfer. Intermediate records can still cross the network during the shuffle. |
| **Shuffle** | Move intermediate results to reducers by key. All values for a key must arrive at the same reducer even when they came from different mappers. This stage can require substantial network I/O. |
| **Reduce** | Combine the values for each key into the desired result. Reducers handle different key groups and write output, for example one result file per reducer. |

### Machine Failures and Retries

Suppose a worker fails after producing some intermediate values. The framework can reschedule failed work. If a mapper's intermediate output disappeared with the machine, regenerate it using its original input split. A reducer can reread or refetch its input and retry. Other completed splits can be kept when their outputs are still available.

The same task should produce the same logical result when rerun on the same inputs. A retry must also avoid publishing two copies of the same output or counting a task's contribution twice. Writing the final results through the framework's task-output mechanism avoids making a worker's retry an extra increment in an external system.

### Worked Example — Word Count

| Input File | Mapper Output |
| --- | --- |
| `This is an Apple` | `(This, 1)`, `(is, 1)`, `(an, 1)`, `(Apple, 1)` |
| `Apple is red in color` | `(Apple, 1)`, `(is, 1)`, `(red, 1)`, `(in, 1)`, `(color, 1)` |

| Word Key | Values After Shuffle | Reducer Output |
| --- | --- | --- |
| `This` | `[1]` | `This → 1` |
| `is` | `[1, 1]` | `is → 2` |
| `an` | `[1]` | `an → 1` |
| `Apple` | `[1, 1]` | `Apple → 2` |
| `red` | `[1]` | `red → 1` |
| `in` | `[1]` | `in → 1` |
| `color` | `[1]` | `color → 1` |

Each mapper counts occurrences in the input it sees by emitting a `1` per word. The shuffle makes the duplicates from both files meet, and the reducer sums the grouped values. The resulting file has seven distinct words and a total of nine occurrences. Lowercasing before emitting a key would merge differently capitalized spellings.

### Video Metadata Example

For a video site, group likes, comments, and watched seconds by video ID. A batch job can process that data across many files or machines and produce aggregate features that a feed or recommendation system can use. In this pattern, large offline computations produce data for an online serving path. An example would be emitting per-video engagement events in the map phase and aggregating those values by video ID in the reduce phase.

### Batch and Stream Processing

A nightly job can read yesterday's complete files, group events by key, and recompute a report. A streaming job keeps incremental state as new records arrive. For a “trending in the last five minutes” counter, key by topic and window, checkpoint counts together with source progress, and retain enough input history to rebuild after an error.

Suppose a phone records a play at **10:04** and uploads it at **10:07**. **Event time** puts it in the 10:00–10:05 bucket. **Processing time** puts it in 10:05–10:10. A **watermark** expresses how far the processor believes event time has progressed. When it passes 10:05 the service can publish an initial result for the first bucket. Decide how long to accept late updates and whether to correct a published count or send very late events to a reconciliation job. The product must say when an approximate live number becomes a finalized historical one.

If a worker emits a new count and crashes before checkpointing, replay can emit it again. Write results by (topic, window, version) or coordinate output and progress with a transactional sink. Incrementing a remote counter on every replay would double-count events.

## Replication Advanced

### Primary, Replica, and Failover

With one primary database, all application reads and writes depend on that instance. Replication maintains another copy of the data. In a primary-replica setup, the application sends **reads and writes to the primary** and the primary sends **replication** changes to the replica.

1. **Normal operation.** The primary handles writes and the replica follows its stream of changes. The replica can serve reads if the architecture permits it, or remain a standby for failover.
2. **Primary failure.** Promote the eligible replica and route reads and writes to it. An outage still includes detection, promotion, and routing time. Use fencing or the database's failover protocol to prevent the old primary from also accepting writes.
3. **Recovery.** Resynchronize the old primary with the active database. Rejoin the repaired node only after it has caught up or been rebuilt from the current primary.

Replication helps with **availability** and **read scalability**. Replicating across regions gives another recovery location if an entire region goes down and can lower latency by placing readable copies closer to users.

### Regional Feed Example — United States and India

| Region | Request Path |
| --- | --- |
| United States | U.S. user → U.S. API → U.S. feed service → U.S. database |
| India | India user → India API → India feed service → India database |

A U.S. user writes a post to the U.S. database through the local feed service and expects to **see their own post immediately**. A reader in India can read the India copy, which may show the post only after cross-region replication arrives. If India also accepts local posts, replicate those updates back to the US. Keeping a writer's immediate reads on a copy that has applied the write supports **read-your-writes** while other readers can see the change eventually. If both regions are allowed to update the same record concurrently, the design needs a conflict policy.

### Read Scaling and Replication Lag

Send writes from the **API service** to the primary. Read traffic from the API, web app, and mobile app goes to **Replica 1**, **Replica 2**, or **Replica 3**. More replicas can absorb more read traffic while all writes still flow through the primary. When the write workload outgrows that primary, sharding can distribute the write responsibility across several primaries.

**Replication lag** is the delay between a primary accepting a change and a replica applying it. After a $50 withdrawal, a lagging replica may still show the old balance. Route a read-your-writes request to the primary or wait until the replica has applied that customer's write. A promise to show every completed write requires stronger coordination.

A write may be acknowledged by the primary before an asynchronous replica has received it. Promoting that replica can lose the acknowledged change if no surviving copy has it. A write whose result never reached the client is ambiguous to the caller. Safe retries and checks for already-applied operations matter for a withdrawal or any other non-idempotent change.

### Synchronous and Asynchronous Replication

| Mode | When the Client Gets an Acknowledgment | Consequence |
| --- | --- | --- |
| **Synchronous** | Wait for the required replica acknowledgment before confirming the write, at the configured durability or apply level. | Stronger guarantees for acknowledged writes on failover when the promoted copy has the confirmed data. Waiting adds write latency, and insufficient acknowledgments can block writes. Fresh reads depend on which node serves them and when it applies the write. |
| **Asynchronous** | Confirm once the primary commits, then ship and apply the change on replicas. | Faster writes and less dependency on a remote replica in the request path. A replica may serve stale reads, and failover can lose recent writes that were still in transit. |

```mermaid
sequenceDiagram
    participant C as Client
    participant P as Primary
    participant R as Replica
    C->>P: Withdraw $50
    P->>P: Commit to its own log
    alt Synchronous
        P->>R: Ship the change
        R-->>P: Stored durably
        P-->>C: Success
    else Asynchronous
        P-->>C: Success
        Note over P,R: Only the primary has the write
        P->>R: Ship the change
    end
```

The difference is where the client's acknowledgment sits. In the asynchronous branch, a failover inside the noted window promotes a replica that never received a withdrawal the client was told succeeded. Cross-region synchronous acknowledgments add a long-distance round trip. Asynchronous replication keeps the local write fast while accepting a freshness and recovery trade-off. Choose the acknowledgment policy and failover target according to how stale reads and lost writes affect the application.

### Read and Write Quorums

Suppose a key has **N = 3** fixed replicas, A, B, and C. A successful write waits for **W = 2** acknowledgments from A and B. A later read queries **R = 2** replicas B and C and reconciles their versions. Both sets include B. In general, **R + W > N** forces overlap for that fixed replica set. With R = 1, a read from C alone could still return the old value.

```mermaid
flowchart TB
    W["Write waits for two acknowledgments"] --> A["A has v2"]
    W --> B["B has v2"]
    B --> R["Read reconciles B and C"]
    C["C still has v1"] --> R
```

This arithmetic establishes overlap. Choosing the correct version during concurrent writes, handling partial writes, and changing replica membership require protocol rules. A **sloppy quorum** can temporarily use substitute nodes, so the fixed-set argument no longer applies. Read repair can copy a fresher value to a stale replica, and background **anti-entropy** compares replicas even for keys nobody reads. For an invariant like “one active leader may commit,” use a consensus protocol with defined election and commit rules. [Dynamo paper](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf)

**Finding what differs with a Merkle tree.** Anti-entropy would be expensive if two replicas compared every key. Each replica instead builds a **Merkle tree** over a key range. A leaf holds the hash of the keys in one small slice of the range, and each parent holds the hash of its children. Two replicas first compare their root hashes. If the roots match, the whole range matches. If not, they compare the two children and descend only where the hashes differ. Suppose a range holds a billion keys split into about a million leaves. One differing key is found by descending about 20 levels, `log₂(1M) ≈ 20`, and only that leaf's keys are exchanged. Dynamo and Cassandra's repair work this way.

### Single-Leader, Multi-Leader, and Leaderless

The examples so far route every write for a record through one primary. Two other topologies accept writes in more places, at the price of conflicts.

| Topology | Who accepts writes | Benefit | Cost | Examples |
| --- | --- | --- | --- | --- |
| Single-leader | One primary for each dataset or shard. Replicas apply its log in order. | One order of writes and no write conflicts. | Writers far from the leader pay the round trip. Failover needs detection, promotion, and fencing. | PostgreSQL, MySQL, MongoDB replica sets, and each Kafka partition |
| Multi-leader | A leader in each region or on each device, each replicating to the others asynchronously. | Local writes everywhere. Each region keeps accepting writes while the regions are cut off from each other. | Two leaders can change the same record concurrently, so every write path needs a rule from [[#Conflict Resolution]]. | DynamoDB global tables, which resolve conflicts by last writer wins in their default mode, CouchDB, offline-first mobile apps, and collaborative editors |
| Leaderless | Any replica. The client or a coordinator sends each write to several replicas and waits for `W` acknowledgments. | No failover step. A write succeeds while enough replicas answer. | Reads need quorums, read repair, and anti-entropy to converge, and concurrent writes still need versions. | Cassandra, Riak, and Amazon's original Dynamo design |

Start with single-leader unless the requirements call for writes in several regions, edits made offline, or no failover pause when a node is lost.

### Active-Passive and Active-Active Regions

| Layout | How the regions share the work | What to plan for |
| --- | --- | --- |
| Active-passive | One region serves traffic and takes writes. A standby region receives replication and takes over when the active region fails. | Recovery time covers detection, promotion, and moving traffic, and asynchronous replication sets the data-loss window. A **warm** standby runs reduced capacity and must scale up during failover. A **hot** standby runs at full capacity and costs about as much as the active region. |
| Active-active | Every region serves users, so reads stay local. Writes go to a home region for each record, such as the user's home region, to a multi-leader store, or to a database that orders writes globally, such as Spanner or CockroachDB. | Cross-region writes add latency or conflicts. Each surviving region needs headroom for a failed region's traffic. |

**Headroom in active-active.** Suppose three regions each run at 70% of their capacity. If one fails, its traffic splits across the other two, which then need `70% + 35% = 105%` and overload. At 60% each, the survivors reach `60% + 30% = 90%`. Size each region for the loss of another, not for normal load.

### Online Migration and Resharding

Suppose orders for a large tenant must move from shard A to shard B while new orders keep arriving. Pick one owner for writes at every point in the move.

1. **Expand.** Create the destination tables and indexes. Start retaining the source change log and record a snapshot position.
2. **Copy and catch up.** Backfill a consistent snapshot in bounded batches, then replay inserts, updates, and deletes after that position. Store progress durably and apply by key and version so restarting a batch is safe.
3. **Verify.** Compare counts and checksums at the same log position and shadow a sample of reads. A count alone cannot detect two different records with the same total.
4. **Cut over.** Briefly fence writes on A, drain remaining changes through the fence position, then switch the routing version and let B accept writes. Have stale routers refresh or forward to the current owner.
5. **Retire.** Keep A available for verification through a rollback window. Once B accepts writes, switching back safely requires copying those writes back or replaying an equivalent log. Release the old copy after verification.

For a schema change on one database, use the same **expand, migrate, contract** sequence. Add a compatible field, deploy code that maintains both formats, backfill existing rows, switch readers, and remove the old field only after old code and rollback versions no longer need it.

### Database and Deployment Examples

| Example | Replication Pattern |
| --- | --- |
| **PostgreSQL** | Built-in streaming replication. |
| **MySQL** | Primary–replica replication. |
| **MongoDB** | Replica sets for high availability. |
| **Instagram read scaling** | A photo service might replicate one primary to three read replicas. Feed reads can scale by adding replicas, leaving the primary available for posts and interactions. |
| **Multi-zone database** | Keep a primary in one zone and a promotable standby in another. During failover, allow for failure detection, promotion, connection draining, and client reconnection. Backups provide a separate recovery path for accidental data loss. |

The closing limitations are **write scalability** and **consistency trade-offs**. A primary–replica set gives one logical dataset more copies. Sharding spreads write load over independent datasets, which can each have their own replicas for recovery and reads.

## Change Data Capture

### Why Dual Writes Drift

Suppose the product service updates a price in PostgreSQL, then sends the new price to Elasticsearch and invalidates Redis. If the process crashes after the database commit, search keeps the old price indefinitely. If two price changes race, $20 → $18 and then $18 → $17, their search updates can arrive in the opposite order and leave $18 in the index. Each extra write is a separate operation that can fail, retry, or reorder independently of the commit.

### Reading the Database's Change Log

**Change data capture (CDC)** reads the database's own record of committed changes and publishes each change as an event. PostgreSQL exposes its write-ahead log through logical decoding, MySQL through its binary log, MongoDB through change streams, and DynamoDB through DynamoDB Streams. A connector such as Debezium can publish the changes to Kafka keyed by primary key, so the changes to one product stay in commit order.

```mermaid
flowchart TB
    A[Product service] -->|Commit price change| DB[(PostgreSQL)]
    DB -->|Write-ahead log| CDC[CDC connector]
    CDC -->|Keyed by product ID| K[Kafka topic]
    K --> S[Search indexer]
    K --> R[Cache invalidator]
    K --> W[Warehouse loader]
```

Only committed changes reach the log, so a rolled-back transaction never appears. The application writes to the database alone, and a new consumer can subscribe without any change to the product service.

### Applying Changes Safely

| Concern | What to do |
| --- | --- |
| Duplicates and replays | Delivery is at-least-once. Store the log position or row version with each derived record and ignore anything older. Elasticsearch's external versioning rejects a document version lower than the stored one. |
| The first copy | A new consumer needs the existing rows too. Take a consistent snapshot, record its log position, load it, then stream changes from that position. |
| Schema changes | A renamed column changes every event. Version the event format, or publish from a stable view of the table. |
| A stalled connector | A PostgreSQL replication slot keeps write-ahead log on the primary until the connector confirms it. A connector that is down for hours can fill the primary's disk. Alert on slot lag and cap the retained log. |
| Lag | Search can show $18 for a few seconds after the change to $17. Monitor the time from commit to apply, and recheck the authoritative price at checkout. |

### Change Data Capture and the Outbox

CDC on business tables publishes row changes such as “`price` changed in `products`,” which exposes the internal schema to every consumer. The [[#Transactional Outbox Protects Committed Events]] pattern publishes a deliberate event such as `PriceChanged` instead. The two combine well. Write the outbox row in the business transaction, and let the CDC connector read the outbox table rather than polling it. [Debezium documentation](https://debezium.io/documentation/)

# Module 6 — Designing Scalable Systems — Case Studies

## URL Shortener

### Requirements and Access Pattern

A service such as Bitly or TinyURL accepts a long URL and returns a short URL. Clicking the short URL redirects the reader to its destination. **URL writers** create mappings and **URL readers** resolve them. Assume each code maps to one destination at a time. Two creators may shorten the same URL and receive different codes so they can track their links separately. Use seven characters drawn from `a–z`, `A–Z`, and `0–9` for **62 possible symbols** per position. Pick them randomly to avoid visibly sequential codes.

| Requirement | Design Consequence |
| --- | --- |
| Availability | A redirect outage breaks existing links everywhere people use them. Keep the read path available independently of the creation path. |
| Scalability | A viral post can generate a burst of requests for one code, in addition to normal traffic across many codes. |
| Latency | Resolve a mapping in milliseconds because the redirect adds an extra round trip before the browser can load the destination. |
| Durability | Preserve mappings because they can be published on business cards, in PDFs, or in old emails. Honor any explicitly defined expiry separately. |

### Capacity Planning

| Input | Calculation | Result |
| --- | --- | --- |
| 100 million creations per month | Divide by about 2.6 million seconds per month | About **40 writes/s** |
| 100:1 read-to-write ratio | `40 × 100` | About **4,000 redirects/s** |
| 10× peak multiplier | `4,000 × 10` | About **40,000 redirects/s** at peak |
| 500 bytes per record | `100 million × 500 bytes` | About **50 GB/month** |
| Five years of retention | `50 GB × 60` | About **3 TB** before replication and other database overhead |
| Seven Base62 characters | `62⁷` | About **3.5 trillion** codes, almost **3,000 years** of new codes at the assumed rate |

The storage example assigns **7 bytes** to `short_code`, about **200 bytes** to `long_url`, **8 bytes** each to `created_at` and `user_id`, and about **277 bytes** to metadata and analytics. Actual URLs vary with query strings, tracking parameters, and encoded data. The rounded 500-byte estimate leaves room for fields such as expiry. The code-space estimate counts all possible codes. A random allocator must still handle collisions before those codes run out.

### Code Generation and Collision Handling

Base62 needs about 6 bits per character because `2⁵ = 32` and `2⁶ = 64`. A UUID contains 128 bits and has 32 hexadecimal characters before separators. Encoding its full value in Base62 still takes up to **22 characters**. Its collision probability is tiny, and the service still needs a uniqueness guarantee for the resulting mapping.

| Method | Mechanics | Trade-Off |
| --- | --- | --- |
| Random Base62 code | Generate a random value inside the code space and encode it. If an existing mapping owns the candidate, generate another. | Fits seven characters and avoids a visibly increasing sequence. Concurrent writers need an atomic insert-if-absent or a unique constraint so two writers cannot claim the same code. |
| Snowflake-style ID | Combine a timestamp, a machine ID, and a sequence number in a 64-bit identifier. Distinct machines generate IDs independently once their machine IDs are assigned. | Base62 takes about **11 characters**. The full ID preserves uniqueness with the generator's clock and worker-ID guarantees, and its structure can make it predictable. Hashing or truncating to seven characters reintroduces collisions. |
| Reduced alphabet | Omit visually confusable symbols such as uppercase `O` and lowercase `l`. For example, a 55-character alphabet permits 55 choices per position. | Easier to read aloud or type manually. Recalculate the code space for the chosen alphabet. |

**How often will the next insert collide?** After five years at 100 million creations per month, six billion codes are in use if all mappings are retained. With uniform random selection, the next candidate collides with probability `6B / 62⁷ ≈ 0.17%`, about one in 587. Collisions across the lifetime of the system are expected. Make `short_code` the primary key and attempt one insert. On a uniqueness conflict, generate a fresh code and retry with a bounded retry budget. A preliminary lookup adds work and a concurrent writer can still claim the code before the insert.

### Write and Read Paths

Start with one service and one database. The writer sends a long URL, the service generates and persists the mapping, and the response contains the short URL. The reader sends the short code and receives a redirect. Measure the indexed lookup at peak. Cache repeated reads when storage capacity or latency warrants it. Creation and redirect handlers can share a deployment until they need independent scaling or failure isolation.

```mermaid
flowchart TB
    W["Create short link"] --> A["Generate code"]
    A -->|Insert if absent| D["Durable mappings"]
    R["Open short link"] --> C["Redirect service and cache"]
    C -->|Miss: fetch mapping| D
    D -->|Destination URL| C
    C --> H["HTTP redirect with Location"]
```

1. **Create.** Route `POST /links` to the write handler. Enforce the caller's quota, generate a code, and insert the mapping. Return the short URL after the insert commits.
2. **Redirect.** For `GET /{code}`, look up the destination, using the cache if deployed. On a miss, read the database and populate the cache. Return the destination in the `Location` header. A **301** suits a permanent mapping that clients may cache. For an editable link whose future clicks should reach the service, send a **302** with `Cache-Control: no-store`. The service can still cache the underlying mapping internally and invalidate it on edit. [HTTP caching rules](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.2.5)

The primary access pattern is `short_code → long_url`, with no multi-record transactions or joins in the core lookup. DynamoDB and Cassandra fit the horizontally scalable key-value workload. Other options include MongoDB and SQL databases such as MySQL with Vitess or PostgreSQL with Citus. The data model matters more than the label because the latency budget depends on efficient key access.

### Cache Sizing and Viral Links

- **Cache-aside.** The read handler checks the shared cache, fetches a missing mapping from storage, and fills the cache for the next reader. With an LRU eviction policy, inactive entries give way to recently accessed codes.
- **Working-set estimate.** Using the 80/20 traffic assumption, retain 20% of the last year's 1.2 billion codes. `240 million × 500 bytes ≈ 120 GB`. Four 64 GB nodes offer 256 GB of aggregate raw memory. Capacity planning also accounts for replicas, data-structure overhead, and space for growth.
- **Single hot key.** A viral code can overload one Redis shard because every lookup hashes to the same key. Store exceptionally hot mappings in local memory on the read-service instances. At **100,000 redirects/s** across **20 instances**, each handles about **5,000 requests/s** from local memory, assuming even load balancing.

**Practice.** The service receives **40,000 redirects/s**. Normally the local and shared caches together serve **95%** of redirects. During a rollout their combined hit rate drops to **80%**. Assuming one database read per cache miss, how many reads reach storage in each case? If the database can sustain **5,000 reads/s** within the latency target, can it handle the rollout?

**Worked answer.** At 95%, the database handles `40,000 × 0.05 = 2,000 reads/s`. At 80%, it handles `40,000 × 0.20 = 8,000 reads/s`. Redirect traffic stayed constant, but database load quadrupled and exceeds capacity by **3,000 reads/s**. To stay within budget, the caches must serve at least `1 − 5,000 / 40,000 = 87.5%` of redirects. Warm popular mappings before shifting traffic and stage the rollout while watching database reads and redirect latency.

### Availability, Durability, and Design Validation

Try two failures. **A cache node disappears:** replay peak redirect traffic against the surviving cache and database, and measure misses and latency. **The database primary disappears just after a create:** check whether the acknowledged code still resolves after promotion. Decide which failures a committed mapping must survive, place durable copies accordingly, and restore a backup in a drill. The cache can be rebuilt from the mapping store.

Validate the result against the workload. The write service handles about **40 writes/s on average**, the layered caches and replicas serve **40,000 redirects/s** at peak, and the database needs about **3 TB** over five years. Suppose the lookup budget is **under 1 ms** for cache hits and **under 10 ms** for misses within the service region. Network travel to the reader adds time. Redundant components serve availability, and database replication plus backups serve durability. API details, schema, and monitoring are additional interview deep dives.

## Google Maps

### Requirements and Scope

The design focuses on the backend for the web and mobile map clients. Users can pan, zoom, and scroll the map at their current or specified location. They can search addresses, landmarks, or businesses with autocomplete. Directions provide step-by-step instructions for driving, walking, cycling, or transit. GPS shows the user's position. Live traffic shows congestion and accidents. Nearby search finds points of interest such as restaurants and gas stations. Pre-downloaded maps provide limited offline functionality.

| Design Target | Value or Implication |
| --- | --- |
| Map tile load | Billions of requests per day. Most requests can reuse tiles shared by other users viewing the same area and zoom. |
| Routing load | Hundreds of millions of route requests per day. Spikes in one area can require both new route computations and current traffic data. |
| Latency | **Under 100 ms** for tile requests and **under 200 ms** for route calculations. |
| Availability | **99.999%** uptime target, with seamless failover and disaster recovery. |
| Cost | Control storage and compute by caching reusable data and serving it close to the client. |

### Services, APIs, and Data Paths

Web browsers and mobile applications send REST requests through an **API gateway**. The gateway routes to separate tile, search, routing, traffic, location, and nearby-places services. The architecture includes Redis for frequently reused data, an external CDN for tiles, a spatial database for map and place data, a traffic database for dynamic observations, and Kafka and Flink for streaming traffic. Location updates travel over a separate connection from the client to the location service.

```mermaid
flowchart TB
    Client[Web and mobile clients] -->|REST| Gateway[API gateway]
    Client -->|Tiles| CDN[CDN]
    Client -->|Positions| Location[Location]
    Gateway --> Tile[Tiles]
    Gateway --> Search[Search]
    Gateway --> Nearby[Nearby]
    Gateway --> Route[Routing]
    Gateway --> Traffic[Traffic]
    Gateway --> Location
    CDN -->|Miss| Tile
    Tile --> Spatial[(Spatial database)]
    Search --> Spatial
    Nearby --> Spatial
    Route -->|Roads| Spatial
    Route -->|Speeds| Traffic
    Traffic --> Cache[(Redis cache)]
    Traffic --> TrafficDB[(Traffic database)]
    Observations[Traffic observations] --> Kafka[Kafka] --> Flink[Flink] --> TrafficDB
    Flink -->|Live updates| Traffic
```

| Service | Responsibilities and API Examples |
| --- | --- |
| **Map Tile** | Resolve tiles by zoom and grid position with `GET /tiles/{z}/{x}/{y}`. `POST /tiles/bulk` batches requests when a viewport needs multiple tiles. |
| **Search** | Find a named place with `GET /search?query={keyword}&location={lat,lon}` or translate an address into coordinates with `GET /geocode?address={address}`. Location context helps interpret a query like "pizza near me." |
| **Routing** | Compute directions through a graph of connected road segments. Estimate segment costs from live traffic where available, with historical traffic data providing estimates where current observations are sparse. |
| **Traffic** | Kafka buffers incoming observations. Flink sends processed updates directly to the traffic service for live road conditions and writes them to the traffic database for traffic queries and route calculations. |
| **Location** | Accept device positions through `POST /location` and retrieve a known user position through `GET /location/{userId}`. GPS can update the user's position without downloading a fresh base map. |
| **Nearby Places** | Find points within a radius using `GET /nearby?location={lat,lon}&radius={radius}` and add a place with `POST /place`. For example, search for restaurants within **5 km** of `37.7749, -122.4194` in San Francisco. |

### Spatial Data, Traffic Data, and Caching

- **Tile retrieval.** A tile covers one portion of the map at a particular zoom. A quadtree subdivides large cells into four smaller cells, giving finer detail in some areas. Fetch the tiles intersecting the viewport. Panning often reuses some existing tiles, while zooming changes the tile set. Populate the CDN from the spatial data or tile-generation path and serve cached tiles close to users. Tiles for the base map can be reused independently of live traffic and user position.
- **Static data.** Roads, landmarks, and points of interest belong in the spatial data layer. PostGIS adds spatial types and index-backed queries to PostgreSQL, Spanner provides distributed relational storage, and H3 assigns positions to hierarchical spatial cells. A geographic index narrows candidates for a radius search, with coordinates used to apply the actual distance constraint. See [[#Geospatial Indexes]].
- **Dynamic data.** Traffic conditions and user location updates change repeatedly. Kafka decouples traffic-event producers from Flink processing. The traffic database stores observations by road and time, including representative speed and congestion. Redis can serve reusable short-lived results while the live stream continues to update traffic. Match the cache lifetime to freshness needs, since a cached tile and a congested road segment change at different rates.
- **Route flow.** The client sends origin, destination, and travel mode, and the gateway routes the request to the routing service. The service reads the spatial road network, applies segment costs informed by current and historical traffic, and returns directions and estimates. A traffic update can change the preferred route without changing the road graph.

Compare the fields needed for place records and traffic observations.

```sql
CREATE TABLE Places (
    place_id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    category TEXT,
    rating FLOAT
);

CREATE TABLE TrafficData (
    traffic_id BIGSERIAL PRIMARY KEY,
    road_id BIGINT,
    timestamp TIMESTAMP,
    average_speed FLOAT,
    congestion_level INT
);
```

`Places.category` can distinguish a restaurant from an ATM and `rating` holds the average user rating. `TrafficData.road_id` identifies the road, `timestamp` records when data was collected, and `congestion_level` uses a **1–5** scale. For nearby search, retrieve the position, query the spatial index around that position, apply the radius and category, and return matching places. Traffic queries read the newest or historical observations for a road segment, a separate access pattern from searching points by distance.

## Distributed Storage — AWS S3

### Requirements

Design a service for securely storing and retrieving objects. Buckets provide logical groupings that clients can create, list, and delete. Object metadata tracks fields such as size, type, creation date, and custom tags. Object versioning allows earlier data to be recovered after an overwrite. Replication across servers or regions keeps data available through failures.

| Goal | Design Implication |
| --- | --- |
| Scalability | Add capacity for object bytes and request traffic independently. |
| Durability | Preserve data through hardware failures using redundant placement and recovery. |
| Availability and recovery | Sustain service after individual server failures and plan recovery or failover for regional disruptions. |
| Latency and performance | Route uploads and downloads efficiently, place them close to clients when possible, and prevent busy storage nodes from becoming a bottleneck. |
| Security | Apply authentication, authorization, role-based permissions, and encryption to object handling. |
| Cost | Balance full replication, erasure coding, and tiered storage according to the workload. |

### Evolution of the Architecture

| Stage | What the Design Adds | Remaining Problem or Benefit |
| --- | --- | --- |
| Single server | One API server handles upload, download, and delete and stores the files. | One host bounds capacity, performance, and reliability. Losing the host can lose the data. |
| Multiple servers | A load balancer distributes requests across API servers. | A later request can reach a different server than the upload. Local file paths on API instances no longer suffice. |
| Metadata service | A shared service maps buckets, object keys, and versions to storage nodes. API servers can find a file regardless of which one first received the request. | Metadata and file bytes can scale separately. Replicate the metadata service so the locator itself can survive node failure. |
| Storage replication | Each object can be stored on multiple storage nodes. Separate object replicas from metadata replicas and spread copies across failure domains. | A surviving copy can serve the object when one file server fails. |
| Multiple regions | Region A and Region B each have a load balancer, API servers, a storage-node pool, and metadata nodes. DNS and a cluster manager help clients reach the appropriate region. | Place data and route requests with awareness of location, regional load, and data affinity. Replication and failover policy determine whether the data is available in another region. |

### Regional Routing, Upload, and Download

The example uses `storage.example.com` as the global entry point and `us-east.storage.example.com` as a regional endpoint. The **cluster manager** selects a region using **user location, regional load, and data affinity**. DNS is part of resolving the entry point or regional target. The region's load balancer then selects a healthy API server. Region selection can account for where the object resides, while intra-region load balancing spreads traffic across API replicas.

The API tier authenticates the client and performs bucket, object, and version operations. For an upload, authorize the write, choose storage placement, transfer the bytes, replicate as required, and record the location and version in metadata. The **presigned URL** example allows the client to transfer the object using a short-lived, scoped URL, reducing the need to relay the payload through the coordinating service. For a download, identify the bucket, key, and requested version if given, locate a healthy copy using metadata, authorize the read, and return the bytes or a scoped download URL. Keeping file placement in metadata allows a replica to substitute for an unavailable storage node.

### Mock Metadata Store

| Object | Bucket | Version | Size MB | Creation Date | Region | File Servers |
| --- | --- | --- | --- | --- | --- | --- |
| `file1.jpg` | `user-photos` | `v1` | 2.5 | 2025-01-10 | `us-east-1` | `FS-101`, `FS-102` |
| `file1.jpg` | `user-photos` | `v2` | 3.0 | 2025-01-15 | `us-east-1` | `FS-103`, `FS-104` |
| `report.pdf` | `business-docs` | `v1` | 1.2 | 2025-01-12 | `us-west-2` | `FS-201`, `FS-202` |
| `presentation.pptx` | `business-docs` | `v1` | 5.4 | 2025-01-18 | `eu-central-1` | `FS-301`, `FS-302` |
| `video.mp4` | `user-videos` | `v1` | 150.0 | 2025-01-20 | `us-east-1` | `FS-105`, `FS-106`, `FS-107` |
| `backup.zip` | `system-backups` | `v1` | 500.0 | 2025-01-22 | `us-west-2` | `FS-203`, `FS-204`, `FS-205` |

Version tracking spans three layers. The **metadata store** retains history, so `file1.jpg` can have two distinct mappings. The **storage layer** keeps each version's bytes separately and applies lifecycle policies, for example moving old versions to a colder tier. The **API layer** handles version-aware requests, resolving the default version for ordinary reads and an exact version when requested. Here `v2` has a different size and lives on different file servers. Retrieving `v1` still takes the client to `FS-101` or `FS-102`.

### File Server Optimization

- **Storage tiers.** Use NVMe drives for hot data, HDDs for cold data, and tape archives for rarely retrieved data. Lower-cost tiers trade retrieval speed for capacity and price.
- **Caching.** Use memory and SSD caches for frequently accessed objects. Caches absorb repeat reads, while durable storage and its redundancy retain the authoritative bytes.
- **Load monitoring.** Observe I/O and capacity so uploads can be distributed dynamically across file servers. Balance I/O as well as the number of files, since objects differ greatly in size and popularity.
- **Erasure coding.** Split a file into chunks and create parity blocks. With enough surviving chunks and parity, recover unavailable data without keeping a full copy on every participating server. The storage savings come with encoding and repair work and may require reading from more than one node. [[#Replication or Erasure Coding]] works through the numbers.

## Airline Reservation System

### Requirements and Traffic

- Search by date, route, and seat class. Book or cancel tickets, show current seat availability and pricing, manage profiles with loyalty points and frequent-flyer benefits, and send booking-confirmation and flight-status notifications.
- Design for **99.99% availability** and **under 200 ms** flight search. Keep booking transactions ACID. Handle holiday demand, flash sales, and weather disruptions without allowing them to overload the booking path.
- Size for **50 million daily searches and 5 million ticket bookings on peak days**. The peak-day totals imply a 10:1 search-to-booking ratio and averages of roughly 580 searches/s and 58 bookings/s across that day. Instantaneous flash-sale or disruption traffic can be much higher and can concentrate on a few flights.

### Web and Mobile, Flight Search, and Seat Inventory

- **Clients and seat maps.** React/Next.js serves the web client and React Native serves mobile. The CDN distributes SVG-based seat layouts. The seat inventory service sends changes over WebSocket connections so the app can update live availability while reusing the SVG layout.
- **Elasticsearch.** The flight search service indexes searchable routes, dates, schedules, availability, and prices. Fuzzy search handles misspellings such as `Paree` for `Paris`. A horizontally scalable index handles searches independently of the booking database.
- **Redis for searches.** Cache common routes to reduce database and index load. Use short TTLs for prices and invalidate cached results promptly when surcharges, schedules, or relevant availability changes. Recheck the current total and seat state during checkout.
- **Seat holds.** Pre-create one PostgreSQL row per seat on each flight departure. Its key is `(flight_id, seat_number)`, where `flight_id` identifies that departure. A five-minute hold promises the traveler an exclusive right to confirm until the deadline. The row records the state, a fresh hold ID, its booking ID, and the expiry. The same database decides who may acquire, confirm, or release the seat.
- **Read models.** A route-and-date store such as Cassandra can serve schedules. Redis or a search index can serve seat maps that briefly lag. A traveler may tap a seat that looks free and receive “seat unavailable” when the authoritative hold transaction runs.

### Booking, Payment, and the Saga

```mermaid
sequenceDiagram
    actor Traveler
    participant Seats as Seat inventory
    participant Booking as Booking
    participant Provider as Payment provider
    participant DB as PostgreSQL
    Traveler->>Seats: Request seat 12A
    Seats->>DB: Claim an available or expired seat in a transaction
    DB-->>Seats: Commit hold H1 for five minutes
    Seats-->>Traveler: Return H1 and deadline
    Traveler->>Booking: Pay for seat held by H1
    Booking->>DB: Save pending payment attempt and key
    Booking->>Provider: Charge with an idempotency key
    alt Charge succeeds
        Provider-->>Booking: Charge accepted
        Booking->>DB: Lock seat and check hold owner and deadline
        alt H1 still owns an unexpired hold
            Booking->>DB: Commit charge, confirmed seat and confirmation event
        else H1 expired or was replaced
            Booking->>DB: Commit charge, refund pending and refund event
        end
    else Charge outcome unknown
        Booking-->>Traveler: Payment pending
        Booking->>Provider: Reconcile original attempt
    else Charge declined
        Booking->>DB: Record decline and release only H1 if still held
    end
```

1. **Acquire.** In a short transaction, lock the seat row with `SELECT ... FOR UPDATE`. Under the lock, check state and the database's current time. An available seat or an expired hold can be claimed. Save the new hold and deadline, then commit before returning to the traveler. A retry of the same request returns its recorded hold and original deadline. Release the row lock before calling the payment provider. [PostgreSQL row locks](https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-ROWS)
2. **Charge.** Save a pending payment attempt and its provider idempotency key before submitting the charge. After a timeout, return pending and reconcile the original attempt. A definitive decline releases the seat only if it is still held under this hold ID.
3. **Confirm or refund.** On success, lock the payment attempt and seat in a transaction. A replay of a handled payment returns the stored outcome. For a new result, record the charge. Confirm only if the seat is held, the hold and booking IDs match, and the deadline is still in the future when checked under the lock. In PostgreSQL, use `clock_timestamp()` for this check because a transaction may have started before it waited for the lock. Otherwise leave the seat alone and mark the payment `refund_pending`. Commit the outcome and its outbox event together. [PostgreSQL time functions](https://www.postgresql.org/docs/current/functions-datetime.html#FUNCTIONS-DATETIME-CURRENT)
4. **Publish and recover.** A relay publishes the committed event to Kafka. Consumers deduplicate by event ID. A refund worker retries with a stable refund key until it resolves the payment. A confirmation consumer can notify the traveler and update the seat map. See [[#Transactional Outbox Protects Committed Events]].

**Trace a late charge.** Ana holds 12A until 10:05. At 10:05:01 Ben acquires a new hold. At 10:05:02 Ana's payment succeeds. Ben has yet to pay, so a check for an existing *confirmed booking* would find none. Checking the current hold ID catches the conflict. Ben keeps his hold, and Ana sees a refund pending. If Ben had never arrived, the deadline check would still prevent Ana's expired hold from confirming.

### Example Records and Consistency Decisions

| Record | Fields and Example |
| --- | --- |
| Seat inventory | `flight_id`, `seat_number: 12A`, `state: HELD`, `hold_id: H2`, `booking_id: B2`, `expires_at: 10:10:01`. This is Ben's hold on one departure. |
| Booking | `booking_id`, `user_id`, `flight_id`, `seat_number: 12A`, `booking_status: CONFIRMED`, `created_at`, `updated_at`. |
| Refund request | `event_type: refund_requested`, `event_id`, `payment_id`, `booking_id`, `reason: hold_expired`. This describes the action owed to Ana. |
| Confirmation event | `event_type: booking_confirmed`, `event_id`, `payment_id`, `booking_id`, `flight_id`, `seat_number`. A check-in service can later look up the confirmed booking before issuing a boarding pass. |

During a partition, cached seat maps can continue serving browsers. If the seat owner is unreachable, the API cannot promise a new hold or confirm a purchase. A payment already in flight can remain pending until its outcome and the authoritative seat state can both be checked.

## Stock Broker System

### Scope and Requirements

The broker accepts investors' orders and routes them to an exchange such as Nasdaq. The exchange's matching engine finds counterparties and sends execution reports. A **market order** seeks execution at available prices. A buy **limit order of $50** only executes at $50 or below, and can remain open if the required price or quantity is unavailable.

Clarify whether the design covers portfolio management, fund transfers, or settlement in addition to execution. Ask whether all orders go to external exchanges or whether the broker can match them internally, which exchanges and protocols are supported, what order-routing priority is needed, what volumes and latency targets apply at peak, and whether availability is required around the clock or mainly during market hours. Decide how to handle partial fills, rejections, delayed callbacks, and portfolio freshness.

| Area | Requirement |
| --- | --- |
| Placement and validation | Accept buys and sells, including market and limit orders. Validate balances, margin, and other risk limits before routing. |
| Routing | Deliver valid orders to the correct exchange. Use at-least-once delivery so an order can be retried after a failure. Deduplicate external submissions by a stable order ID. |
| Execution reporting | Handle asynchronous fills, partial fills, and rejects. Track acceptance or pending status separately from final execution. Update trade status and the affected customer balances together. |
| Portfolio and notifications | Serve balances, open orders, positions, and trading history. Notify the user and publish internal events for filled, partially filled, and rejected orders. |
| Performance and availability | Scale horizontally for bursts, especially around market open and close. Keep the broker available during trading hours and use retry or fallback paths when the exchange connection is disrupted. |
| Consistency and reliability | Use transactions and strong consistency for order transitions and balances. Derived views and notifications can converge asynchronously where the product permits it. |

### From Order Submission to Exchange Callback

1. **Gateway.** Web and mobile clients send orders through an API gateway for authentication, rate limiting, and request validation. A load balancer distributes requests across Order Management Service instances.
2. **Order Management Service.** Validate the order, use Redis for frequently needed values, and record the new order plus its routing outbox entry in one transaction before returning acceptance. An idempotency key lets a client retry without creating a second order. Authoritative risk checks need current balances and any already-reserved buying power.
3. **Queue and workers.** Publish to one Kafka topic with many partitions keyed by `customer_id`. Orders for a customer are processed in partition order while different customers can be handled in parallel. A connector worker consumes the record and sends it to the exchange, using **FIX** as the protocol example. The durable queue absorbs bursts and keeps exchange latency off the initial request path.
4. **Exchange.** The matching engine receives buys and sells. Before accepting an order, the exchange can report it as **Pending New**. It then reports **New** when it accepts the order or **Rejected** when it refuses it. An accepted order can move to **Partially Filled** and **Filled**, or end as **Canceled** or **Expired**. Submission or acceptance alone does not establish the final fill quantity or price.
5. **Callback handler.** Apply a new execution to the order and balance and record its notification in the same database transaction. After commit, an outbox relay publishes the notification to Kafka for portfolio updates and user notifications.

### Trade State and Idempotent Database Updates

| Trade ID | Customer ID | Symbol | Quantity | Status | Reason |
| --- | --- | --- | --- | --- | --- |
| 101 | 1001 | XYZ | 50 | `OPEN` | `NULL` |
| 102 | 1002 | ABC | 10 | `OPEN` | `NULL` |
| 103 | 1002 | XYZ | 20 | `EXECUTED` | `NULL` |
| 104 | 1003 | DEF | 5 | `FAILED` | Insufficient funds |
| 105 | 1004 | XYZ | 100 | `OPEN` | `NULL` |

For a buy order filled in one execution, the broker must debit the customer exactly once even if two workers receive the same callback. In this PostgreSQL example, each trade references one existing customer balance, and `:tradeAmount` is the validated cost of the fill. The conditional update returns the customer ID only when it moves the trade from `OPEN` to `EXECUTED`.

```sql
WITH executed_trade AS (
    UPDATE trades
    SET status = 'EXECUTED', updated_at = NOW()
    WHERE trade_id = :tradeId AND status = 'OPEN'
    RETURNING customer_id
)
UPDATE balances AS b
SET amount = amount - :tradeAmount, updated_at = NOW()
FROM executed_trade AS t
WHERE b.customer_id = t.customer_id
RETURNING b.customer_id, b.amount;
```

**Replay the callback.** Customer 1001 has **$500**. The first callback reports that trade 101 filled for **$100**. The trade changes to `EXECUTED`, its customer ID feeds the debit, and the statement returns a **$400** balance. The same callback arrives again. Trade 101 is already `EXECUTED`, so the first update returns zero rows. The debit therefore matches zero balances, and the customer still has **$400**.

**Partial fills** require a different condition because one order can produce several valid executions. Insert each execution under a unique exchange execution ID (scoped to the exchange). Debit the fill and advance the order's filled quantity only when that insert succeeds, all in the same transaction. Record any notification in the outbox with the new execution. For a rejection, store the reason and release the unused reservation.

### Throughput, Worker Sizing, and Integration Choices

| Estimate | Calculation |
| --- | --- |
| Trading day | **3 million trades** across **6.5 hours**, or **23,400 seconds**. |
| Average | `3,000,000 ÷ 23,400 ≈ 128` trades/s. |
| Peak | A **2–3×** burst factor yields **256–384 trades/s**. |
| Workers | At **2–3 trades/s per worker**, `384 ÷ 3 = 128` workers. At two trades/s, the same peak needs 192 workers before headroom. |
| Kafka partition count | **100–200 partitions** in one topic to use the parallel workers. Each partition has one active consumer in the group, and Kafka rebalances after membership changes. Place workers across clusters for availability. |

The exchange determines what it can emit, so the callback handler can turn either HTTP execution reports or exchange messages into internal events. At-least-once delivery makes retries safe at the transport level only when the database transition and execution ID make applying the event idempotent. Keeping order and balance changes transactional adds work to the callback path. The internal queue lets workers absorb bursts while the durable transaction preserves the ledger.

## E-Commerce Platform — Amazon

### Scope, Targets, and Architecture

The case study covers **product search, shopping cart, checkout, and recommendations**. Establish average and peak demand separately, especially for flash sales. Assume targets of **under 200 ms** latency and **99.99% availability**, with consistency requirements that vary by operation. Aim for a responsive product and cart experience while preserving orders, inventory, and payments.

Web, Android, and iOS clients connect through a CDN to an **API gateway** and **Application Load Balancer**. The gateway fronts independent Product, Search, Cart, Inventory, Order, Payment, Warehouse, and Recommendation components. The proposed storage choices include **DynamoDB**, **Aurora**, **Elasticsearch**, and **Redis**. Kafka topics carry updates such as inventory changes and successful payments to other services.

| Component | Design Role |
| --- | --- |
| Product and Search | The product service manages catalog data and sends it to the search index. Search serves indexed text queries and can use cached results where freshness allows. |
| Cart | Redis serves frequent cart reads and changes at low latency. At checkout, compare the cart snapshot with current inventory and prices. |
| Order and Payment | Keep transaction-sensitive records in Aurora. Use stable payment idempotency keys and persist payment status for safe retries and reconciliation. |
| Inventory and Warehouse | Update availability and coordinate fulfillment from successful-order or payment events. |
| Recommendations | Use a separate recommendation engine and data access path for product suggestions. That workload can scale and update independently of checkout. |
| DynamoDB | Horizontally scalable key-value or document access for services with high-volume access to catalog and operational data. |

### Search Index and Product Record

An example product is `p1`, **Wireless Headphones**, with description "Noise-cancelling over-ear headphones.", category `electronics`, price **149.99**, and keywords `bluetooth`, `audio`, and `music`. Product changes stream to Elasticsearch, for example through [[#Change Data Capture]], so search can use a query-optimized representation. Analyzers **tokenize, lowercase, and stem** text. Fuzzy matching tolerates typos in the user's query, and Elasticsearch ranks and returns relevant matches. The results page can narrow candidates with category and attribute filters.

The search index and CDN can lag a write. Invalidate the old price shown at the edge after a change where appropriate. For browsing, consider a **10-second TTL** and **stale-while-revalidate**, which serves a briefly stale cache entry while refreshing it in the background. A short cache lifetime keeps useful hits without allowing stock or prices to drift indefinitely. The checkout path validates price and availability against current data before attempting payment.

### Cart, Checkout, and Fulfillment

1. **Cart interaction.** Use Redis for the fast request path across millions of carts. Adding an item records the user's intent to purchase it. A browsing-time cart can contain an item whose price or availability has since changed.
2. **Cart validation.** Fetch current inventory and price for the line items, check quantities, and calculate the actual checkout total. If the stock changed, resolve it before charging. Under concurrent purchases of a scarce item, the inventory service needs an atomic reservation or equivalent conditional change.
3. **Payment.** Associate the payment attempt with an idempotency key. Use the same key for the same operation after a timeout and check the provider's outcome before retrying or using a fallback provider. A matching successful attempt can return the saved outcome.
4. **Inventory and warehouse updates.** Publish the payment-success event to Kafka and process fulfillment asynchronously. Inventory updates and warehouse work can retry without holding the user's request open. Consumers deduplicate events to avoid applying an inventory decrement or creating a shipment twice.

Suppose **10,000 users** check out at once while the payment gateway slows down. Queueing and rate limiting flatten the spike, while strong inventory and payment checks keep the order correct. A payment-provider interruption can hold or fail checkout while product search and carts remain available.

### Storage Cost and Failure Handling

| Workload | Storage Example |
| --- | --- |
| Active user-facing databases | SSDs where low latency justifies the cost. |
| Searchable logs | Indexed HDD-backed log storage as a lower-cost choice for suitable access patterns. |
| Infrequent archival data | HDDs or a colder archive tier. |
| Rare retrievals | Cloud archival storage, with the access latency and retrieval cost accounted for. |

Pair **flash sales** with rate limiting and queueing, **payment failures** with controlled retries and fallback options, and **database outages** with failover and log replay. Redundancy and health checks support fault tolerance. Chaos engineering exercises these paths by introducing a controlled failure and observing recovery. Choose the consistency and freshness level per operation so search, caching, order state, and payment each meet the appropriate requirement.

## Distributed Queue

### Requirements and Architecture

Direct producer-to-consumer communication couples their timing, capacity, and failures. A queue buffers messages so a producer can send while the consumer is busy or offline. Consumers receive and process at their own pace. RabbitMQ, Apache Kafka, and ActiveMQ are examples of systems used for asynchronous messaging.

- **Producer** calls `sendMessage` with a queue ID and message. The system routes it, stores it, and acknowledges it at the durability point required by the queue.
- **Consumer** calls `receiveMessage` for a queue ID. Received messages can stay hidden until the consumer acknowledges processing or the visibility timeout expires.
- **Queue management** can expose create and delete APIs or create queues automatically on first use. Clarify the expected message volume, acceptable sender and receiver latency, retention, and whether FIFO is strict or relaxed.
- **Nonfunctional goals** are durability through replication, scale by adding resources, low latency and high throughput through implementation and infrastructure choices, and high availability through redundancy and failover.

```mermaid
flowchart TB
    C["Producer sends or consumer receives"] --> V["Virtual IP"]
    V --> L["Load balancer"]
    L --> F["Stateless frontend"]
    F -->|Where does this queue live?| M["Metadata service"]
    M --> MD[("Metadata database")]
    F -->|Send or receive| Q[("Queue backend chosen by metadata")]
```

For example, DNS can map `vip.queue-system.com` to **VIP1**, **VIP2**, and **VIP3**. The VIP1 load balancer distributes to frontend hosts **1–2**, VIP2 to **3–4**, and VIP3 to **5–6**. Clients use a stable address while load balancers distribute work and healthy frontends can replace failed instances. Frontends validate producer requests, deliver messages to consumers, and look up placement before talking to the storage backend.

### Queue Metadata and Backend Placement

A queue is a logical name or ID. Backend hosts hold the payloads. The metadata service tracks message placement, producer–consumer relationships, and queue configuration and state, including offsets or delivery status as appropriate to the queue. Frontends need a consistent answer about which host currently serves a queue, including after failover. Options discussed include **Paxos** or **Raft** for agreement, **ZooKeeper** for coordination, and **consistent hashing** to place queues or route lookups while limiting movement when capacity changes. The metadata database can use **PostgreSQL** or **Cassandra** depending on its access, consistency, and scale requirements.

| Backend design | Routing example | Trade-offs |
|---|---|---|
| Leader-based | Producer sends to `q1` through one frontend. A separate frontend handles a consumer receiving from `q1`. Each queries metadata and routes to **B**, elected by the **in-cluster manager**. A, C, D, and E follow B. When B fails, the manager elects **A** and metadata redirects both paths. | One leader can assign a clear order and coordinate delivery. Its capacity limits that queue's throughput, and an election can briefly interrupt access. Replication protects messages when the leader fails. |
| Cluster-based | The **out-of-cluster manager** coordinates A, B, C, and D through the metadata layer. In the `q2` example, send routes through **A** and receive through **C**, with **D** as an alternate receive path. | Replicated access allows multiple backends to serve the same logical queue. Claims and deletions must propagate across serving backends. Strict FIFO requires additional coordination when operations can land on different nodes. |

### Delivery and Durability Choices

| Choice | What to specify |
|---|---|
| FIFO ordering | Strict FIFO delivers in order and constrains concurrency when an early message is slow. Relaxed order gives more freedom to spread work across consumers. Per-key or per-partition FIFO is an option when only related messages need order. |
| Queue creation and deletion | Choose automatic creation or explicit API setup. Keep queue configuration and routing discoverable by frontends and control who can create, delete, send to, and receive from each queue. |
| Replication and durability | Synchronous replication waits for the configured replicas before acknowledging and adds write latency. Asynchronous replication acknowledges earlier and can lose acknowledged messages if the serving node fails before replication. |
| Deletion and delivery semantics | Delay deletion until the consumer finishes and acknowledges. Hide the message during a **visibility timeout**. If the consumer crashes or exceeds that timeout, it becomes available again. With at-least-once delivery, make processing safe to repeat. |
| Pull versus push | Pull lets the consumer control its rate. Long polling avoids repeated empty responses. Push can deliver as soon as a message becomes available and requires backpressure and retry handling for slow consumers. |
| Security | Authenticate clients, authorize by queue and operation, and encrypt messages in transit and at rest as required. |

## Multiplayer Online Game

### Scope and Capacity

Design a competitive first-person shooter in the style of PUBG, Call of Duty, or Fortnite. A match lasts **20–30 minutes**, supports up to **100 players**, and has multiple modes. The global target is **10 million concurrent players** and **100,000 simultaneous matches** across North America, Europe, and Asia. Target **sub-50 ms latency**, **128 Hz** for ranked play, and **60 Hz** for casual play. At 128 Hz the server has about **7.8 ms** per tick to read input, advance the simulation, resolve interactions, and send state updates. At 60 Hz it has about **16.7 ms**.

Scope includes skill-based matchmaking, persistent profiles and progression, leaderboards, chat, and anti-cheat. Replays are a possible extension. The availability target is **99.9%**. Purchases require durable, strongly consistent updates. Stats and leaderboards can converge asynchronously.

| Workload | Sizing and assumptions |
|---|---|
| Match processes | `10M / 100 = 100,000` concurrent matches or active game-server processes under the one-process-per-match assumption. Physical machines can host more than one process if they meet the tick latency budget. |
| Live updates | `128 × 100 × 100,000 = 1.28 billion` player updates per second across all ranked-rate matches. Keep these in the simulation and network path. |
| Outbound bandwidth | `50 B × 100 players × 128 Hz = 640 KB/s` per match server, or **64 GB/s** globally before optimisation. Reduce traffic with delta compression, area-of-interest filtering, and adaptive rates. Measure average recipients and bytes per tick. |
| Profiles | `10M × 10 KB = 100 GB` of hot profile data. |
| History | `10M × 100 historical matches × 5 KB = 5 TB`. |
| Matchmaking | `100,000 / (25 × 60) ≈ 67 matches/s`, or approximately **6,700 players/s** entering queues at 100 players per match. |
| Post-match writes | At a steady **100,000 concurrent matches** and an average match duration of **25 minutes**, about **67 matches/s** finish, or **240,000 matches/hour**. At 100 players per match and one **1 KB** write per player, that is about **6,700 writes/s** and **24 GB/hour**. Size for an assumed **10×** peak. |

### Client, Region, and Game Services

- **PC, console, and mobile clients** render, collect input, predict local movement and actions, and own the local UI. The server owns the official simulation. A peer-to-peer model can remove a hop but gives clients more authority and is harder to secure in a competitive game.
- **Static assets** such as maps, patches, and textures go through a CDN such as CloudFront or Akamai. A **GeoDNS global load balancer** directs gameplay traffic to a nearby US, EU, or Asia region to keep network delay within budget.
- **Authentication** is isolated from the game fleet. It reads accounts from **sharded PostgreSQL** and keeps active sessions in **Redis**. PostgreSQL holds durable accounts, profiles, inventory, and friends. User ID is a possible shard key.
- **Matchmaking** stores queues in Redis sorted sets ordered by matchmaking rating. A win raises rating and a loss lowers it. Begin within **±100 rating points** and broaden toward **±500** after about **30 seconds** of waiting. This trades skill similarity against wait time. Region and game mode constrain the eligible pool.
- **Session manager** receives the assembled match, allocates a regional game server, and returns connection details to players. Game servers can run as **C++** processes using **UDP** and running the authoritative simulation. Each tick applies inputs, updates physics, checks collisions, and distributes changes. Late packets for transient state can become obsolete before a retransmission arrives.
- **Redis** also serves fast session and leaderboard reads. **Cassandra** stores write-heavy, time-ordered match history. **Kafka** carries game-server events so expensive work stays outside the tick budget. Route `match_ended` to a stats processor that persists results, `suspicious_activity` to an anti-cheat analyser, and `player_stats` to analytics.

### Player A Fires at Player B

1. **Predict locally.** Player A's client displays the shot immediately and sends the input data to the server. The effect on B remains provisional.
2. **Transmit via UDP.** Budget a **20–50 ms** network hop. This path favours timely input delivery without waiting for an acknowledgement on each packet.
3. **Compensate for lag.** The server checks the recent state history from when A fired to determine where B was at that moment.
4. **Validate.** Server-side anti-cheat checks the proposed action against rules and the authoritative state, including whether the shot and target position were plausible.
5. **Apply the official result.** If valid, the server updates B's health in the match state.
6. **Broadcast and reconcile.** Suppose a damage delta goes to all **100 players** in **10–20 ms**. Clients apply the authoritative update and correct local predictions that disagree with it. A delta sends the changed data and limits bandwidth.

### Trade-offs and Anti-cheat Layers

| Decision | Trade-off |
|---|---|
| Server validation and client prediction | Server validation protects authoritative outcomes and introduces network delay. Client prediction makes controls responsive and requires reconciliation. Purchases use strong consistency. Noncritical display state and stats can lag. |
| Dedicated and shared game hosts | Dedicated resources give competitive matches and tournaments isolated, predictable performance and stronger separation at a higher cost. Sharing resources reduces cost and improves utilisation for casual play or testing, with the risk of contention. |
| Synchronous and asynchronous work | Critical actions and authentication can wait for a definitive response. Analytics and noncritical events gain throughput through asynchronous processing, which introduces retries, lag, and more complex failure handling. |

1. **Server-side validation.** Check movement distance against speed and elapsed time, reject impossible jumps, validate shots against walls, and flag implausible reactions. Track confidence and distinguish impossible actions from observations that may be explained by normal play.
2. **Statistical analysis.** Review a player's last **50 games**. The example compares `headshots / total_kills` with a **15%** baseline. A headshot ratio over **50%** and a **z-score above 3** flags abnormal accuracy for review. Aim jitter and tracking before a target is visible are separate signals. A statistical flag can trigger review before enforcement.
3. **Machine learning.** Look for anomalous mouse movement smoothness, reaction-time distributions, and aim-acceleration curves that basic rules miss.
4. **Client checks.** Compare game binary hashes, scan for known signatures in memory, and detect code injection or debugger activity. These checks provide an additional signal alongside authoritative server validation.

The practice exercise uses **Clash of Clans** to change the design assumptions. Consider how offline play and synchronisation of later updates would change state management. Record a timed design walkthrough, then review it for skipped clarifications, missing numbers, silence, filler words, and time management. Repeat **3–5 times**.

## Monitoring System

### Requirements and the Cost of Raw Metrics

Collect throughput, errors, response time, and percentiles across thousands of services. Example names are `requests_per_minute`, `error_count`, `avg_response_time`, and `p99_latency`. Keep **one-minute resolution** for recent data and **hourly buckets** for older data. A lightweight agent or SDK makes onboarding easy. The system must scale with the fleet, keep working during outages, give dashboards and automated readers predictable latency, and control storage cost.

| Estimate | Assumption and result |
|---|---|
| Cardinality | `10,000 services × 1,000 series per service = 10 million series`. A series is a metric name plus dimensions such as endpoint and region for a service. |
| Write throughput | `10M points/minute ÷ 60 ≈ 167,000 points/s`. The example characterises the system as roughly **10:1 write to read**, with continuous appends and time-range queries. |
| Storage | `10M points × 100 B = 1 GB/minute`, or approximately **1.4 TB/day** before rollups. A point includes the metric identity and dimensions, a timestamp, and a numeric value. |
| Per-instance explosion | `10,000 services × 100 instances × 1,000 metrics = 1 billion series` if every instance is retained as a separate dimension. A single service at **10,000 requests/s** can also produce **10,000 raw events/s**. Limit retained cardinality and aggregate before storage. |

Web APIs, frontend and backend services, applications and workers, and batch jobs emit metrics. Service owners read dashboards and investigate incidents. Alerting systems check thresholds, autoscalers use capacity signals, and anomaly detectors scan for unusual patterns. Automated readers use a continuous stream of timely data.

### Collection and Two Levels of Aggregation

| Collection model | Behaviour and scale trade-off |
|---|---|
| Pull, e.g. Prometheus or Nagios | The collector scrapes endpoints and controls scrape frequency. A failed scrape also exposes a missing service. At **10,000 services × 100 instances**, a scraper fleet has around **one million endpoints** to discover and poll. |
| Push, e.g. Datadog or New Relic | The service sends batches and controls when and what to emit. Outbound connections work through many firewalls, batches can be compressed, and short-lived jobs can flush before exiting. The receiver needs buffering and backpressure. The case study uses push at this scale. |

**Tier 1 — client-side aggregation.** An SDK or daemon runs on each host. An in-memory map accumulates values by metric and tag combination and flushes them once per minute. One flush might contain `request_count{service="payment"} = 1,247`, `error_count{service="payment", code="500"} = 3`, and `latency_sum{service="payment"} = 45,230 ms`. A metric updated at **10,000 events/s** can produce one aggregate per minute. Carry counts and sums to compute weighted averages. Maintain mergeable distributions or histogram buckets when rolling up percentiles.

**Tier 2 — server-side aggregation.** Combine counters across instances for service-level totals, align batches that arrive at slightly different moments to the same minute, and reduce cardinality by retaining selected dimensions. The example collapses `payment-instance-01`, `payment-instance-02`, `payment-instance-03`, and the other **97** instances into a `payment-service` aggregate. Retain per-instance views where their debugging value justifies storage.

```mermaid
flowchart TB
    A["Application and local client"] -->|One batch per minute| G["API gateway and load balancer"]
    G --> P["Partitioner: service, metric, and tag hash"]
    P --> K["Kafka partition"]
    K --> AG["Aggregator: in-memory minute buckets"]
    AG -->|Flush each minute| T[("Time-series storage")]
```

The partitioner uses **service ID + metric name + hash of tags** so updates for a series land together. Replicated Kafka partitions absorb bursts, decouple reception from storage, and support replay when an aggregator crashes. Consumer workers deduplicate retried batches, maintain aligned in-memory buckets, and flush to the time-series store on minute boundaries. Keep ordering and checkpointing scoped to the partition. Duplicate detection needs enough retention to cover the relevant replay window. Add partitions and aggregators to scale the write path.

### Retention, Rollup, and Query Path

| Tier | Data and access target | Examples |
|---|---|---|
| Hot | Minute buckets, **7–30 days**, **under 10 ms** target for recent reads. The last hour is read repeatedly during an incident. | DynamoDB for high-volume recent reads and writes, with Redis for fast access to hot data. |
| Cold | Hourly aggregates, **one year or more**, a separate query-latency target for long-range reads. Long-range trend queries are less frequent. | S3 data lake. A background rollup combines **60 minute buckets into one hourly bucket** and ages older data out of the hot tier. |

Users and alert systems call the **read service** with a metric and time range. The **query router** sends a recent request such as the last hour to hot storage, a wholly historical range to cold storage, and a span such as the last 90 days to both. The **result stitcher** joins the two portions in timestamp order at the requested granularity. Recent points change and can complete late, so use a short cache lifetime or read them directly. Historical results are stable and can be cached for longer. Replicated Kafka, redundant storage, and independently scaled ingestion and reads address availability during incidents.

## Distributed Rate Limiter

This case study turns [[#Rate Limiting]] into a service. The algorithms, the per-client counting, the ways to share a count across servers, and how clients should handle `429` are all in that topic. This design adds where the limiter runs, how its rules change, and what happens when it fails.

### Requirements, Placement, and Policy Management

A busy client, retrying job, or tenant can consume shared capacity and cause a noisy-neighbour outage. Autoscaling needs time to provision capacity. A rate limiter makes an **allow or throttle** decision on every request before expensive business work starts. A coarse load-balancer limit protects overall capacity. A policy-aware limiter applies different budgets, such as **1,000/s for `/search`**, **100/s for `/checkout`**, and **500/s for `/webhook`**.

- Keep decision latency low, scale across service hosts, and state what accuracy the workload needs. The example accepts **±5%** for an approximate limit. A global limit of **100** is exhausted by **37 + 28 + 35** requests across three hosts even if each individual host sees fewer than 100.
- Clients go through a load balancer to a service host, where the limiter gates the call to business logic. A client identifier builder extracts the user ID from the auth token, API key from a header, or IP, then uses the applicable rule. Exceeding it returns **HTTP 429 Too Many Requests**.
- The **Rules Service** manages a **Rules Database**. A background rules retriever on each host periodically refreshes the local cache. Request handling reads cached policy rather than querying the rules database each time. In a shared-counter design, all hosts read and update the **distributed cache** for consumption state.

### Object Design

The limiter keeps a [[#Token Bucket]] per client and rule. Requests with different costs can take different numbers of tokens.

| Interface and implementation | Responsibility |
|---|---|
| `JobScheduler` → `RetrieveJobScheduler` | `schedule(task)` and `stop()`. A `ScheduledExecutorService` runs refreshes in the background. |
| `Runnable` → `RetrieveRulesTask` | `run()` fetches the latest policies from the rules service and populates the rules cache. |
| `RulesCache` → `TokenBucketCache` | `get(key)` and `put(key, bucket)`. The local example uses `ConcurrentHashMap` for bucket entries. |
| `ClientIdentifier` → `ClientIdentifierBuilder` | `extract(req)` produces a client identity using the rule's user ID, API key, or IP strategy. |
| `RateLimiter` → `TokenBucketRateLimiter` | `allow(req)` identifies the client, finds its bucket, and evaluates the request. Its dependencies are the identifier and cache interfaces. |

At startup the scheduler triggers the retrieval task, which keeps policy current independently of the request path. The interfaces give the scheduler, cache, and algorithm single responsibilities. They also make it possible to substitute a sliding-window implementation or test the limiter with mock dependencies. Protect the whole **refill → check → decrement** operation atomically. A thread-safe map alone does not make mutations inside a bucket atomic. For shared Redis state, do the decision and counter update atomically at the owner of the key.

### Enforcing a Global Limit

If each host kept its own buckets, a client spread across three hosts would get three times its quota. This design keeps every bucket in a Redis cluster, sharded by client key, and runs refill, check, and decrement as one Lua script on the node that owns the key. The ±5% accuracy target also allows the cheaper option of letting each host take a few tokens at a time and spend them locally. [[#Sharing the Count Across Servers]] compares this with gossip, an elected leader, and sticky routing.

### Deployment, Failures, and Client Behaviour

- **In-process library.** Direct calls have near-zero in-memory overhead and no localhost IPC dependency. It must match the service language and deploy with the service. CPU and memory are shared, so a limiter bug or leak can affect the application.
- **Sidecar daemon.** A separate process on the same host can serve multiple languages and deploy independently. A Java service could call a Go daemon. Memory is isolated, with about **1 ms** localhost overhead in the comparison and an extra process to operate.
- **Memory management.** Expire inactive client buckets with a TTL and create them again on demand. Select an expiry that respects the refill window to avoid resetting a limit too early.
- **Failure policy.** A crashed sidecar or unavailable shared cache can leave the service without visibility into consumption. **Fail open** for availability-sensitive search, content, and read APIs. **Fail closed** when the security consequences of unchecked requests outweigh availability, such as login and payment endpoints. Choose the mode per route.
- **Client response.** Callers honour `Retry-After` and otherwise back off with jitter, as in [[#How a Client Should Handle HTTP 429]].

## Spotify and YouTube Music Streaming

### What Smooth Playback Requires

Support on-demand playback, playlists, and a queue. Clarify how quickly audio should start after pressing Play, what availability the user expects, and how long playback should survive intermittent connectivity. A **30-second road tunnel**, a **subway dead zone**, and an **offline flight** call for different amounts of audio already on the device. Compare two possible music players, one **streaming-first** and one **cache-first**. The former prioritises data efficiency for unpredictable listening. The latter prioritises continuity when playback order is predictable or the network is unreliable.

### Streaming-first — Just-in-time Segment Requests

1. The client requests a track from the **API server**. The server authenticates the listener, checks subscription status, reads track metadata, and returns a **manifest** with segment URLs and available qualities.
2. The player fetches short segments of roughly **2–6 seconds** from a nearby **CDN edge node**. It can begin playing when the first segment is ready and fetch the next ones as it consumes the buffer. The CDN serves cached data and fetches misses from audio storage.
3. The **adaptive bitrate controller** chooses each next segment's representation based on available bandwidth and buffer health. For example, choose **256 kbps** for high bandwidth, **128 kbps** for medium, and **48 kbps** for low. A falling connection can trigger a lower bitrate at the next segment boundary.
4. A roughly **10–15 second in-memory buffer** supplies audio continuously while requests are in flight. Network loss drains that buffer. A tunnel longer than the prefetched interval stops playback until more audio arrives.

```mermaid
flowchart TB
    P["Player"] -->|Play track| A["API server: auth, subscription, metadata"]
    A -->|Manifest of segment URLs| P
    P -->|Next segment at the chosen bitrate| E["CDN edge"]
    E -->|Miss| S[("Audio storage")]
    E --> B["10–15 s memory buffer"]
    B --> O["Continuous playback while the buffer lasts"]
```

The client transfers little beyond what it plays, uses little persistent device storage, and can switch quality mid-track. These properties suit sampling, skipping, metered data, low-storage devices, and content that changes often, such as live radio. Frequent segment requests and the small buffer make playback dependent on continued connectivity.

### Cache-first — Download ahead and Read from Disk

The API still authenticates and returns metadata. The client fetches audio chunks from the **CDN**, which goes to **origin storage** on a miss. The prefetch engine downloads ahead on the current track, starts fetching the **next track with about 30 seconds remaining**, and prefetches likely queue items in the background. It writes encrypted chunks to a persistent disk cache with a **10 GB** limit. The audio player reads from the local cache while the download manager refills it separately. The remaining playable time depends on how much of the current track and upcoming queue is on disk.

| Download priority | Reason |
|---|---|
| Currently playing | Keep the active track's playback supplied first. |
| Next in queue | Prefetch before the current track ends for a smooth transition. |
| Items in the current playlist | The queue and playlist make likely playback easier to predict. |
| Recommendations | Daily Mix or suggested tracks are lower-priority background work. |

Rate-limit background reads so prefetch does not saturate the connection or disrupt another workload such as a video call. Fetch more aggressively on Wi-Fi and conservatively on cellular. Use **HTTP range requests** to resume a partial download after an interruption. The download generally picks a quality when it starts, so prefetch aggressiveness is the more useful adaptation knob than changing bitrate in the middle of a cached file.

**Weighted cache eviction.** When storage is close to full, evict low-score items first. An example policy assigns **+100** for an explicit offline download, **+10** for a recently played track, **+5** for membership in a frequent playlist, and **+3** for inclusion in Daily Mix. This protects intentional downloads and retains items likely to be reused. Cache ahead of a play request only when the expected benefit justifies the transfer and disk use.

### Bitrates and Data Costs

| Player design | Codec | Encoded quality levels |
|---|---|---|
| Spotify-style | Ogg Vorbis | **24**, **96**, **160**, and **320 kbps**. The 320 kbps example is the premium tier. |
| YouTube Music-style | AAC or Opus | **48**, **128**, and **256 kbps**. The 256 kbps example is the premium tier. |

At 256 kbps, a minute of audio uses roughly 1.92 MB. At 320 kbps it uses 2.4 MB. Perceived quality also depends on the codec, encoder, and source audio.

- **A four-minute song at 320 kbps** takes `320,000 × 240 / 8 ≈ 9.6 MB`, rounded to **10 MB**.
- **Sampling ten songs for 30 seconds each** can fetch **50–100 MB** if the client aggressively caches full tracks. At 256 kbps, those 300 seconds consume **9.6 MB**, leaving about **40–90 MB** downloaded ahead of use. That work pays off if the user later plays those tracks from cache.
- **Steady listening and offline use** benefit from local playback, larger buffers, and fewer, larger requests. **Discovery and quick skips** benefit from fetching only the next couple of segments. A hybrid can stay streaming-first while the user browses, then prefetch more aggressively once they settle into a playlist, album, or stable queue.

## YouTube Recommendation

### Scope, Throughput, and Latency Budget

Serve the **personalised homepage** and **Up Next autoplay** for signed-in users. The homepage should return relevant videos as it opens, Up Next should select the following item using the viewing context, and both should refresh after new behaviour. Search ranking, Shorts, notifications, and ad targeting are outside this design. The target is a **200 ms end-to-end homepage load** and preference updates within **minutes**. The capacity assumptions are **2 billion registered users**, **100 million daily active users**, and **800 million catalog videos**.

`100M daily active users × 7 events = 700M events/day` before accounting for more granular clicks, skips, and searches. At **~3 billion events/day** the mean is `3B ÷ 86,400 ≈ 35,000 writes/s`. A **3×** peak factor gives a planning estimate of **~100,000 events/s**.

| Serving stage | Budget | Output |
|---|---:|---|
| Feature retrieval | **20 ms** | Current user and item features. |
| Candidate generation | **80 ms** | About **100,000** candidates from **800 million** catalog items. |
| Ranking | **50 ms** | About **1,000** scored, ranked items. |
| Re-ranking and filters | **30 ms** | About **25** videos, with a **20–30** video homepage range in the architecture. |
| Network and overhead | **20 ms** | Routing, transport, and response costs. |
| Total | **200 ms** | End-to-end target. |

### Serving Pipeline and the Two-tower Model

```mermaid
flowchart TB
    C["Request from desktop, TV, or mobile"] --> U["User tower: one embedding per request"]
    U --> ANN["ANN search over precomputed video embeddings"]
    ANN -->|About 100,000 candidates| RK["Ranking model"]
    RK -->|About 1,000 scored| RR["Re-ranking and policy filters"]
    RR -->|About 25 videos| H["Homepage or Up Next"]
```

- The **user tower** produces a user embedding from current preferences and activity. Compute one user embedding for a request. The **video tower** produces comparable video embeddings. Precompute and index the **800 million** video vectors offline, so serving does not recompute the catalog for each request. Catalog vector refresh can lag by hours even when recent user features refresh in seconds or minutes.
- **Approximate nearest-neighbor search (ANN)** retrieves videos whose indexed vectors are near the user's embedding. If the candidate budget is 80 ms, vary the index's search depth and measure both p99 latency and recall against exact results on a sample. Ranking cannot recover good candidates that retrieval missed.
- The **ranking model** scores retrieved candidates using about **200 features per candidate**, including predicted watch time, click probability, and similarity to the user's taste profile. Rank the more expensive features only after retrieval reduced the search space. The **model-serving layer** supplies ranking inference.
- The **re-ranker** enforces diversity, such as avoiding five consecutive videos from one channel, boosts fresh content, and applies policy filters such as age restrictions. It turns roughly **1,000** ranked items into a final list of about **25**.
- The shared dependencies are the **feature store**, **embedding lookup service** for ANN, and **model serving**. The two-tower design requires more infrastructure than basic collaborative filtering and scales by reusing video vectors independently of users.

### Event Capture, Position Bias, and Training

**Explicit feedback** includes likes, dislikes, shares, saves, and subscriptions. It is valuable and relatively sparse. **Implicit feedback** includes how much of a video played, completion, rewatching a segment, and scrolling past without clicking. Watching **87% of a 20-minute video** is an example of a stronger behavioural signal than a click alone. Record impressions and feed position as well as actions. The first slot can get many more clicks than the tenth due to exposure, so a learner needs slot position to distinguish exposure from a video's relevance.

```mermaid
flowchart TB
    E["Watch, click, and skip events"] --> K["Kafka, about 100,000 events/s at peak"]
    K --> F["Flink"]
    F -->|Within seconds| R[("Redis online feature store")]
    K --> S["Spark batch consumer"]
    S --> L[("S3 or GCS data lake")]
    L -->|Daily training| M["Model serving"]
    R -->|Features at request time| M
```

The online path modifies features quickly enough to change the next session or feed request after a burst of interest in a topic. The batch path builds training datasets, learns longer-term patterns, and deploys models on its own schedule. Fast feature refresh and model retraining solve different freshness needs.

### Feature Storage and the 30-day Engagement Query

| Serving layer | Data and access |
|---|---|
| Hot — Redis | Recent per-user features with a **less than 5 ms** read target. Updated in near real time by the streaming path. Serving tries this first. |
| Cold — BigQuery or ClickHouse | Batch-updated historical aggregates such as the last **30 days** for training. Use the cold features as a fallback when the hot feature is missing or stale. |

A columnar store scans the columns a query needs, such as completion and date, and can skip columns such as device. Partition by event date so a 30-day query can read the relevant partitions. `user_interactions` includes the user, video, event type, watch percentage and duration, device, surface, display position, and event date and time.

```sql
SELECT
    video_id,
    AVG(watch_pct) AS avg_completion,
    COUNT(*) AS interaction_count
FROM user_interactions
WHERE user_id = 'u_abc123'
  AND event_date > CURRENT_DATE - 30
  AND watch_pct > 0.70
GROUP BY video_id
ORDER BY avg_completion DESC
LIMIT 50;
```

The example finds the **top 50 videos** by average completion among one viewer's qualifying interactions from the last month. The **70%** threshold selects deeper viewing and excludes incidental clicks. Apply the dialect's date arithmetic when running the example.

### Failure Fallbacks and Cold Start

Candidate retrieval and ranking share dependencies. If both depend on the same feature store, losing it can leave the homepage blank. Keep an independently reachable fallback within the end-to-end deadline. One fallback order is **hourly cached regional trending → static global popular → eligible catalog content**. A cached earlier personalised feed can also serve as a stale response while current recommendations are unavailable. Dependent services can time out without holding the page blank. Preserve policy eligibility on fallback results.

- **New user.** At **0** interactions, show regional trending with a spread of categories. The **first watch** is already a useful signal. After roughly **3 or more interactions**, the user embedding has enough signal to start personalising the feed under this policy.
- **New video.** Initialise the video embedding from title, description, and category so it can enter the candidate pool. Reserve **5%** of slots for exploration, collect actual interactions within hours, and use them to refine the embedding. This prevents an item from needing engagement to become eligible for its first impressions.

## Distributed Notification

### Event-driven Scope and Capacity

An order or payment can cause several independent actions. After placing an order, the customer may get email, SMS, and push updates while analytics, fraud detection, warehouse fulfilment, and payment systems do their own work. Other triggers include `payment.succeeded`, shipment dispatch, a password reset, or a CPU spike. Subscribers can be **customer channels**, a partner **webhook**, or **internal consumers** such as analytics or fraud. The upstream business request should finish after its own durable work. Delivery proceeds asynchronously.

| Requirement | Design implication |
|---|---|
| Low latency | Accept events quickly and deliver soon after receipt. Provider calls sit outside the producer's response path. |
| Reliability | Persist events and delivery work, retry temporary failures, and surface permanent failures. |
| Scale | Fan out across millions of subscribers and scale ingestion, fan-out, and worker pools separately. |
| Fault isolation | An outage or backlog on SMS should leave email, push, other subscribers, and producers operating. |
| Extensibility | A new channel, such as Slack, is added through a subscription and worker instead of a change to the payment service. |

Assume **50 million notifications/day**, or `50M / 86,400 ≈ 580/s` on average. Plan for about **6,000/s peak**. At an average of **three channels** per notification, this is **18,000 delivery operations/s** before retries. The fan-out and delivery pools must scale horizontally and buffer spikes.

### Publisher, Topic, and Subscriber

Sequential payment-to-email, payment-to-SMS, and payment-to-push calls make response time accumulate and tie business success to provider availability. Adding a channel means touching payment code. Having every subscriber poll the payment database avoids synchronous calls but repeatedly loads the source store, exposes its schema, and makes freshness depend on polling intervals. Pub/sub lets a producer publish one event to `order.placed` and lets email, SMS, and analytics consume it independently at their own pace. A publisher need only know the event contract and topic. A subscriber registers topic interest and owns its downstream delivery logic.

```mermaid
flowchart TB
    P["Order and payment services"] --> G["API gateway and event validator"]
    G --> K["Partitioned Kafka topic"]
    K --> F["Fan-out: subscriber lookup and preference checks"]
    F --> EQ["Email queue"] --> EW["Email workers"] --> SG["SendGrid"]
    F --> SQ["SMS queue"] --> SW["SMS workers"] --> TW["Twilio"]
    F --> PQ["Push queue"] --> PW["Push workers"] --> AP["APNs or FCM"]
```

A separate queue and worker pool per channel keeps a slow SMS provider from delaying email or push.

1. **Event sources** are upstream business services. The **API layer** receives and validates the event and passes it to the durable message store without consulting subscribers.
2. **Kafka** supplies a durable append-only log with partitioned topics, consumer groups, configurable retention, and replay. Another option, **Pulsar**, separates storage and compute and supports tiered storage with S3 offload. Kafka is the case study's established default. Pulsar is a candidate for a new deployment requiring separate scaling of compute and storage.
3. **Fan-out** consumes the topic, looks up subscriptions, and emits one delivery task per eligible destination. The delivery queue separates event expansion from provider throughput.
4. **Delivery workers** pick up tasks, call the provider, and record outcomes. The examples are **SendGrid** for email, **Twilio** for SMS, and **APNs** or **FCM** for push. Each channel can have independently managed concurrency and retries.

### Transactional Outbox Protects Committed Events

Writing the payment database and publishing to Kafka as separate operations is a dual-write failure. A crash after the payment commit and before Kafka publication leaves a successful payment with no receipt or downstream event. In the **same database transaction**, write the business row, for example payment `CONFIRMED`, and a `PENDING` outbox row carrying the event. A separate **outbox relay** reads pending rows, publishes to Kafka, and marks the row published after the broker acknowledges it.

| Failure point | Result |
|---|---|
| Business transaction commits | The outbox entry exists durably and the relay can publish it. |
| Business transaction rolls back | The business row and outbox row roll back together. There is nothing to publish. |
| Relay dies before publishing | Its successor can read and publish the pending entry. |
| Relay dies after publishing and before marking sent | The relay can publish again on restart. Keep a stable message ID and deduplicate downstream. |

The outbox keeps the database change and its publication intent consistent. Pub/sub distributes that recorded event to independent subscribers.

### Subscription Model and Large Fan-outs

| Table | Fields and meaning |
|---|---|
| `topics` | `topic_id` as unique identifier, `topic_name` such as `order.placed` or `payment.succeeded`, `owner` for the publishing service, and `created_at`. |
| `subscriptions` | `topic_id` for the subscribed topic, `channel_type` such as `email`, `sms`, `push`, or `webhook`, `endpoint` for the address, phone number, token, or URL, `retry_policy` for max attempts and backoff, `filter_rules` for conditions such as region, and `status` of `ACTIVE`, `PAUSED`, or `UNSUBSCRIBED`. A stable subscription ID identifies the delivery target for deduplication. |

Subscription lookup is on the **hot path**. Shard by `topic_id` so a topic's subscriptions can be looked up together. Reads dominate writes, so cache lookups in **Redis with LRU eviction** and invalidate the topic's cache entry when preferences change. Check active status, filters, quiet hours, channel suppression, and hard-bounced addresses at the **preference gate** before queuing a delivery. Ineligible items go to a suppression log. Preference changes may also require rechecking eligibility before sending a previously queued task.

A single event for **10 million subscribers** can trigger millions of reads and queue writes. Use **chunked asynchronous fan-out**, for example chunks of **1,000** subscribers. Workers process chunks in parallel and record a cursor or checkpoint for each chunk. A failed worker resumes from its saved offset. Use a stable delivery ID so repeated chunk processing is safe. This keeps the original publisher independent of subscriber count and avoids restarting every delivery after a crash.

### Delivery IDs, Retry Policy, Provider Quotas, and Ordering

1. The worker takes a delivery task with its payload, channel, endpoint, and `delivery_id`. Derive the ID from `HASH(message_id + subscription_id)` so replay yields the same identity for that event and subscriber.
2. Check the delivery ID in **Redis**. Skip a completed delivery already in the seen set. When the provider succeeds, mark the task done and record the delivery ID with a TTL sized to the retry policy. Keep the deduplication window at least as long as the relevant retry and replay window. Use a provider idempotency key when supported to cover a timeout or crash after the provider accepts the send but before the worker records it.
3. A **429** or **503** is transient. Put the task on a delayed retry schedule with exponential backoff and jitter, for example **1s → 2s → 4s** with a **30–60 minute** delay cap. Jitter prevents simultaneous retries from overwhelming a recovering provider. Apply each subscription's maximum-attempt policy.
4. An invalid address or expired device token is permanent for that endpoint. Route it to a **dead-letter queue** with failure details instead of automatically repeating the same attempt. Also surface retry exhaustion for triage or controlled replay.
5. Acquire a budget from a **shared Redis limiter per provider** before calling a provider. Use a sliding-window counter for a windowed quota or a token bucket for a sustained rate with bounded bursts. Without shared limits, a burst generates provider `429` responses, floods retries, and increases latency across tenants. Independent quotas and worker pools contain the backlog.

Use **at-least-once processing with idempotent consumers** to keep accepted events recoverable. At-most-once can avoid retries and duplicates but can miss an event. Scope order to the relevant key and the stream in which it is required. The partition example uses a hash of **topic and user ID** and shows `payment.succeeded → shipment.dispatched → delivered` at consecutive offsets for `user_9821`. Kafka orders within a partition of a topic. Related events that require one order need that shared ordered stream or an explicit downstream sequencing mechanism. Independent channel workers and retries can otherwise reorder what a customer sees even if the input log was ordered.

## Chat and Offline Delivery

Design **one-to-one text messaging across multiple devices**. Each participant can send, receive, and fetch history. Promise durable acceptance to the sender, ordering within a conversation, and catch-up after reconnect. Treat typing indicators and online presence as short-lived hints. Group chat, media, and end-to-end encryption each change the design and can be separate follow-ups.

| Access path | Contract and records |
| --- | --- |
| Send | Accept a conversation ID, a client-generated message ID, and text. Verify current membership. Return the same server sequence on a retry of the same send. |
| Fetch missed messages | `GET /conversations/{id}/messages?after=40&limit=100` returns messages with sequence greater than 40 in ascending order and a continuation position. |
| Store | `messages(conversation_id, seq, sender_id, client_message_id, body)`. Use a unique key on (conversation, sequence) and another on (conversation, sender, client message ID). Keep device delivery and user read positions separately. |

```mermaid
sequenceDiagram
    participant A as Sender
    participant S as Chat service
    participant D as Message store
    participant G as Recipient gateway
    participant B as Recipient device
    A->>S: Send client ID m7
    S->>D: Commit message 41 and delivery event
    S-->>A: Accepted as sequence 41
    S->>G: Route committed event to active session
    G-->>B: Push message 41 if connected
    B->>S: Reconnect with last contiguous sequence 40
    S-->>B: Return stored messages after 40
```

**Write path.** Route sends for a conversation to one logical partition owner. Assign the sequence and commit the message plus an outbox row atomically. If the acknowledgment is lost, the sender retries `m7` and receives sequence 41 again. An outbox relay routes the delivery event to the gateway holding the recipient's WebSocket. A presence entry maps a device to a live gateway and expires if the gateway disappears. Persisting the message before acknowledging allows the connection layer to be replaced.

**Read path.** A recipient records the highest **contiguous** sequence it stored. If it has 40 and receives 42 first, it fetches the gap before advancing to 42. Merge live pushes and replayed history by conversation and sequence so reconnects do not display duplicates. Separate **accepted** (durably stored), **delivered** (a device acknowledged), and **read** (the user advanced a read receipt). A push notification can wake an offline device. History remains the recovery path if the notification is lost.

**Size and challenge the design.** With 1 million daily senders and 40 messages each, 40 million/day is about 463 sends/s average. A 10× peak is about 4,630/s. At 1 KB/message the logical payload is 40 GB/day before replicas, indexes, and retention. Size gateways from simultaneous connections separately. If a gateway fails, pace reconnects with jitter so catch-up reads cannot exhaust the message store. A single very large group introduces a different limit: writes may fit while delivery fan-out overwhelms one worker.

## Home Timeline

Design a reverse-chronological home feed for people following authors. Users can publish, follow, and fetch the next page. Assume fresh posts can take a few seconds to appear, and blocked or private content must pass an authorization check at read time. Keep a user's own recent posts visible immediately. Start with canonical posts, follow edges indexed in both directions, and an index on (author ID, creation order, post ID).

| Strategy | Work at publication | Work at read time | Where it hurts |
| --- | --- | --- | --- |
| Fan-out on read | Store the post once. | Fetch recent posts for followed authors and merge the sorted lists. | A reader who follows thousands of authors makes every read expensive. |
| Fan-out on write | A worker inserts the post ID into each follower's bounded inbox. | Read one page of IDs, hydrate the posts in a batch, and check visibility. | One post from a celebrity can enqueue millions of writes and delay ordinary posts. |
| Hybrid | Push ordinary authors' posts. Keep very high-fan-out posts in author timelines. | Merge the inbox with recent posts from high-fan-out authors the reader follows. | Reads and cursor handling become more complex. Choose a threshold using measured cost. |

```mermaid
flowchart TB
    P["Publish post"] --> C["Canonical posts and outbox"]
    C --> F["Fan-out workers"]
    F --> I["Follower inbox IDs"]
    I --> M["Merge, hydrate and check access"]
    C --> H["High-fan-out author timeline"]
    H --> M
    M --> R["Return one page"]
```

For a post with **2 million followers**, workers capable of 20,000 inbox inserts/s need at least 100 seconds even with no competing work. If the freshness budget is five seconds, pull that author's recent posts during feed assembly or distribute the job with a separate capacity budget. A small author with 100 active followers costs just 100 inserts. Counting active readers and their read frequency makes the decision more precise than a universal follower threshold.

Use a stable cursor with a unique tie-breaker such as (creation order, post ID). Deduplicate IDs when push and pull paths overlap. A retried fan-out job can upsert (reader ID, post ID). If someone unfollows or a post is deleted, propagate removal to inboxes and caches, and enforce current visibility during hydration so a stale inbox cannot override access control. If workers fall behind, serve an older eligible page and expose fan-out lag. A new user can read recent posts directly while their inbox warms.

# Module 7 — Advanced Concepts in System Design

## P2P Systems

### Centralized Distribution and Replication

In a **client–server** design, the server supplies every copy of a file. Concurrent requests share its upload capacity. In a **peer-to-peer** design, a machine can receive data and forward the parts it already has to other machines. The origin introduces the content, and peers contribute additional upload capacity as the distribution proceeds.

Assume a **5 GB** video file, **1,000 recipient machines**, and **5 GB/s** of sending capacity per server in the centralized examples. The figures treat the reported throughput as sustained and ignore connection overhead.

| Distribution Strategy | Placement and Traffic | Idealized Time |
| --- | --- | --- |
| One server | The server uploads a complete copy to each recipient. One copy takes `5 GB / 5 GB/s = 1 s`, and 1,000 copies require 5,000 GB of origin traffic. | `1,000 s`, about **17 minutes**. Sending concurrently still shares the same origin uplink. |
| Ten servers holding the same file | Divide the recipients into ten groups of 100. Each server serves its own group at 5 GB/s, giving the example ten times the combined sending capacity. | `100 s` per group, or roughly **1.7 minutes** overall after the servers have the file. |
| Ten servers with sharded files | Distribute **20 files of 5 GB each** over ten servers, two files per server. This distributes requests across the servers when demand is spread across the catalog. | If all 1,000 machines want the same file, the shard holding it still has to send all 1,000 copies. |

Replicating a popular file gives it multiple senders. Sharding divides ownership of different files and reduces the amount each server stores. If one shard holds an especially popular file, the other shards' spare bandwidth does little for that download until the file or its chunks are available there too.

### Chunking and Parallel Exchange

1. Divide the **5 GB** file into **1,000 chunks of 5 MB**. With decimal units, a sender at **5,000 MB/s** can upload 1,000 such chunks per second. One chunk takes **0.001 s** at that rate.
2. Seed different chunks across the 1,000 machines. At 5 GB/s, the origin can send one distinct chunk to each machine in **about 1 second**. Each machine now holds one chunk and needs **999 more**.
3. Let the recipients exchange chunks in parallel. A peer that receives chunk `1` can upload it immediately while downloading a different chunk. A peer assembles its complete copy once it has every chunk in the correct positions.
4. One peer receiving the remaining chunks needs at least `999 × 5 MB / 5,000 MB/s = 0.999 s`, rounded to **1 second** for the exchange phase. That figure assumes the peer can receive at 5,000 MB/s and the other peers and network can supply the corresponding aggregate bandwidth. Seeding and exchange can overlap. Real completion time also depends on upload limits, slow peers, and whether each needed chunk remains available.

### How Chunks Spread

A direct receiver gets chunks `1`, `2`, and `3` one at a time from the source. In the peer group, recipients of earlier chunks start forwarding them while the source introduces new chunks. By the third step several peers can send simultaneously.

| Elapsed Transfer Time | Direct Receiver | Peer Group |
| --- | --- | --- |
| **0.001 s** | Receives chunk `1`. | Gets its initial copy of chunk `1`. |
| **0.002 s** | Has two 5 MB chunks. | Has three 5 MB chunk copies. One peer forwards chunk `1` while a different peer gets chunk `2`. |
| **0.003 s** | Has three 5 MB chunks. | Has seven 5 MB chunk copies, including additional copies of chunks `1` and `2` and the newly introduced chunk `3`. |

The group count includes copies of the same chunk at different machines. It measures how quickly chunks become available from multiple peers. Peers can use a **gossip protocol** to announce availability. Peers pass information about the chunks they hold to other peers, which can request missing chunks and forward them again. A machine advertising `2, 4, 7` and another advertising `1, 5` can each supply something the other lacks. A peer needs a way to discover other peers and track which chunks are available, and each chunk needs to remain reachable long enough for the remaining recipients to complete their copies.

## Security in Large-Scale Systems — HTTPS and Authentication Overview

### HTTP, HTTPS, and the Man-in-the-Middle Risk

HTTP defines the request and response between a client and a server. With plain HTTP, the exchange is visible to an intermediary on the path. An intermediary that can read or alter messages can observe private data or change what reaches the destination. This is a **man-in-the-middle (MITM)** risk.

**HTTPS** sends HTTP over **TLS**, or Transport Layer Security. The session protects the confidentiality and integrity of application traffic. The certificate also lets a client authenticate the server for the hostname it requested. **SSL**, Secure Sockets Layer, is the predecessor of TLS.

### Symmetric and Asymmetric Encryption

| Method | How It Works | Design Implication |
| --- | --- | --- |
| **Symmetric encryption** | Plaintext → encrypt with the shared secret → ciphertext → decrypt with the same secret → plaintext. Both sides hold the same key. | **AES** is the example. Symmetric encryption is fast enough for application traffic, and the endpoints need a secure way to establish and protect the shared key. |
| **Asymmetric encryption** | Plaintext → encrypt with the recipient's public key → ciphertext → decrypt with the corresponding private key → plaintext. The public key can be shared and the recipient keeps the private key. | RSA is a public-key algorithm. The sender must authenticate the public key before relying on it as the intended recipient's key. |

The handshake establishes the keys for a connection. Symmetric traffic keys then protect the HTTP requests and responses. This lets the system pay the cost of public-key operations during setup and use efficient symmetric cryptography for the data that follows.

### Certificate Authorities and Server Identity

- The **server certificate** binds a public key to an identity such as a DNS name. The server keeps its matching private key. A browser's certificate viewer can display the subject, issuer, validity window, and **Subject Alternative Names**, which enumerate the DNS names the certificate covers.
- A **Certificate Authority**, or **CA**, verifies control of the requested identity according to its issuance process and signs the certificate with its signing key. The browser verifies the certificate signature with the issuer's public key and follows the issuer chain to a trust anchor it accepts. A CA signature is checked against the certificate contents.
- To inspect a certificate yourself, open the site's certificate details in a browser. Start at the leaf for the hostname and follow the issuer chain to a trusted root. Certificate names and expiry dates can change when a site renews.
- A browser checks that the requested hostname matches a name in the certificate, the validity window covers the current time, and the chain builds to a trusted root. This authentication is for the server endpoint. User sign-in and permission checks still belong to the application.

### TLS Handshake and Server Identity

On a new HTTPS connection, the browser needs proof that it has reached a server authorized for the requested hostname. A typical full, certificate-authenticated TLS 1.3 handshake works as follows.

1. The client sends a **ClientHello** with supported algorithms and an ephemeral key share. The server selects compatible parameters and returns its key share in **ServerHello**.
2. Each side uses its own ephemeral private key and the peer's public share to derive shared secrets. The server sends its certificate chain, a signature over the handshake, and a Finished message under handshake protection.
3. The browser verifies the chain, hostname, signature, and Finished message. It sends its own Finished. Both sides derive directional traffic keys for application records. The ephemeral private keys can be discarded when they are no longer needed. [TLS 1.3 protocol overview](https://www.rfc-editor.org/rfc/rfc8446.html#section-2)

Older TLS 1.2 suites could encrypt a premaster secret with the RSA key from the certificate. TLS 1.3 removed that key transport. A server can still use an RSA certificate to sign the handshake. If TLS terminates at a load balancer, the hop from that balancer to the service is a separate trust boundary. [TLS 1.2 RSA key exchange](https://www.rfc-editor.org/rfc/rfc5246.html#section-7.4.7.1)

## CQRS

### Why Separate Commands and Queries

**Command Query Responsibility Segregation** separates the model that changes state from the model that serves information. A simple application can use one model, schema, and database for both. As the application grows, writes need validation, business rules, and consistent changes. Reads need low latency and results already shaped for display or search. Both workloads can compete for the same resources and force compromises in the shared model.

In an e-commerce flash sale, thousands of people browse products, view details, check stock, or search for items. A smaller fraction updates carts and places orders. Assume a **90% read / 10% write** workload. Heavy browsing competes with the transactions that actually change carts and orders when everything goes through the same model.

| Operation | Responsibility | Examples |
| --- | --- | --- |
| **Command** | Change application state under the required business rules. | Add to cart, update a profile, place an order, add a to-do item, or check off a task. |
| **Query** | Return data for a caller while leaving domain state alone. | View a cart, profile, friends list, or to-do list. |

The healthcare example has doctors updating patient records, administrators scheduling appointments, insurers processing claims, and patients viewing their history. Each role uses a different view of the same domain. A read path can provide a patient-friendly history without encoding the rules for editing a medical record or processing a claim. If the read side needs to serve millions of requests, it can scale independently when the deployment separates the paths. The write storage and logic can evolve independently of the query model.

### Command and Query Paths

```mermaid
flowchart TB
    C["Client"] -->|Command| CH["Command handler"]
    CH --> W[("Write model")]
    W -->|Event| U["Read-model updater"]
    U --> R[("Read model")]
    C -->|Query| QH["Query handler"]
    QH -->|Reads| R
```

A user or another system sends a command. The command handler applies validation and business logic, persists the change through the write model, and can emit an event to update the read model. A query handler fetches the requested data from the read model and returns a shape suitable for the client. The read model can be a projection with the fields, indexes, and layout a particular query needs.

### One Database or Two

| Layout | How It Works | Main Trade-Off |
| --- | --- | --- |
| **One database, separate models** | Use distinct command and query models over one database. When both are updated in the same database transaction, that transaction can commit both changes atomically. | Simpler synchronization and deployment. Both models still draw from the same database's resources. |
| **Separate databases and an event bus** | Commands commit on the write side. Events travel to the read side, which updates a separate store. Use storage and capacity appropriate to each workload. | Independent scale and schema choices, with synchronization to manage. The read model can briefly show older data while the event is in flight or waiting to be processed. |

The polyglot example pairs **S3** for simple, low-cost write storage with **Elasticsearch** for powerful query capabilities. A transactional SQL write model can also feed a denormalized document store. These are examples of matching storage to access patterns. CQRS can split models with a single database, and the database split is useful when the workloads justify the additional operations and consistency work.

### When CQRS Fits

- **Twitter-style feeds** have many more feed views than published posts. Scale for high read volume and shape the read model for the feed.
- **Stock trading** needs fast, real-time dashboards and writes with complex validations. Each path has its own performance and correctness requirements even when both see high traffic.
- In a design interview, establish the workload and show where one model is struggling. Explain what the split changes and how the read side catches up when writes and queries use different databases. **Event sourcing** gives the two sides a durable record of state transitions from which read views can be updated or rebuilt.

## Event Sourcing

### The Event Log as the Source of State

**Event sourcing** records each state change as an immutable event in an **append-only log**. The order of those events and their payloads determines the resulting state. An ordinary current-state row lets you read the latest value directly. The event record preserves the steps, who performed them when that metadata is captured, and the point in the history at which they happened.

| Account Event | Change | Balance After Applying It |
| --- | --- | --- |
| Account opened | **+$1,000** | **$1,000** |
| Purchase | **−$200** | **$800** |
| Salary deposit | **+$500** | **$1,300** |
| Rent payment | **−$800** | **$500** |

A balance row with **$500** answers the current-balance query. The event stream also explains how the account reached that balance. Replaying through the salary deposit yields **$1,300** at that point in the history.

- **Audit trail.** Record the action, actor, and time. For a disputed refund, reconstruct a user canceling an order, the system initiating a refund, and an administrator approving it. With those events, a reviewer can trace each step separately.
- **Historical state reconstruction.** Apply the events through the requested point in history to see what a customer account or product looked like then.
- **Natural fit with CQRS.** The command path persists events and the query path can use the same events to build read models. Several views can be derived from one history.

### Product Pricing and Hydration

A seller API in a traditional CRUD system can overwrite the price in the `products` table. The event-sourced API appends a `ProductCreated` or `PriceUpdated` record containing the data needed to apply the change, along with metadata such as the seller and the time. For example, record the actor as `seller_42`.

| Position | Event | Hydrated Price |
| --- | --- | --- |
| Start | Empty product object | — |
| 1 | `ProductCreated` at **$100** | **$100** |
| 2 | `PriceUpdated` to **$120** | **$120** |
| 3 | `DiscountApplied`, bringing the price to **$110** | **$110** |
| 4 | `PriceUpdated` to **$115** | **$115** |

In the current-state design, a query like `SELECT price FROM products` reads the stored price of **$115** for this product. In the event-log-only example, get the product's events in order and apply them sequentially from the empty object to recover **$115**. That is **hydration**. With thousands of events per entity, every read that starts from an empty object repeats the work. A product with 7,500 price changes would need 7,500 events replayed for one price lookup.

### Hydration and Replay

| Operation | Scope and Timing | Example |
| --- | --- | --- |
| **Hydration** | Operational, on demand at runtime. Apply the relevant events to compute the state of one entity. | Reconstruct a product's current price when it is requested. |
| **Replay** | Broader reprocessing of history, scheduled or triggered manually. Rebuild a projection or regenerate an entire system state. | Debugging, testing, auditing, or replaying historical events into a new model during a migration. |
| **Sourcing** | The overarching practice of deriving state from historical events. | Hydration applies it to a live request. Replay applies it to a rebuild or investigation. |

When reconstructing a historical view, apply only events through the requested position. A rebuild can feed the same historical events into handlers for a new projection. Projection replay should compute derived state without repeating external actions such as taking a payment or sending a refund.

### Snapshots and Materialized Views

| Technique | How It Reduces Work | Where It Helps |
| --- | --- | --- |
| **Snapshot** | Periodically persist an entity's state and the last event position included. Load the latest usable snapshot, then apply events after that position. | Speeds up rehydration, including when a command needs current state for validation. If the last snapshot covers event 450 and the current version is 500, replay events 451–500. |
| **Materialized view** | A listener updates the derived state in a separate read database as events arrive. A query reads the precomputed record directly. | Speeds up frequent queries such as product details and current price. The query serves **$115** from the read model without rehydrating the product on every request. |

Both are derived from the event log. A snapshot stores state at a known event position and shortens the work needed to rebuild one object. A materialized view keeps serving data in a query-friendly shape. Its freshness depends on how quickly the listener catches up.

### Event Sourcing with CQRS

```mermaid
flowchart TB
    U["Update product price"] --> CH["Command handler"]
    CH -->|Append PriceUpdated| L[("Event log")]
    L -->|Event bus| EL["Event listener"]
    EL -->|Apply the event| R[("Read database")]
    G["Get product details"] --> QH["Query handler"]
    QH -->|Reads $115| R
```

`Update Product Price` is the intent to change state. `PriceUpdated` is the recorded fact once the command has been accepted. The command side appends the event to the write database. The query-side listener consumes it, applies the event to the relevant state, and maintains the read model. The product-details query reads the latest applied price from that model. If a listener falls behind, the durable history provides a way to replay missed events or rebuild the projection. Track the projection's position and apply repeated deliveries idempotently so recovery produces the same result.

### When the History Justifies the Complexity

Event sourcing fits domains with **strong auditability**, such as finance and healthcare, where users may need to trace every change. It also fits **historical reconstruction**, for example answering what an account looked like six months ago, and can pair naturally with CQRS when events feed separate read views. The operational cost is maintaining the log, ordered event application, hydration, snapshots, and materialized views. A simple CRUD application can often meet its requirements with a current-state row and an ordinary transaction.

## Leader Election and Consensus — Distributed Coordination

### Subscription Billing Example

A monthly or annual subscription service keeps subscription state, renewal dates, and charge amounts in its database. PayPal or Stripe can handle the card charge. The service's **billing API** sits between the private database and the payment provider. It reads the subscription data, submits charges, receives results or callbacks, and updates the relevant records. The provider interacts with the API and the database stays private.

One billing server is a single point of failure. Suppose five servers can perform the billing work. If they each act on the same renewal independently, the user can be charged twice. One elected **leader** performs the coordinated billing work while **four followers** are on standby. The system can promote a follower when the leader becomes unavailable. A stable charge ID and provider idempotency key are a separate safeguard for a charge that succeeded just before a leader failed or timed out.

### Heartbeats, Failover, and Split Brain

1. The leader periodically sends **heartbeats**. Followers expect to hear from it within an election timeout. Suppose Node 1 leads a five-node cluster.
2. A follower that stops receiving those messages can time out and start a new election. A failed machine and a network partition can look the same from another machine's perspective.
3. If Node 1 stops responding and Node 2 obtains enough votes under the protocol's rules, Node 2 becomes leader. Handoff time depends on election timeouts, network delay, and the availability of a quorum.
4. To see the risk of **split brain**, partition the five-node cluster with **Nodes 1 and 2** on one side, **Nodes 4 and 5** on the other, and **Node 3** unreachable. Each side picks its own apparent leader under an unsafe rule, creating conflicting authorities. In the billing example that can produce duplicate payments. In a replicated data system it can produce inconsistent or lost writes.

For a protocol with majority voting, the threshold is `floor(N / 2) + 1`. A five-node voting group requires **three votes**. With a `3 + 2` partition the three-node side can form a quorum, subject to the protocol's election rules. With a `2 + 2` partition and one unreachable node, neither side can form one. Raft counts votes against the configured membership, and each server can grant at most one vote in a term. An isolated former leader can still believe it leads until it learns of a newer term. Its inability to commit on a majority protects the replicated log. External billing calls need their own safeguards as they occur outside that log. [Raft paper — Leader election and log replication](https://raft.github.io/raft.pdf)

### Common Election and Consensus Approaches

| Approach | Mechanism and Examples |
| --- | --- |
| **Raft** | Uses terms, timeouts, heartbeat messages, and majority voting. A timed-out follower becomes a candidate and asks peers for votes. A winning candidate starts sending heartbeats. Randomized timeouts reduce repeated split votes. Examples include etcd and Consul. |
| **Paxos** | A multi-phase consensus protocol with **proposers**, **acceptors**, and **learners**. It has a formal correctness basis and can be difficult to implement and reason about. The example is **Google Chubby**. Raft was designed with understandability as a goal. |
| **ZooKeeper and Zab** | **Zab** is ZooKeeper's atomic broadcast protocol. ZooKeeper elects a leader and synchronizes followers with the selected history using a quorum. Examples include leader election at **Uber** and coordination in **HBase** and ZooKeeper-era **Kafka**. |
| **Bully algorithm** | Nodes have ordered process IDs. A higher-ID live node can take over from lower-ID contenders. It is simple to implement and more sensitive to connectivity assumptions. |

ZooKeeper's election takes transaction history into account. Its internals describe choosing a leader that has seen the highest transaction ID, or `zxid`, from a quorum and synchronizing before activation. This preserves committed history during failover. [Apache ZooKeeper internals](https://zookeeper.apache.org/doc/r3.7.0/zookeeperInternals.html#Leader+Activation)

### Where Distributed Systems Elect Leaders

| Use Case | Responsibility and Example |
| --- | --- |
| **Transaction management** | A single coordinator manages a distributed transaction across databases. For example, use **two-phase commit across five database shards** for a bank transfer to coordinate the all-or-nothing outcome. |
| **Auto-scaling systems** | A leader monitors metrics, decides when to scale up or down, and coordinates adding or removing instances. The Kubernetes example uses leader election for the **scheduler** and **controller manager** to coordinate active instances. |
| **Database sharding** | Each shard needs a primary to accept writes when it has a replicated topology. In the **MongoDB** example, each replica set elects a primary and the secondaries replicate its changes asynchronously. Depending on read configuration, replicas can also serve reads. |
| **Cluster management** | A coordinator tracks node health, assigns work, handles rebalancing, and manages cluster configuration. In Elasticsearch the elected master manages cluster state, index creation and deletion, and shard allocation. |
| **Distributed caching** | A leader can coordinate invalidation or cache updates so nodes can converge on the current data. In the **Redis Sentinel** example, sentinels monitor Redis and elect a coordinator to perform failover when the primary goes down. |
| **Message queues** | A controller coordinates topic partitions, metadata, partition leadership, and recovery from broker failures. **Kafka** is the example, with **ZooKeeper** in the older architecture and **KRaft** for controller quorum and metadata. Consumer-group coordination and message delivery guarantees also depend on the relevant broker and client protocols. |

In a system design interview, identify which action needs a single coordinator, which instances can take over, and what happens when the active instance becomes unreachable. An established coordination service such as ZooKeeper or etcd lets the design use tested election and consensus behavior. Keep application decisions, durable progress, and external side effects explicit so that recovery knows which work to resume.

### Leases, Fencing, and Clocks

A lease gives a worker time-limited ownership. Suppose worker A obtains lease **41**, pauses for a minute, and resumes after worker B obtained lease **42** and updated the resource. A may still believe it owns the job. Give each new owner a strictly increasing **fencing token** from the coordinator. The storage service remembers the largest accepted token and rejects writes bearing 41 after it has accepted 42. This works only where the downstream resource enforces the token. External payment providers may need an idempotency key instead.

```mermaid
sequenceDiagram
    participant A as Worker A
    participant L as Lock service
    participant B as Worker B
    participant S as Storage
    A->>L: Acquire lease
    L-->>A: Lease with token 41
    Note over A: Long pause. The lease expires
    B->>L: Acquire lease
    L-->>B: Lease with token 42
    B->>S: Write with token 42
    S-->>B: Accepted. Highest token is now 42
    A->>S: Write with token 41
    S-->>A: Rejected. 41 is older than 42
```

**A lock in Redis.** `SET lock:invoice-881 4f9c NX PX 30000` creates the key only if it is absent (`NX`) and expires it after 30 seconds (`PX`), so a crashed worker cannot hold the lock forever. The value `4f9c` is a random token for this holder. Release the lock with a short script that deletes the key only if it still holds `4f9c`, so a worker whose lock already expired cannot delete the next holder's lock. This makes duplicate work rare but not impossible: a worker that pauses past 30 seconds still believes it holds the lock, exactly as in the diagram. Where two writers would corrupt data, the resource must check a fencing token, which a Redis lock does not provide. Take the token from a coordinator that increases it on every grant, such as a ZooKeeper `zxid` or an etcd revision. [How to do distributed locking](https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html)

Use elapsed time from a **monotonic clock** for process-local timeouts. Wall clocks can move backward or disagree across machines. A timestamp embedded in a generated ID is useful for approximate sorting, while a per-conversation sequence or committed log position can establish order within its scope. With timestamp-based ID generators, allocate distinct worker IDs and define what to do on clock rollback or sequence exhaustion before promising uniqueness, as in [[#Unique ID Generation]].

**Logical clocks.** A **Lamport clock** is a counter that a node increments for each event and attaches to each message it sends. A receiver sets its counter to the larger of its own value and the received one, plus one. Suppose A sends a message stamped 5 to B, whose counter reads 3. B sets its counter to 6. If one event happened before another, its timestamp is smaller, so sorting by (counter, node ID) gives one total order that respects cause and effect. The reverse does not hold: a smaller timestamp alone does not show that one event caused the other. [[#Conflict Resolution]] uses vector clocks to detect concurrent writes. A **hybrid logical clock** pairs physical time with a logical counter, so timestamps stay close to wall-clock time while still respecting causality. CockroachDB uses one. Spanner's **TrueTime** exposes each clock reading as an uncertainty interval and waits out that uncertainty before a commit becomes visible, which lets it order transactions globally by timestamp.

### Atomic Commit Across Services

In **two-phase commit (2PC)** a coordinator first asks each participant to prepare. A prepared participant records its ability to commit durably and retains the resources it needs. After all prepare successfully, the coordinator records a commit decision and sends it to each participant. If a participant votes no during preparation, the coordinator can abort. A prepared participant that loses contact before learning the decision may have to wait for recovery. This cost matters on paths with long outages or high lock contention.

```mermaid
sequenceDiagram
    participant C as Coordinator
    participant I as Inventory database
    participant P as Payments database
    C->>I: Prepare
    C->>P: Prepare
    I-->>C: Prepared, rows locked
    P-->>C: Prepared, rows locked
    Note over I,P: Neither may commit or abort alone now
    C->>C: Write the commit decision to its log
    C->>I: Commit
    C->>P: Commit
    I-->>C: Done, locks released
    P-->>C: Done, locks released
```

The note marks the dangerous moment. If the coordinator crashes after both participants prepared, they keep their rows locked until it recovers and resends its decision, and every transaction that needs those rows waits too.

A **saga** commits local steps independently and coordinates compensating actions. Suppose inventory was reserved and a charge succeeded but the booking cannot be confirmed. Record the need for a refund durably, release the inventory owned by that booking, and retry the refund under its original operation ID. Other observers can see intermediate states such as `refund_pending`. Compensation can itself fail and require reconciliation. Use a local transaction when one database can own the invariant, as in [[#Transactions and Concurrent Writes]].

| Saga coordination | How the booking saga runs | Trade-off |
| --- | --- | --- |
| **Orchestration** | A booking coordinator records the saga's state, asks inventory to hold the seat, asks payments to charge, and starts the refund if confirmation fails. A workflow engine such as Temporal or AWS Step Functions can host the coordinator. | The flow and each saga's current step are visible in one place. The coordinator must persist its progress so it can resume after a crash. |
| **Choreography** | Each service reacts to the previous service's event. Inventory publishes `SeatHeld`, payments charges and publishes `PaymentSucceeded`, and booking confirms. | No central coordinator. The flow is spread across services, so tracing a stuck saga or adding a step is harder. |

Orchestration suits flows with many steps or compensations. Choreography suits a few loosely coupled reactions, such as sending a receipt after an order.

# Module 8 — API Design

## API Foundations

### What Is API Design

#### The Client-Service Contract

An **application programming interface**, or API, is the contract between a client and a service. It describes what the client can ask the service to do, what the client has to send, and what the service promises to return. YouTube, Twitter, and Amazon illustrate products that expose capabilities through APIs. Stripe illustrates a product whose API is central to the business itself. A client can integrate using the contract while the service remains free to change its internal implementation within those promises.

API design can be one step of a general system design interview, replace that round, or be a dedicated round of its own. A dedicated API prompt gives the client-facing contract the same attention that a general system design round gives the architecture.

```mermaid
flowchart LR
    A[Mobile app] --> API[API contract]
    B[Third-party client] --> API
    C[Internal caller] --> API
    API --> S[Service]
```

#### Why Small Changes Can Break Many Clients

One API can have many consumers. Each consumer encodes assumptions about how to call it and interpret the result. Renaming a required parameter or moving it from the path to the query can break existing clients. The order of items in a collection can also be part of the contract.

| Contract Change | Effect on an Existing Client |
| --- | --- |
| Rename a parameter | The client still sends the old name. If the server has stopped accepting it, a required input appears missing or an optional filter stops applying. |
| Change the order of fields | A positional format or a consumer that relies on an agreed order can read the wrong value. Named fields in a JSON object should be read by name, and reordering elements in an ordered array is a separate change. |
| Move an input from path to query | A caller sends the old URL even though the server now expects a different route or looks for the input in the query string. |

One incompatible change can affect every dependent client at once. Assess changes in terms of what existing callers send and expect to receive, even if the implementation change is small.

#### The Four-Step Approach — Design the Twitter API

| Step | Questions and Output |
| --- | --- |
| **1. Clarify** | Ask which part of Twitter is in scope. The prompt could mean the **home timeline**, the **trending tab**, or **posting a tweet**. Ask who calls the API. A **mobile app**, a **third-party developer**, and an **internal service** can place different demands on one interface. Agree on the user actions and target callers before writing routes. |
| **2. Scale** | Ask **how many users**, **which regions**, and **how much data moves**. Connect the answers to **pagination and protocol**. A large timeline needs bounded responses and a way to continue reading. The callers and the amount of data sent on their links help determine the interface style. |
| **3. Entities** | Name the domain objects that the contract exposes. For a timeline, start with **Tweet**, **User**, and **Timeline**. A tweet has its own identity, a user can act as an author or a viewer, and a timeline is a collection the client reads in pages. The client-facing entities provide the vocabulary for the API. |
| **4. Outline** | Write the endpoints and state the **method**, **parameters**, and **shape of the response**. For example, a tweet lookup takes a tweet ID and returns a tweet, while a timeline read returns a collection. Describe the caller-visible behavior and defer implementation details such as the code that builds a timeline. |

#### Two Valid Designs for the Same Operations

| Operation | Design A — Resource Paths | Design B — Alternative Paths |
| --- | --- | --- |
| Fetch one tweet | `GET /tweets/:id` | `GET /tweet/:id` |
| Post a tweet | `POST /tweets` | `POST /tweet` |
| Get a user's timeline | `GET /users/:id/timeline` | `GET /timeline?user=:id` |

Both designs cover the same three operations. Design A uses a plural collection and expresses the timeline as a resource scoped to a user. Design B uses a singular tweet path and a query parameter to identify the user for the timeline. Check that the choice is consistent with the rest of the API, makes the required input clear to the caller, and leaves room for related operations. In a design review or timed interview, choose a coherent design, explain your reasoning, and move on once the requirements are covered.

#### Practice Loop — Design, Compare, and Redesign

1. Design a posting API for a social network. Include publishing a post, fetching one post, displaying someone's home timeline, and finding people who liked a post.
2. Compare your routes with the alternatives below. Check who owns each resource, where each input belongs, and which user actions you overlooked.
3. Redesign the draft using what you learned. A difference can expose a missing requirement or a deliberate design trade-off.

| First Draft | Alternative | What to Inspect |
| --- | --- | --- |
| `GET /tweets/:id` | `GET /tweets/:id` | Both give a tweet its own identity and allow direct lookup. |
| `GET /timeline` | `GET /users/:id/timeline` | Ask which entity owns the timeline and how the caller specifies the context. |
| `POST /tweets` | `POST /tweets` | Both expose publication through the tweet collection. |
| Missed operation | `GET /tweets/:id/likes` | Reading the likes relationship can be a separate client requirement from reading the tweet itself. |

The paths above are proposed designs. X API v2 documents `GET /2/users/{id}/timelines/reverse_chronological` for the authenticated user's reverse-chronological timeline and `GET /2/tweets/{id}/liking_users` for users who liked a particular post. [X Timeline API](https://docs.x.com/x-api/users/get-timeline), [X Liking Users API](https://docs.x.com/x-api/posts/get-liking-users)

Compare **REST, GraphQL, and RPC** as interface choices. Practice **pagination, authentication, and versioning** across endpoints using **Twitter, Reddit, and Uber** as design exercises.

### API Design Delivery Framework

#### Where API Design Fits

| Stage | Work to Do |
| --- | --- |
| **1. Requirements** | Agree on what the product must do and the constraints it must meet. |
| **2. Core Entities** | Identify the important domain objects and relationships used by the agreed features. |
| **3. API Design** | Turn those features and entities into a client-facing contract of operations, inputs, and outputs. |
| **4. Data Flow** | Trace how an operation processes or moves data from the request through the system to its result. |
| **5. High-Level Design** | Draw the services, data stores, queues, and other components needed to support the contract and expected workload. |
| **6. Deep Dives** | Work through the hard parts and revisit the design in light of the requirements. |

```mermaid
flowchart TB
    R[Requirements] --> E[Core Entities] --> API[API Design]
    API --> F[Data Flow] --> H[High-Level Design] --> D[Deep Dives]
```

**Core Entities → API Design.** The entities feed the endpoint vocabulary. Once the contract exists, **API Design → Data Flow and High-Level Design**. Each endpoint gives a concrete operation to trace and tells the architecture what it has to serve. Reuse the same entity names as you move from requirements to the client interface and then into the data flow.

#### Entities to Endpoints

| Entity | Resource | Collection Read |
| --- | --- | --- |
| `Post` | `/posts` | `GET /posts` |
| `Comment` | `/comments` | `GET /comments` |
| `User` | `/users` | `GET /users` |

Start with the entities and derive the operations from the features. For a single post, read `GET /posts/{id}` as **method** `GET`, **resource** `/posts`, and **path parameter** `{id}`. The response has type `Post`. A minimal response needs these three fields.

```text
GET /posts/{id} -> Post

Post {
  id: string
  title: string
  author: User
  …
}
```

The client sends a request to the API and expects a `Post` in response. The supporting **service**, **database**, and **queue** are on the implementation side of that boundary. Decide what the client can request and receive first. The data flow can then follow the post ID from the boundary into the service and storage, tracing any other work that the operation requires.

#### Functional and Non-Functional Design

| Question | Design Decisions |
| --- | --- |
| **Functional — what it does** | **Core Entities**, **API Design**, and **Data Flow**. Name the things involved, show the actions available to the caller, and trace what happens when a caller performs those actions. |
| **Non-Functional — how well it does it** | **Requirements**, **High-Level Design**, and **Deep Dives**. State the quality targets during requirements and show how the architecture and its detailed decisions meet them. |

The functional requirements still come from the initial requirements discussion. For example, `GET /posts/{id}` states which operation the service exposes. Latency, availability, and the workload it must handle determine how the implementation serves that operation.

#### General System Design Round Vs Dedicated API Round

**General system design round.** Budget up to **five minutes** for the API step in a broader design interview. Write the method, resource, key inputs, and return type for each operation that supports an agreed core feature. `GET /posts/{id} → Post` illustrates the expected level of detail. A few identifying response fields make the shape understandable. The full field inventory can wait while you move to data flow, architecture, and deep dives.

**Dedicated API round.** Expand the contract into a specification with full entity schemas and every relevant endpoint. Specify inputs and outputs, pagination, access rules, errors, and edge cases.

| Area | What the Contract Specifies |
| --- | --- |
| **Parameters and response shape** | Where input comes from, its type, which fields are required, and what the response object or collection contains. Include the entity definitions used by the operation. |
| **Pagination** | Which collection endpoints return pages, how a caller requests a page, how the next page is identified, and how the client knows it has reached the end. |
| **Authentication** | What credential or user context the endpoint expects. State which calls require identity and what access that identity has to the resource. |
| **Error handling** | What a caller receives for failed operations, such as an invalid ID or a post that does not exist, and which errors the caller can act on. |
| **Edge cases** | What happens at the boundaries, for example when a collection is empty, a page request is invalid, or a caller repeats a write after an ambiguous response. |

### Choosing a Protocol — REST Vs GraphQL Vs RPC

#### Three Questions Before Choosing

1. **Who controls both sides?** A public API must accommodate clients that the service team cannot deploy or update. With an internal caller and callee, teams can agree on tooling and evolve both sides of a shared interface.
2. **How much flexibility does the client need?** A stable resource response can serve many consumers with similar needs. Clients that need different subsets of fields or different related objects benefit from controlling the shape of the response.
3. **Is readability more important than efficiency?** An easily inspected HTTP request and readable representation simplify integration and debugging. A binary message format and typed client can reduce serialization and transfer costs for frequent internal calls.

#### REST — Resources and the Default Choice

REST is a resource-oriented architectural style. In a REST-style HTTP API, the URI identifies the resource and the method communicates the operation. `GET /posts/123 → Post` reads post `123`.

| Method | Use in a Resource-Oriented API |
| --- | --- |
| `GET` | Read a resource or collection. |
| `POST` | Submit data for processing, commonly to create an item under a collection. |
| `PUT` | Store or replace the representation at a known URI. |
| `PATCH` | Apply a partial change to a resource. |
| `DELETE` | Remove the resource at the URI. |

Consider REST for client-to-server APIs because ordinary HTTP tooling is familiar to browsers, mobile clients, and third-party developers. Standard HTTP traffic typically works with existing proxies and firewalls. Resource URLs and a readable representation such as JSON make requests easy to read and debug. This suits an API with a broadly useful response shape and consumers you do not control.

#### Over-Fetching and Under-Fetching

Compare a **web app with a six-field full profile** to a **mobile app with a three-field card**. The web profile includes follower and post counts and analytics. Giving both clients the same full response makes the small card transfer fields it never uses. Splitting the response into individual resources can create the opposite problem for a screen that needs to join several related objects.

| Problem | Example | Cost |
| --- | --- | --- |
| **Over-fetching** | The UI uses `title` and `author`, while the post representation also sends `body`, `editedAt`, `score`, `awards`, and `flags`. | Extra fields travel over the network and the client has to parse them even when it displays only a small subset. |
| **Under-fetching** | Read `GET /posts/123`, `GET /users/5`, and `GET /posts/123/comments` to assemble one view. | The first endpoint does not supply all the needed data. Additional calls add round trips and merge work. The author request can depend on the ID returned in the post. |

#### GraphQL — The Client Selects Fields

GraphQL grew out of Facebook's mobile-era need to assemble views with fewer network round trips. A client sends a query to one HTTP endpoint, such as `POST /graphql`. The server's schema defines the supported fields and relationships, and the caller selects from them. The following query requests post `123`, its title, the author's name, and the content of its comments in a single operation.

```graphql
query {
  post(id: "123") {
    title
    author { name }
    comments { content }
  }
}
```

The response follows the selection within its `data` object. `author` contains `name`, and each returned comment contains `content`. A lightweight client can ask for less. A richer client can select more of the same schema. The server now has to resolve the selected fields and relationships, including nested collections. One client round trip can still involve multiple backend reads, so the gain in client flexibility comes with server complexity. Choose this when clients genuinely need that control over the response. [GraphQL Queries](https://graphql.org/learn/queries/), [GraphQL Performance](https://graphql.org/learn/performance/)

#### RPC and gRPC — Calling Procedures Between Services

**Remote procedure call**, or RPC, models the API around named operations. Suppose one application has a **Feed service** and a **Post service**. The Feed service needs a post and invokes `getPost(postId: "123") → Post`. The Post service defines the method, accepts the typed input, and returns the typed result. This is the procedure-oriented equivalent of reading `GET /posts/123` in the REST example.

**gRPC** commonly encodes messages in the binary **Protocol Buffers** format. A shared `.proto` definition can describe the service methods and message fields. Generated client and server code use that definition to send and decode the binary messages. It suits controlled internal boundaries where both sides can use shared tooling and the efficiency of many service calls matters. A human inspecting the binary data needs tooling that can decode it. [Introduction to gRPC](https://grpc.io/docs/what-is-grpc/introduction/)

#### Mixing Interface Styles and Handling Live Updates

A single system can use **REST at the public edge and gRPC between internal services**. The consumer-facing API remains easy to integrate with and each internal dependency uses a typed procedure. If several client experiences need their own field selections and combinations, a GraphQL entry point can serve those clients while the same internal services continue using their own contracts.

```mermaid
flowchart TB
    C[Browser, mobile app, or third party] -->|REST| A[Public API]
    A --> F[Feed service]
    F -->|gRPC getPost| P[Post service]
```

Use **WebSockets** and **server-sent events**, or **SSE**, for features that need a live connection. WebSockets let both ends send messages over the open connection. SSE carries events from the server to the client over an HTTP response. Live updates can use this channel alongside the ordinary request-response API. See [[#Real-Time Updates]] for the connection models.

#### Protocol Decision Rule

| Situation | Starting Choice | Reason |
| --- | --- | --- |
| Client to server, especially a public API | **REST** | Broad compatibility, readable requests, and a simple resource contract. Start here in an interview when the requirements give no reason to specialize. |
| Many client experiences need different fields and related data | **GraphQL** | Client-defined selection and fewer client round trips justify additional server work. The important difference is what each client needs to fetch. |
| Service to service inside a controlled system | **RPC or gRPC** | Typed methods and efficient serialization are useful when you control the caller and callee. |
| Client needs ongoing live events or two-way messages | **SSE or WebSockets** | Keep a connection open for server-driven events or bidirectional communication, according to what the interaction needs. |

## API Protocols

### REST Done Right

#### Four Decisions for Every Endpoint

| Decision | What to Specify |
| --- | --- |
| **1. Resource** | The noun the caller is working with. Use a plural name for the collection, then append an identifier for a particular item. |
| **2. Action** | The HTTP method that expresses what to do with the resource. |
| **3. Input** | Use the path to identify a resource, the query string for collection options such as filtering or sorting, and the body for the data the caller supplies. |
| **4. Output** | State the HTTP status and the shape of any response body. A collection and an individual item have different result types. |

Apply the four decisions consistently so a caller can infer how related endpoints work. A Reddit-style API can start with **Post**, **Comment**, and **User** as the domain nouns.

#### Resources — Collections, Items, and Relationships

| Path or Request | Meaning |
| --- | --- |
| `/posts` | The post collection. Use plural collection names consistently. |
| `/posts/{id}` | A particular post within the collection. The placeholder tells the caller which resource identifier to provide. |
| `POST /posts` | Submit a new post to the collection. The method already conveys creation at this collection. |
| `GET /posts/{postId}/comments` | Read the comments associated with one post. The nested path expresses the relationship and `{postId}` scopes the collection. |

#### Action — Five HTTP Methods

| Request | Intended Effect | Repeating the Same Request |
| --- | --- | --- |
| `GET /posts/{id}` | Read the post. | Reading does not change the resource. Concurrent changes can still make two responses differ. |
| `POST /posts` | Create a new post. | A repeat can create two posts unless the endpoint has a deduplication mechanism. |
| `PUT /posts/{id}` | Replace the whole resource at the given address. | Repeating the same replacement leaves the resource in the same intended state. |
| `PATCH /posts/{id}` | Partially update the resource. | Depends on the patch. Setting `title` to a fixed value can be idempotent. Appending a tag to an array can change it again on each call. |
| `DELETE /posts/{id}` | Remove the post. | It remains gone after a repeat, even if a second response reports that the post is already absent. |

**Idempotency** means that applying the same request once or repeatedly has the same intended effect on the server. This matters when a request times out and the client cannot tell whether the original operation succeeded. For a create call the client needs to retry safely, the API can accept an idempotency key and associate retries carrying that key with the original operation. A stable key must represent one logical create, so a second intentional create uses a different key. See [[#Idempotency]] for the earlier retry and deduplication examples. [HTTP Semantics — Idempotent Methods](https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods)

#### Input — Path, Query, and Body

| Location | Role | Example |
| --- | --- | --- |
| **Path** | Identify the resource the request targets. The identifier is required when the route contains that path parameter. | `GET /posts/123` chooses post `123`. |
| **Query** | Pass options such as a filter, sort order, or page size. The resource is still the same collection. | `GET /posts?limit=25&sort=top` asks the server to return up to 25 posts in top order. |
| **Body** | Send the data to be processed, commonly as JSON for REST creates and updates. | `POST /posts` with `title` and `body` in the JSON request. |

One route can use more than one location. For `GET /subreddits/{subredditId}/posts?limit=25`, the path identifies the subreddit and its post collection, and `limit` controls the size of the result.

#### Output — HTTP Status and JSON Body

| Status Family | What It Tells the Client | Examples |
| --- | --- | --- |
| **2xx** | The request succeeded. | `200 OK` for a normal successful read and `201 Created` for a successful create. |
| **4xx** | The request cannot be fulfilled as submitted. | `400 Bad Request` for invalid input and `404 Not Found` when the requested resource cannot be found. |
| **5xx** | The server failed to fulfill the request. | A service-side failure, such as `500 Internal Server Error`. |

| Status | Use it when | Example |
| --- | --- | --- |
| `200 OK` | A read or update succeeds and returns a body. | `GET /posts/123` |
| `201 Created` | A create succeeds. Return the new resource and its URL in `Location`. | `POST /posts` |
| `202 Accepted` | The work is queued and finishes later. Return a URL the client can poll for status. | Start a video transcode |
| `204 No Content` | The request succeeds with no body to return. | `DELETE /posts/123` |
| `400 Bad Request` | The request is malformed, such as unparseable JSON or a missing required field. | A body that is not valid JSON |
| `401 Unauthorized` | Credentials are missing, invalid, or expired. | An expired bearer token |
| `403 Forbidden` | The caller is known but not allowed to do this. | Deleting someone else's post |
| `404 Not Found` | The resource does not exist, or the caller may not learn that it does. | `GET /posts/999` for a deleted post |
| `409 Conflict` | The request conflicts with the current state. | A username that is already taken, or an idempotency key reused with a different amount |
| `412 Precondition Failed` | An `If-Match` version check failed. See [[#Version Checks With ETag and If-Match]]. | Saving an edit to a post someone else changed |
| `422 Unprocessable Content` | The request is well formed but breaks a validation rule. | A title longer than the 300-character limit |
| `429 Too Many Requests` | The caller exceeded a rate limit. Include `Retry-After`. | A client over its quota |
| `500 Internal Server Error` | An unexpected server failure. | An unhandled exception |
| `503 Service Unavailable` | The service is overloaded or in maintenance. Include `Retry-After` when you can estimate it. | Load shedding during a spike |
| `504 Gateway Timeout` | A gateway or proxy gave up waiting for an upstream service. | A slow downstream dependency |

Specify the return type beside each operation. The example returns a single `Post` from `GET /posts/{id}`, a `Post[]` from `GET /posts`, and the created `Post` from `POST /posts`. The shared `application/json` representation includes the post and author identifiers, the author profile fields, the post content and lifecycle fields, and a nested object for engagement counts.

```json
{
  "id": "post_9f2a1c4d",
  "author": {
    "id": "user_3b7e21",
    "username": "anya.rao",
    "displayName": "Anya Rao"
  },
  "title": "Idempotent write APIs",
  "body": "Idempotency keys let clients retry safely.",
  "tags": ["api-design", "reliability"],
  "status": "published",
  "metrics": {
    "likes": 1284,
    "comments": 92,
    "views": 41083
  },
  "createdAt": "2026-06-10T14:32:00Z",
  "updatedAt": "2026-06-11T09:05:11Z"
}
```

#### Version Checks With ETag and If-Match

A response can include an **ETag**, a tag for the version it returned, such as `"v7"`. To save an edit, the client sends `PUT /posts/123` with `If-Match: "v7"`. If another edit has already produced `"v8"`, the server rejects the write with `412 Precondition Failed`, and the client reloads, merges, and retries. This is the HTTP form of the version check in [[#Transactions and Concurrent Writes]]. On reads, `If-None-Match: "v7"` lets the server answer `304 Not Modified` without resending an unchanged body. [HTTP conditional requests](https://www.rfc-editor.org/rfc/rfc9110.html#name-conditional-requests)

#### Worked Endpoint — List a Subreddit's Posts

```text
GET /subreddits/{subredditId}/posts?limit=25 → 2xx Post[]
```

1. **Resource** — the posts belonging to one subreddit, expressed as `/subreddits/{subredditId}/posts`.
2. **Action** — `GET`, since the client reads a collection.
3. **Input** — `{subredditId}` is required in the path and `limit=25` is a query option. The list read has no application payload.
4. **Output** — a success status and an array of the same `Post` representation. A successful list read typically uses `200 OK`. An existing subreddit with no matching posts can return an empty array.

### GraphQL

#### One HTTP Request with a Client-Selected Shape

A REST resource endpoint commonly gives callers a server-defined representation. GraphQL lets each client select fields from a shared schema and traverse relationships in the same request. The example uses `POST /graphql` and asks for post `123`, the post title, the author's name, and each comment's content and vote count.

```graphql
query {
  post(id: "123") {
    title
    author { name }
    comments {
      content
      votesCount
    }
  }
}
```

The selected structure is reflected inside the result's `data` object. `data.post.author` contains `name`, and `data.post.comments` contains entries with `content` and `votesCount`. This can replace three client calls for the post, author, and comments. The client receives the fields it selected, and the server can assemble those fields in one response. This addresses both unused response fields and missing related data on the client side. The server may still have several sources to query to build that response.

| Operation | Purpose |
| --- | --- |
| `query` | Read data, such as retrieving a post and its related objects. |
| `mutation` | Perform a write or trigger a state change. The caller can also select fields from the result. |
| `subscription` | Receive updates as events occur. The operation describes what data to return for events in the stream. |

#### Schema and Resolvers

The **schema** defines the types, their fields, and the operations clients can use. The following schema exposes a `post` field on the root `Query` type, takes an `ID` argument, and returns a `Post`. `Post` contains a scalar title, a `User` relationship, and a list of `Comment` objects.

```graphql
type Post {
  title: String
  author: User
  comments: [Comment]
}

type Query {
  post(id: ID): Post
}
```

The server validates the requested fields and arguments against its schema, then executes the selection field by field. A **resolver** supplies the value of a field. It can read a value already present on its parent, call a data store, or fetch a related result from another service.

| Requested Field | Resolver | What It Does |
| --- | --- | --- |
| `title` | `titleResolver()` | Reads the title on the post. |
| `author` | `authorResolver()` | Gets the user associated with the post so the query can select the user's `name`. |
| `comments` | `commentsResolver()` | Fetches the list so the query can select fields on its members. |

#### The N+1 Problem and DataLoader

```graphql
query {
  posts {
    author { name }
  }
}
```

With a naive implementation, the root resolver issues **one query to get the posts**. For `N` posts, an author resolver that runs its own lookup for every post issues **N additional queries**. The total is **`N + 1` backend queries** for one client request. A repeated author may be fetched multiple times.

Batch the lookups with **DataLoader**. Each resolver supplies its author ID. The loader collects the IDs and fetches the relevant authors together, then associates each result with the resolver that requested it. Repeated IDs can share a load within the request. With a separate query for the posts, this example makes **one posts query plus one batched author query**, for **two backend queries**. The exact count depends on the backend and how batchable its work is. [GraphQL Performance — The N+1 Problem](https://graphql.org/learn/performance/#the-n1-problem)

#### Field-Level Authorization

A `Post` can expose `title: String` to all viewers and restrict `analytics: Analytics` to the author. Two authenticated viewers can select the same fields and have different permissions for analytics. Enforce that rule where the field is resolved or in the authorization logic that the resolver calls. Check both the caller's identity and their relationship to the post before returning the restricted value. REST APIs can also enforce field or object permissions.

#### Caching, Query Cost, and When to Use GraphQL

| Trade-Off | Cause and Handling |
| --- | --- |
| **Caching is harder** | A cacheable `GET /posts/5` identifies a resource in its URL. Requests to `POST /graphql` can share the same URL and request entirely different fields, variables, and objects. A GraphQL cache needs to distinguish the operation and variables and account for viewer-dependent data. Client normalization and cacheable GET queries can help where appropriate. |
| **Expensive queries** | One request can select many nested relationships and expand many lists. Limit query depth and estimated operation cost. Depth limits bound nesting. Cost limits can also account for breadth or large list selections at shallow depth. Use sensible collection limits and batch backend work where possible. |

Choose GraphQL when client flexibility pays for the server complexity. A web app can select more fields and a mobile app can select a small subset from the same schema. When clients can use a stable resource view, predictable REST endpoints are a simpler starting point. [GraphQL Performance — HTTP Caching and Demand Control](https://graphql.org/learn/performance/)

### RPC and gRPC

#### Procedures Across a Service Boundary

**RPC** stands for **remote procedure call**. The caller invokes a named procedure with arguments and receives a typed result in the gRPC example. For example, the public user-facing interface is REST or GraphQL, while the **feed service calls the post service** and the **ranking service calls another service** over RPC. Internal teams that control both sides can agree on the contract and tooling, and may value wire efficiency over easy inspection of raw messages.

| Interface | Post Lookup Example | Contract Vocabulary |
| --- | --- | --- |
| **REST** | `GET /posts/123` | Resource URI and HTTP method. |
| **GraphQL** | `post(id: "123") { title }` in a GraphQL query | Schema field, argument, and selection set. |
| **RPC** | `getPost(postId: "123") → Post` | Method `getPost`, typed `postId` argument, and typed `Post` return. |

#### The Protobuf Contract and Code Generation

gRPC commonly uses Protocol Buffers for both the contract and binary message encoding. The following `post.proto` excerpt defines a service and method, a request type, and a response type. Both services share the `Post` definition.

```protobuf
syntax = "proto3";
service PostService {
  rpc GetPost (GetPostRequest) returns (Post);
}
message GetPostRequest {
  string postId = 1;
}

message Post {
  string id = 1;
  string title = 2;
}
```

`postId` is a string and **`1` is its protobuf field number**. The number identifies the field on the wire. Preserve assigned field numbers when evolving a deployed message. A compatible schema change can add a field with an unused number, and a removed field's number can be reserved to prevent reuse. [Protocol Buffers — Proto3 Language Guide](https://protobuf.dev/programming-guides/proto3/)

The same `.proto` file serves as the contract for **Python, Java, and Go**. gRPC tooling can generate client stubs, server interfaces or scaffolding, and message serialization code from it. Each service implements its business logic against the generated interface. A caller and server can use different languages because they agree on the encoding and service definition. [gRPC Core Concepts — Service Definition](https://grpc.io/docs/what-is-grpc/core-concepts/#service-definition)

#### End to End — Feed Service Gets a Post

The call in the feed service looks like `post = postClient.getPost(postId="123")`. The expression is pseudocode for using a generated client. At runtime it still crosses the network.

```mermaid
sequenceDiagram
    participant F as Feed service
    participant C as Generated gRPC client
    participant P as Post service
    F->>C: getPost with postId 123
    C->>P: Binary GetPostRequest
    P-->>C: Binary Post response
    C-->>F: Decoded Post
```

1. The feed service calls the stub with a request identifying the post.
2. The stub serializes the message and sends it to the post service. The gRPC server decodes the request and dispatches `GetPost` to its implementation.
3. The post service returns a `Post` according to the shared contract. The client decodes it for the feed service.

The contract makes the expected types explicit, the binary encoding reduces payload overhead, and code generation makes the invocation resemble a local method. Remote calls still need failure handling. A caller can time out while another service is still working, so choose a deadline and judge whether retrying the operation is safe.

#### Trade-Offs and Internal APIs

| Concern | REST with HTTP and JSON | gRPC with Protobuf |
| --- | --- | --- |
| **Integration** | A consumer can try the published request shape with ordinary HTTP tooling such as `curl`. | The normal generated-client workflow requires the schema and compatible gRPC tooling first. |
| **Readability and debugging** | A browser or HTTP client can display readable JSON. | The raw data is binary and needs schema-aware tooling to inspect. |
| **Typical fit** | Externally facing resource APIs and clients you do not control. | Internal service boundaries where both ends can share the contract and efficiency matters. |

For an internal pipeline such as **Posts → Search Index → Ranking**, the callers are services. Each boundary still needs a request and response contract, a deadline, and a way to report failure.

At each boundary, revisit **who controls both ends**, **how much flexibility the caller needs**, and **how important readability is compared with efficiency**. The module's three contract styles are **REST resources**, **GraphQL queries**, and **RPC procedures**.

### Webhooks

A **webhook** reverses the direction of a call. Instead of a merchant polling `GET /payments/pay_123` until the payment settles, the payments API sends the merchant's server a `POST` when it does.

```http
POST /hooks/payments HTTP/1.1
Host: shop.example
Content-Type: application/json
Webhook-Id: evt_7Hq2
Webhook-Timestamp: 1796119200
Webhook-Signature: v1,<base64 HMAC-SHA256 of "evt_7Hq2.1796119200.<body>">

{"id": "evt_7Hq2", "type": "payment.succeeded", "data": {"payment_id": "pay_123", "amount": 4999}}
```

| Concern | Sender | Receiver |
| --- | --- | --- |
| Authenticity | Sign the event ID, timestamp, and body with HMAC-SHA256, using a secret shared with that one endpoint. | Recompute the signature and compare in constant time. Reject timestamps more than a few minutes old, so a captured request cannot be replayed later. |
| Delivery | Treat any response other than `2xx`, or a timeout, as a failure, and retry with exponential backoff for hours or days. Record every attempt. | Verify the event, store it, and return `2xx` within a few seconds. Do the slow work afterward from a queue. |
| Duplicates | Deliver at least once, and keep the same event ID on every retry. | Record processed event IDs and skip repeats, as in [[#Idempotency]]. |
| Order | Promise no order. A retry can deliver an older event after a newer one. | Use the event's timestamp or version, or fetch the current state from the API before acting. |
| Failure | Show failed deliveries, allow a replay, and disable an endpoint after a long run of failures, telling its owner. | Alert on signature failures, and reconcile through the API's list endpoint after an outage. |

Before sending to a URL a customer registered, check that it does not resolve to an internal address. Otherwise anyone could register a URL that makes the sender call private services, an attack called **server-side request forgery (SSRF)**. [Standard Webhooks](https://www.standardwebhooks.com/)

## Cross-Cutting Concerns

REST, GraphQL, and RPC describe how clients talk to servers. Pagination, security, and versioning are decisions that still apply once the protocol is chosen. A collection needs a way to continue reading, a protected request needs identity and permissions checks, and an API needs a migration path when its contract changes.

### Pagination — Offset Vs Cursor

#### One Page and a Way to Get the Next

A feed can grow from **10 to 10,000,000 posts**. Return one page of results and give the client a way to get the next page. The client can identify the next batch **by position** with an offset or **by a pointer to the last item it saw** with a cursor.

#### Offset Pagination by Position

The request `GET /posts?limit=25&offset=50` means **skip 50 posts, then take up to 25**. Page 1 contains positions 1–25, page 2 contains positions 26–50, and page 3 contains positions 51–75. For one-based page numbers, `offset = (page - 1) × page_size`, so page 3 at size 25 uses `(3 - 1) × 25 = 50`.

```sql
SELECT * FROM posts
ORDER BY id
LIMIT 25 OFFSET 50;
```

A predictable order defines which rows occupy those positions. The client can compute the offset for any page directly. For example, a numbered results interface can jump to pages 1, 2, 50, or 200 without reading the intervening pages.

#### Two Ways Offset Breaks Down

1. **Slow at scale.** A deep offset makes the database walk and discard the rows preceding the requested page. Returning 25 posts still requires getting past all 50 earlier rows at offset 50. The work grows with the offset even when the response size stays fixed. An index that supplies the ordering can help with the sort, but the engine still has to count past the earlier matches to resolve the numeric offset.
2. **Drift on live data.** The numeric position is calculated again on each request. If a post arrives above the boundary after page 1 loads, posts that were on page 1 move down a position. A deletion above the boundary shifts them up instead.

| Feed State | Where `offset=25` Starts | Effect |
| --- | --- | --- |
| Page 1 ended at post 25. The feed is unchanged. | Post 26, followed by post 27. | Continues as expected. |
| A new post is inserted at the top before page 2 is fetched. | Post 25 now occupies position 26. | Page 2 repeats the last post from page 1. |
| A post ahead of post 25 is deleted before page 2 is fetched. | Post 26 has moved to position 25, which is still skipped. | Page 2 starts at post 27 and misses post 26. |

#### Cursor Pagination by Last Seen Item

The client asks for the items **after the last item it saw**. The server returns a token that represents that item's sort position. The client treats the token as **opaque** and sends it back as received. The first request omits the cursor. Each response includes its items and, when more data is available, a cursor for the next request.

```text
GET /posts?limit=25&cursor=g3QkR1…
SELECT … WHERE sort_key < :cursor ORDER BY sort_key DESC LIMIT 25
200 OK { items: [25 items], next_cursor: "hY8w…" }
```

The server decodes `g3QkR1…` into the boundary value and applies it to the query. The example uses `<` for a descending sort, so smaller sort keys come after the boundary. An ascending sort uses `>` with the corresponding order. Use an indexed ordering that uniquely places each item. When the primary sort key can tie, include a unique tie-breaker such as the post ID in the order and in the cursor so a page can end in the middle of a tie.

In the live-feed example, the cursor represents **post 25**. Inserting a newer post above it leaves the next request starting strictly after post 25, at posts 26 and 27. A stable sort key keeps the boundary in place. An index seek lets the database start near that boundary and read the page, so it avoids the work of counting from the start. The navigation trade-off is that the client follows available next and previous cursors. It needs a known boundary to jump straight to page 50.

#### Same Rows, Different Database Work

Compare two queries over consecutive IDs beginning at 101. Both return **107, 108, and 109**. The cursor form below includes `ORDER BY id` to make the intended ascending order explicit.

```sql
SELECT * FROM posts ORDER BY id LIMIT 3 OFFSET 6;
SELECT * FROM posts WHERE id > 106 ORDER BY id LIMIT 3;
```

The offset query reads and discards six rows to reach ID 107. The cursor query uses `106` as the boundary and can seek past the skipped rows using the ID index. With a fixed page size and a suitable index, work for the next page is largely independent of page depth.

#### Subreddit Listing Request and Response

The Reddit-style API uses the same REST endpoint for every page. `limit` controls page size. `nextCursor` in the response becomes the `cursor` query parameter in the next request.

```text
GET /subreddits/42/posts?limit=25

200 OK
{
  "posts": [ …25 posts… ],
  "nextCursor": "g3QkR1…"
}

GET /subreddits/42/posts?limit=25&cursor=g3QkR1…
```

#### Choosing the Pagination Model

| Requirement | Choice | Reason |
| --- | --- | --- |
| A live feed keeps receiving content as users scroll. | **Cursor** | A last-seen boundary avoids position drift, and an indexed seek keeps deep pages fast. |
| A stable list offers numbered results and a direct jump to page 5. | **Offset** | The client can calculate the requested position directly. |

For a large, changing feed in a design interview, explain both failure modes of offset pagination. Deep offsets require reading past earlier results, and inserts or deletes can shift the page boundary between requests.

### API Security

#### Authentication and Authorization

| Check | Question | Server Decision |
| --- | --- | --- |
| **Authentication — AuthN** | Who are you? | Verify the credential and establish the caller's identity. |
| **Authorization — AuthZ** | What can you do? | Check whether that identity has permission for the requested action on the specific resource. |

Authentication comes first. Authorization can then use resource ownership and the caller's roles to decide what the authenticated caller may do.

#### Log In Once and Send a Bearer Token

The client submits credentials to `POST /login`, the server verifies them and returns a token, and the client sends that token with each subsequent protected request. This keeps the original username and password out of routine API calls.

```http
POST /posts
Authorization: Bearer <token>
Content-Type: application/json

{"title":"…","body":"…"}
```

A signed **JSON Web Token — JWT** in compact signed form contains three dot-separated segments. The **header** identifies the algorithm through `alg`, the **payload** carries claims such as `{ "id": 42 }`, and the **signature** lets the server verify that a trusted signer signed the header and payload and that neither has changed. Once the server verifies the signature and validates the relevant claims, it can get the caller identity from the token without a separate session lookup. It may still need a lookup for authorization data such as post ownership.

#### Derive the Acting User From the Verified Token

The server determines the author of a new post from the authenticated identity. A `userId` supplied as a query parameter, as in `POST /posts?userId=42`, or as a body field, as in `{ "userId": 42 }`, is editable client input. The stored author should come from the validated bearer token. The target resource can still appear in a path, such as post `789` in `DELETE /posts/789`. The path tells the server which post to act on, and the token identifies who is asking.

#### Check Ownership and Role on the Requested Resource

For post deletion, the ownership check compares the authenticated caller with the stored author of the post. A role-based rule can allow additional operations. For example, `admin` and `moderator` roles may remove someone else's post within their permissions. An ordinary `user` without ownership or a privileged role cannot remove it. Permissions depend on the caller, action, and resource together.

```http
DELETE /posts/789
Authorization: Bearer <token>
```

| Check on `DELETE /posts/789` | Outcome |
| --- | --- |
| The bearer token is missing or invalid. | **`401 Unauthorized`** — authentication failed. The server stops before checking permissions. |
| The token is valid, but the caller neither owns the post nor has a role that permits removal. | **`403 Forbidden`** — the server knows the caller's identity and denies the action. |
| The token is valid and the caller owns the post or has a permitted role. | The server allows the operation and can delete the post. |

#### Protect the Token in Transit

Use **HTTPS** between the client and server. A bearer token is a credential that accompanies the request, so the connection must protect it in transit. Token signature verification protects integrity, and HTTPS provides transport confidentiality and integrity.

#### Token Lifetime, Refresh, and Revocation

A server that accepts a signed JWT without a lookup also cannot see that the user logged out or that an administrator disabled the account. The token stays valid until its `exp` claim. Suppose access tokens last **10 minutes**, and an administrator disables an account at 10:02. A token issued at 10:00 keeps working until 10:10.

| Mechanism | How it works | What it costs |
| --- | --- | --- |
| Short-lived access token | Issue access tokens that expire within minutes. | A stolen or stale token works only until it expires. The client must refresh often. |
| Refresh token | Issue a long-lived refresh token that the auth service stores, hashed, and checks. The client exchanges it for a new access token when the old one expires. | Logout and “sign out everywhere” delete refresh tokens, so access ends within one access-token lifetime. The auth service handles every refresh. |
| Rotation | Return a new refresh token on every refresh and invalidate the old one. | If an old refresh token is presented again, someone copied it. Revoke that whole token family. |
| Deny-list | Record the IDs (`jti`) of revoked access tokens until they expire, in a fast store such as Redis, and check it on sensitive operations. | Immediate revocation, at the cost of the lookup a self-contained token was meant to avoid. |

Sign tokens with a private key and let services verify them with the published public keys. Each token names its key in a `kid` header, so the auth service can rotate keys while services keep verifying older tokens until they expire. In a browser, keep tokens in an `HttpOnly`, `Secure` cookie so page scripts cannot read them, and protect cookie-authenticated requests from cross-site request forgery, for example with `SameSite` cookies.

#### Sessions or Self-Contained Tokens

| Question | Server session: an opaque ID in a cookie | Self-contained token: a signed JWT |
| --- | --- | --- |
| How a request is checked | Look up the session ID in a shared store such as Redis. | Verify the signature and claims locally, with no lookup. |
| Revocation | Delete the session. The next request fails. | Wait for expiry, or check a deny-list. |
| On every request | The session store is on the request path and needs capacity and availability planning. | Any service with the public key can verify, which suits many services. |
| Freshness | The store always holds the current state, such as a changed role. | Claims are copied into the token and stay as issued until it expires. |

Many systems combine them: a session or refresh token at the edge, and short-lived signed tokens between services.

#### OAuth 2.0 and OpenID Connect

**OAuth 2.0** handles **delegated authorization**. A user lets a third-party app call an API on their behalf, limited to the **scopes** they approve, without giving the app their password. **OpenID Connect (OIDC)** adds **authentication** on top. The app also receives an **ID token**, a JWT that states who signed in. “Sign in with Google” is OIDC. Web, mobile, and single-page apps use the **authorization code flow with PKCE**.

```mermaid
sequenceDiagram
    participant U as Browser
    participant App as Client app
    participant Auth as Authorization server
    participant API as Resource server
    App->>U: Redirect with client ID, scopes, state, and code challenge
    U->>Auth: Sign in and approve the scopes
    Auth-->>U: Redirect back with a one-time code
    U->>App: Deliver the code and state
    App->>Auth: Exchange the code and code verifier
    Auth-->>App: Access token, refresh token, and ID token with OIDC
    App->>API: Call the API with the access token
    API-->>App: Response if the token and scopes allow it
```

The tokens travel over the app's direct connection to the authorization server, not through the browser's address bar. **PKCE** binds the code to a random secret, the code verifier, that only the app knows, so an intercepted code cannot be redeemed by anyone else. The `state` value ties the response to the request the app started. For service-to-service calls with no user, the **client credentials** grant gives a service its own token. Mutual TLS, where both sides present certificates, can also authenticate services inside a cluster. [OAuth 2.0 authorization framework](https://www.rfc-editor.org/rfc/rfc6749) and [PKCE](https://www.rfc-editor.org/rfc/rfc7636)

#### Tenant Isolation and Data Lifecycle

For a shared order API, derive the tenant and actor from validated credentials. Scope every lookup, cache key, object path, and queue message to the tenant. A check on the HTTP endpoint alone misses background jobs and shared caches. Give each service only the storage permissions it needs. Use encryption at rest and keep key access separately controlled and auditable.

Classify the data each feature needs. For a delivery address, decide who may read it, when to remove it from live tables and search indexes, and how retention applies to logs and backups. A restore procedure must reapply deletions that occurred after the restore point. Track quotas per tenant so a burst of legitimate exports from one customer cannot starve another customer's checkout.

### Versioning

#### The API Contract Clients Depend On

A mobile app expects fields such as `votes` and `title`. A partner site reads the fields your API publishes, and an internal tool calls endpoints such as `GET /posts`, `GET /posts/:id`, and `POST /posts`. Those clients can deploy on different schedules. A server change that invalidates their assumptions can break an integration in production as soon as it ships. Versioning lets the API evolve while clients migrate on their own schedules.

#### Additive and Breaking Changes

| Change | Compatibility | Example |
| --- | --- | --- |
| Add an optional field. | Compatible when old clients can ignore it. | Add an `awards` count to the response. |
| Add an endpoint. | Compatible when existing endpoints keep their contracts. | Expose a new capability at a new route. |
| Add a value to a response. | Compatible when clients can handle the added value. | Existing clients can ignore extra information. A client that treats a set of values as closed needs a plan for unknown values. |
| Remove or rename a field. | Breaking when a client depends on its old name. | Replacing `votes` with `score` removes `votes` from the client's view. |
| Change a field's type. | Breaking when clients expect the existing type. | A client expecting a number may reject a string. |
| Change a required input. | Breaking when previously valid requests no longer satisfy the input contract. | An old request may omit a newly required value. |
| Change what a response means. | Breaking when old clients interpret the result through the old semantics. | The same field and type can still carry an incompatible meaning. |

Start by asking if the change can be made as an addition. For more data, add a field. For a new capability, add an endpoint. Suppose `GET /posts/42` returns `200 OK` with `title` and `votes: 128`. The additive release includes `awards: 3` in the same response. Older clients continue reading the fields they use, and clients that understand `awards` can display it. This ships within the current version.

```json
{
  "title": "…",
  "votes": 128,
  "awards": 3
}
```

#### Put Unavoidable Breaking Changes in a New Version

For the Reddit-style example, exposing `awards` ships as an addition. Renaming `votes` to `score` requires preserving the old `votes` contract for dependent clients. Put the rename in the new version and keep returning `votes` from the old version during migration.

| Path | Contract During Migration |
| --- | --- |
| `/v1/posts` | Continues serving existing clients with `votes`. |
| `/v2/posts` | Provides the new contract with `score`. |

The version can be selected by **URL path**, **request header**, or **query parameter**. Path versioning is easy to inspect because `/v1/posts` and `/v2/posts` make the requested contract visible in the URL.

#### Deprecate and Retire With a Migration Window

1. **Launch `v2`.** Run it alongside `v1`, so old callers can continue operating and migrated callers can switch to `v2`.
2. **Deprecate `v1` and publish a sunset date.** Give clients a deadline and enough information to adapt to the new contract.
3. **Watch who is still on `v1`.** Track requests by API version and identify remaining consumers while both versions are live.
4. **Retire `v1`.** End the old contract after the migration window. The new version continues serving traffic.

#### Protobuf Evolution in gRPC

Protobuf identifies fields on the wire by their assigned numbers. The `Post` message keeps `title` at field 1 and `votes` at field 2, then adds `awards` at unused field number 3.

```protobuf
message Post {
  string title = 1;
  int32 votes = 2;
  int32 awards = 3;
}
```

Clients with the older schema can skip unknown field 3 and continue reading the first two fields. Preserve assigned numbers and **never reuse a retired field number**. Reserve removed numbers in the schema so they cannot be mistakenly assigned to a different field. The wire format supports additive changes when field identities are preserved.

#### GraphQL Schema Evolution

Each GraphQL operation selects the fields it needs. Adding `awards` to a `Post` type lets new clients select it while existing selections still receive the same fields. Mark an old field deprecated and leave it available while clients migrate their queries to its replacement. Remove it only when the remaining consumers have been accounted for. Many GraphQL APIs evolve this way through schema additions and field deprecations without introducing a new URL for every change.

An API may ship many additive changes within `v1` before a compatibility break justifies `v2`. Each version bump introduces a period of parallel support and client migration, so preserve published contracts wherever possible.

# Module 9 — Interview Practice and Revision

## Interview Rehearsal

Set a **45-minute timer**. Pick one case study by its title and cover the solution. Use this schedule as a starting point and follow the interviewer's questions when they move the discussion deeper.

| Time | Deliverable | Example for a ticket sale |
| --- | --- | --- |
| 0–5 min | Agree on users, two or three core actions, what is out of scope, and the hardest correctness promise. | Fans browse, hold, and buy a seat. Two successful purchases can never claim the same seat for one show. |
| 5–10 min | Estimate the busiest operation, data volume, and target latency. State assumptions with units. | 100,000 fans refreshing every five seconds generate 20,000 availability reads/s. Ten thousand purchase attempts in one minute average about 167/s during that minute. |
| 10–20 min | Define the API, keys, indexes, and simplest end-to-end read and write. Mark where success is acknowledged. | Cache the seat map. Key the authoritative claim by (show, seat). Use a stable purchase-attempt ID and return pending after an ambiguous payment timeout. |
| 20–35 min | Go deep on the bottleneck or correctness invariant. Change an assumption and trace a failure. | Let two buyers race on the last seat. Expire a hold mid-payment. Show which write wins and how the other payment is reconciled. |
| 35–42 min | Check a dependency loss, capacity during recovery, visibility into failures, and cost. | If a payment provider is slow, bound outstanding work, keep browsing available, and monitor age of pending purchases. |
| 42–45 min | Recap the decision, its cost, and the signal that would make you change it. | The seat map may lag, but the claim is exclusive. Partition by show until one show becomes the hot partition, then separate read and booking pressure. |

### Pick a Prompt by the Decision You Want to Practice

| Design from a blank page | Ask yourself before reading the worked design |
| --- | --- |
| [[#URL Shortener]] | How much storage traffic returns when a cache hit rate drops? Where does a duplicate code get rejected? |
| [[#Chat and Offline Delivery]] | What exactly does the send acknowledgment promise? Can a second device recover after missing a push? |
| [[#Home Timeline]] | Which author's posts can take longer to copy than the freshness budget allows? |
| [[#Airline Reservation System]] | At what point is a seat owned, and what if payment succeeds after the hold expires? |
| [[#Distributed Queue]] and [[#Distributed Notification]] | Which crash produces a duplicate? Can a slow SMS provider delay an email? |
| [[#Distributed Storage — AWS S3]] and [[#Google Maps]] | Where do bytes live, how are they found, and which results can safely be cached? |
| [[#Monitoring System]] and [[#YouTube Recommendation]] | Which high-volume data belongs off the serving path, and what can users see when derived data is late? |
| [[#Stock Broker System]] and [[#Distributed Rate Limiter]] | What ordering or counting guarantee survives concurrent workers and a timeout? |

### Five Short Revision Drills

Cover the last column. Answer with a number or an observable outcome, then explain the assumption that makes it hold.

| Prompt | Work it out | Check your answer |
| --- | --- | --- |
| Cache failure | 12,000 reads/s, 95% hits, one database read per miss. What changes when the cache disappears? | The database goes from 600 to 12,000 reads/s, a 20× jump. Limit fallback traffic to measured storage capacity. |
| Tail latency | A page waits for 10 independent calls. Each has a 1% chance of exceeding 100 ms. How often does at least one exceed it? | `1 − 0.99¹⁰ ≈ 9.6%`. The slowest required call delays the page. Shared dependencies can invalidate the independence assumption. |
| Replication | Three fixed replicas, writes acknowledged by two, reads from one. Can a completed write be missed? | Yes. The reader can hit the third replica. Reading two forces overlap, and the read still needs rules for comparing versions. |
| Recovery | Traffic is 800 messages/s, workers sustain 1,000/s, and an outage leaves 120,000 queued. When will they catch up? | Net drain is 200/s, so about 600 seconds. At 1,000 new messages/s there is no spare capacity to drain old work. |
| Ambiguous success | A provider accepted a charge and the response timed out. What should a retry do? | Reuse the original payment key, query or reconcile the existing attempt, and return its recorded outcome. A new payment key could create a second charge. |

### Test an Unfamiliar Prompt

**Design a video upload and playback service.** Assume 10,000 uploads/day averaging 100 MB, one million plays/day averaging 20 MB delivered, and a target that an accepted upload survives a storage-node failure. Derive the storage and bandwidth first. Decide when an upload is accepted, when it becomes playable, and which transfers belong on the application servers.

**One defensible design.** Raw uploads add about **1 TB/day** before replicas or transcoded variants. Playback delivers **20 TB/day**, about **231 MB/s** on average before peaks. Sign an object upload after checking the uploader's quota. Verify the completed object's identity, size, and durability before acknowledging acceptance. Commit the video metadata and a transcode job in an outbox. Workers generate bitrate variants under versioned keys, retry each (video, version, variant) idempotently, and publish a playback manifest only after its required segments exist. Serve segments from a CDN. A failed transcode leaves the upload recoverable and the UI in a processing or failed state. Track time from acceptance to playable, playback startup latency, and origin egress on misses.

### Debrief a Mock Interview

After the timer rings, try these three follow-ups aloud. Use your own drawing first. Then check the worked example for the part you found hardest.

| Interviewer follow-up | What a listener should be able to tell from your answer | Worked example |
| --- | --- | --- |
| “Two clients race, and the first client's payment arrives late. Who owns the seat?” | Name the row that decides, the condition checked at the moment of confirmation, and what each traveler sees. | [[#Booking, Payment, and the Saga]] |
| “You have four nines. Can your team afford a second failover this month?” | Specify the indicator and window, calculate the remaining budget, and name which recovery step you would time first. | [[#How the Target Changes the Architecture]] |
| “Remove one component from your drawing. What changes?” | Trace the simpler path. Give a measurement that would justify adding the component back. | [[#Code Generation and Collision Handling]] and [[#Cache Sizing and Viral Links]] |
