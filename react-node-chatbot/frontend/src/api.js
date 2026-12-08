export const API_URL = 'http://localhost:3000/api';

export const fetchHistory = async () => {
  const res = await fetch(`${API_URL}/history`);
  return res.json();
};

export const fetchMessages = async (id) => {
  const res = await fetch(`${API_URL}/history/${id}`);
  return res.json();
};

export const updateTitle = async (id, title) => {
  const res = await fetch(`${API_URL}/conversations/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  });
  return res.json();
};
