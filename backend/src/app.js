import express from "express";
import cors from "cors";
import threadRoutes from "./routes/threads.js";
import postRoutes from "./routes/posts.js";
import { errorHandler, notFound } from "./middleware/errors.js";

export default function buildApp({ origin = "*" } = {}) {
  const app = express();
  app.use(cors({ origin }));
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (_req, res) => res.json({ data: { ok: true } }));
  app.use("/api/threads", threadRoutes);
  app.use("/api/posts", postRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
