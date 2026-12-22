// 韓国の年齢: 満年齢(만 나이) / 数え年(세는 나이) / 年年齢(연 나이) / 干支(띠)
(function (root) {
  const TTI = [['쥐','ねずみ'],['소','うし'],['호랑이','とら'],['토끼','うさぎ'],['용','たつ'],['뱀','へび'],['말','うま'],['양','ひつじ'],['원숭이','さる'],['닭','とり'],['개','いぬ'],['돼지','ぶた（日本では「いのしし」）']];
  function calc(b, t) { // b,t = {y,m,d}
    const before = t.m < b.m || (t.m === b.m && t.d < b.d);
    const [ko, ja] = TTI[((b.y - 4) % 12 + 12) % 12];
    return { man: t.y - b.y - (before ? 1 : 0), count: t.y - b.y + 1, year: t.y - b.y, tti: { ko: ko + '띠', ja } };
  }
  // 呼び方: 自分(me)から見た相手。diff = 相手の生年 - 自分の生年
  function call(me, other, diff) {
    if (diff === 0) return { ko: '친구', ja: '同い年。親しくなると名前で呼び合い、タメ口で話すことが多いです。' };
    if (diff > 0) return { ko: other === 'f' ? '여동생' : '남동생', ja: '年下。「동생（年下のきょうだい・後輩）」にあたり、呼ぶときは名前で呼びます。' };
    const w = me === 'f' ? (other === 'f' ? '언니' : '오빠') : (other === 'f' ? '누나' : '형');
    return { ko: w, ja: '年上。親しい間柄では「' + w + '」と呼びます。初対面や仕事の場では「名前＋씨」や役職名を使います。' };
  }
  const api = { calc, call };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KoAge = api;
})(this);
