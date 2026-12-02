import { useId, useState } from "react";
import { LIMITS, checkText } from "./api";

export default function PostForm({ withTopic = false, initial = {}, bodyLabel, submitLabel, onSubmit, onCancel }) {
  const id = useId();
  const [topic, setTopic] = useState(initial.topic ?? "");
  const [body, setBody] = useState(initial.body ?? "");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  function validate() {
    const found = {};
    if (withTopic) {
      const t = checkText(topic, "Topic", LIMITS.topic, true);
      if (t) found.topic = t;
    }
    const b = checkText(body, withTopic ? "Details" : "Reply", LIMITS.body, !withTopic);
    if (b) found.body = b;
    return found;
  }

  async function submit(e) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    setFormError("");
    if (Object.keys(found).length) {
      document.getElementById(`${id}-${found.topic ? "topic" : "body"}`).focus();
      return;
    }

    setBusy(true);
    try {
      await onSubmit({ topic: topic.trim(), body: body.trim() });
      if (!onCancel) {
        setTopic("");
        setBody("");
      }
    } catch (err) {
      const { author, ...fields } = err.fields || {};
      if (Object.keys(fields).length) setErrors(fields);
      else setFormError(author || err.message);
    } finally {
      setBusy(false);
    }
  }

  function field(name, label, value, setValue, max, Tag) {
    const fieldId = `${id}-${name}`;
    const error = errors[name];
    return (
      <div className="field">
        <label htmlFor={fieldId}>{label}</label>
        <Tag
          id={fieldId}
          value={value}
          rows={Tag === "textarea" ? 3 : undefined}
          onChange={(e) => {
            setValue(e.target.value);
            setErrors(({ [name]: _, ...rest }) => rest);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${fieldId}-count${error ? ` ${fieldId}-error` : ""}`}
        />
        <div className="field-info">
          {error && <span id={`${fieldId}-error`} className="error">{error}</span>}
          <span id={`${fieldId}-count`} className={value.trim().length > max ? "counter over" : "counter"}>
            {value.trim().length}/{max}
          </span>
        </div>
      </div>
    );
  }

  return (
    <form className="post-form" onSubmit={submit} noValidate>
      {withTopic && field("topic", "Topic", topic, setTopic, LIMITS.topic, "input")}
      {field("body", bodyLabel ?? (withTopic ? "Details (optional)" : "Reply"), body, setBody, LIMITS.body, "textarea")}
      {formError && <p role="alert" className="error">{formError}</p>}
      <div className="actions">
        {onCancel && (
          <button type="button" className="btn secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn" disabled={busy}>
          {busy ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
