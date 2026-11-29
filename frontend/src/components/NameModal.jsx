import { useState } from "react";
import { useUser } from "../context/UserContext";

export default function NameModal() {
  const { name, editing } = useUser();
  if (name && !editing) return null;
  // key remounts the form each time it opens, so the input starts with the current name
  return <NameForm key={editing ? "edit" : "new"} />;
}

function NameForm() {
  const { name, setName, setEditing } = useUser();
  const [value, setValue] = useState(name);

  const len = value.trim().length;
  const valid = len > 0 && len <= 40;

  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    setName(value);
    setEditing(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-nova-navy/60 p-4 backdrop-blur-sm">
      <form onSubmit={submit} className="animate-pop-in w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border-2 border-nova-blue bg-nova-navy text-xl font-extrabold text-white">
          V
        </div>
        <h2 className="text-xl font-bold text-nova-navy">
          {name ? "Change your name" : "Welcome to Nova Threads"}
        </h2>
        <p className="mt-1 text-sm text-slate-500">Pick the name other Wildcats will see on your posts.</p>
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          maxLength={40}
          placeholder="e.g. Will D."
          className="mt-4 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-nova-blue focus:ring-2 focus:ring-nova-blue/30"
        />
        <div className="mt-1 text-right text-xs text-slate-400">{len}/40</div>
        <div className="mt-3 flex justify-end gap-2">
          {name && (
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-full px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
          )}
          <button
            disabled={!valid}
            className="rounded-full bg-nova-navy px-5 py-2 text-sm font-semibold text-white transition hover:bg-nova-navy-dark disabled:cursor-not-allowed disabled:opacity-40"
          >
            {name ? "Save" : "Let's go"}
          </button>
        </div>
      </form>
    </div>
  );
}
