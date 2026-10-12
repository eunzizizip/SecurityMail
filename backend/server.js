require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const mailRoutes = require('./routes/mail');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.use((req, res, next) => {
  console.log(`[요청] ${req.method} ${req.url}`);
  next();
});

app.get('/', (req, res) => {
  res.send('메일 보안 검열 백엔드 서버가 정상 작동 중입니다.');
});

app.use('/api/auth', authRoutes);
app.use('/api/mail', mailRoutes);

app.post('/api/check-mail', (req, res) => {
  const { subject, body } = req.body;
  const hasSensitiveInfo = (body || '').includes('주민');
  res.json({
    safe: !hasSensitiveInfo,
    message: hasSensitiveInfo ? '민감정보가 포함되어 있습니다.' : '안전한 메일입니다.',
  });
});

app.listen(PORT, () => {
  console.log(`server on http://localhost:${PORT}`);
});