# Nova Threads: Backend

REST API and real-time event server for Nova Threads. Built with **Express 5**, **Mongoose 9** (MongoDB), and **Socket.IO 4**. REST and WebSocket traffic share a single port.

For the complete endpoint and event specification, see **[API.md](API.md)**.

---

## Requirements

- Node.js 20.19+ and npm
- A MongoDB Atlas cluster (optional for local development)

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env`:

```env
PORT=4000
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/finalproject?retryWrites=true&w=majority
CLIENT_ORIGIN=http://localhost:5173
```

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Port for the API and Socket.IO. Default `4000`. |
| `MONGODB_URI` | No | MongoDB connection string. If unset, an **in-memory MongoDB** is started automatically; data is lost on restart. |
| `CLIENT_ORIGIN` | No | Origin allowed by CORS for REST and Socket.IO. Default `*`; set it explicitly in production. |

`.env` is git-ignored. Never commit database credentials.

### MongoDB Atlas

1. Create a free **M0** cluster at [cloud.mongodb.com](https://cloud.mongodb.com).
2. **Database Access**: add a database user with *Read and write to any database*.
3. **Network Access**: add your current IP (or `0.0.0.0/0` for development).
4. **Connect → Drivers**: copy the connection string, insert the password, and add the database name `finalproject` after `.net/`.

Collections (`threads`, `posts`) and indexes are created automatically on first write.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start with **nodemon** (auto-restart on file changes) |
| `npm start` | Start with Node (production) |

On startup the server logs `API on http://localhost:4000`. If you also see `using in memory Mongo`, no `MONGODB_URI` was found.

Health check:

```bash
curl http://localhost:4000/api/health
# {"data":{"ok":true}}
```

## API overview

Base URL: `http://localhost:4000/api`

| Method | Path | Description |
|---|---|---|
| `GET` | `/threads?limit=20&before=<ISO date>` | Feed, most recent activity first (cursor-paginated) |
| `POST` | `/threads` | Create a thread: `{ topic, author, body? }` |
| `GET` | `/threads/:id` | A thread and all of its posts: `{ thread, posts }` |
| `POST` | `/threads/:id/posts` | Reply to a thread: `{ author, body }` |
| `GET` | `/health` | Liveness check |

**Response envelope**

```json
{ "data": ... }                                         // success
{ "error": { "code": "VALIDATION", "message": "..." } } // failure
```

**Live events (Socket.IO)**

| Event | Direction | Description |
|---|---|---|
| `thread:new` | server → all clients | A thread was created |
| `thread:join` / `thread:leave` | client → server | Subscribe to / unsubscribe from a thread |
| `post:new` | server → clients in the thread | A reply was posted |

Full schemas, limits, and examples are in [API.md](API.md).

## Project structure

```
backend/
├── src/
│   ├── server.js          Startup: DB connection, HTTP server, Socket.IO rooms
│   ├── app.js             Express app: CORS, JSON parsing, routes, error handling
│   ├── models/
│   │   ├── Thread.js      topic, body, author, postCount, lastActivityAt
│   │   └── Post.js        threadId, author, body
│   └── routes/
│       └── threads.js     All /api/threads endpoints
├── API.md                 API contract
└── .env.example           Environment template
```

## Design notes

- **Single port**: Express is passed to `http.createServer()` *before* Socket.IO attaches, so Socket.IO can intercept its own `/socket.io/` requests.
- **Denormalized counters**: `postCount` and `lastActivityAt` are stored on each thread and updated atomically with `$inc` / `$set` when a reply is posted, so the feed never counts posts on read.
- **Indexes**: `threads.lastActivityAt` (feed order) and `posts.{threadId, createdAt}` (thread view).
- **Cursor pagination**: the feed pages by `lastActivityAt` rather than offset, so it stays stable while new threads arrive.
- **Rooms**: each thread has a Socket.IO room `thread:<id>`; replies are broadcast only to clients viewing that thread.
- **Clean JSON**: models expose `id` as a string and omit `_id` / `__v`.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `MongoServerError: bad auth : authentication failed` | Wrong database username or password in `MONGODB_URI`. Reset the password under **Database Access**. URL-encode special characters (`@` → `%40`). |
| Connection timeout / `querySrv` error | Your IP is not allowed under **Network Access**, or the network blocks MongoDB. Add your IP, or try another network. |
| `EADDRINUSE: address already in use :::4000` | Another process is using the port. Stop it, or set a different `PORT`. On Windows: `Get-NetTCPConnection -LocalPort 4000 -State Listen` to find the process. |
| Browser shows CORS errors | `CLIENT_ORIGIN` does not match the frontend URL exactly (including port). |
