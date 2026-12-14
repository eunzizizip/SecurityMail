const express = require('express');
const supabase = require('../supabase');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

const router = express.Router();
router.use(auth, admin);

const dayKey = (d) =>
  new Date(d).toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });

router.get('/stats', async (req, res) => {
  const { data, error } = await supabase
    .from('detection_logs')
    .select('id, action, findings, ai_used, source, created_at, user:users!user_id(username)')
    .order('created_at', { ascending: false })
    .limit(1000);

  if (error) {
    console.error('[통계] 조회 실패:', error.message);
    return res.status(500).json({ message: '통계를 불러오지 못했습니다.' });
  }

  const logs = data || [];
  const totals = { total: logs.length, allow: 0, warn: 0, block: 0, ai: 0, serverBlock: 0 };
  const byType = {};
  const byUser = {};
  const byDay = {};

  for (const l of logs) {
    totals[l.action] += 1;
    if (l.ai_used) totals.ai += 1;
    if (l.source === 'server') totals.serverBlock += 1;

    new Set((l.findings || []).map((f) => f.type)).forEach((t) => {
      byType[t] = (byType[t] || 0) + 1;
    });

    const name = l.user?.username || '(알 수 없음)';
    byUser[name] = byUser[name] || { username: name, block: 0, warn: 0, allow: 0 };
    byUser[name][l.action] += 1;

    const k = dayKey(l.created_at);
    byDay[k] = byDay[k] || { count: 0, block: 0 };
    byDay[k].count += 1;
    if (l.action === 'block') byDay[k].block += 1;
  }

  const days = [];
  for (let i = 6; i >= 0; i--) {
    const k = dayKey(Date.now() - i * 86400000);
    days.push({ date: k, count: byDay[k]?.count || 0, block: byDay[k]?.block || 0 });
  }

  res.json({
    sampleSize: logs.length,
    totals,
    byType: Object.entries(byType)
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count),
    byUser: Object.values(byUser).sort((a, b) => b.block + b.warn - (a.block + a.warn)),
    days,
    recent: logs.slice(0, 15).map((l) => ({
      id: l.id,
      username: l.user?.username || '',
      action: l.action,
      labels: (l.findings || []).map((f) => f.label),
      source: l.source,
      ai_used: l.ai_used,
      created_at: l.created_at,
    })),
  });
});

module.exports = router;