import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import Layout from '../components/Layout';
import { get } from '../api';
import './Admin.css';

const TYPE_LABEL = {
  rrn: '주민등록번호',
  card: '카드번호',
  phone: '전화번호',
  keyword: '금칙어',
  ai: 'AI 문맥 분석',
};
const ACTION = { block: '차단', warn: '경고', allow: '허용' };
const SOURCE = { extension: '확장 프로그램', server: '서버' };

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('users');
  const navigate = useNavigate();

  const load = useCallback(() => {
    get('/admin/stats').then((d) => {
      if (d.message) {
        if (d.message.includes('로그인')) {
          localStorage.removeItem('token');
          return navigate('/login');
        }
        return setError(d.message);
      }
      setError('');
      setStats(d);
    });
  }, [navigate]);

  useEffect(() => {
    load();
  }, [load]);

  const head = (
    <div className="adm-head">
      <div>
        <h2>관리자 통계</h2>
        <p>
          {stats ? `최근 ${stats.sampleSize}건 기준 · ` : ''}
          메일 내용은 저장되지 않아요
        </p>
      </div>
      <button type="button" className="adm-refresh" onClick={load}>
        <RefreshCw size={14} /> 새로고침
      </button>
    </div>
  );

  if (error) {
    return (
      <Layout>
        <div className="adm">
          {head}
          <p className="adm-error" role="alert">{error}</p>
        </div>
      </Layout>
    );
  }

  if (!stats) {
    return (
      <Layout>
        <div className="adm">
          {head}
          <div className="adm-empty">불러오는 중...</div>
        </div>
      </Layout>
    );
  }

  const { totals, byType, byUser, days, recent } = stats;
  const maxType = Math.max(1, ...byType.map((t) => t.count));
  const maxDay = Math.max(1, ...days.map((d) => d.count));

  const cards = [
    { key: 'total', label: '전체 검사', value: totals.total, note: `AI 분석 ${totals.ai}건` },
    { key: 'block', label: '차단', value: totals.block, note: `서버 차단 ${totals.serverBlock}건` },
    { key: 'warn', label: '경고', value: totals.warn, note: '' },
    { key: 'allow', label: '허용', value: totals.allow, note: '' },
  ];

  return (
    <Layout>
      <div className="adm">
        {head}

        <div className="adm-cards">
          {cards.map((c) => (
            <div className="adm-card" key={c.key}>
              <div className="adm-label">
                <span className={`adm-dot t-${c.key}`} />
                {c.label}
              </div>
              <div className="adm-value">{c.value}</div>
              <div className="adm-note">{c.note}</div>
            </div>
          ))}
        </div>

        {totals.total === 0 ? (
          <div className="adm-panel">
            <div className="adm-empty">아직 검사 기록이 없어요</div>
          </div>
        ) : (
          <>
            <div className="adm-panels">
              <div className="adm-panel">
                <h3>탐지 유형별</h3>
                {byType.length === 0 ? (
                  <div className="adm-empty">탐지된 항목이 없어요</div>
                ) : (
                  <div className="adm-bars">
                    {byType.map((t) => (
                      <div className="adm-bar" key={t.type}>
                        <span className="adm-bar-name">{TYPE_LABEL[t.type] || t.type}</span>
                        <div className="adm-track">
                          <div className="adm-fill" style={{ width: `${(t.count / maxType) * 100}%` }} />
                        </div>
                        <span className="adm-num">{t.count}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="adm-panel">
                <h3>최근 7일 검사 수</h3>
                <div className="adm-days">
                  {days.map((d, i) => {
                    const today = i === days.length - 1;
                    const cls = d.count === 0 ? 'zero' : today ? 'today' : '';
                    return (
                      <div className="adm-day" key={d.date}>
                        <span className="adm-day-n">{d.count}</span>
                        <div className="adm-day-col">
                          <div
                            className={`adm-day-bar ${cls}`}
                            style={{ height: d.count ? `${(d.count / maxDay) * 100}%` : undefined }}
                          />
                        </div>
                        <span className={`adm-day-label${today ? ' today' : ''}`}>
                          {d.date.slice(5).replace('-', '/')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="adm-panel">
              <div className="adm-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'users'}
                  className={tab === 'users' ? 'on' : ''}
                  onClick={() => setTab('users')}
                >
                  사용자별 현황
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'recent'}
                  className={tab === 'recent' ? 'on' : ''}
                  onClick={() => setTab('recent')}
                >
                  최근 기록
                </button>
              </div>

              {tab === 'users' ? (
                <div className="adm-scroll">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>사용자</th>
                        <th className="num">차단</th>
                        <th className="num">경고</th>
                        <th className="num">허용</th>
                      </tr>
                    </thead>
                    <tbody>
                      {byUser.map((u) => (
                        <tr key={u.username}>
                          <td>{u.username}</td>
                          <td className={`num${u.block ? '' : ' zero'}`}>{u.block}</td>
                          <td className={`num${u.warn ? '' : ' zero'}`}>{u.warn}</td>
                          <td className={`num${u.allow ? '' : ' zero'}`}>{u.allow}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div>
                  {recent.map((r) => (
                    <div className="adm-recent" key={r.id}>
                      <span className={`adm-badge b-${r.action}`}>{ACTION[r.action]}</span>
                      <div className="adm-recent-main">
                        <div className="adm-recent-title">
                          {r.labels.length ? r.labels.join(', ') : '탐지된 항목 없음'}
                        </div>
                        <div className="adm-recent-meta">
                          {r.username} · {new Date(r.created_at).toLocaleString('ko-KR')} · {SOURCE[r.source]}
                          {r.ai_used && ' · AI 분석'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}