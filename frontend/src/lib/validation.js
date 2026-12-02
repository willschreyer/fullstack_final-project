export const LIMITS = { author: 40, topic: 120, body: 5000 };

function check(value, label, { required, max }) {
  const len = value.trim().length;
  if (required && len === 0) return `${label} is required`;
  if (len > max) return `${label} must be at most ${max} characters`;
  return null;
}

export function validateName(name) {
  return check(name, "Name", { required: true, max: LIMITS.author });
}

export function validateThread({ topic, body }) {
  const errors = {};
  const t = check(topic, "Topic", { required: true, max: LIMITS.topic });
  const b = check(body, "Details", { required: false, max: LIMITS.body });
  if (t) errors.topic = t;
  if (b) errors.body = b;
  return errors;
}

export function validateReply({ body }) {
  const b = check(body, "Reply", { required: true, max: LIMITS.body });
  return b ? { body: b } : {};
}
