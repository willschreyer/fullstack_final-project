import { io } from "socket.io-client";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:4000").replace(/\/$/, "");

export const socket = io(API_URL);

export const LIMITS = { author: 40, topic: 120, body: 5000 };

export function checkText(value, label, max, required) {
  const len = value.trim().length;
  if (required && len === 0) return `${label} is required`;
  if (len > max) return `${label} must be at most ${max} characters`;
  return null;
}

export async function api(path, method = "GET", body) {
  let res;
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Can't reach the server. Is the backend running?");
  }
  if (res.status === 204) return null;

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(json?.error?.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.fields = json?.error?.fields;
    throw err;
  }
  return json.data;
}

export function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}
