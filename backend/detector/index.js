const RRN_WEIGHTS = [2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4, 5];
const KEYWORDS = ['대외비', '기밀', '극비', '내부자료', 'confidential'];

const RRN_RE = /(?<!\d)(\d{2})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])[-\s]?([1-4]\d{6})(?!\d)/g;
const PHONE_RE = /(?<!\d)01[016789][-\s]?\d{3,4}[-\s]?\d{4}(?!\d)/g;
const CARD_RE = /(?<!\d)(?:\d[-\s]?){13,16}(?!\d)/g;

function rrnChecksumOk(digits) {
  const sum = digits
    .slice(0, 12)
    .split('')
    .reduce((s, d, i) => s + Number(d) * RRN_WEIGHTS[i], 0);
  return (11 - (sum % 11)) % 10 === Number(digits[12]);
}

function luhnOk(digits) {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let n = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

function maskKeep(value, keep) {
  return value.replace(/\d/g, (c, i, s) => (i < keep ? c : '*'));
}

function detect(text) {
  const source = (text || '').normalize('NFKC').replace(/[\u200B-\u200D\uFEFF]/g, '');
  const findings = [];
  const rrnRanges = [];

  for (const m of source.matchAll(RRN_RE)) {
    const digits = m[0].replace(/\D/g, '');
    rrnRanges.push([m.index, m.index + m[0].length]);
    const ok = rrnChecksumOk(digits);
    findings.push({
      type: 'rrn',
      label: ok ? '주민등록번호' : '주민등록번호 형식 (체크섬 불일치)',
      risk: ok ? 'high' : 'medium',
      masked: maskKeep(digits, 6),
    });
  }

  for (const m of source.matchAll(CARD_RE)) {
    const start = m.index;
    const end = start + m[0].length;
    if (rrnRanges.some(([s, e]) => start < e && end > s)) continue;
    const digits = m[0].replace(/\D/g, '');
    if (digits.length >= 13 && digits.length <= 16 && luhnOk(digits)) {
      findings.push({
        type: 'card',
        label: '카드번호',
        risk: 'high',
        masked: digits.slice(0, 4) + '*'.repeat(digits.length - 8) + digits.slice(-4),
      });
    }
  }

  for (const m of source.matchAll(PHONE_RE)) {
    const digits = m[0].replace(/\D/g, '');
    findings.push({
      type: 'phone',
      label: '전화번호',
      risk: 'medium',
      masked: digits.slice(0, 3) + '-****-' + digits.slice(-4),
    });
  }

  const lower = source.toLowerCase();
  for (const k of KEYWORDS) {
    if (lower.includes(k.toLowerCase())) {
      findings.push({ type: 'keyword', label: `금칙어(${k})`, risk: 'low', masked: k });
    }
  }

  const risks = findings.map((f) => f.risk);
  let action = 'allow';
  if (risks.includes('high')) action = 'block';
  else if (risks.includes('medium')) action = 'warn';

  return { action, findings };
}

module.exports = { detect };