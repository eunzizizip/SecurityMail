const { detect } = require('../detector');

const W = [2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4, 5];
const rand = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join('');

function fakeRrn(valid = true) {
  const yy = String(60 + Math.floor(Math.random() * 40));
  const mm = String(1 + Math.floor(Math.random() * 12)).padStart(2, '0');
  const dd = String(1 + Math.floor(Math.random() * 28)).padStart(2, '0');
  const g = 1 + Math.floor(Math.random() * 2);
  const first12 = `${yy}${mm}${dd}${g}${rand(5)}`;
  const sum = first12.split('').reduce((s, d, i) => s + Number(d) * W[i], 0);
  let check = (11 - (sum % 11)) % 10;
  if (!valid) check = (check + 1) % 10;
  const full = first12 + check;
  return `${full.slice(0, 6)}-${full.slice(6)}`;
}

const cases = [
  { name: '유효 주민번호', text: `고객 주민번호는 ${fakeRrn()} 입니다.`, expect: 'block' },
  { name: '주민번호 하이픈 없음', text: `번호 ${fakeRrn().replace('-', '')}`, expect: 'block' },
  { name: '체크섬 불일치 주민번호', text: `번호 ${fakeRrn(false)} 입니다.`, expect: 'warn' },
  { name: '카드번호(테스트용)', text: '카드 4111 1111 1111 1111 로 결제', expect: 'block' },
  { name: '전화번호', text: '연락처는 010-1234-5678 입니다.', expect: 'warn' },
  { name: '금칙어', text: '이 자료는 대외비입니다.', expect: 'allow' },
  { name: '오탐 방지: 주문번호', text: '주문번호 2026100812345 확인 바랍니다.', expect: 'allow' },
  { name: '오탐 방지: 날짜', text: '회의는 2026-10-08 14:00 입니다.', expect: 'allow' },
  { name: '정상 메일', text: '내일 오후 2시 회의 일정 공유드립니다.', expect: 'allow' },
];

let pass = 0;
for (const c of cases) {
  const { action } = detect(c.text);
  const ok = action === c.expect;
  if (ok) pass++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${c.name}  (기대: ${c.expect}, 결과: ${action})`);
}
console.log(`\n${pass}/${cases.length} 통과`);