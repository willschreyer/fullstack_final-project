import Avatar from "./Avatar";
import { fullDate, timeAgo } from "../lib/time";

export default function PostItem({ post, fresh = false, mine = false }) {
  return (
    <article className={`flex gap-3 border-b border-slate-200 px-4 py-3 ${fresh ? "animate-pop-in" : ""}`}>
      <Avatar name={post.author} size="sm" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-sm">
          <span className="truncate font-semibold text-slate-900">{post.author}</span>
          {mine && (
            <span className="rounded bg-nova-blue/15 px-1.5 text-[11px] font-semibold text-nova-navy">you</span>
          )}
          <span className="text-slate-400">·</span>
          <time className="shrink-0 text-slate-500" dateTime={post.createdAt} title={fullDate(post.createdAt)}>
            {timeAgo(post.createdAt)}
          </time>
        </div>
        <p className="mt-0.5 whitespace-pre-wrap break-words text-[15px] text-slate-800">{post.body}</p>
      </div>
    </article>
  );
}
