require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const mailRoutes = require('./routes/mail');
const authMiddleware = require('./middleware/auth');
const { detect } = require('./detector');
const { analyzeWithAI } = require('./detector/ai');
const { saveLog } = require('./logger');
const logRoutes = require('./routes/logs');
const adminRoutes = require('./routes/admin');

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
app.use('/api/logs', logRoutes);
app.use('/api/admin', adminRoutes);

app.post('/api/check-mail', authMiddleware, async (req, res) => {
  const { subject, body } = req.body;
  const result = detect(`${subject || ''}\n${body || ''}`);
  let aiUsed = false;

  if (result.action !== 'block') {
    const ai = await analyzeWithAI(subject, body);
    aiUsed = ai !== null;
    if (ai?.risky) {
      result.findings.push({
        type: 'ai',
        label: '문맥 분석: 기밀 가능성',
        risk: 'medium',
        masked: '',
        detail: `${ai.reason} ${ai.suggestion}`.trim(),
      });
      result.action = 'warn';
    }
  }

  saveLog({
    userId: req.user.id,
    action: result.action,
    findings: result.findings,
    aiUsed,
    source: 'extension',
  });

  res.json(result);
});

app.listen(PORT, () => {
  console.log(`server on http://localhost:${PORT}`);
});