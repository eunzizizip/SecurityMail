import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { post } from '../api';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async () => {
    const { ok, data } = await post('/auth/login', { username, password });
    if (!ok) return setError(data.message);
    localStorage.setItem('token', data.token);
    navigate('/inbox');
  };

  return (
    <div className="card auth">
      <h2 style={{ marginTop: 0 }}>로그인</h2>
      <input placeholder="아이디" value={username} onChange={(e) => setUsername(e.target.value)} />
      <input type="password" placeholder="비밀번호" value={password}
        onChange={(e) => setPassword(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && handleLogin()} />
      {error && <p className="error">{error}</p>}
      <button className="primary full" onClick={handleLogin}>로그인</button>
      <p style={{ fontSize: 13 }}>계정이 없나요? <Link to="/signup">회원가입</Link></p>
    </div>
  );
}