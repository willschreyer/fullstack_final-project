export default function OwnerActions({ what, onEdit, onDelete, busy = false }) {
  const base = "rounded-full px-2.5 py-1 text-xs font-semibold transition disabled:opacity-50";
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={onEdit}
        disabled={busy}
        aria-label={`Edit ${what}`}
        className={`${base} text-nova-navy hover:bg-slate-100`}
      >
        Edit
      </button>
      <button
        type="button"
        onClick={onDelete}
        disabled={busy}
        aria-label={`Delete ${what}`}
        className={`${base} text-red-700 hover:bg-red-50`}
      >
        {busy ? "Deleting…" : "Delete"}
      </button>
    </div>
  );
}
