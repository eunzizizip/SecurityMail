import { Link, useNavigate } from 'react-router-dom';

export default function Layout({ children }) {
  const navigate = useNavigate();
  const logout = () => { localStorage.removeItem('token'); navigate('/'); };

  return (
    <>
      <div className="header">
        <Link to="/inbox" className="logo">SafeMail</Link>
        <div className="nav">
          <Link to="/compose">메일 쓰기</Link>
          <Link to="/inbox">받은편지함</Link>
          <Link to="/inbox?box=sent">보낸편지함</Link>
          <button onClick={logout}>로그아웃</button>
        </div>
      </div>
      <div className="container">{children}</div>
    </>
  );
}