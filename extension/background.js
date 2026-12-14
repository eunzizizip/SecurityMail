const API = 'http://localhost:4000/api';

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type !== 'CHECK_MAIL') return;

  (async () => {
    if (!msg.token) {
      return sendResponse({ ok: false, error: '로그인이 필요합니다.' });
    }
    try {
      const res = await fetch(`${API}/check-mail`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${msg.token}`,
        },
        body: JSON.stringify(msg.payload),
      });
      const data = await res.json();
      if (!res.ok) {
        return sendResponse({ ok: false, error: data.message || `서버 오류 (${res.status})` });
      }
      sendResponse({ ok: true, data });
    } catch {
      sendResponse({ ok: false, error: '검사 서버에 연결할 수 없습니다.' });
    }
  })();

  return true;
});