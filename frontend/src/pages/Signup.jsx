import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { post, get } from '../api';
import './Signup.css';

const PW_REGEX = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

export default function Signup() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [checked, setChecked] = useState(false);
  const [msg, setMsg] = useState({ text: '', ok: false });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const checkDup = async () => {
    if (!username) return setMsg({ text: '아이디를 입력하세요.', ok: false });
    const { available } = await get(`/auth/check/${encodeURIComponent(username)}`);
    setChecked(available);
    setMsg({
      text: available ? '사용 가능한 아이디입니다.' : '이미 사용 중인 아이디입니다.',
      ok: available,
    });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (loading) return;
    if (!checked) return setMsg({ text: '아이디 중복 확인을 해주세요.', ok: false });
    if (!PW_REGEX.test(password))
      return setMsg({ text: '비밀번호는 영문, 숫자, 특수문자 포함 8자 이상이어야 합니다.', ok: false });
    if (password !== confirm) return setMsg({ text: '비밀번호가 일치하지 않습니다.', ok: false });

    setLoading(true);
    const { ok, data } = await post('/auth/signup', { username, password });
    setLoading(false);
    if (!ok) return setMsg({ text: data.message, ok: false });
    alert('회원가입이 완료되었습니다.');
    navigate('/login');
  };

  return (
    <div className="signup">
      <header className="signup-topbar">
        <Link to="/home" className="signup-brand">
          <ShieldCheck size={20} />
          Privy
        </Link>
        <nav>
          <Link to="/login" className="signup-btn">로그인</Link>
        </nav>
      </header>

      <main className="signup-main">
        <form className="signup-card" onSubmit={handleSignup}>
          <span className="signup-eyebrow">Get started</span>
          <h1>계정 만들기</h1>
          <p className="signup-sub">가입하고 안전한 메일을 시작하세요</p>

          <div className="signup-field">
            <span>아이디</span>
            <div className="signup-row">
              <input
                placeholder="아이디를 입력하세요"
                autoComplete="username"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setChecked(false); }}
              />
              <button type="button" className="signup-check" onClick={checkDup}>
                중복 확인
              </button>
            </div>
          </div>

          <label className="signup-field">
            <span>비밀번호</span>
            <input
              type="password"
              placeholder="영문, 숫자, 특수문자 포함 8자 이상"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          <label className="signup-field">
            <span>비밀번호 확인</span>
            <input
              type="password"
              placeholder="비밀번호를 한 번 더 입력하세요"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </label>

          {msg.text && (
            <p className={msg.ok ? 'signup-ok' : 'signup-error'} role="alert">
              {msg.text}
            </p>
          )}

          <button type="submit" className="signup-btn signup-submit" disabled={loading}>
            {loading ? '가입 중...' : '가입하기'}
          </button>

          <p className="signup-foot">
            이미 계정이 있나요? <Link to="/login">로그인</Link>
          </p>
        </form>
      </main>
    </div>
  );
}