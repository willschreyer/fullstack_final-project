import { Link } from "react-router-dom";
import Avatar from "./Avatar";
import { fullDate, timeAgo } from "../lib/time";

export function ReplyIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 10h8M8 14h5m-9 6 2.5-3H19a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2"
      />
    </svg>
  );
}

export default function ThreadCard({ thread, fresh = false }) {
  return (
    <article
      className={`relative flex gap-3 border-b border-slate-200 px-4 py-4 transition hover:bg-slate-50 ${fresh ? "animate-pop-in bg-nova-blue/5" : ""}`}
    >
      <Avatar name={thread.author} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-sm">
          <span className="truncate font-semibold text-slate-900">{thread.author}</span>
          <span aria-hidden="true" className="text-slate-500">·</span>
          <time className="shrink-0 text-slate-600" dateTime={thread.createdAt} title={fullDate(thread.createdAt)}>
            {timeAgo(thread.createdAt)}
          </time>
          {thread.editedAt && <span className="text-xs text-slate-600">(edited)</span>}
        </div>
        <h2 className="mt-0.5 break-words text-base font-bold text-nova-navy">
          <Link to={`/t/${thread.id}`} className="after:absolute after:inset-0 hover:underline hover:decoration-nova-blue">
            {thread.topic}
          </Link>
        </h2>
        {thread.body && (
          <p className="mt-1 line-clamp-3 whitespace-pre-wrap break-words text-[15px] text-slate-700">{thread.body}</p>
        )}
        <p className="mt-2.5 flex items-center gap-4 text-sm text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <ReplyIcon />
            {thread.postCount} {thread.postCount === 1 ? "reply" : "replies"}
          </span>
          {thread.postCount > 0 && <span className="text-xs">last reply {timeAgo(thread.lastActivityAt)}</span>}
        </p>
      </div>
    </article>
  );
}
