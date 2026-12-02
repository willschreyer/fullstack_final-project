# Nova Threads

A real-time discussion board for the Villanova community. Users start **threads** on a topic, reply to them, and see new threads and replies appear live, with no page refresh.

Built with **React**, **Tailwind CSS**, **Node.js / Express**, **MongoDB Atlas**, and **Socket.IO**.

---

## Features

- **Threads**: start a conversation with a topic and optional details.
- **Replies**: open a thread to read the full discussion and add to it.
- **Edit and delete**: change or remove your own threads and replies.
- **Validation**: forms are checked in the browser and again on the server, with messages under each field.
- **Live updates**: new threads appear in everyone's feed instantly; replies appear for everyone viewing that thread.
- **Paginated feed**: threads are sorted by most recent activity, with cursor-based "Load more".
- **Display names**: lightweight identity with no sign-up; the name is stored in the browser.
- **Resilient UI**: loading, empty, and error states; automatic recovery after a lost connection.
- **Responsive**: single-column mobile layout, sidebar on desktop, Villanova navy and blue theme.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS v4, React Router, socket.io-client |
| Backend | Node.js, Express 5, Mongoose 9, Socket.IO 4 |
| Database | MongoDB Atlas (in-memory MongoDB for local development) |

## Architecture

```
 Browser (React, :5173)
   │  REST  (CRUD)                   ┌──────────────────────────┐
   ├────────────────────────────────▶│  Express API   /api/*    │
   │                                 │                          │──▶ MongoDB Atlas
   │  WebSocket (live events)        │  Socket.IO     (same     │
   ◀────────────────────────────────▶│                 port)    │
                                     └──────────── :4000 ───────┘
```

All writes go through REST so validation lives in one place. After a write succeeds, the server broadcasts a Socket.IO event: thread events (`thread:new`, `thread:updated`, `thread:deleted`) go to all clients, and reply events (`post:new`, `post:updated`, `post:deleted`) go to clients in that thread's room.

## Project structure

```
fullstack_final-project/
├── backend/      Express + Socket.IO API      → backend/README.md
│   └── API.md    Full API contract (REST + live events)
└── frontend/     React + Tailwind client      → frontend/README.md
```

## Getting started

### Prerequisites

- **Node.js 20.19+** (or 22.12+) and npm
- A **MongoDB Atlas** cluster (optional: without one, the backend runs on a temporary in-memory database)

### 1. Start the backend

```bash
cd backend
npm install
cp .env.example .env      # then set MONGODB_URI (see backend/README.md)
npm run dev
```

The API runs at `http://localhost:4000/api`.

### 2. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**.

### 3. Try it with two users

Open the app in a normal window and in a private/incognito window, and choose a different display name in each. Threads and replies posted in one window appear in the other in real time.

## Configuration

| Variable | Location | Default | Purpose |
|---|---|---|---|
| `PORT` | `backend/.env` | `4000` | API and Socket.IO port |
| `MONGODB_URI` | `backend/.env` | *(unset → in-memory DB)* | MongoDB Atlas connection string |
| `CLIENT_ORIGIN` | `backend/.env` | `*` | Allowed CORS origin, e.g. `http://localhost:5173` |
| `VITE_API_URL` | `frontend/.env` | `http://localhost:4000` | Backend base URL used by the client |

## Documentation

- [Backend guide](backend/README.md): setup, database, scripts, troubleshooting
- [API reference](backend/API.md): endpoints, data models, errors, live events
- [Frontend guide](frontend/README.md): structure, theming, behavior

## Team

| Area | Responsibilities |
|---|---|
| Frontend | UI and feature design, theme, layout, client-side behavior |
| Backend | API, database integration, real-time events, hosting |
