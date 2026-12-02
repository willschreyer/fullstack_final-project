import { useCallback, useEffect, useRef, useState } from "react";
import Composer from "../components/Composer";
import ThreadCard from "../components/ThreadCard";
import { EmptyState, ErrorBox, Spinner } from "../components/States";
import { createThread, getThreads } from "../lib/api";
import { useSocketEvents } from "../lib/socket";
import { useUser } from "../context/UserContext";

const byActivity = (a, b) => new Date(b.lastActivityAt) - new Date(a.lastActivityAt);

function mergeThreads(...lists) {
  const map = new Map();
  for (const t of lists.flat()) map.set(t.id, t);
  return [...map.values()].sort(byActivity);
}

export default function FeedPage() {
  const { name } = useUser();
  const [threads, setThreads] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [moreError, setMoreError] = useState("");
  const [fresh, setFresh] = useState(() => new Set());

  useEffect(() => {
    document.title = "Nova Threads";
  }, []);

  const loadFirst = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError("");
    }
    try {
      const { threads: page, nextCursor } = await getThreads();
      setThreads((prev) => mergeThreads(prev, page));
      setCursor((prev) => (silent && prev !== null ? prev : nextCursor));
      setError("");
    } catch (e) {
      if (!silent) setError(e.message);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFirst();
  }, [loadFirst]);

  const markFresh = (id) => setFresh((prev) => new Set(prev).add(id));

  const dropped = useRef(false);
  useSocketEvents(
    {
      "thread:new": (thread) => {
        setThreads((prev) => mergeThreads(prev, [thread]));
        markFresh(thread.id);
      },
      "thread:updated": (thread) =>
        setThreads((prev) => (prev.some((t) => t.id === thread.id) ? mergeThreads(prev, [thread]) : prev)),
      "thread:deleted": ({ id }) => setThreads((prev) => prev.filter((t) => t.id !== id)),
      disconnect: () => (dropped.current = true),
      connect: () => {
        if (dropped.current) loadFirst({ silent: true });
        dropped.current = false;
      },
    },
    [loadFirst]
  );

  const loadMore = async () => {
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    setMoreError("");
    try {
      const { threads: page, nextCursor } = await getThreads({ before: cursor });
      setThreads((prev) => mergeThreads(prev, page));
      setCursor(nextCursor);
    } catch (e) {
      setMoreError(e.message);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleCreate = async ({ topic, body }) => {
    const thread = await createThread({ topic, body, author: name });
    setThreads((prev) => mergeThreads(prev, [thread]));
    markFresh(thread.id);
  };

  return (
    <>
      <div className="sticky top-15 z-20 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur">
        <h1 className="text-xl font-bold text-nova-navy">Home</h1>
      </div>

      <section aria-label="Start a thread" className="border-b-8 border-nova-gray px-4 py-4">
        <Composer withTopic onSubmit={handleCreate} placeholder="Add some details" submitLabel="Post thread" />
      </section>

      <section aria-label="Threads" aria-busy={loading}>
        {loading ? (
          <Spinner label="Loading threads…" />
        ) : error ? (
          <ErrorBox message={error} onRetry={() => loadFirst()} />
        ) : threads.length === 0 ? (
          <EmptyState title="No threads yet">Start the first conversation, Wildcat!</EmptyState>
        ) : (
          <>
            {threads.map((t) => (
              <ThreadCard key={t.id} thread={t} fresh={fresh.has(t.id)} />
            ))}
            <div className="px-4 py-6 text-center">
              {moreError && (
                <p role="alert" className="mb-2 text-sm font-medium text-red-700">
                  {moreError}
                </p>
              )}
              {cursor ? (
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="rounded-full border border-nova-navy px-5 py-2 text-sm font-semibold text-nova-navy transition hover:bg-nova-navy hover:text-white disabled:opacity-50"
                >
                  {loadingMore ? "Loading…" : "Load more"}
                </button>
              ) : (
                <p className="text-sm text-slate-600">You're all caught up</p>
              )}
            </div>
          </>
        )}
      </section>
    </>
  );
}
