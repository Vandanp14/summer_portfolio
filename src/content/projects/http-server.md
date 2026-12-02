---
title: Multi-Threaded HTTP Server
claim: An HTTP server in C++17, down to the sockets.
tier: flagship
order: 2
year: '2025'
role: Solo build
surface: Systems · POSIX networking
stack: [C++17, POSIX, TCP sockets, Concurrency]
metrics:
  - value: '14,850'
    label: Requests per second
  - value: '0.34 ms'
    label: p95 latency
  - value: '4'
    label: Worker threads
repoUrl: https://github.com/Vandanp14/Multi-Threaded-Web-Server
coverSeed: 19
image: images/projects/http-server.png
imageAlt: Mockup of the C++ server telemetry — 14,850 requests per second at 0.34 ms p95, four worker states, and the request log below.
summary: A concurrent HTTP server built from scratch on POSIX APIs, with a worker pool and a thread-safe task queue.
---

The point was to stop treating HTTP as a library call. A four-thread worker pool, a thread-safe task queue, mutexes, and condition variables handle concurrent requests; connection acceptance is decoupled from request processing so a slow response cannot block the accept loop.

It parses GET requests, serves static files, and returns real 200 and 404 responses. Socket lifecycle is managed with RAII, file I/O is bounds-checked, and shutdown is clean — no thread left waiting on a queue that will never fill. The most instructive part was not the happy path but making the server fail predictably when a client disappears mid-request.