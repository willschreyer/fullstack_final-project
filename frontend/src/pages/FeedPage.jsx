import { useCallback, useEffect, useState } from "react";
import Composer from "../components/Composer";
import ThreadCard from "../components/ThreadCard";
import { EmptyState, ErrorBox, Spinner } from "../components/States";
import { createThread, getThreads } from "../lib/api";
import { socket } from "../lib/socket";
import { dedupeById } from "../lib/time";
import { useUser } from "../context/UserContext";

const byActivity = (a, b) => new Date(b.lastActivityAt) - new Date(a.lastActivityAt);

export default function FeedPage() {
  const { name } = useUser();
  const [threads, setThreads] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [moreError, setMoreError] = useState("");
  const [fresh, setFresh] = useState(() => new Set());

  // Load (or reload) the first page. Merges with what's already shown so
  // a reconnect refresh doesn't throw away pages loaded with "Load more".
  const loadFirst = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError("");
    }
    try {
      const { threads: page, nextCursor } = await getThreads();
      setThreads((prev) => {
        const pageIds = new Set(page.map((t) => t.id));
        return dedupeById([...page, ...prev.filter((t) => !pageIds.has(t.id))]).sort(byActivity);
      });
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

  // Live: new threads from anyone, plus a refresh after reconnecting.
  useEffect(() => {
    const onNew = (thread) => {
      setThreads((prev) => (prev.some((t) => t.id === thread.id) ? prev : [thread, ...prev]));
      setFresh((prev) => new Set(prev).add(thread.id));
    };
    // Only refetch after a real drop: threads created while offline were missed.
    let dropped = false;
    const onDisconnect = () => (dropped = true);
    const onConnect = () => {
      if (dropped) loadFirst({ silent: true });
      dropped = false;
    };
    socket.on("thread:new", onNew);
    socket.on("disconnect", onDisconnect);
    socket.on("connect", onConnect);
    return () => {
      socket.off("thread:new", onNew);
      socket.off("disconnect", onDisconnect);
      socket.off("connect", onConnect);
    };
  }, [loadFirst]);

  const loadMore = async () => {
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    setMoreError("");
    try {
      const { threads: page, nextCursor } = await getThreads({ before: cursor });
      setThreads((prev) => dedupeById([...prev, ...page]));
      setCursor(nextCursor);
    } catch (e) {
      setMoreError(e.message);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleCreate = async ({ topic, body }) => {
    const thread = await createThread({ topic, body, author: name });
    setThreads((prev) => (prev.some((t) => t.id === thread.id) ? prev : [thread, ...prev]));
    setFresh((prev) => new Set(prev).add(thread.id));
  };

  return (
    <>
      <div className="sticky top-[60px] z-20 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur">
        <h1 className="text-xl font-bold text-nova-navy">Home</h1>
      </div>

      <div className="border-b-8 border-nova-gray px-4 py-4">
        <Composer withTopic onSubmit={handleCreate} placeholder="Add some details (optional)" submitLabel="Post thread" />
      </div>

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
            {moreError && <p className="mb-2 text-sm text-red-600">{moreError}</p>}
            {cursor ? (
              <button
                onClick={loadMore}
                disabled={loadingMore}
                className="rounded-full border border-nova-navy px-5 py-2 text-sm font-semibold text-nova-navy transition hover:bg-nova-navy hover:text-white disabled:opacity-50"
              >
                {loadingMore ? "Loading…" : "Load more"}
              </button>
            ) : (
              <p className="text-sm text-slate-400">You're all caught up 🐾</p>
            )}
          </div>
        </>
      )}
    </>
  );
}
