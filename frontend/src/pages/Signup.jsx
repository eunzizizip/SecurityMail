import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { post, get } from '../api';

const PW_REGEX = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

export default function Signup() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [checked, setChecked] = useState(false);
  const [msg, setMsg] = useState({ text: '', ok: false });
  const navigate = useNavigate();

  const checkDup = async () => {
    if (!username) return setMsg({ text: '아이디를 입력하세요.', ok: false });
    const { available } = await get(`/auth/check/${username}`);
    setChecked(available);
    setMsg({ text: available ? '사용 가능한 아이디입니다.' : '이미 사용 중인 아이디입니다.', ok: available });
  };

  const handleSignup = async () => {
    if (!checked) return setMsg({ text: '아이디 중복 확인을 해주세요.', ok: false });
    if (!PW_REGEX.test(password))
      return setMsg({ text: '비밀번호는 영문, 숫자, 특수문자 포함 8자 이상이어야 합니다.', ok: false });
    if (password !== confirm) return setMsg({ text: '비밀번호가 일치하지 않습니다.', ok: false });
    const { ok, data } = await post('/auth/signup', { username, password });
    if (!ok) return setMsg({ text: data.message, ok: false });
    alert('회원가입이 완료되었습니다.');
    navigate('/login');
  };

  return (
    <div className="card auth">
      <h2 style={{ marginTop: 0 }}>회원가입</h2>
      <div className="row">
        <input placeholder="아이디" value={username}
          onChange={(e) => { setUsername(e.target.value); setChecked(false); }} />
        <button onClick={checkDup} style={{ height: 40, whiteSpace: 'nowrap' }}>중복 확인</button>
      </div>
      <input type="password" placeholder="비밀번호" value={password} onChange={(e) => setPassword(e.target.value)} />
      <input type="password" placeholder="비밀번호 확인" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      {msg.text && <p className={msg.ok ? 'ok' : 'error'}>{msg.text}</p>}
      <button className="primary full" onClick={handleSignup}>가입하기</button>
      <p style={{ fontSize: 13 }}>이미 계정이 있나요? <Link to="/login">로그인</Link></p>
    </div>
  );
}