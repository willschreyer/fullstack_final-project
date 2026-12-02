export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:4000").replace(/\/$/, "");

async function request(path, { method = "GET", body } = {}) {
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
    err.code = json?.error?.code;
    err.fields = json?.error?.fields;
    throw err;
  }
  return json;
}

const id = (value) => encodeURIComponent(value);

export async function getThreads({ before, limit = 20 } = {}) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (before) params.set("before", before);
  const json = await request(`/threads?${params}`);
  return { threads: json.data, nextCursor: json.nextCursor };
}

export async function getThread(threadId) {
  return (await request(`/threads/${id(threadId)}`)).data;
}

export async function createThread(fields) {
  return (await request("/threads", { method: "POST", body: fields })).data;
}

export async function updateThread(threadId, fields) {
  return (await request(`/threads/${id(threadId)}`, { method: "PATCH", body: fields })).data;
}

export function deleteThread(threadId, author) {
  return request(`/threads/${id(threadId)}`, { method: "DELETE", body: { author } });
}

export async function createPost(threadId, fields) {
  return (await request(`/threads/${id(threadId)}/posts`, { method: "POST", body: fields })).data;
}

export async function updatePost(postId, fields) {
  return (await request(`/posts/${id(postId)}`, { method: "PATCH", body: fields })).data;
}

export function deletePost(postId, author) {
  return request(`/posts/${id(postId)}`, { method: "DELETE", body: { author } });
}
