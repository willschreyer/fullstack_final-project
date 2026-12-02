import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatDate, socket } from "../api";
import PostForm from "../PostForm";

const newestFirst = (a, b) => new Date(b.lastActivityAt) - new Date(a.lastActivityAt);

export default function Feed({ name }) {
  const [threads, setThreads] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    try {
      setThreads(await api("/threads?limit=50"));
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    document.title = "Nova Threads";
    load();

    const upsert = (thread) =>
      setThreads((list) => [thread, ...(list || []).filter((t) => t.id !== thread.id)].sort(newestFirst));
    const onUpdated = (thread) =>
      setThreads((list) => (list?.some((t) => t.id === thread.id) ? list.map((t) => (t.id === thread.id ? thread : t)).sort(newestFirst) : list));
    const onDeleted = ({ id }) => setThreads((list) => list?.filter((t) => t.id !== id));

    socket.on("thread:new", upsert);
    socket.on("thread:updated", onUpdated);
    socket.on("thread:deleted", onDeleted);
    socket.on("connect", load);
    return () => {
      socket.off("thread:new", upsert);
      socket.off("thread:updated", onUpdated);
      socket.off("thread:deleted", onDeleted);
      socket.off("connect", load);
    };
  }, []);

  async function createThread({ topic, body }) {
    const thread = await api("/threads", "POST", { topic, body, author: name });
    setThreads((list) => [thread, ...(list || []).filter((t) => t.id !== thread.id)]);
  }

  return (
    <>
      <h1>Home</h1>

      <section className="card" aria-labelledby="new-thread">
        <h2 id="new-thread">Start a thread</h2>
        <PostForm withTopic submitLabel="Post thread" onSubmit={createThread} />
      </section>

      <section aria-labelledby="recent">
        <h2 id="recent">Recent threads</h2>
        {error && (
          <div role="alert" className="error-box">
            <p>{error}</p>
            <button type="button" className="btn small" onClick={load}>Try again</button>
          </div>
        )}
        {!threads && !error && <p role="status">Loading threads…</p>}
        {threads?.length === 0 && <p>No threads yet. Start the first one!</p>}
        <ul className="thread-list">
          {threads?.map((t) => (
            <li key={t.id} className="card">
              <h3>
                <Link to={`/t/${t.id}`}>{t.topic}</Link>
              </h3>
              {t.body && <p className="preview">{t.body}</p>}
              <p className="meta">
                {t.author} · <time dateTime={t.createdAt}>{formatDate(t.createdAt)}</time>
                {t.editedAt && " · edited"} · {t.postCount} {t.postCount === 1 ? "reply" : "replies"}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
