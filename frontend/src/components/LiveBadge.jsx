import { useSocketConnected } from "../lib/socket";

export default function LiveBadge({ className = "" }) {
  const connected = useSocketConnected();
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        connected ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-700"
      } ${className}`}
      title={connected ? "Receiving live updates" : "Live updates disconnected"}
    >
      <span aria-hidden="true" className="relative flex h-2 w-2">
        {connected && (
          <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping" />
        )}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${connected ? "bg-emerald-500" : "bg-slate-400"}`} />
      </span>
      {connected ? "Live" : "Offline"}
    </span>
  );
}
