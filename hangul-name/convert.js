// 일본어 가나 → 한글 변환 (국립국어원 「일본어 표기법」 기준 + 흔한 표기 변형)
// 규칙 요약: 어두의 カ·タ·チャ행은 예사소리(가·다·자), 어중·어말은 거센소리(카·타·차).
// ッ → 받침 ㅅ, ン → 받침 ㄴ, 장음은 표기하지 않는다(ー, オ단·ウ단 뒤의 ウ, オ단 뒤의 オ).
(function (root) {
  // [어두, 어중] — 하나만 있으면 같다
  const T = {
    'あ':['아'],'い':['이'],'う':['우'],'え':['에'],'お':['오'],
    'か':['가','카'],'き':['기','키'],'く':['구','쿠'],'け':['게','케'],'こ':['고','코'],
    'さ':['사'],'し':['시'],'す':['스'],'せ':['세'],'そ':['소'],
    'た':['다','타'],'ち':['지','치'],'つ':['쓰'],'て':['데','테'],'と':['도','토'],
    'な':['나'],'に':['니'],'ぬ':['누'],'ね':['네'],'の':['노'],
    'は':['하'],'ひ':['히'],'ふ':['후'],'へ':['헤'],'ほ':['호'],
    'ま':['마'],'み':['미'],'む':['무'],'め':['메'],'も':['모'],
    'や':['야'],'ゆ':['유'],'よ':['요'],
    'ら':['라'],'り':['리'],'る':['루'],'れ':['레'],'ろ':['로'],
    'わ':['와'],'ゐ':['이'],'ゑ':['에'],'を':['오'],
    'が':['가'],'ぎ':['기'],'ぐ':['구'],'げ':['게'],'ご':['고'],
    'ざ':['자'],'じ':['지'],'ず':['즈'],'ぜ':['제'],'ぞ':['조'],
    'だ':['다'],'ぢ':['지'],'づ':['즈'],'で':['데'],'ど':['도'],
    'ば':['바'],'び':['비'],'ぶ':['부'],'べ':['베'],'ぼ':['보'],
    'ぱ':['파'],'ぴ':['피'],'ぷ':['푸'],'ぺ':['페'],'ぽ':['포'],
    'ゔ':['부'],
    'きゃ':['갸','캬'],'きゅ':['규','큐'],'きょ':['교','쿄'],
    'しゃ':['샤'],'しゅ':['슈'],'しょ':['쇼'],'しぇ':['셰'],
    'ちゃ':['자','차'],'ちゅ':['주','추'],'ちょ':['조','초'],'ちぇ':['제','체'],
    'にゃ':['냐'],'にゅ':['뉴'],'にょ':['뇨'],
    'ひゃ':['햐'],'ひゅ':['휴'],'ひょ':['효'],
    'みゃ':['먀'],'みゅ':['뮤'],'みょ':['묘'],
    'りゃ':['랴'],'りゅ':['류'],'りょ':['료'],
    'ぎゃ':['갸'],'ぎゅ':['규'],'ぎょ':['교'],
    'じゃ':['자'],'じゅ':['주'],'じょ':['조'],'じぇ':['제'],
    'ぢゃ':['자'],'ぢゅ':['주'],'ぢょ':['조'],
    'びゃ':['뱌'],'びゅ':['뷰'],'びょ':['뵤'],
    'ぴゃ':['퍄'],'ぴゅ':['퓨'],'ぴょ':['표'],
    'ふぁ':['파'],'ふぃ':['피'],'ふぇ':['페'],'ふぉ':['포'],
    'てぃ':['티'],'でぃ':['디'],'とぅ':['투'],'どぅ':['두'],
    'うぃ':['위'],'うぇ':['웨'],'うぉ':['워'],
    'ゔぁ':['바'],'ゔぃ':['비'],'ゔぇ':['베'],'ゔぉ':['보'],
    'つぁ':['차'],
    'ぁ':['아'],'ぃ':['이'],'ぅ':['우'],'ぇ':['에'],'ぉ':['오'],
    'ゃ':['야'],'ゅ':['유'],'ょ':['요'],
  };
  // 각 가나의 모음 (장음 판정용)
  const VOWEL = {};
  'あかさたなはまやらわがざだばぱ'.split('').forEach(c => VOWEL[c] = 'a');
  'いきしちにひみりぎじぢびぴ'.split('').forEach(c => VOWEL[c] = 'i');
  'うくすつぬふむゆるぐずづぶぷゔ'.split('').forEach(c => VOWEL[c] = 'u');
  'えけせてねへめれげぜでべぺ'.split('').forEach(c => VOWEL[c] = 'e');
  'おこそとのほもよろをごぞどぼぽ'.split('').forEach(c => VOWEL[c] = 'o');

  function toHira(s) {
    return s.replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
  }
  function addFinal(syl, idx) { // idx: 4=ㄴ, 19=ㅅ
    const code = syl.charCodeAt(0) - 0xac00;
    if (code < 0 || code > 11171 || code % 28 !== 0) return null;
    return String.fromCharCode(syl.charCodeAt(0) + idx);
  }
  function vowelOf(unit) { return VOWEL[unit[unit.length - 1] === 'ゃ' ? 'や' : unit[unit.length - 1] === 'ゅ' ? 'ゆ' : unit[unit.length - 1] === 'ょ' ? 'よ' : unit[0]] || (unit.length > 1 ? VOWEL[unit[1]] : null); }

  // 한 단어 변환. opts.style: 'official' | 'common'
  function convertWord(word, style) {
    const s = toHira(word);
    const out = []; // 한글 음절 배열
    let prevVowel = null;
    let pendingTsu = false;
    let i = 0;
    let errors = [];
    while (i < s.length) {
      const c = s[i];
      if (c === 'ー') { if (out.length) out[out.length - 1].src += c; i++; continue; }
      if (c === 'っ') { pendingTsu = true; i++; continue; }
      if (c === 'ん') {
        const last = out[out.length - 1];
        const f = last && addFinal(last.text, 4);
        if (f) { last.text = f; last.src += c; } else out.push({ text: '은', src: c });
        prevVowel = null; i++; continue;
      }
      // 장음 생략 (공식): オ단+う/お, ウ단+う
      if (style === 'official' && prevVowel && ((c === 'う' && (prevVowel === 'o' || prevVowel === 'u')) || (c === 'お' && prevVowel === 'o'))) {
        out[out.length - 1].src += c; i++; continue;
      }
      let unit = null;
      if (i + 1 < s.length && T[s.substr(i, 2)]) unit = s.substr(i, 2);
      else if (T[c]) unit = c;
      if (!unit) { errors.push(c); i++; continue; }
      if (pendingTsu) {
        const last = out[out.length - 1];
        const f = last && addFinal(last.text, 19);
        if (f) { last.text = f; last.src += 'っ'; }
        pendingTsu = false;
      }
      const forms = T[unit];
      let text;
      if (style === 'common') text = forms[forms.length - 1]; // 어두도 거센소리
      else text = out.length === 0 ? forms[0] : forms[forms.length - 1];
      out.push({ text, src: unit });
      prevVowel = vowelOf(unit);
      i += unit.length;
    }
    return { hangul: out.map(o => o.text).join(''), parts: out, errors };
  }

  function convert(input, style) {
    style = style || 'official';
    const words = input.trim().split(/[\s\u3000・]+/).filter(Boolean);
    const res = words.map(w => convertWord(w, style));
    return {
      hangul: res.map(r => r.hangul).join(' '),
      words: res,
      errors: [].concat(...res.map(r => r.errors)),
    };
  }

  const api = { convert, toHira };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KanaHangul = api;
})(this);
