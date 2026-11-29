export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:4000").replace(/\/$/, "");

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error("Can't reach the server. Is the backend running?");
  }
  let json = null;
  try {
    json = await res.json();
  } catch {
    /* empty or non-JSON body */
  }
  if (!res.ok) {
    const err = new Error(json?.error?.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = json?.error?.code;
    throw err;
  }
  return json;
}

export async function getThreads({ before, limit = 20 } = {}) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (before) params.set("before", before);
  const json = await request(`/threads?${params}`);
  return { threads: json.data, nextCursor: json.nextCursor };
}

export async function createThread({ topic, body, author }) {
  const json = await request("/threads", {
    method: "POST",
    body: JSON.stringify({ topic, body, author }),
  });
  return json.data;
}

export async function getThread(id) {
  const json = await request(`/threads/${encodeURIComponent(id)}`);
  return json.data; // { thread, posts }
}

export async function createPost(threadId, { author, body }) {
  const json = await request(`/threads/${encodeURIComponent(threadId)}/posts`, {
    method: "POST",
    body: JSON.stringify({ author, body }),
  });
  return json.data;
}
