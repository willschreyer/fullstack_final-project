require("dotenv").config();
const http = require("http");
const mongoose = require("mongoose");
const { Server } = require("socket.io");
const buildApp = require("./app");

async function start() {
  let uri = process.env.MONGODB_URI;
  if (!uri) {
    const { MongoMemoryServer } = require("mongodb-memory-server");
    const mem = await MongoMemoryServer.create();
    uri = mem.getUri();
    console.log("No MONGODB_URI set, using in memory Mongo (data resets on restart)");
  }
  await mongoose.connect(uri);

  // The app must be passed to createServer BEFORE Socket.IO attaches. Socket.IO wraps the
  // request listeners that exist when it attaches; a listener added afterwards would also
  // answer /socket.io/ polling requests (404) and crash with ERR_HTTP_HEADERS_SENT.
  const app = buildApp();
  const server = http.createServer(app);
  const io = new Server(server, { cors: { origin: process.env.CLIENT_ORIGIN || "*" } });
  app.set("io", io);
  io.on("connection", (socket) => {
    socket.on("thread:join", (id) => socket.join(`thread:${id}`));
    socket.on("thread:leave", (id) => socket.leave(`thread:${id}`));
  });

  const port = process.env.PORT || 4000;
  server.listen(port, () => console.log(`API on http://localhost:${port}`));
}

start().catch((e) => { console.error(e); process.exit(1); });
