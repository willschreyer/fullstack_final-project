import { io } from "socket.io-client";
import { useEffect, useState } from "react";
import { API_URL } from "./api";

// One shared connection for the whole app.
export const socket = io(API_URL, { autoConnect: true });

export function useSocketConnected() {
  const [connected, setConnected] = useState(socket.connected);
  useEffect(() => {
    const on = () => setConnected(true);
    const off = () => setConnected(false);
    socket.on("connect", on);
    socket.on("disconnect", off);
    socket.on("connect_error", off);
    return () => {
      socket.off("connect", on);
      socket.off("disconnect", off);
      socket.off("connect_error", off);
    };
  }, []);
  return connected;
}
