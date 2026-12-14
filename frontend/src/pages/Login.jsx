import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { post } from '../api';
import './Login.css';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);
    const { ok, data } = await post('/auth/login', { username, password });
    setLoading(false);
    if (!ok) return setError(data.message);
    localStorage.setItem('token', data.token);
    navigate('/inbox');
  };

  return (
    <div className="login">
      <header className="login-topbar">
        <Link to="/home" className="login-brand">
          <ShieldCheck size={20} />
          Privy
        </Link>
        <nav>
          <Link to="/signup" className="login-btn">회원가입</Link>
        </nav>
      </header>

      <main className="login-main">
        <form className="login-card" onSubmit={handleLogin}>
          <span className="login-eyebrow">Welcome back</span>
          <h1>다시 오셨네요</h1>
          <p className="login-sub">로그인하고 안전하게 메일을 보내세요</p>

          <label className="login-field">
            <span>아이디</span>
            <input
              placeholder="아이디를 입력하세요"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </label>

          <label className="login-field">
            <span>비밀번호</span>
            <input
              type="password"
              placeholder="비밀번호를 입력하세요"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {error && <p className="login-error" role="alert">{error}</p>}

          <button type="submit" className="login-btn login-submit" disabled={loading}>
            {loading ? '로그인 중...' : '로그인'}
          </button>

          <p className="login-foot">
            아직 계정이 없나요? <Link to="/signup">회원가입</Link>
          </p>
        </form>
      </main>
    </div>
  );
}