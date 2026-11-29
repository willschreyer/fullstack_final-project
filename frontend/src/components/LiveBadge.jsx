import { useSocketConnected } from "../lib/socket";

export default function LiveBadge({ className = "" }) {
  const connected = useSocketConnected();
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        connected ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
      } ${className}`}
      title={connected ? "Receiving live updates" : "Live updates disconnected"}
    >
      <span className="relative flex h-2 w-2">
        {connected && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        )}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${connected ? "bg-emerald-500" : "bg-slate-400"}`} />
      </span>
      {connected ? "Live" : "Offline"}
    </span>
  );
}
