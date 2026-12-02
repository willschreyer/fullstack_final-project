export const LIMITS = { author: 40, topic: 120, body: 5000 };

function text(value, label, { required, max }) {
  if (value === undefined || value === null) return required ? `${label} is required` : null;
  if (typeof value !== "string") return `${label} must be text`;
  const len = value.trim().length;
  if (required && len === 0) return `${label} is required`;
  if (len > max) return `${label} must be at most ${max} characters`;
  return null;
}

function collect(checks) {
  const errors = {};
  for (const [field, message] of Object.entries(checks)) {
    if (message) errors[field] = message;
  }
  return errors;
}

export function authorErrors(input) {
  return collect({ author: text(input.author, "Name", { required: true, max: LIMITS.author }) });
}

export function newThreadErrors(input) {
  return collect({
    author: text(input.author, "Name", { required: true, max: LIMITS.author }),
    topic: text(input.topic, "Topic", { required: true, max: LIMITS.topic }),
    body: text(input.body, "Details", { required: false, max: LIMITS.body }),
  });
}

export function threadEditErrors(input) {
  const errors = collect({
    author: text(input.author, "Name", { required: true, max: LIMITS.author }),
    topic: text(input.topic, "Topic", { required: input.topic !== undefined, max: LIMITS.topic }),
    body: text(input.body, "Details", { required: false, max: LIMITS.body }),
  });
  if (input.topic === undefined && input.body === undefined) errors.topic = "Nothing to update";
  return errors;
}

export function postErrors(input) {
  return collect({
    author: text(input.author, "Name", { required: true, max: LIMITS.author }),
    body: text(input.body, "Reply", { required: true, max: LIMITS.body }),
  });
}
