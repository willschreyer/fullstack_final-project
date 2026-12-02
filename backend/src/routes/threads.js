const router = require("express").Router();
const { isValidObjectId } = require("mongoose");
const Thread = require("../models/Thread");
const Post = require("../models/Post");

const bad = (res, code, message, status = 400) =>
  res.status(status).json({ error: { code, message } });

// GET /api/threads?limit=20&before=<ISO date>
router.get("/", async (req, res, next) => {
  try {
    const limit = Math.max(1, Math.min(parseInt(req.query.limit) || 20, 50));
    let filter = {};
    if (req.query.before) {
      const before = new Date(req.query.before);
      if (isNaN(before)) return bad(res, "VALIDATION", "before must be an ISO date");
      filter = { lastActivityAt: { $lt: before } };
    }
    const threads = await Thread.find(filter).sort({ lastActivityAt: -1 }).limit(limit);
    const nextCursor = threads.length === limit ? threads.at(-1).lastActivityAt.toISOString() : null;
    res.json({ data: threads, nextCursor });
  } catch (e) { next(e); }
});

// POST /api/threads  { topic, body?, author }
router.post("/", async (req, res, next) => {
  try {
    const { topic, body = "", author } = req.body || {};
    if (!topic?.trim()) return bad(res, "VALIDATION", "topic is required");
    if (!author?.trim()) return bad(res, "VALIDATION", "author is required");
    const thread = await Thread.create({ topic, body, author });
    req.app.get("io").emit("thread:new", thread);
    res.status(201).json({ data: thread });
  } catch (e) { next(e); }
});

// GET /api/threads/:id  -> thread plus all its posts, oldest first
router.get("/:id", async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) return bad(res, "NOT_FOUND", "thread not found", 404);
    const thread = await Thread.findById(req.params.id);
    if (!thread) return bad(res, "NOT_FOUND", "thread not found", 404);
    const posts = await Post.find({ threadId: thread._id }).sort({ createdAt: 1 });
    res.json({ data: { thread, posts } });
  } catch (e) { next(e); }
});

// POST /api/threads/:id/posts  { author, body }
router.post("/:id/posts", async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) return bad(res, "NOT_FOUND", "thread not found", 404);
    const { author, body } = req.body || {};
    if (!author?.trim()) return bad(res, "VALIDATION", "author is required");
    if (!body?.trim()) return bad(res, "VALIDATION", "body is required");
    // check limits before touching the thread so a rejected post can't bump postCount
    if (author.trim().length > 40) return bad(res, "VALIDATION", "author must be at most 40 characters");
    if (body.trim().length > 5000) return bad(res, "VALIDATION", "body must be at most 5000 characters");
    const thread = await Thread.findByIdAndUpdate(
      req.params.id,
      { $inc: { postCount: 1 }, $set: { lastActivityAt: new Date() } },
      { returnDocument: "after" }
    );
    if (!thread) return bad(res, "NOT_FOUND", "thread not found", 404);
    const post = await Post.create({ threadId: thread._id, author, body });
    req.app.get("io").to(`thread:${thread.id}`).emit("post:new", post);
    res.status(201).json({ data: post });
  } catch (e) { next(e); }
});

module.exports = router;
