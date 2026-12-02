import { useEffect, useRef, useState } from "react";
import { useUser } from "../context/UserContext";
import { LIMITS, validateName } from "../lib/validation";

export default function NameModal() {
  const { name, setName, editing, setEditing } = useUser();
  const open = !name || editing;
  const dialogRef = useRef(null);
  const [value, setValue] = useState(name);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog.open) {
      setValue(name);
      setError("");
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, name]);

  const close = () => setEditing(false);

  const submit = (e) => {
    e.preventDefault();
    const problem = validateName(value);
    if (problem) return setError(problem);
    setName(value);
    close();
  };

  const onCancel = (e) => {
    if (!name) e.preventDefault();
    else close();
  };

  const len = value.trim().length;

  return (
    <dialog
      ref={dialogRef}
      onCancel={onCancel}
      aria-labelledby="name-title"
      aria-describedby="name-desc"
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white p-0 shadow-xl backdrop:bg-nova-navy/60 backdrop:backdrop-blur-sm"
    >
      <form onSubmit={submit} noValidate className="animate-pop-in p-6">
        <div
          aria-hidden="true"
          className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border-2 border-nova-blue bg-nova-navy text-xl font-extrabold text-white"
        >
          V
        </div>
        <h2 id="name-title" className="text-xl font-bold text-nova-navy">
          {name ? "Change your name" : "Welcome to Nova Threads"}
        </h2>
        <p id="name-desc" className="mt-1 text-sm text-slate-600">
          Pick the name other Wildcats will see on your posts.
        </p>

        <label htmlFor="name-input" className="mt-4 block text-sm font-semibold text-slate-700">
          Display name
        </label>
        <input
          id="name-input"
          autoFocus
          autoComplete="nickname"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError("");
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "name-error name-count" : "name-count"}
          aria-required="true"
          placeholder="e.g. Will D."
          className={`mt-1 w-full rounded-lg border px-3 py-2 ${error ? "border-red-600" : "border-slate-400"}`}
        />
        <div className="mt-1 flex items-start justify-between gap-2">
          {error ? (
            <p id="name-error" className="text-sm font-medium text-red-700">
              {error}
            </p>
          ) : (
            <span />
          )}
          <span id="name-count" className={`text-xs ${len > LIMITS.author ? "font-semibold text-red-700" : "text-slate-500"}`}>
            {len}/{LIMITS.author}
          </span>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          {name && (
            <button
              type="button"
              onClick={close}
              className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="rounded-full bg-nova-navy px-5 py-2 text-sm font-semibold text-white transition hover:bg-nova-navy-dark"
          >
            {name ? "Save" : "Let's go"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
