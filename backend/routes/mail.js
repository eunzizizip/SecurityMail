const express = require('express');
const supabase = require('../supabase');
const auth = require('../middleware/auth');
const { detect } = require('../detector'); //익스텐션이 꺼져 있어도 서버가 막음 -> 이중 검사 구조
const { saveLog } = require('../logger');

const router = express.Router();
router.use(auth);

router.post('/send', async (req, res) => {
  const { recipient, subject, body } = req.body;

  if (!recipient || !body) {
    return res.status(400).json({ message: '받는 사람과 본문을 입력하세요.' });
  }

   const result = detect(`${subject || ''}\n${body}`);
  if (result.action === 'block') {
    saveLog({
      userId: req.user.id,
      action: 'block',
      findings: result.findings,
      aiUsed: false,
      source: 'server',
    });
    return res.status(403).json({
      message: '민감정보가 포함되어 전송이 차단되었습니다.',
      findings: result.findings,
    });
  }

  const { data: target } = await supabase
    .from('users').select('id').eq('username', recipient).maybeSingle();
  if (!target) return res.status(404).json({ message: '존재하지 않는 받는 사람입니다.' });

  const { error } = await supabase.from('mails').insert({
    sender_id: req.user.id, recipient, subject, body,
  });
  if (error) return res.status(500).json({ message: '전송에 실패했습니다.' });
  res.status(201).json({ message: '전송 완료' });
});

router.get('/inbox', async (req, res) => {
  const { data, error } = await supabase
    .from('mails')
    .select('id, subject, body, is_read, created_at, sender:users!sender_id(username)')
    .eq('recipient', req.user.username)
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ message: '메일을 불러오지 못했습니다.' });
  res.json(data || []);
});

router.get('/sent', async (req, res) => {
  const { data } = await supabase
    .from('mails')
    .select('id, recipient, subject, body, created_at')
    .eq('sender_id', req.user.id)
    .order('created_at', { ascending: false });
  res.json(data || []);
});

router.patch('/:id/read', async (req, res) => {
  const { error } = await supabase
    .from('mails')
    .update({ is_read: true })
    .eq('id', req.params.id)
    .eq('recipient', req.user.username);

  if (error) return res.status(400).json({ message: '처리하지 못했습니다.' });
  res.json({ message: '읽음 처리 완료' });
});

module.exports = router;