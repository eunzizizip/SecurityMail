import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail } from 'lucide-react';
import Layout from '../components/Layout';
import { get, patch } from '../api';
import './Inbox.css';

function formatTime(value) {
  const d = new Date(value);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  return sameDay
    ? d.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })
    : d.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' });
}

export default function Inbox() {
  const [mails, setMails] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [params] = useSearchParams();
  const sent = params.get('box') === 'sent';
  const navigate = useNavigate();

  useEffect(() => {
    setOpenId(null);
    setLoaded(false);
    get(`/mail/${sent ? 'sent' : 'inbox'}`).then((d) => {
      if (d.message) {
        localStorage.removeItem('token');
        return navigate('/login');
      }
      setMails(d);
      setLoaded(true);
    });
  }, [sent, navigate]);

  const toggle = (m) => {
    const opening = openId !== m.id;
    setOpenId(opening ? m.id : null);

    if (opening && !sent && !m.is_read) {
      setMails((prev) => prev.map((x) => (x.id === m.id ? { ...x, is_read: true } : x)));
      patch(`/mail/${m.id}/read`);
    }
  };

  const unread = sent ? 0 : mails.filter((m) => !m.is_read).length;

  return (
    <Layout>
      <div className="inbox-head">
        <h2>{sent ? '보낸편지함' : '받은편지함'}</h2>
        {unread > 0 && <span className="inbox-count">안 읽음 {unread}</span>}
      </div>

      <div className="inbox-list">
        {loaded && mails.length === 0 && (
          <div className="inbox-empty">
            <Mail size={28} />
            <p>{sent ? '보낸 메일이 없어요' : '받은 메일이 없어요'}</p>
            <Link to="/compose">메일 쓰기</Link>
          </div>
        )}

        {mails.map((m) => {
          const who = sent ? m.recipient : m.sender?.username;
          const isUnread = !sent && !m.is_read;
          const isOpen = openId === m.id;
          return (
            <div
              key={m.id}
              className={`inbox-item${isUnread ? ' unread' : ''}${isOpen ? ' open' : ''}`}
              role="button"
              tabIndex={0}
              onClick={() => toggle(m)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggle(m)}
            >
              <div className="inbox-avatar">{who?.[0]?.toUpperCase() || '?'}</div>
              <div className="inbox-content">
                <div className="inbox-top">
                  <span className="inbox-from">
                    {sent ? `받는 사람 · ${who}` : who}
                  </span>
                  <span className="inbox-time">
                    {isUnread && <span className="inbox-dot" aria-label="안 읽음" />}
                    {formatTime(m.created_at)}
                  </span>
                </div>
                <div className="inbox-subject">{m.subject || '(제목 없음)'}</div>
                <div className={isOpen ? 'inbox-full' : 'inbox-preview'}>{m.body}</div>
              </div>
            </div>
          );
        })}
      </div>
    </Layout>
  );
}