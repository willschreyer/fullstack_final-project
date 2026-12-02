import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, formatDate, socket } from "../api";
import PostForm from "../PostForm";

export default function Thread({ name }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [thread, setThread] = useState(null);
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState(null);
  const [gone, setGone] = useState(false);
  const [editing, setEditing] = useState(null);
  const [actionError, setActionError] = useState("");
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const data = await api(`/threads/${id}`);
        setThread(data.thread);
        setPosts(data.posts);
        setError(null);
      } catch (e) {
        if (e.status === 404) setGone(true);
        else setError(e.message);
      }
    }

    const join = () => {
      socket.emit("thread:join", id);
      load();
    };
    const onNew = (post) => {
      if (post.threadId !== id) return;
      setPosts((list) => (list.some((p) => p.id === post.id) ? list : [...list, post]));
      setAnnouncement(`New reply from ${post.author}`);
    };
    const onPostUpdated = (post) => setPosts((list) => list.map((p) => (p.id === post.id ? post : p)));
    const onPostDeleted = ({ id: postId }) => setPosts((list) => list.filter((p) => p.id !== postId));
    const onThreadUpdated = (t) => t.id === id && setThread(t);
    const onThreadDeleted = ({ id: threadId }) => threadId === id && setGone(true);

    setThread(null);
    setGone(false);
    load();
    if (socket.connected) socket.emit("thread:join", id);
    socket.on("connect", join);
    socket.on("post:new", onNew);
    socket.on("post:updated", onPostUpdated);
    socket.on("post:deleted", onPostDeleted);
    socket.on("thread:updated", onThreadUpdated);
    socket.on("thread:deleted", onThreadDeleted);
    return () => {
      socket.emit("thread:leave", id);
      socket.off("connect", join);
      socket.off("post:new", onNew);
      socket.off("post:updated", onPostUpdated);
      socket.off("post:deleted", onPostDeleted);
      socket.off("thread:updated", onThreadUpdated);
      socket.off("thread:deleted", onThreadDeleted);
    };
  }, [id]);

  useEffect(() => {
    if (thread) document.title = `${thread.topic} · Nova Threads`;
  }, [thread]);

  async function reply({ body }) {
    const post = await api(`/threads/${id}/posts`, "POST", { author: name, body });
    setPosts((list) => (list.some((p) => p.id === post.id) ? list : [...list, post]));
  }

  async function editThread({ topic, body }) {
    setThread(await api(`/threads/${id}`, "PATCH", { author: name, topic, body }));
    setEditing(null);
  }

  async function editPost(postId, { body }) {
    const post = await api(`/posts/${postId}`, "PATCH", { author: name, body });
    setPosts((list) => list.map((p) => (p.id === post.id ? post : p)));
    setEditing(null);
  }

  async function remove(path, what) {
    if (!window.confirm(`Delete this ${what}? This can't be undone.`)) return;
    setActionError("");
    try {
      await api(path, "DELETE", { author: name });
      return true;
    } catch (e) {
      setActionError(e.message);
    }
  }

  async function deleteThread() {
    if (await remove(`/threads/${id}`, "thread and all its replies")) navigate("/");
  }

  async function deletePost(postId) {
    if (await remove(`/posts/${postId}`, "reply")) setPosts((list) => list.filter((p) => p.id !== postId));
  }

  const back = <Link to="/">← Back to the feed</Link>;

  if (gone) {
    return (
      <>
        <h1>Thread not found</h1>
        <p>It may have been deleted, or the link is wrong.</p>
        {back}
      </>
    );
  }
  if (error) {
    return (
      <>
        {back}
        <div role="alert" className="error-box"><p>{error}</p></div>
      </>
    );
  }
  if (!thread) return <p role="status">Loading thread…</p>;

  return (
    <>
      {back}

      <article className="card">
        {editing === "thread" ? (
          <>
            <h1 className="sr-only">Editing: {thread.topic}</h1>
            <PostForm
              withTopic
              initial={thread}
              submitLabel="Save changes"
              onSubmit={editThread}
              onCancel={() => setEditing(null)}
            />
          </>
        ) : (
          <>
            <h1>{thread.topic}</h1>
            {thread.body && <p className="body">{thread.body}</p>}
            <p className="meta">
              {thread.author} · <time dateTime={thread.createdAt}>{formatDate(thread.createdAt)}</time>
              {thread.editedAt && " · edited"}
            </p>
            {thread.author === name && (
              <div className="actions start">
                <button type="button" className="btn small secondary" onClick={() => setEditing("thread")}>
                  Edit<span className="sr-only"> thread</span>
                </button>
                <button type="button" className="btn small danger" onClick={deleteThread}>
                  Delete<span className="sr-only"> thread</span>
                </button>
              </div>
            )}
          </>
        )}
      </article>

      {actionError && <p role="alert" className="error">{actionError}</p>}

      <section aria-labelledby="replies">
        <h2 id="replies">
          {posts.length} {posts.length === 1 ? "reply" : "replies"}
        </h2>
        {posts.length === 0 && <p>No replies yet. Be the first!</p>}
        <ul className="reply-list">
          {posts.map((p) => (
            <li key={p.id} className="card">
              {editing === p.id ? (
                <PostForm
                  initial={p}
                  bodyLabel="Edit reply"
                  submitLabel="Save"
                  onSubmit={(values) => editPost(p.id, values)}
                  onCancel={() => setEditing(null)}
                />
              ) : (
                <>
                  <p className="meta">
                    <strong>{p.author}</strong> · <time dateTime={p.createdAt}>{formatDate(p.createdAt)}</time>
                    {p.editedAt && " · edited"}
                  </p>
                  <p className="body">{p.body}</p>
                  {p.author === name && (
                    <div className="actions start">
                      <button type="button" className="btn small secondary" onClick={() => setEditing(p.id)}>
                        Edit<span className="sr-only"> reply</span>
                      </button>
                      <button type="button" className="btn small danger" onClick={() => deletePost(p.id)}>
                        Delete<span className="sr-only"> reply</span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="card" aria-labelledby="reply-title">
        <h2 id="reply-title">Write a reply</h2>
        <PostForm submitLabel="Reply" onSubmit={reply} />
      </section>

      <p aria-live="polite" className="sr-only">{announcement}</p>
    </>
  );
}
