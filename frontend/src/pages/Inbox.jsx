import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { get } from '../api';

export default function Inbox() {
  const [mails, setMails] = useState([]);
  const [params] = useSearchParams();
  const sent = params.get('box') === 'sent';
  const navigate = useNavigate();

  useEffect(() => {
    get(`/mail/${sent ? 'sent' : 'inbox'}`).then((d) => {
      if (d.message) {
        localStorage.removeItem('token');
        return navigate('/login');
      }
      setMails(d);
    });
  }, [sent, navigate]);

  return (
    <Layout>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>{sent ? '보낸편지함' : '받은편지함'}</h2>
        {mails.length === 0 && <p style={{ color: '#7a8190' }}>메일이 없습니다.</p>}
        {mails.map((m) => (
          <div className="mail-item" key={m.id}>
            <b>{m.subject || '(제목 없음)'}</b>
            <div className="mail-meta">
              {sent ? `받는 사람: ${m.recipient}` : `보낸 사람: ${m.sender?.username}`}
              {' · '}{new Date(m.created_at).toLocaleString()}
            </div>
            <div>{m.body}</div>
          </div>
        ))}
      </div>
    </Layout>
  );
}