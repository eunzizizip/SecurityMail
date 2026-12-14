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

export async function patch(path, body = {}) {
  try {
    const res = await fetch(`${BASE}${path}`, {
      method: 'PATCH',
      headers: headers(),
      body: JSON.stringify(body),
    });
    return { ok: res.ok, data: await res.json() };
  } catch {
    return { ok: false, data: { message: '서버에 연결할 수 없습니다.' } };
  }
}