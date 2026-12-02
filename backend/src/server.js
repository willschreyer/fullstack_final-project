import "dotenv/config";
import http from "node:http";
import buildApp from "./app.js";
import { connectDB } from "./config/db.js";
import { initSocket } from "./realtime/socket.js";

const origin = process.env.CLIENT_ORIGIN || "*";
const port = process.env.PORT || 4000;

try {
  await connectDB(process.env.MONGODB_URI);

  // Pass the app to createServer before attaching Socket.IO, otherwise Express
  // also answers /socket.io/ requests and the server crashes.
  const server = http.createServer(buildApp({ origin }));
  initSocket(server, origin);

  server.listen(port, () => console.log(`API on http://localhost:${port}`));
} catch (err) {
  console.error(err);
  process.exit(1);
}
