const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const supabase = require('../supabase');

const router = express.Router();
const PW_REGEX = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

router.get('/check/:username', async (req, res) => {
  const { data } = await supabase
    .from('users').select('id').eq('username', req.params.username).maybeSingle();
  res.json({ available: !data });
});

router.post('/signup', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !PW_REGEX.test(password || '')) {
    return res.status(400).json({ message: '아이디 또는 비밀번호 형식이 올바르지 않습니다.' });
  }
  const { data: exists } = await supabase
    .from('users').select('id').eq('username', username).maybeSingle();
  if (exists) return res.status(409).json({ message: '이미 사용 중인 아이디입니다.' });

  const password_hash = await bcrypt.hash(password, 10);
  const { error } = await supabase.from('users').insert({ username, password_hash });
  if (error) return res.status(500).json({ message: '회원가입에 실패했습니다.' });
  res.status(201).json({ message: '회원가입 완료' });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const { data: user } = await supabase
    .from('users').select('*').eq('username', username).maybeSingle();

  const ok = user && await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ message: '아이디 또는 비밀번호가 올바르지 않습니다.' });

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '2h' }
  );
  res.json({ token });
});

module.exports = router;