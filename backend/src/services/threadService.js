import Thread from "../models/Thread.js";
import Post from "../models/Post.js";
import HttpError from "../utils/HttpError.js";

export async function listThreads({ limit = 20, before } = {}) {
  const filter = before ? { lastActivityAt: { $lt: before } } : {};
  const threads = await Thread.find(filter).sort({ lastActivityAt: -1 }).limit(limit);
  const nextCursor = threads.length === limit ? threads.at(-1).lastActivityAt.toISOString() : null;
  return { threads, nextCursor };
}

export function createThread({ topic, body = "", author }) {
  return Thread.create({ topic, body, author });
}

export async function getThread(id) {
  const thread = await Thread.findById(id);
  if (!thread) throw HttpError.notFound("Thread");
  return thread;
}

export async function getThreadWithPosts(id) {
  const thread = await getThread(id);
  const posts = await Post.find({ threadId: thread._id }).sort({ createdAt: 1 });
  return { thread, posts };
}

async function getOwnedThread(id, author) {
  const thread = await getThread(id);
  if (thread.author !== author.trim()) throw HttpError.forbidden("You can only change your own threads");
  return thread;
}

export async function updateThread(id, { author, topic, body }) {
  const thread = await getOwnedThread(id, author);
  if (topic !== undefined) thread.topic = topic;
  if (body !== undefined) thread.body = body;
  thread.editedAt = new Date();
  return thread.save();
}

export async function deleteThread(id, { author }) {
  const thread = await getOwnedThread(id, author);
  await Post.deleteMany({ threadId: thread._id });
  await thread.deleteOne();
  return thread;
}
