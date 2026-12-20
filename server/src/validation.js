export const SEVERITIES = ['Critical', 'High', 'Medium', 'Low'];
export const STATUSES = ['Open', 'Investigating', 'Resolved'];

// API boundary validation: reject invalid input before it reaches the database.
export function validateIncident(body) {
  const errors = {};
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: { body: 'Expected an incident object.' } };
  }
  const data = {};
  const fields = [
    ['title', 4, 100, true],
    ['service', 2, 60, true],
    ['description', 0, 1000, false],
    ['owner', 0, 60, false],
  ];
  for (const [field, min, max, required] of fields) {
    const value = body[field] ?? (required ? undefined : '');
    if (typeof value !== 'string') {
      errors[field] = 'Must be text.';
      continue;
    }
    const trimmed = value.trim();
    if (trimmed.length < min || trimmed.length > max) {
      errors[field] = `Use ${min}–${max} characters.`;
      continue;
    }
    data[field] = trimmed;
  }
  for (const [field, allowed] of [['severity', SEVERITIES], ['status', STATUSES]]) {
    if (!allowed.includes(body[field])) errors[field] = `Choose one of: ${allowed.join(', ')}.`;
    else data[field] = body[field];
  }
  return { data, errors };
}

export const isObjectId = (value) => typeof value === 'string' && /^[a-f0-9]{24}$/i.test(value);
