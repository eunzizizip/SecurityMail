import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { post } from '../api';

export default function Compose() {
  const [recipient, setRecipient] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const send = async () => {
    const { ok, data } = await post('/mail/send', { recipient, subject, body });
    if (!ok) return setError(data.message);
    navigate('/inbox?box=sent');
  };

  const onKeyDown = (e) => {
    if (e.ctrlKey && e.key === 'Enter') send();
  };

  return (
    <Layout>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>새 메일</h2>
        <input id="mail-recipient" placeholder="받는 사람 (아이디)"
          value={recipient} onChange={(e) => setRecipient(e.target.value)} />
        <input id="mail-subject" placeholder="제목"
          value={subject} onChange={(e) => setSubject(e.target.value)} />
        <textarea id="mail-body" rows={10} placeholder="본문"
          value={body} onChange={(e) => setBody(e.target.value)} onKeyDown={onKeyDown} />
        {error && <p className="error">{error}</p>}
        <button id="mail-send-btn" className="primary" onClick={send}>보내기</button>
      </div>
    </Layout>
  );
}