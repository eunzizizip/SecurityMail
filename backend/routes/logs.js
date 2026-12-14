const express = require('express');
const supabase = require('../supabase');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/me', async (req, res) => {
  const { data, error } = await supabase
    .from('detection_logs')
    .select('id, action, findings, ai_used, source, created_at')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) return res.status(500).json({ message: '이력을 불러오지 못했습니다.' });
  res.json(data || []);
});

module.exports = router;