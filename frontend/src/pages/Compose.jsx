import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send } from 'lucide-react';
import Layout from '../components/Layout';
import { post } from '../api';
import './Compose.css';

export default function Compose() {
  const [recipient, setRecipient] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [msg, setMsg] = useState('');
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();

  const send = async () => {
    if (sending) return;
    setMsg('');
    setSending(true);
    const { ok, data } = await post('/mail/send', { recipient, subject, body });
    setSending(false);
    if (!ok) return setMsg(data.message);
    navigate('/inbox?box=sent');
  };

  const onKeyDown = (e) => {
    if (e.ctrlKey && e.key === 'Enter') send();
  };

  return (
    <Layout>
      <div className="compose-head">
        <h2>새 메일</h2>
        <p>보내기를 누르면 전송 전에 먼저 검사해요</p>
      </div>

      <div className="compose-card">
        <div className="compose-row">
          <label htmlFor="mail-recipient">받는 사람</label>
          <input
            id="mail-recipient"
            placeholder="받는 사람의 아이디"
            autoComplete="off"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
          />
        </div>

        <div className="compose-row">
          <label htmlFor="mail-subject">제목</label>
          <input
            id="mail-subject"
            placeholder="제목을 입력하세요"
            autoComplete="off"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </div>

        <textarea
          id="mail-body"
          className="compose-body"
          placeholder="내용을 입력하세요"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={onKeyDown}
        />

        {msg && <p className="compose-error" role="alert">{msg}</p>}

        <div className="compose-foot">
          <span className="compose-hint">Ctrl + Enter로도 보낼 수 있어요</span>
          <button
            id="mail-send-btn"
            type="button"
            className="compose-send"
            onClick={send}
            disabled={sending}
          >
            <Send size={16} />
            {sending ? '보내는 중...' : '보내기'}
          </button>
        </div>
      </div>
    </Layout>
  );
}