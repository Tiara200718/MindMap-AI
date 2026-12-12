const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';
const USER_ID_KEY = 'mindmap_ai_user_id_v1';

function getClientUserId() {
  try {
    let uid = localStorage.getItem(USER_ID_KEY);
    if (!uid) {
      uid = `learner-${crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)}`;
      localStorage.setItem(USER_ID_KEY, uid);
    }
    return uid;
  } catch {
    return 'default-user';
  }
}

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': getClientUserId(),
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  health: () => request('/health'),

  generateMindMap: ({ topic, subject, difficulty }) =>
    request('/mindmaps/generate', {
      method: 'POST',
      body: JSON.stringify({ topic, subject, difficulty }),
    }),

  regenerateBranch: ({
    topic,
    branchLabel,
    parentId,
    subject,
    difficulty,
    branchColor,
  }) =>
    request('/mindmaps/regenerate-branch', {
      method: 'POST',
      body: JSON.stringify({
        topic,
        branchLabel,
        parentId,
        subject,
        difficulty,
        branchColor,
      }),
    }),

  generateNotes: ({ title, topic, subject, difficulty, nodes }) =>
    request('/mindmaps/notes', {
      method: 'POST',
      body: JSON.stringify({ title, topic, subject, difficulty, nodes }),
    }),

  listMindMaps: (search = '', subject = '') => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (subject && subject !== 'All') params.set('subject', subject);
    const qs = params.toString();
    return request(`/mindmaps${qs ? `?${qs}` : ''}`);
  },

  getMindMap: (id) => request(`/mindmaps/${id}`),

  saveMindMap: (mindmap) =>
    request('/mindmaps', {
      method: 'POST',
      body: JSON.stringify(mindmap),
    }),

  updateMindMap: (id, updates) =>
    request(`/mindmaps/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),

  deleteMindMap: (id) =>
    request(`/mindmaps/${id}`, {
      method: 'DELETE',
    }),

  queryAssistant: ({ concept, mode, topic, difficulty, context }) =>
    request('/assistant/query', {
      method: 'POST',
      body: JSON.stringify({ concept, mode, topic, difficulty, context }),
    }),
};
