const BASE = 'http://localhost:4000/api';

function headers() {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
}

export async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST', headers: headers(), body: JSON.stringify(body),
  });
  return { ok: res.ok, data: await res.json() };
}

export async function get(path) {
  const res = await fetch(`${BASE}${path}`, { headers: headers() });
  return res.json();
}
