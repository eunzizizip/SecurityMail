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

console.log('유효한 주민번호 (차단되어야 함):', fakeRrn(true));
console.log('체크섬 틀린 주민번호 (경고):', fakeRrn(false));