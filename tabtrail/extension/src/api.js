const API = 'http://localhost:5000/api';

export async function getSession() {
  const { token, email } = await chrome.storage.local.get(['token', 'email']);
  return token ? { token, email } : null;
}

export async function saveSession({ token, email }) {
  await chrome.storage.local.set({ token, email });
}

export async function clearSession() {
  await chrome.storage.local.remove(['token', 'email', 'tabMap']);
}

async function request(path, options = {}) {
  const { token } = await chrome.storage.local.get('token');
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export const auth = (mode, email, password) =>
  request(`/auth/${mode}`, { method: 'POST', body: JSON.stringify({ email, password }) });

export const fetchNotes = (q = '') =>
  request(`/notes${q ? `?q=${encodeURIComponent(q)}` : ''}`);

export const updateNote = (id, body) =>
  request(`/notes/${id}`, { method: 'PATCH', body: JSON.stringify(body) });

export const deleteNote = (id) => request(`/notes/${id}`, { method: 'DELETE' });
