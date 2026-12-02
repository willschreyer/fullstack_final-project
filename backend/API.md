# Nova Threads API Reference

This document is the contract between the frontend and backend.

- **Base URL:** `http://localhost:4000/api`
- **Format:** JSON request and response bodies (`Content-Type: application/json`)
- **IDs:** strings
- **Dates:** ISO 8601 strings in UTC
- **Methods:** `GET` to read, `POST` to create. Threads and posts cannot be edited or deleted.

---

## Response format

Every successful response wraps its payload in `data`:

```json
{ "data": { } }
```

Every error response has the same shape:

```json
{ "error": { "code": "VALIDATION", "message": "topic is required" } }
```

| HTTP status | `code` | When |
|---|---|---|
| `400` | `VALIDATION` | Missing or invalid input |
| `404` | `NOT_FOUND` | Unknown thread ID or route |
| `500` | `SERVER` | Unexpected server error |

The `message` is human-readable and safe to display to users.

---

## Data models

### Thread

```json
{
  "id": "6730f1c2a9e4b1d2c3f40a11",
  "topic": "Best study spots on campus",
  "body": "Falvey after 10pm?",
  "author": "will",
  "postCount": 3,
  "lastActivityAt": "2026-11-10T23:41:00.000Z",
  "createdAt": "2026-11-10T22:05:12.000Z",
  "updatedAt": "2026-11-10T23:41:00.000Z"
}
```

| Field | Type | Rules |
|---|---|---|
| `topic` | string | Required, 1–120 characters (trimmed) |
| `body` | string | Optional, up to 5000 characters, default `""` |
| `author` | string | Required, 1–40 characters |
| `postCount` | number | Number of replies (server-managed) |
| `lastActivityAt` | date | Creation time, or time of the latest reply (server-managed) |

### Post

A reply inside a thread.

```json
{
  "id": "6730f9e0a9e4b1d2c3f40a2b",
  "threadId": "6730f1c2a9e4b1d2c3f40a11",
  "author": "sam",
  "body": "Third floor quiet zone",
  "createdAt": "2026-11-10T23:41:00.000Z"
}
```

| Field | Type | Rules |
|---|---|---|
| `body` | string | Required, 1–5000 characters (trimmed) |
| `author` | string | Required, 1–40 characters |

---

## Endpoints

### `GET /threads`

Lists threads, most recent activity first.

| Query parameter | Default | Description |
|---|---|---|
| `limit` | `20` | Page size, from 1 to 50 |
| `before` | none | ISO date cursor; returns threads with `lastActivityAt` earlier than this |

**200 OK**

```json
{
  "data": [ /* Thread, ... */ ],
  "nextCursor": "2026-11-10T21:02:44.000Z"
}
```

To load the next page, pass `nextCursor` as `before`. `nextCursor` is `null` when there are no more threads. An invalid `before` value returns `400`.

### `POST /threads`

Creates a thread and broadcasts `thread:new`.

```json
{ "topic": "Best study spots on campus", "body": "Falvey after 10pm?", "author": "will" }
```

**201 Created** → `{ "data": Thread }`
**400** if `topic` or `author` is missing or too long.

### `GET /threads/:id`

Returns a thread and all of its posts, oldest first.

**200 OK**

```json
{ "data": { "thread": { /* Thread */ }, "posts": [ /* Post, ... */ ] } }
```

**404** if the ID is malformed or the thread does not exist.

### `POST /threads/:id/posts`

Adds a reply, increments the thread's `postCount`, updates its `lastActivityAt`, and broadcasts `post:new` to the thread's room.

```json
{ "author": "sam", "body": "Third floor quiet zone" }
```

**201 Created** → `{ "data": Post }`
**400** if `author` or `body` is missing or too long · **404** if the thread does not exist.

### `GET /health`

**200 OK** → `{ "data": { "ok": true } }`

---

## Real-time events (Socket.IO)

Socket.IO runs on the same host and port as the API (`http://localhost:4000`).

| Event | Direction | Payload | Description |
|---|---|---|---|
| `thread:new` | server → all clients | `Thread` | A thread was created |
| `thread:join` | client → server | thread ID (string) | Start receiving replies for a thread |
| `thread:leave` | client → server | thread ID (string) | Stop receiving replies for a thread |
| `post:new` | server → clients in that thread | `Post` | A reply was posted |

### Client example

```js
import { io } from "socket.io-client";

const socket = io("http://localhost:4000");

// Feed
socket.on("thread:new", (thread) => addToFeed(thread));

// Thread page
socket.emit("thread:join", threadId);
socket.on("post:new", (post) => appendPost(post));
// on leaving the page:
socket.emit("thread:leave", threadId);
```

### Client guidelines

- **Deduplicate by `id`.** The author of a thread or post receives it twice: once in the POST response and once as a live event.
- **Re-join after reconnecting.** Room membership is lost when a socket disconnects. On `connect`, emit `thread:join` again and re-fetch the thread to pick up events missed while offline.
- **Feed counters are not live.** `post:new` goes only to clients in that thread's room, so a thread's `postCount` on the feed updates on the next `GET /threads`.

---

## Example requests

```bash
# Create a thread
curl -X POST http://localhost:4000/api/threads \
  -H "Content-Type: application/json" \
  -d '{"topic":"Best study spots","author":"will"}'

# List the feed
curl "http://localhost:4000/api/threads?limit=10"

# Reply
curl -X POST http://localhost:4000/api/threads/<id>/posts \
  -H "Content-Type: application/json" \
  -d '{"author":"sam","body":"Third floor quiet zone"}'
```
