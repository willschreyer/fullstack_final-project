# Nova Threads: Frontend

The web client for Nova Threads: a social-style discussion feed with live updates and a Villanova theme. Built with **React 19**, **Vite**, **Tailwind CSS v4**, **React Router**, and **socket.io-client**.

---

## Requirements

- Node.js 20.19+ and npm
- The [backend](../backend/README.md) running (default `http://localhost:4000`)

## Setup

```bash
npm install
npm run dev
```

Open **http://localhost:5173**.

To point the client at a different backend, create `.env`:

```bash
cp .env.example .env
```

```env
VITE_API_URL=http://localhost:4000
```

| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:4000` | Backend base URL for REST and Socket.IO |

The backend's `CLIENT_ORIGIN` must match the URL the frontend is served from.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Development server with hot reload (port 5173) |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build locally |

## Features

| Screen | Behavior |
|---|---|
| **Name prompt** | On first visit, asks for a display name (1–40 characters). It is stored in `localStorage` and sent as `author`. Change it any time from the navbar. |
| **Feed** (`/`) | Composer for new threads, thread cards with author, time, and reply count, and cursor-based **Load more**. New threads from other users appear at the top in real time. |
| **Thread** (`/t/:id`) | Full thread, replies oldest first, and a reply box pinned at the bottom. New replies appear live and scroll into view. You can edit or delete your own thread and replies. |
| **Status** | A **Live / Offline** badge shows the Socket.IO connection state. |

Also included: loading, empty, and error states with retry; a "Thread not found" page; and **Ctrl/⌘ + Enter** to post.

## Validation

Forms are checked in the browser with the same limits the API uses (`src/lib/validation.js`). Errors show under the field, the field is marked `aria-invalid`, and focus moves to the first problem. If the server still rejects the request, its per-field messages are shown in the same place.

## Accessibility

- Semantic landmarks (`header`, `nav`, `main`, `aside`), one `h1` per page, and a skip link
- Every input has a label; errors are linked with `aria-describedby`
- The name prompt is a native modal `<dialog>` (focus is trapped, Esc closes it)
- Visible focus outline on every control; text meets WCAG AA contrast
- New replies from others are announced through a polite live region
- Animations are turned off for users who prefer reduced motion

## Project structure

```
frontend/
├── index.html
├── vite.config.js            React + Tailwind plugins
└── src/
    ├── main.jsx              Router and user provider
    ├── App.jsx               Layout: navbar, routes, sidebar
    ├── index.css             Tailwind import and theme tokens
    ├── pages/
    │   ├── FeedPage.jsx      Feed, pagination, live thread:new
    │   └── ThreadPage.jsx    Thread view, replies, room join/leave, live post:new
    ├── components/
    │   ├── Navbar.jsx        Brand bar and current user
    │   ├── NameModal.jsx     Display-name dialog
    │   ├── Composer.jsx      Shared thread/reply form with validation
    │   ├── ThreadCard.jsx    Feed item
    │   ├── PostItem.jsx      Reply item with inline edit
    │   ├── OwnerActions.jsx  Edit / Delete buttons for your own content
    │   ├── Avatar.jsx        Initials avatar, color derived from name
    │   ├── LiveBadge.jsx     Connection indicator
    │   └── States.jsx        Spinner, ErrorBox, EmptyState
    ├── context/
    │   └── UserContext.jsx   Display name (persisted in localStorage)
    └── lib/
        ├── api.js            REST client: unwraps { data }, throws errors with field messages
        ├── socket.js         Shared Socket.IO connection and hooks
        ├── validation.js     Client-side form rules
        └── time.js           Relative timestamps
```

## Theme

Colors are defined as Tailwind theme tokens in `src/index.css` and used as normal utilities (`bg-nova-navy`, `text-nova-blue`, …).

| Token | Value | Use |
|---|---|---|
| `nova-navy` | `#00205B` | Navbar, headings, primary buttons |
| `nova-navy-dark` | `#001540` | Button hover |
| `nova-blue` | `#13B5EA` | Accents, links, focus rings |
| `nova-gray` | `#F4F6FA` | Page background |

Typography uses **Inter**, falling back to the system font stack.

## Real-time behavior

- **One connection.** `lib/socket.js` creates a single Socket.IO client shared by the whole app.
- **Deduplication.** Your own thread or reply arrives both in the POST response and as a live event; lists merge by `id`, so it appears once.
- **Rooms.** The thread page emits `thread:join` on open and `thread:leave` on close.
- **Reconnect recovery.** After a dropped connection, the thread page re-joins its room and re-fetches, and the feed re-fetches its first page, so nothing posted while offline is missed.
- **Edits and deletes** are live too: `thread:updated`, `thread:deleted`, `post:updated`, and `post:deleted` keep every open window in sync, including reply counts on the feed.

## Testing manually

1. Start the backend and the frontend.
2. Open the app in a normal window and in a private/incognito window (separate `localStorage`, so separate names).
3. Create a thread in one window: it appears in the other window's feed immediately.
4. Open the same thread in both windows and reply: the reply appears in both, once each.
5. Stop the backend: the badge switches to **Offline**. Restart it: the app reconnects and catches up.
