import { useState } from "react";
import { useUser } from "../context/UserContext";
import Avatar from "./Avatar";

const TOPIC_MAX = 120;
const BODY_MAX = 5000;

/**
 * withTopic=true  -> new-thread composer (topic required, body optional)
 * withTopic=false -> reply composer (body required)
 * onSubmit({ topic, body }) returns a promise; if it throws, the message is shown.
 */
export default function Composer({ withTopic = false, onSubmit, placeholder, submitLabel = "Post" }) {
  const { name, setEditing } = useUser();
  const [topic, setTopic] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const topicLen = topic.trim().length;
  const bodyLen = body.trim().length;
  const valid = withTopic
    ? topicLen > 0 && topicLen <= TOPIC_MAX && bodyLen <= BODY_MAX
    : bodyLen > 0 && bodyLen <= BODY_MAX;

  const submit = async (e) => {
    e.preventDefault();
    if (!name) return setEditing(true);
    if (!valid || busy) return;
    setBusy(true);
    setError("");
    try {
      await onSubmit({ topic: topic.trim(), body: body.trim() });
      setTopic("");
      setBody("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  // Ctrl/Cmd + Enter submits
  const onKeyDown = (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) submit(e);
  };

  return (
    <form onSubmit={submit} className="flex gap-3">
      <Avatar name={name || "?"} />
      <div className="min-w-0 flex-1">
        {withTopic && (
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={onKeyDown}
            maxLength={TOPIC_MAX}
            placeholder="What's the topic?"
            aria-label="Thread topic"
            className="w-full border-none bg-transparent py-1 text-lg font-semibold text-nova-navy outline-none placeholder:font-medium placeholder:text-slate-400"
          />
        )}
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={onKeyDown}
          rows={2}
          placeholder={placeholder}
          aria-label={withTopic ? "Thread details" : "Reply"}
          className="w-full resize-y border-none bg-transparent py-1 text-[15px] outline-none placeholder:text-slate-400"
        />
        {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
        <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
          <span className={`text-xs ${bodyLen > BODY_MAX ? "text-red-600" : "text-slate-400"}`}>
            {withTopic && `${topicLen}/${TOPIC_MAX} · `}
            {bodyLen}/{BODY_MAX}
          </span>
          <button
            disabled={!valid || busy}
            className="rounded-full bg-nova-navy px-5 py-1.5 text-sm font-semibold text-white transition hover:bg-nova-navy-dark disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? "Posting…" : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
