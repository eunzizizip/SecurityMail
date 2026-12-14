import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export default function AuthLayout({ title, sub, children }) {
  return (
    <div className="auth-wrap">
      <Link to="/home" className="brand">
        <span className="brand-icon"><ShieldCheck size={18} /></span>
        Privy
      </Link>
      <div className="card auth-card">
        <h2>{title}</h2>
        <p className="auth-sub">{sub}</p>
        {children}
      </div>
    </div>
  );
}