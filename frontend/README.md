# Nova Threads: Frontend

React client for Nova Threads, built with **React 19**, **Vite**, **React Router**, **socket.io-client**, and plain CSS.

## Setup

The [backend](../backend/README.md) must be running (default `http://localhost:4000`).

```bash
npm install
npm run dev
```

Open **http://localhost:5173**. To use a different backend, copy `.env.example` to `.env` and set `VITE_API_URL`.

| Command | Description |
|---|---|
| `npm run dev` | Development server (port 5173) |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build |

## Structure

```
src/
├── main.jsx          Mounts the app inside the router
├── App.jsx           Header, routes, and the display-name dialog
├── api.js            fetch wrapper, Socket.IO connection, validation limits
├── PostForm.jsx      One form used for new threads, replies, and edits
├── styles.css        All styles
└── pages/
    ├── Feed.jsx      "/"       Start a thread, list the latest 50
    └── Thread.jsx    "/t/:id"  Read, reply, edit and delete your own posts
```

## Features

- **Display name**: asked for on first visit, saved in `localStorage`, changeable from the header.
- **Create, read, update, delete**: start threads, reply, and edit or delete anything you posted.
- **Live updates**: new, edited, and deleted threads and replies show up in every open window. After a lost connection the page reloads its data.
- **Validation**: forms are checked in the browser with the same limits as the API. Errors appear under each field, and server-side field errors appear in the same place.
- **Accessibility**: labelled inputs, errors linked with `aria-describedby`, a native modal `<dialog>`, a skip link, visible focus outlines, and a live region that announces new replies.

## Testing manually

1. Start the backend and the frontend.
2. Open the app in a normal window and a private window, and pick a different name in each.
3. Create, reply, edit, and delete in one window and watch the other update.
4. Try submitting an empty topic or reply to see the validation messages.
