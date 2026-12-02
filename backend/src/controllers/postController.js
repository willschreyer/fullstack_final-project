import * as posts from "../services/postService.js";
import { broadcast, threadRoom } from "../realtime/socket.js";

export async function update(req, res) {
  const post = await posts.updatePost(req.params.id, req.body);
  broadcast("post:updated", post, threadRoom(post.threadId));
  res.json({ data: post });
}

export async function remove(req, res) {
  const { post, thread } = await posts.deletePost(req.params.id, req.body);
  const threadId = post.threadId.toString();
  broadcast("post:deleted", { id: post.id, threadId }, threadRoom(threadId));
  if (thread) broadcast("thread:updated", thread);
  res.status(204).end();
}
