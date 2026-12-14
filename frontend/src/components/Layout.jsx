import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ShieldCheck, Inbox as InboxIcon, Send, Pencil, LogOut,
  History as HistoryIcon, LayoutDashboard,
} from 'lucide-react';
import { getUser } from '../auth';

export default function Layout({ children }) {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const user = getUser();
  const username = user?.username || '';
  const isAdmin = user?.role === 'admin';
  const isSent = pathname === '/inbox' && search.includes('box=sent');
  const isInbox = pathname === '/inbox' && !isSent;

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <Link to="/inbox" className="brand">
          <span className="brand-icon"><ShieldCheck size={18} /></span>
          Privy
        </Link>

        <button
          type="button"
          className="btn primary side-compose"
          onClick={() => navigate('/compose')}
        >
          <Pencil size={16} /> 메일 쓰기
        </button>

        <Link to="/inbox" className={`side-link ${isInbox ? 'active' : ''}`}>
          <InboxIcon size={18} /> 받은편지함
        </Link>
        <Link to="/inbox?box=sent" className={`side-link ${isSent ? 'active' : ''}`}>
          <Send size={18} /> 보낸편지함
        </Link>
        <Link to="/history" className={`side-link ${pathname === '/history' ? 'active' : ''}`}>
          <HistoryIcon size={18} /> 검사 이력
        </Link>
        {isAdmin && (
          <Link to="/admin" className={`side-link ${pathname === '/admin' ? 'active' : ''}`}>
            <LayoutDashboard size={18} /> 관리자 통계
          </Link>
        )}

        <div className="side-user">
          <div className="avatar" style={{ width: 32, height: 32, fontSize: 13 }}>
            {username[0]?.toUpperCase() || '?'}
          </div>
          <span className="name">{username}</span>
          <button onClick={logout} aria-label="로그아웃" title="로그아웃">
            <LogOut size={16} />
          </button>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}