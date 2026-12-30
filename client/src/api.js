// All calls to the backend are in this one file.
async function request(path, method = 'GET', body) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. Is "npm run dev" still running?');
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Cannot reach the server. Is "npm run dev" still running?');
    error.status = response.status;
    throw error;
  }
  return data;
}

export const api = {
  status: () => request('/status'),
  topics: () => request('/topics'),
  addTopic: (title) => request('/topics', 'POST', { title }),
  debates: () => request('/debates'),
  debate: (id) => request(`/debates/${id}`),
  startDebate: (data) => request('/debates', 'POST', data),
  deleteDebate: (id) => request(`/debates/${id}`, 'DELETE'),
  sendArgument: (id, argument, useDemo) => request(`/debates/${id}/rounds`, 'POST', { argument, useDemo }),
};
