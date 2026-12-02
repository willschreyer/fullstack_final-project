import Thread from "../models/Thread.js";
import Post from "../models/Post.js";
import HttpError from "../utils/HttpError.js";

export async function createPost(threadId, { author, body }) {
  const post = new Post({ threadId, author, body });
  await post.validate();

  const thread = await Thread.findByIdAndUpdate(
    threadId,
    { $inc: { postCount: 1 }, $set: { lastActivityAt: new Date() } },
    { returnDocument: "after" }
  );
  if (!thread) throw HttpError.notFound("Thread");

  await post.save();
  return { post, thread };
}

async function getOwnedPost(id, author) {
  const post = await Post.findById(id);
  if (!post) throw HttpError.notFound("Reply");
  if (post.author !== author.trim()) throw HttpError.forbidden("You can only change your own replies");
  return post;
}

export async function updatePost(id, { author, body }) {
  const post = await getOwnedPost(id, author);
  post.body = body;
  post.editedAt = new Date();
  return post.save();
}

export async function deletePost(id, { author }) {
  const post = await getOwnedPost(id, author);
  await post.deleteOne();
  const thread = await Thread.findByIdAndUpdate(
    post.threadId,
    { $inc: { postCount: -1 } },
    { returnDocument: "after" }
  );
  return { post, thread };
}
