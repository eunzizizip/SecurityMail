const supabase = require('./supabase');

async function saveLog({ userId, action, findings = [], aiUsed = false, source }) {
  try {
    const safe = findings.map((f) => ({
      type: f.type,
      label: f.label,
      risk: f.risk,
      masked: f.masked || '',
    }));
    const { error } = await supabase.from('detection_logs').insert({
      user_id: userId,
      action,
      findings: safe,
      ai_used: aiUsed,
      source,
    });
    if (error) console.error('[로그] 저장 실패:', error.message);
  } catch (e) {
    console.error('[로그] 저장 실패:', e.message);
  }
}

module.exports = { saveLog };