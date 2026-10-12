import { Link } from 'react-router-dom';

const features = [
  { title: '메일 전송 차단', desc: '전송 직전 실시간 검사' },
  { title: '탐지 정책', desc: '위험도별 정책 관리' },
  { title: '차단 이력·통계', desc: '이력 조회와 대시보드' },
];

export default function Landing() {
  return (
    <>
      <div className="header">
        <span className="logo">SafeMail</span>
        <div className="nav">
          <Link to="/login" className="btn">로그인</Link>
          <Link to="/signup" className="btn primary">회원가입</Link>
        </div>
      </div>
      <div className="hero">
        <h1>보내기 전에 먼저 지키는 메일 보안</h1>
        <p>민감정보를 전송 직전에 탐지하고 차단합니다.</p>
        <Link to="/signup" className="btn primary">시작하기</Link>
      </div>
      <div className="features">
        {features.map((f) => (
          <div className="card" key={f.title}>
            <b>{f.title}</b>
            <p style={{ color: '#5b6270', margin: '6px 0 0' }}>{f.desc}</p>
          </div>
        ))}
      </div>
    </>
  );
}