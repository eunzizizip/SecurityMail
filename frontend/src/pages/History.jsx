import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import Layout from '../components/Layout';
import { get } from '../api';
import './History.css';

const ACTION = { block: '차단', warn: '경고', allow: '허용' };
const SOURCE = { extension: '확장 프로그램', server: '서버' };

export default function History() {
  const [logs, setLogs] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    get('/logs/me').then((d) => {
      if (d.message) {
        localStorage.removeItem('token');
        return navigate('/login');
      }
      setLogs(d);
      setLoaded(true);
    });
  }, [navigate]);

  return (
    <Layout>
      <div className="history-head">
        <h2>검사 이력</h2>
        <p>메일 내용은 저장되지 않고, 검사 결과만 기록돼요</p>
      </div>

      <div className="history-list">
        {loaded && logs.length === 0 && (
          <div className="history-empty">
            <ShieldCheck size={28} />
            <p>아직 검사 기록이 없어요</p>
          </div>
        )}

        {logs.map((l) => (
          <div className="history-item" key={l.id}>
            <span className={`history-badge h-${l.action}`}>{ACTION[l.action]}</span>
            <div className="history-main">
              <div className="history-chips">
                {l.findings.length === 0 ? (
                  <span className="history-none">탐지된 항목 없음</span>
                ) : (
                  l.findings.map((f, i) => (
                    <span key={i} className={`history-chip r-${f.risk}`}>{f.label}</span>
                  ))
                )}
              </div>
              <div className="history-meta">
                {new Date(l.created_at).toLocaleString('ko-KR')} · {SOURCE[l.source]}
                {l.ai_used && ' · AI 분석'}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}