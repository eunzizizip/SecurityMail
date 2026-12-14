import { useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import "./Splash.css";

export default function Splash() {
  const navigate = useNavigate();
  const go = () => navigate('/home');

  return (
    <div
      className="splash"
      onClick={go}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && go()}
      role="button"
      tabIndex={0}
    >
      <Shield className="splash-shield" strokeWidth={0.8} />
      <h1 className="splash-title">Privy</h1>
      <p className="splash-hint">화면을 클릭해서 시작하기</p>
    </div>
  );
}