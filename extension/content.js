let bypass = false;
let busy = false;

function readMail() {
  return {
    recipient: document.getElementById('mail-recipient')?.value || '',
    subject: document.getElementById('mail-subject')?.value || '',
    body: document.getElementById('mail-body')?.value || '',
  };
}

function checkWithServer(payload) {
  return new Promise((resolve) => {
    const rt = typeof chrome !== 'undefined' ? chrome.runtime : undefined;
    if (!rt?.id) {
      return resolve({
        ok: false,
        error: '확장 프로그램 연결이 끊겼습니다. 페이지를 새로고침해 주세요.',
      });
    }
    try {
      rt.sendMessage(
        { type: 'CHECK_MAIL', token: localStorage.getItem('token'), payload },
        (res) => {
          if (chrome.runtime.lastError || !res) {
            return resolve({ ok: false, error: '확장 프로그램 통신 오류' });
          }
          resolve(res);
        }
      );
    } catch {
      resolve({
        ok: false,
        error: '확장 프로그램 연결이 끊겼습니다. 페이지를 새로고침해 주세요.',
      });
    }
  });
}

function showChecking() {
  const el = document.createElement('div');
  el.textContent = '메일을 검사하고 있습니다...';
  el.style.cssText =
    'position:fixed;top:24px;left:50%;transform:translateX(-50%);background:#151a2d;color:#fff;' +
    'padding:10px 18px;border-radius:999px;font:500 13px sans-serif;z-index:2147483647;' +
    'box-shadow:0 6px 20px rgba(0,0,0,.25)';
  document.body.append(el);
  return () => el.remove();
}

function showModal({ title, message, findings = [], canForce, tone = 'info' }) {
  const ACCENT = { danger: '#e5484d', warn: '#d9930d', info: '#3d5afe' }[tone];
  const RISK_COLOR = { high: '#e5484d', medium: '#d9930d', low: '#2f9e6a' };

  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.style.cssText =
      'position:fixed;inset:0;background:rgba(21,26,45,.55);z-index:2147483647;display:flex;' +
      'align-items:center;justify-content:center;font-family:-apple-system,"Apple SD Gothic Neo",sans-serif';

    const box = document.createElement('div');
    box.style.cssText =
      `background:#fff;color:#151a2d;border-radius:16px;padding:24px;width:400px;max-width:90vw;` +
      `border-top:4px solid ${ACCENT};box-shadow:0 20px 50px rgba(0,0,0,.25)`;

    const h = document.createElement('div');
    h.textContent = title;
    h.style.cssText = `font-weight:700;font-size:17px;margin-bottom:8px;color:${ACCENT}`;

    const p = document.createElement('div');
    p.textContent = message;
    p.style.cssText = 'font-size:13px;line-height:1.5;color:#6b7285;margin-bottom:14px';
    box.append(h, p);

    findings.forEach((f) => {
      const row = document.createElement('div');
      row.style.cssText =
        'display:flex;gap:8px;align-items:flex-start;font-size:13px;line-height:1.5;padding:8px 10px;' +
        'background:#f5f6fa;border-radius:8px;margin-bottom:6px';

      const dot = document.createElement('span');
      dot.style.cssText =
        `flex-shrink:0;width:8px;height:8px;border-radius:50%;margin-top:6px;background:${RISK_COLOR[f.risk] || '#6b7285'}`;

      const text = document.createElement('span');
      text.textContent = f.detail
        ? `${f.label}: ${f.detail}`
        : `${f.label}${f.masked ? ' · ' + f.masked : ''}`;

      row.append(dot, text);
      box.append(row);
    });

    const btns = document.createElement('div');
    btns.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;margin-top:16px';
    const close = (v) => { overlay.remove(); resolve(v); };

    if (canForce) {
      const force = document.createElement('button');
      force.textContent = '그래도 전송';
      force.style.cssText =
        'padding:9px 16px;border:1px solid #e6e8ef;background:#fff;border-radius:10px;font-size:14px;cursor:pointer';
      force.onclick = () => close(true);
      btns.append(force);
    }

    const edit = document.createElement('button');
    edit.textContent = '내용 수정';
    edit.style.cssText =
      'padding:9px 16px;border:0;background:#3d5afe;color:#fff;border-radius:10px;font-size:14px;font-weight:500;cursor:pointer';
    edit.onclick = () => close(false);
    btns.append(edit);

    box.append(btns);
    overlay.append(box);
    document.body.append(overlay);
    edit.focus();
  });
}

function proceed() {
  bypass = true;
  document.getElementById('mail-send-btn')?.click();
  bypass = false;
}

async function handleSend() {
  if (busy) return;
  busy = true;
  const hideChecking = showChecking();
  try {
    const res = await checkWithServer(readMail());
    hideChecking();

    if (!res.ok) {
      await showModal({
        title: '검사할 수 없습니다',
        message: `${res.error} 안전을 위해 전송을 중단했습니다.`,
        canForce: false,
        tone: 'warn',
      });
      return;
    }

    const { action, findings } = res.data;

    if (action === 'allow') return proceed();

    if (action === 'block') {
      await showModal({
        title: '전송이 차단되었습니다',
        message: '민감정보가 포함되어 있어 메일을 보낼 수 없습니다.',
        findings,
        canForce: false,
        tone: 'danger',
      });
      return;
    }

    const force = await showModal({
      title: '주의가 필요한 내용이 있습니다',
      message: '아래 항목이 포함되어 있습니다. 정말 전송하시겠습니까?',
      findings,
      canForce: true,
      tone: 'warn',
    });
    if (force) proceed();
  } finally {
    hideChecking();
    busy = false;
  }
}

document.addEventListener(
  'click',
  (e) => {
    if (bypass) return;
    if (!e.target.closest?.('#mail-send-btn')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    handleSend();
  },
  true
);

document.addEventListener(
  'keydown',
  (e) => {
    if (bypass) return;
    if (!(e.ctrlKey && e.key === 'Enter')) return;
    if (!e.target.closest?.('#mail-body')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    handleSend();
  },
  true
);