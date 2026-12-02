import { Server } from "socket.io";

let io = null;

export const threadRoom = (id) => `thread:${id}`;

export function initSocket(httpServer, origin) {
  io = new Server(httpServer, { cors: { origin } });
  io.on("connection", (socket) => {
    socket.on("thread:join", (id) => socket.join(threadRoom(id)));
    socket.on("thread:leave", (id) => socket.leave(threadRoom(id)));
  });
  return io;
}

export function broadcast(event, payload, room) {
  if (!io) return;
  (room ? io.to(room) : io).emit(event, payload);
}
