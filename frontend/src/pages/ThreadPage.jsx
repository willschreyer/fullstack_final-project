import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Avatar from "../components/Avatar";
import Composer from "../components/Composer";
import OwnerActions from "../components/OwnerActions";
import PostItem from "../components/PostItem";
import { ReplyIcon } from "../components/ThreadCard";
import { EmptyState, ErrorBox, Spinner } from "../components/States";
import { createPost, deletePost, deleteThread, getThread, updatePost, updateThread } from "../lib/api";
import { socket, useSocketEvents } from "../lib/socket";
import { fullDate } from "../lib/time";
import { useUser } from "../context/UserContext";

export default function ThreadPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { name } = useUser();
  const [thread, setThread] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleted, setDeleted] = useState(false);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [fresh, setFresh] = useState(() => new Set());
  const bottomRef = useRef(null);
  const scrollPending = useRef(false);
  const dropped = useRef(false);

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setLoading(true);
        setError(null);
      }
      try {
        const data = await getThread(id);
        setThread(data.thread);
        setPosts(data.posts);
        setError(null);
      } catch (e) {
        if (!silent || e.status === 404) setError({ message: e.message, notFound: e.status === 404 });
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [id]
  );

  useEffect(() => {
    setThread(null);
    setPosts([]);
    setDeleted(false);
    setEditing(false);
    setFresh(new Set());
    load();

    if (socket.connected) socket.emit("thread:join", id);
    return () => socket.emit("thread:leave", id);
  }, [id, load]);

  useEffect(() => {
    if (thread) document.title = `${thread.topic} · Nova Threads`;
  }, [thread]);

  const addPost = useCallback((post) => {
    setPosts((prev) => (prev.some((p) => p.id === post.id) ? prev : [...prev, post]));
    setFresh((prev) => new Set(prev).add(post.id));
    scrollPending.current = true;
  }, []);

  const replacePost = (post) => setPosts((prev) => prev.map((p) => (p.id === post.id ? post : p)));
  const removePost = (postId) => setPosts((prev) => prev.filter((p) => p.id !== postId));

  useSocketEvents(
    {
      "post:new": (post) => {
        if (post.threadId !== id) return;
        addPost(post);
        if (post.author !== name) setAnnouncement(`New reply from ${post.author}`);
      },
      "post:updated": (post) => post.threadId === id && replacePost(post),
      "post:deleted": ({ id: postId, threadId }) => threadId === id && removePost(postId),
      "thread:updated": (t) => t.id === id && setThread(t),
      "thread:deleted": ({ id: threadId }) => threadId === id && setDeleted(true),
      disconnect: () => (dropped.current = true),
      connect: () => {
        socket.emit("thread:join", id);
        if (dropped.current) load({ silent: true });
        dropped.current = false;
      },
    },
    [id, name, load, addPost]
  );

  useEffect(() => {
    if (scrollPending.current) {
      scrollPending.current = false;
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [posts]);

  const handleReply = async ({ body }) => {
    addPost(await createPost(id, { author: name, body }));
  };

  const handleEditThread = async ({ topic, body }) => {
    setThread(await updateThread(id, { author: name, topic, body }));
    setEditing(false);
  };

  const handleDeleteThread = async () => {
    if (!window.confirm("Delete this thread and all of its replies? This can't be undone.")) return;
    setDeleting(true);
    setActionError("");
    try {
      await deleteThread(id, name);
      navigate("/", { replace: true });
    } catch (e) {
      setActionError(e.message);
      setDeleting(false);
    }
  };

  const handleEditPost = async (post, body) => replacePost(await updatePost(post.id, { author: name, body }));

  const handleDeletePost = async (post) => {
    await deletePost(post.id, name);
    removePost(post.id);
  };

  const header = (
    <div className="sticky top-15 z-20 flex items-center gap-4 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur">
      <button
        type="button"
        onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/"))}
        className="-ml-2 rounded-full p-2 text-nova-navy transition hover:bg-slate-100"
        aria-label="Go back"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m6-6-6 6 6 6" />
        </svg>
      </button>
      <p className="text-xl font-bold text-nova-navy">Thread</p>
    </div>
  );

  if (loading)
    return (
      <>
        {header}
        <Spinner label="Loading thread…" />
      </>
    );

  if (error?.notFound || deleted)
    return (
      <>
        {header}
        <h1 className="sr-only">Thread not found</h1>
        <EmptyState title={deleted ? "This thread was deleted" : "Thread not found"}>
          {deleted ? "The author removed it." : "It may have been removed or the link is wrong."}{" "}
          <Link to="/" className="font-semibold text-nova-navy underline">
            Back to the feed
          </Link>
        </EmptyState>
      </>
    );

  if (error || !thread)
    return (
      <>
        {header}
        <ErrorBox message={error?.message || "Could not load thread"} onRetry={() => load()} />
      </>
    );

  const mine = thread.author === name;

  return (
    <div className="flex min-h-[calc(100vh-60px)] flex-col">
      {header}

      <article aria-labelledby="thread-topic" className="border-b border-slate-200 px-4 pb-3 pt-4">
        <div className="flex items-center gap-3">
          <Avatar name={thread.author} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-slate-900">{thread.author}</p>
            <p className="text-sm text-slate-600">started this thread</p>
          </div>
          {mine && !editing && (
            <OwnerActions what="thread" busy={deleting} onEdit={() => setEditing(true)} onDelete={handleDeleteThread} />
          )}
        </div>

        {editing ? (
          <div className="mt-3">
            <h1 id="thread-topic" className="sr-only">
              Editing: {thread.topic}
            </h1>
            <Composer
              withTopic
              initial={{ topic: thread.topic, body: thread.body }}
              submitLabel="Save changes"
              showAvatar={false}
              autoFocus
              onSubmit={handleEditThread}
              onCancel={() => setEditing(false)}
            />
          </div>
        ) : (
          <>
            <h1 id="thread-topic" className="mt-3 break-words text-2xl font-extrabold leading-tight text-nova-navy">
              {thread.topic}
            </h1>
            {thread.body && (
              <p className="mt-2 whitespace-pre-wrap break-words text-[17px] leading-relaxed text-slate-800">
                {thread.body}
              </p>
            )}
          </>
        )}

        {actionError && (
          <p role="alert" className="mt-2 text-sm font-medium text-red-700">
            {actionError}
          </p>
        )}

        <p className="mt-3 text-sm text-slate-600">
          <time dateTime={thread.createdAt}>{fullDate(thread.createdAt)}</time>
          {thread.editedAt && <> · edited {fullDate(thread.editedAt)}</>}
        </p>
        <p className="mt-3 flex items-center gap-1.5 border-t border-slate-100 pt-3 text-sm text-slate-600">
          <ReplyIcon />
          <span className="font-semibold text-slate-900">{posts.length}</span>
          {posts.length === 1 ? "reply" : "replies"}
        </p>
      </article>

      <section aria-label="Replies" className="flex-1">
        {posts.length === 0 ? (
          <EmptyState title="No replies yet">Be the first to jump in.</EmptyState>
        ) : (
          posts.map((p) => (
            <PostItem
              key={p.id}
              post={p}
              fresh={fresh.has(p.id)}
              mine={p.author === name}
              onEdit={handleEditPost}
              onDelete={handleDeletePost}
            />
          ))
        )}
        <div ref={bottomRef} />
      </section>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <section
        aria-label="Write a reply"
        className="sticky bottom-0 z-10 border-t border-slate-200 bg-white px-4 py-3 shadow-[0_-4px_12px_-6px_rgba(0,32,91,0.15)]"
      >
        <Composer onSubmit={handleReply} placeholder={`Reply to ${thread.author}…`} submitLabel="Reply" />
      </section>
    </div>
  );
}
