// 한국어 숫자 읽기: 한자어 수사(일·이·삼), 고유어 수사(하나·둘·셋), 시간·날짜·금액·나이·개수
// 각 함수는 { text: 표기, pron: 발음 변환용 문자열 } 을 돌려준다.
// pron은 ㄴ첨가(십육→십뉵, 열여섯→열려섯)를 미리 반영하고, 수사+단위를 붙여 쓴 형태다.
(function (root) {
  const D = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  const SMALL = ['', '십', '백', '천'];
  const BIG = ['', '만', '억', '조'];

  // 0 ≤ n < 10^16
  function sino(n) {
    n = Math.floor(n);
    if (n === 0) return { text: '영', pron: '영' };
    const groups = [];
    let x = n, gi = 0;
    while (x > 0) { groups.push({ v: x % 10000, gi }); x = Math.floor(x / 10000); gi++; }
    const parts = [];
    for (let k = groups.length - 1; k >= 0; k--) {
      const { v, gi } = groups[k];
      if (!v) continue;
      let s = '';
      const digits = [Math.floor(v / 1000), Math.floor(v / 100) % 10, Math.floor(v / 10) % 10, v % 10];
      digits.forEach((d, i) => {
        if (!d) return;
        const pos = 3 - i;
        if (pos > 0 && d === 1) s += SMALL[pos];          // 십·백·천 (일 생략)
        else s += D[d] + SMALL[pos];
      });
      if (gi === 1 && v === 1) s = '';                     // 만 (일만 → 만)
      parts.push(s + BIG[gi]);
    }
    const text = parts.join(' ');
    // ㄴ첨가: 받침 뒤의 「육」 → 「뉵」 (십육 [심뉵], 백육 [뱅뉵], 만육 [만뉵])
    const pron = text.replace(/ /g, '').replace(/([^\s])육/g, (m, p) => {
      const c = p.charCodeAt(0);
      const hasFinal = c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 !== 0;
      return p + (hasFinal ? '뉵' : '육');
    });
    return { text, pron };
  }

  const ONES = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];
  const ONES_ATTR = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'];
  const TENS = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];

  // 고유어 수사 1~99 (attr: 단위 앞 관형형 한·두·세·네·스무)
  function nativeUnder100(n, attr) {
    const t = Math.floor(n / 10), o = n % 10;
    let tens = TENS[t];
    if (attr && t === 2 && o === 0) tens = '스무';
    const one = (attr ? ONES_ATTR : ONES)[o];
    const text = tens + one;
    let pron = text;
    if (t && (o === 6 || o === 8)) { // 열여섯 [열려섣], 서른여섯 [서른녀섣]
      const last = tens.charCodeAt(tens.length - 1);
      const jong = (last - 0xac00) % 28;
      pron = tens + (jong === 8 ? '려' : '녀') + one.slice(1);
    }
    return { text, pron };
  }
  function native(n, attr) {
    if (n <= 0) return sino(0);
    if (n < 100) return nativeUnder100(n, attr);
    const h = sino(Math.floor(n / 100) * 100), r = n % 100;
    if (!r) return h;
    const t = nativeUnder100(r, attr);
    return { text: h.text + t.text, pron: h.pron + t.pron };
  }

  const MONTHS = ['', '일월', '이월', '삼월', '사월', '오월', '유월', '칠월', '팔월', '구월', '시월', '십일월', '십이월'];

  function join(...xs) { return { text: xs.map(x => x.text).join(' '), pron: xs.map(x => x.pron).join(' ') }; }
  function unit(num, u) { return { text: num.text + ' ' + u, pron: num.pron + u }; }
  const w = s => ({ text: s, pron: s });

  function time(h, m) {
    const ampm = h < 12 ? '오전' : '오후';
    let h12 = h % 12; if (h12 === 0) h12 = 12;
    const parts = [w(ampm), unit(native(h12, true), '시')];
    if (m) parts.push(unit(sino(m), '분'));
    const r = join(...parts);
    if (m === 30) r.alt = join(w(ampm), unit(native(h12, true), '시'), w('반'));
    return r;
  }
  function date(y, mo, d) {
    const parts = [];
    if (y) parts.push(unit(sino(y), '년'));
    if (mo) parts.push(w(MONTHS[mo]));
    if (d) parts.push(unit(sino(d), '일'));
    return join(...parts);
  }
  function price(n) { return unit(sino(n), '원'); }
  function age(n) { return { native: unit(native(n, true), '살'), sino: unit(sino(n), '세') }; }
  function count(n, counter) { return unit(native(n, true), counter || '개'); }

  const api = { sino, native, time, date, price, age, count, MONTHS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KoNum = api;
})(this);
