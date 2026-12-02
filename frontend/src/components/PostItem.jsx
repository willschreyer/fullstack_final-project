import { useState } from "react";
import Avatar from "./Avatar";
import Composer from "./Composer";
import OwnerActions from "./OwnerActions";
import { fullDate, timeAgo } from "../lib/time";

export default function PostItem({ post, fresh = false, mine = false, onEdit, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const save = async ({ body }) => {
    await onEdit(post, body);
    setEditing(false);
  };

  const remove = async () => {
    if (!window.confirm("Delete this reply? This can't be undone.")) return;
    setDeleting(true);
    setError("");
    try {
      await onDelete(post);
    } catch (e) {
      setError(e.message);
      setDeleting(false);
    }
  };

  return (
    <article className={`flex gap-3 border-b border-slate-200 px-4 py-3 ${fresh ? "animate-pop-in" : ""}`}>
      <Avatar name={post.author} size="sm" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-sm">
          <span className="truncate font-semibold text-slate-900">{post.author}</span>
          {mine && <span className="rounded bg-nova-blue/15 px-1.5 text-[11px] font-semibold text-nova-navy">you</span>}
          <span aria-hidden="true" className="text-slate-500">·</span>
          <time className="shrink-0 text-slate-600" dateTime={post.createdAt} title={fullDate(post.createdAt)}>
            {timeAgo(post.createdAt)}
          </time>
          {post.editedAt && <span className="text-xs text-slate-600">(edited)</span>}
          {mine && !editing && (
            <span className="ml-auto">
              <OwnerActions what="reply" busy={deleting} onEdit={() => setEditing(true)} onDelete={remove} />
            </span>
          )}
        </div>

        {editing ? (
          <div className="mt-2">
            <Composer
              initial={{ body: post.body }}
              label="Edit reply"
              submitLabel="Save"
              showAvatar={false}
              autoFocus
              onSubmit={save}
              onCancel={() => setEditing(false)}
            />
          </div>
        ) : (
          <p className="mt-0.5 whitespace-pre-wrap break-words text-[15px] text-slate-800">{post.body}</p>
        )}
        {error && (
          <p role="alert" className="mt-1 text-sm font-medium text-red-700">
            {error}
          </p>
        )}
      </div>
    </article>
  );
}
