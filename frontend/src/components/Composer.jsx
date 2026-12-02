import { useId, useRef, useState } from "react";
import { useUser } from "../context/UserContext";
import { LIMITS, validateReply, validateThread } from "../lib/validation";
import Avatar from "./Avatar";

function Counter({ id, length, max }) {
  return (
    <span id={id} className={`text-xs ${length > max ? "font-semibold text-red-700" : "text-slate-500"}`}>
      {length}/{max}
    </span>
  );
}

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-sm font-medium text-red-700">
      {message}
    </p>
  );
}

export default function Composer({
  withTopic = false,
  initial = {},
  onSubmit,
  onCancel,
  placeholder,
  label,
  submitLabel = "Post",
  showAvatar = true,
  autoFocus = false,
}) {
  const { name, setEditing } = useUser();
  const uid = useId();
  const formRef = useRef(null);
  const topicRef = useRef(null);
  const bodyRef = useRef(null);
  const [topic, setTopic] = useState(initial.topic ?? "");
  const [body, setBody] = useState(initial.body ?? "");
  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const clientErrors = withTopic ? validateThread({ topic, body }) : validateReply({ body });
  const errors = { ...(submitted ? clientErrors : {}), ...serverErrors };
  const ids = {
    topic: `${uid}-topic`,
    body: `${uid}-body`,
    topicError: `${uid}-topic-error`,
    bodyError: `${uid}-body-error`,
    topicCount: `${uid}-topic-count`,
    bodyCount: `${uid}-body-count`,
  };

  const describedBy = (field) =>
    [errors[field] && ids[`${field}Error`], ids[`${field}Count`]].filter(Boolean).join(" ");

  const change = (field, setter) => (e) => {
    setter(e.target.value);
    setFormError("");
    if (serverErrors[field]) setServerErrors(({ [field]: _, ...rest }) => rest);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!name) return setEditing(true);

    setSubmitted(true);
    if (Object.keys(clientErrors).length) {
      (clientErrors.topic ? topicRef : bodyRef).current?.focus();
      return;
    }

    setBusy(true);
    setFormError("");
    setServerErrors({});
    try {
      await onSubmit({ topic: topic.trim(), body: body.trim() });
      if (!onCancel) {
        setTopic("");
        setBody("");
        setSubmitted(false);
      }
    } catch (err) {
      const { author, ...fieldErrors } = err.fields || {};
      if (Object.keys(fieldErrors).length) setServerErrors(fieldErrors);
      else setFormError(author || err.message);
    } finally {
      setBusy(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      formRef.current.requestSubmit();
    }
    if (e.key === "Escape" && onCancel) onCancel();
  };

  const fieldClass = (field) =>
    `w-full rounded-md bg-transparent px-2 py-1 -mx-2 ${errors[field] ? "ring-2 ring-red-600" : ""}`;

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex gap-3">
      {showAvatar && <Avatar name={name || "?"} />}
      <div className="min-w-0 flex-1">
        {withTopic && (
          <div className="mb-2">
            <label htmlFor={ids.topic} className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Topic
            </label>
            <input
              ref={topicRef}
              id={ids.topic}
              value={topic}
              onChange={change("topic", setTopic)}
              onKeyDown={onKeyDown}
              autoFocus={autoFocus}
              aria-invalid={errors.topic ? true : undefined}
              aria-describedby={describedBy("topic")}
              aria-required="true"
              placeholder="What's the topic?"
              className={`${fieldClass("topic")} text-lg font-semibold text-nova-navy placeholder:font-medium placeholder:text-slate-500`}
            />
            <div className="flex items-start justify-between gap-2">
              <FieldError id={ids.topicError} message={errors.topic} />
              <span className="ml-auto">
                <Counter id={ids.topicCount} length={topic.trim().length} max={LIMITS.topic} />
              </span>
            </div>
          </div>
        )}

        <label
          htmlFor={ids.body}
          className={withTopic ? "text-xs font-semibold uppercase tracking-wide text-slate-600" : "sr-only"}
        >
          {label ?? (withTopic ? "Details (optional)" : "Reply")}
        </label>
        <textarea
          ref={bodyRef}
          id={ids.body}
          value={body}
          onChange={change("body", setBody)}
          onKeyDown={onKeyDown}
          autoFocus={autoFocus && !withTopic}
          rows={2}
          aria-invalid={errors.body ? true : undefined}
          aria-describedby={describedBy("body")}
          aria-required={withTopic ? undefined : "true"}
          placeholder={placeholder}
          className={`${fieldClass("body")} resize-y text-[15px] placeholder:text-slate-500`}
        />
        <FieldError id={ids.bodyError} message={errors.body} />

        {formError && (
          <p role="alert" className="mt-2 rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
            {formError}
          </p>
        )}

        <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
          <Counter id={ids.bodyCount} length={body.trim().length} max={LIMITS.body} />
          <div className="flex items-center gap-2">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="rounded-full px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={busy}
              className="rounded-full bg-nova-navy px-5 py-1.5 text-sm font-semibold text-white transition hover:bg-nova-navy-dark disabled:cursor-wait disabled:opacity-60"
            >
              {busy ? "Saving…" : submitLabel}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
