export function getUser() {
  try {
    const payload = localStorage.getItem('token').split('.')[1];
    const json = decodeURIComponent(
      atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join('')
    );
    const { username, role } = JSON.parse(json);
    return { username: username || '', role: role || 'user' };
  } catch {
    return null;
  }
}