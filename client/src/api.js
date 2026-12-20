async function request(path = '', options = {}) {
  const response = await fetch('/api/incidents' + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.message || `Request failed (${response.status}).`);
    error.fields = data?.errors || {};
    throw error;
  }
  if (data === null) throw new Error('Invalid API response.');
  return data;
}
export const api = {
  list: () => request(),
  create: (incident) => request('', { method: 'POST', body: JSON.stringify(incident) }),
  update: (id, incident) => request('/' + id, { method: 'PUT', body: JSON.stringify(incident) }),
  remove: (id) => request('/' + id, { method: 'DELETE' })
};
