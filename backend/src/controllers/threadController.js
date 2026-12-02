import * as threads from "../services/threadService.js";
import * as posts from "../services/postService.js";
import { broadcast, threadRoom } from "../realtime/socket.js";
import HttpError from "../utils/HttpError.js";

export async function list(req, res) {
  const limit = Math.max(1, Math.min(parseInt(req.query.limit) || 20, 50));
  let before;
  if (req.query.before) {
    before = new Date(req.query.before);
    if (isNaN(before)) throw HttpError.validation({ before: "before must be an ISO date" });
  }
  const { threads: data, nextCursor } = await threads.listThreads({ limit, before });
  res.json({ data, nextCursor });
}

export async function create(req, res) {
  const thread = await threads.createThread(req.body);
  broadcast("thread:new", thread);
  res.status(201).json({ data: thread });
}

export async function show(req, res) {
  res.json({ data: await threads.getThreadWithPosts(req.params.id) });
}

export async function update(req, res) {
  const thread = await threads.updateThread(req.params.id, req.body);
  broadcast("thread:updated", thread);
  res.json({ data: thread });
}

export async function remove(req, res) {
  const thread = await threads.deleteThread(req.params.id, req.body);
  broadcast("thread:deleted", { id: thread.id });
  res.status(204).end();
}

export async function addPost(req, res) {
  const { post, thread } = await posts.createPost(req.params.id, req.body);
  broadcast("post:new", post, threadRoom(thread.id));
  broadcast("thread:updated", thread);
  res.status(201).json({ data: post });
}
