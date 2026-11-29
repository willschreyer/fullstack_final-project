import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Avatar from "../components/Avatar";
import Composer from "../components/Composer";
import PostItem from "../components/PostItem";
import { ReplyIcon } from "../components/ThreadCard";
import { EmptyState, ErrorBox, Spinner } from "../components/States";
import { createPost, getThread } from "../lib/api";
import { socket } from "../lib/socket";
import { fullDate } from "../lib/time";
import { useUser } from "../context/UserContext";

export default function ThreadPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { name } = useUser();
  const [data, setData] = useState(null); // { thread, posts }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // { message, notFound }
  const [fresh, setFresh] = useState(() => new Set());
  const bottomRef = useRef(null);
  const scrollPending = useRef(false);

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setLoading(true);
        setError(null);
      }
      try {
        const result = await getThread(id);
        setData(result);
        setError(null);
      } catch (e) {
        if (!silent || e.status === 404) setError({ message: e.message, notFound: e.status === 404 });
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [id]
  );

  // Add one post if it isn't shown yet (it can arrive from both the POST response and the socket).
  const addPost = useCallback((post) => {
    setData((d) => {
      if (!d || d.posts.some((p) => p.id === post.id)) return d;
      return {
        thread: { ...d.thread, postCount: d.thread.postCount + 1, lastActivityAt: post.createdAt },
        posts: [...d.posts, post],
      };
    });
    setFresh((prev) => new Set(prev).add(post.id));
    scrollPending.current = true;
  }, []);

  useEffect(() => {
    setData(null);
    setFresh(new Set());
    load();

    const join = () => socket.emit("thread:join", id);
    const onPost = (post) => {
      if (post.threadId === id) addPost(post);
    };
    // On reconnect the server has forgotten our room, so join again and refetch missed posts.
    let dropped = false;
    const onDisconnect = () => (dropped = true);
    const onConnect = () => {
      join();
      if (dropped) load({ silent: true });
      dropped = false;
    };

    if (socket.connected) join();
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("post:new", onPost);
    return () => {
      socket.emit("thread:leave", id);
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("post:new", onPost);
    };
  }, [id, load, addPost]);

  // Scroll to the newest post after one is added.
  useEffect(() => {
    if (scrollPending.current) {
      scrollPending.current = false;
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [data]);

  const handleReply = async ({ body }) => {
    const post = await createPost(id, { author: name, body });
    addPost(post);
  };

  const header = (
    <div className="sticky top-[60px] z-20 flex items-center gap-4 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur">
      <button
        onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/"))}
        className="-ml-2 rounded-full p-2 text-nova-navy transition hover:bg-slate-100"
        aria-label="Back"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m6-6-6 6 6 6" />
        </svg>
      </button>
      <h1 className="text-xl font-bold text-nova-navy">Thread</h1>
    </div>
  );

  if (loading) return <>{header}<Spinner label="Loading thread…" /></>;

  if (error?.notFound)
    return (
      <>
        {header}
        <EmptyState title="Thread not found">
          It may have been removed or the link is wrong.{" "}
          <Link to="/" className="font-semibold text-nova-blue hover:underline">Back to the feed</Link>
        </EmptyState>
      </>
    );

  if (error || !data) return <>{header}<ErrorBox message={error?.message || "Could not load thread"} onRetry={() => load()} /></>;

  const { thread, posts } = data;

  return (
    <div className="flex min-h-[calc(100vh-60px)] flex-col">
      {header}

      <article className="border-b border-slate-200 px-4 pb-3 pt-4">
        <div className="flex items-center gap-3">
          <Avatar name={thread.author} size="lg" />
          <div className="min-w-0">
            <p className="truncate font-semibold text-slate-900">{thread.author}</p>
            <p className="text-sm text-slate-500">started this thread</p>
          </div>
        </div>
        <h2 className="mt-3 break-words text-2xl font-extrabold leading-tight text-nova-navy">{thread.topic}</h2>
        {thread.body && (
          <p className="mt-2 whitespace-pre-wrap break-words text-[17px] leading-relaxed text-slate-800">{thread.body}</p>
        )}
        <p className="mt-3 text-sm text-slate-500">{fullDate(thread.createdAt)}</p>
        <div className="mt-3 flex items-center gap-1.5 border-t border-slate-100 pt-3 text-sm text-slate-600">
          <ReplyIcon />
          <span className="font-semibold text-slate-900">{thread.postCount}</span>
          {thread.postCount === 1 ? "reply" : "replies"}
        </div>
      </article>

      <div className="flex-1">
        {posts.length === 0 ? (
          <EmptyState title="No replies yet">Be the first to jump in.</EmptyState>
        ) : (
          posts.map((p) => <PostItem key={p.id} post={p} fresh={fresh.has(p.id)} mine={p.author === name} />)
        )}
        <div ref={bottomRef} />
      </div>

      <div className="sticky bottom-0 z-10 border-t border-slate-200 bg-white px-4 py-3 shadow-[0_-4px_12px_-6px_rgba(0,32,91,0.15)]">
        <Composer onSubmit={handleReply} placeholder={`Reply to ${thread.author}…`} submitLabel="Reply" />
      </div>
    </div>
  );
}
