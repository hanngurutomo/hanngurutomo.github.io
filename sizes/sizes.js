// 한국↔일본 사이즈 데이터·환산 (근거: handoff/from_gemini/006, from_gpt/001 판정)
// 「사실」= KS·JIS·제조사 공식표, 「目安」= 업계 관행 매핑(브랜드 편차 있음)
(function (root) {
  // ── 브라: 밑가슴 5cm 피치(±2.5), 컵 = 가슴−밑가슴, 2.5cm 피치. 양국 동일, 표기 순서만 반대.
  const CUPS = [['AA', 7.5], ['A', 10], ['B', 12.5], ['C', 15], ['D', 17.5], ['E', 20], ['F', 22.5]];
  const BANDS = [65, 70, 75, 80, 85, 90];

  function braParse(s) {
    s = (s || '').toUpperCase().replace(/[\s　]/g, '').replace(/[０-９Ａ-Ｚ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
    let m = s.match(/^(\d{2,3})(AA|[A-F])$/);
    if (m) return { band: +m[1], cup: m[2], order: 'kr' };
    m = s.match(/^(AA|[A-F])(\d{2,3})$/);
    if (m) return { band: +m[2], cup: m[1], order: 'jp' };
    return null;
  }
  function braFromSize(band, cup) {
    const c = CUPS.find(x => x[0] === cup);
    if (!c || !BANDS.includes(band)) return null;
    const i = CUPS.indexOf(c);
    const sisters = [];
    if (BANDS.includes(band - 5) && CUPS[i + 1]) sisters.push([band - 5, CUPS[i + 1][0]]);
    if (BANDS.includes(band + 5) && CUPS[i - 1]) sisters.push([band + 5, CUPS[i - 1][0]]);
    return {
      kr: band + cup, jp: cup + band,
      under: [band - 2.5, band + 2.5], top: band + c[1],
      sisters: sisters.map(([b, k]) => ({ kr: b + k, jp: k + b })),
    };
  }
  function braFromMeasure(top, under) {
    const band = BANDS.find(b => under >= b - 2.5 && under < b + 2.5);
    if (!band) return { error: 'under' };
    const diff = top - under;
    const c = CUPS.find(([, v]) => diff >= v - 1.25 && diff < v + 1.25);
    if (!c) return { error: diff < CUPS[0][1] - 1.25 ? 'small' : 'big', diff };
    return Object.assign(braFromSize(band, c[0]), { diff });
  }

  // ── 여성 쇼츠: 엉덩이둘레 (한국 비비안 / 일본 와콜 공식표)
  const SHORTS_KR = [['85', 81, 89], ['90', 86, 94], ['95', 91, 99], ['100', 96, 104], ['105', 101, 109]];
  const SHORTS_JP = [['S', 82, 90], ['M', 87, 95], ['L', 92, 100], ['LL', 97, 105], ['3L', 102, 110]];

  // ── 여성복: JIS L 4005:2023 범위표시(신장154〜162), 単数表示 号(신장158) 바스트
  const W_JIS = [['SS', 65, 73, 52, 58, 77, 85], ['S', 72, 80, 58, 64, 82, 90], ['M', 79, 87, 64, 70, 87, 95], ['L', 86, 94, 69, 77, 92, 100], ['LL', 93, 101, 77, 85, 97, 105], ['3L', 100, 108, 85, 93, 102, 110]];
  const W_GOU = [['5号', 77], ['7号', 80], ['9号', 83], ['11号', 86], ['13号', 89], ['15号', 92]];
  // 한국 44〜88 ↔ 일본 (통판 관행 매핑, 目安)
  const W_KR = [['44', '5号', 'S'], ['55', '7号', 'S〜M'], ['66', '9号', 'M'], ['77', '11〜13号', 'L'], ['88', '15号', 'LL']];

  // ── 남성복: KS K 0050 호칭 = 가슴둘레 중심값 / JIS L 4004:2023 チェスト
  const M_JIS = [['SS', 72, 80], ['S', 80, 88], ['M', 88, 96], ['L', 96, 104], ['LL', 104, 112], ['3L', 112, 120]];
  const M_KR = ['85', '90', '95', '100', '105', '110'];

  // ── 남성 속옷: 한국 호칭(관행) ↔ 일본 ウエスト (군제·와콜)
  const MU_KR = [['90', 66, 71, 'S'], ['95', 71, 76, 'S〜M'], ['100', 76, 81, 'M〜L'], ['105', 81, 86, 'L〜LL'], ['110', 86, 91, 'LL']];
  const MU_JP = [['S', 68, 76], ['M', 76, 84], ['L', 84, 94], ['LL', 94, 104]];

  const inRange = (list, v, lo = 1, hi = 2) => list.filter(r => v >= r[lo] && v < r[hi]).map(r => r[0]);
  function chestToJis(v) { return inRange(M_JIS, v); }

  const api = { CUPS, BANDS, braParse, braFromSize, braFromMeasure, SHORTS_KR, SHORTS_JP, W_JIS, W_GOU, W_KR, M_JIS, M_KR, MU_KR, MU_JP, inRange, chestToJis };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Sizes = api;
})(this);
