import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import './Landing.css';
 
const features = [
  {
    title: '전송 직전에 검사해요',
    desc: '보내기를 누르면 본문을 확인하고, 문제가 있으면 전송하지 않아요',
  },
  {
    title: '위험도별로 나눠서 처리해요',
    desc: '주민번호는 차단, 금지어는 경고처럼 정책마다 다르게 설정할 수 있어요',
  },
  {
    title: '차단 기록이 남아요',
    desc: '언제, 어떤 이유로 막혔는지 목록과 통계로 볼 수 있어요',
  },
];
 
export default function Landing() {
  return (
    <div className="landing">
      <header className="landing-topbar">
        <span className="landing-brand">
          <ShieldCheck size={20} />
          Privy
        </span>
        <nav className="landing-nav">
          <Link to="/login">로그인</Link>
          <Link to="/signup" className="landing-btn">회원가입</Link>
        </nav>
      </header>
 
      <section className="landing-hero">
        <div className="landing-hero-text">
          <h1>
            <span className="landing-eyebrow">Oops-free emailing</span>
            아차 하기 전에,<br />
            <span className="landing-hl">메일이 먼저 멈춰요</span>
          </h1>
          <p>
            본문에서 주민등록번호, 카드번호 같은<br />
            개인정보를 찾아 전송 전에 알려드릴게요
          </p>
          <Link to="/signup" className="landing-btn large">시작하기</Link>
        </div>
 
        <div className="landing-mock">
          <div className="mock-head">새 메일</div>
          <div className="mock-row"><b>받는사람</b>privy@company.com</div>
          <div className="mock-row"><b>제목</b>계약 자료 전달드립니다</div>
          <div className="mock-text">
            확인 부탁드립니다.<br />
            홍길동 / <mark>900101-1234567</mark>
          </div>
          <div className="mock-alert">
            <strong>주민등록번호가 포함되어 있어요</strong>
            <span>위험도 높음 · 전송이 차단되었습니다</span>
          </div>
        </div>
      </section>
 
      <section className="landing-features">
        <ul>
          {features.map(({ title, desc }) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{desc}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
 
