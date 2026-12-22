// 한국어 → 실제 발음(표준발음 단순화) → 가타카나
// 적용 규칙: 연음화, ㅎ 탈락, 격음화, 구개음화, 받침 대표음, 비음화, 유음화, 경음화
// 사이시옷·ㄴ첨가·한자어 경음화는 규칙으로 정할 수 없어 EXC(자주 쓰는 말)만 처리한다. 어절 경계의 연음, ㅎ 약화(구어)는 미적용
(function (root) {
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'.split('');
  const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'.split('');
  const JONG = ['', 'ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  const SPLIT = { 'ㄳ':['ㄱ','ㅅ'],'ㄵ':['ㄴ','ㅈ'],'ㄶ':['ㄴ','ㅎ'],'ㄺ':['ㄹ','ㄱ'],'ㄻ':['ㄹ','ㅁ'],'ㄼ':['ㄹ','ㅂ'],'ㄽ':['ㄹ','ㅅ'],'ㄾ':['ㄹ','ㅌ'],'ㄿ':['ㄹ','ㅍ'],'ㅀ':['ㄹ','ㅎ'],'ㅄ':['ㅂ','ㅅ'] };
  const REP = { 'ㄱ':'ㄱ','ㄲ':'ㄱ','ㅋ':'ㄱ','ㄳ':'ㄱ','ㄺ':'ㄱ',
    'ㄷ':'ㄷ','ㅅ':'ㄷ','ㅆ':'ㄷ','ㅈ':'ㄷ','ㅊ':'ㄷ','ㅌ':'ㄷ','ㅎ':'ㄷ',
    'ㅂ':'ㅂ','ㅍ':'ㅂ','ㄿ':'ㅂ','ㅄ':'ㅂ',
    'ㄼ':'ㄹ','ㄽ':'ㄹ','ㄾ':'ㄹ','ㅀ':'ㄹ','ㄵ':'ㄴ','ㄶ':'ㄴ','ㄻ':'ㅁ',
    'ㄴ':'ㄴ','ㄹ':'ㄹ','ㅁ':'ㅁ','ㅇ':'ㅇ','':'' };
  const TENSE = { 'ㄱ':'ㄲ','ㄷ':'ㄸ','ㅂ':'ㅃ','ㅅ':'ㅆ','ㅈ':'ㅉ' };
  const NASAL = { 'ㄱ':'ㅇ','ㄷ':'ㄴ','ㅂ':'ㅁ' };

  function isHangul(ch) { const c = ch.charCodeAt(0); return c >= 0xac00 && c <= 0xd7a3; }
  function decompose(ch) {
    const c = ch.charCodeAt(0) - 0xac00;
    return { cho: CHO[Math.floor(c / 588)], jung: JUNG[Math.floor((c % 588) / 28)], jong: JONG[c % 28] };
  }
  function compose(s) {
    return String.fromCharCode(0xac00 + CHO.indexOf(s.cho) * 588 + JUNG.indexOf(s.jung) * 28 + JONG.indexOf(s.jong));
  }

  // 규칙으로 예측할 수 없는 말. 글자 수가 같은 「소리 나는 표기」로 바꾼 뒤 일반 규칙을 적용한다
  const EXC = { '여권':'여꿘','인기':'인끼','조건':'조껀','사건':'사껀','한자':'한짜','문자':'문짜','글자':'글짜','비빔밥':'비빔빱','아침밥':'아침빱',
    '일주일':'일쭈일','일주년':'일쭈년','일정':'일쩡','결정':'결쩡','열정':'열쩡','발전':'발쩐','출장':'출짱','활동':'활똥','갈등':'갈뜽','철도':'철또','실수':'실쑤','출신':'출씬','결승':'결씅',
    '물고기':'물꼬기','눈사람':'눈싸람','손바닥':'손빠닥','길거리':'길꺼리','술집':'술찝','빵집':'빵찝','손수건':'손쑤건','산길':'산낄',
    '꽃잎':'꼰닙','깻잎':'깬닙','나뭇잎':'나문닙','한여름':'한녀름','담요':'담뇨','식용유':'시굥뉴','색연필':'생년필','서른여섯':'서른녀섯','의견란':'의견난','생산량':'생산냥' };
  const EXC_KEYS = Object.keys(EXC).sort((a, b) => b.length - a.length);
  function exceptions(word) {
    let w = word; const at = [];
    const put = (i, t, rule) => { w = w.slice(0, i) + t + w.slice(i + t.length); at.push({ rule, i }); };
    for (const k of EXC_KEYS) {
      let i = -1; while ((i = w.indexOf(k, i + 1)) >= 0) {
        if (k === '한자' && w[i + 2] === '리') continue; // 한자리
        const t = EXC[k]; let d = 0; while (k[d] === t[d]) d++;
        put(i, t, /^(꽃잎|깻잎|나뭇잎|한여름|담요|식용유|색연필|서른여섯|의견란|생산량)$/.test(k) ? (/[란량]$/.test(k) ? 'nasal' : 'ninsert') : 'tense');
        at[at.length - 1].i = i + Math.max(0, d - 1);
      }
    }
    const jong = ch => (ch.charCodeAt(0) - 0xac00) % 28;
    // 약속·의지의 「-ㄹ게(요)」 → [ㄹ께]. 형용사+게(달게, 길게, 멀게, 힘들게 등)는 제외
    const g = w.match(/^(.*)게(요)?$/);
    if (g && g[1] && jong(g[1].slice(-1)) === 8 && !/(달|길|멀|글|늘|힘들|잘|질)$/.test(g[1])) put(g[1].length, '께', 'tense'), at[at.length - 1].i = g[1].length - 1;
    // 역 이름: 서울역 [서울력], 강남역 [강남녁]
    const y = w.match(/^(.{2,})역(이|은|을|에|에서|도|까지|앞|입구|으로|이에요)?$/);
    if (y && jong(y[1].slice(-1)) && !/[통번면홍]$/.test(y[1])) put(y[1].length, jong(y[1].slice(-1)) === 8 ? '력' : '녁', 'ninsert'), at[at.length - 1].i = y[1].length - 1;
    return { w, at };
  }

  // 한 어절(공백 없는 한글 연속)에 발음 규칙 적용
  function pronounceWord(word) {
    const ex = exceptions(word);
    const s = [...ex.w].map(decompose);
    const events = ex.at.slice();
    const log = (rule, i) => events.push({ rule, i });
    for (let i = 0; i < s.length; i++) {
      const a = s[i], b = s[i + 1];
      if (!b) { // 어말: 대표음만
        const r = REP[a.jong];
        if (r !== a.jong) { a.jong = r; log('final', i); }
        break;
      }
      let F = a.jong;
      if (!F) continue;
      // 1) 다음 음절이 모음(ㅇ)으로 시작
      if (b.cho === 'ㅇ' && F !== 'ㅇ') {
        if (b.jung === 'ㅣ' && (F === 'ㄷ' || F === 'ㅌ' || F === 'ㄾ')) {
          b.cho = F === 'ㄷ' ? 'ㅈ' : 'ㅊ'; a.jong = F === 'ㄾ' ? 'ㄹ' : ''; log('palatal', i); continue;
        }
        if (F === 'ㅎ') { a.jong = ''; log('hdrop', i); continue; }
        if (F === 'ㄶ' || F === 'ㅀ') { a.jong = ''; b.cho = F === 'ㄶ' ? 'ㄴ' : 'ㄹ'; log('hdrop', i); continue; }
        if (SPLIT[F]) { a.jong = SPLIT[F][0]; b.cho = SPLIT[F][1] === 'ㅅ' ? 'ㅆ' : SPLIT[F][1]; log('liaison', i); continue; }
        a.jong = ''; b.cho = F; log('liaison', i); continue;
      }
      // 2) 받침 + ㅎ → 격음화
      if (b.cho === 'ㅎ') {
        if (F === 'ㄷ' && b.jung === 'ㅣ') { a.jong = ''; b.cho = 'ㅊ'; log('palatal', i); continue; }
        const map = { 'ㄱ':['','ㅋ'],'ㄲ':['','ㅋ'],'ㄺ':['ㄹ','ㅋ'],'ㄷ':['','ㅌ'],'ㅅ':['','ㅌ'],'ㅆ':['','ㅌ'],'ㅌ':['','ㅌ'],'ㅈ':['','ㅊ'],'ㅊ':['','ㅊ'],'ㄵ':['ㄴ','ㅊ'],'ㅂ':['','ㅍ'],'ㅍ':['','ㅍ'],'ㄼ':['ㄹ','ㅍ'] };
        if (map[F]) { a.jong = map[F][0]; b.cho = map[F][1]; log('aspirate', i); continue; }
      }
      // 3) ㅎ 받침 + 자음
      if (F === 'ㅎ' || F === 'ㄶ' || F === 'ㅀ') {
        const keep = F === 'ㅎ' ? '' : F === 'ㄶ' ? 'ㄴ' : 'ㄹ';
        const asp = { 'ㄱ':'ㅋ','ㄷ':'ㅌ','ㅈ':'ㅊ' };
        if (asp[b.cho]) { a.jong = keep; b.cho = asp[b.cho]; log('aspirate', i); F = a.jong; }
        else if (b.cho === 'ㅅ') { a.jong = keep; b.cho = 'ㅆ'; log('tense', i); F = a.jong; }
        else if (b.cho === 'ㄴ') { a.jong = F === 'ㅀ' ? 'ㄹ' : 'ㄴ'; log('nasal', i); F = a.jong; }
      }
      // 3.5) 겹받침 + 자음: 읽고 [일꼬], 넓다 [널따], 젊다 [점따], 앉다 [안따], 밟다 [밥따]
      if (F === 'ㄼ' && compose(a) === '밟') { a.jong = 'ㅂ'; F = 'ㅂ'; }
      else if (F === 'ㄺ' && b.cho === 'ㄱ') { a.jong = 'ㄹ'; b.cho = 'ㄲ'; log('tense', i); continue; }
      else if ((F === 'ㄼ' || F === 'ㄾ' || F === 'ㄻ' || F === 'ㄵ') && TENSE[b.cho]) {
        a.jong = REP[F]; b.cho = TENSE[b.cho]; log('tense', i); continue;
      }
      // 4) 대표음
      const r = REP[F];
      if (r !== F) { a.jong = r; log('final', i); }
      F = a.jong;
      // 5) 비음화·유음화·경음화
      if (NASAL[F] && (b.cho === 'ㄴ' || b.cho === 'ㅁ')) { a.jong = NASAL[F]; log('nasal', i); }
      else if (NASAL[F] && b.cho === 'ㄹ') { b.cho = 'ㄴ'; a.jong = NASAL[F]; log('nasal', i); }
      else if ((F === 'ㅁ' || F === 'ㅇ') && b.cho === 'ㄹ') { b.cho = 'ㄴ'; log('nasal', i); }
      else if (F === 'ㄴ' && b.cho === 'ㄹ') { a.jong = 'ㄹ'; log('liquid', i); }
      else if (F === 'ㄹ' && b.cho === 'ㄴ') { b.cho = 'ㄹ'; log('liquid', i); }
      else if (NASAL[F] && TENSE[b.cho]) { b.cho = TENSE[b.cho]; log('tense', i); }
    }
    return { syl: s, events };
  }

  // ── 가타카나 변환 ──
  const ROW = {
    '':['ア','イ','ウ','エ','オ'], k:['カ','キ','ク','ケ','コ'], g:['ガ','ギ','グ','ゲ','ゴ'],
    s:['サ','シ','ス','セ','ソ'], j:['ジャ','ジ','ジュ','ジェ','ジョ'], ch:['チャ','チ','チュ','チェ','チョ'],
    t:['タ','ティ','トゥ','テ','ト'], d:['ダ','ディ','ドゥ','デ','ド'], n:['ナ','ニ','ヌ','ネ','ノ'],
    h:['ハ','ヒ','フ','ヘ','ホ'], b:['バ','ビ','ブ','ベ','ボ'], p:['パ','ピ','プ','ペ','ポ'],
    m:['マ','ミ','ム','メ','モ'], r:['ラ','リ','ル','レ','ロ'],
  };
  const V5 = { a:0, i:1, u:2, e:3, o:4 };
  const VOW = { 'ㅏ':'a','ㅐ':'e','ㅑ':'ya','ㅒ':'ye','ㅓ':'o','ㅔ':'e','ㅕ':'yo','ㅖ':'ye','ㅗ':'o','ㅘ':'wa','ㅙ':'we','ㅚ':'we','ㅛ':'yo','ㅜ':'u','ㅝ':'wo','ㅞ':'we','ㅟ':'wi','ㅠ':'yu','ㅡ':'eu','ㅢ':'ui','ㅣ':'i' };
  const SMALL = { a:'ァ', i:'ィ', e:'ェ', o:'ォ', ya:'ャ', yu:'ュ', yo:'ョ' };

  function consKey(cho, first) {
    switch (cho) {
      case 'ㄱ': return first ? 'k' : 'g';
      case 'ㄷ': return first ? 't' : 'd';
      case 'ㅂ': return first ? 'p' : 'b';
      case 'ㅈ': return first ? 'ch' : 'j';
      case 'ㄲ': case 'ㅋ': return 'k';
      case 'ㄸ': case 'ㅌ': return 't';
      case 'ㅃ': case 'ㅍ': return 'p';
      case 'ㅉ': case 'ㅊ': return 'ch';
      case 'ㅅ': case 'ㅆ': return 's';
      case 'ㅎ': return 'h'; case 'ㄴ': return 'n'; case 'ㅁ': return 'm'; case 'ㄹ': return 'r';
      default: return '';
    }
  }
  function syllableKana(c, v, first) {
    const R = ROW[c];
    if (V5[v] !== undefined) return R[V5[v]];
    if (v === 'eu') return c === 'j' ? 'ズ' : R[2];
    if (v === 'ui') return c ? R[1] : (first ? 'ウィ' : 'イ');
    if (v[0] === 'y') {
      if (c === '') return { ya:'ヤ', yu:'ユ', yo:'ヨ', ye:'イェ' }[v];
      if (v === 'ye') return R[3];
      if (c === 'j' || c === 'ch') return R[V5[v[1]]];
      if (c === 's') return { ya:'シャ', yu:'シュ', yo:'ショ' }[v];
      if (c === 't') return { ya:'ティャ', yu:'テュ', yo:'ティョ' }[v];
      if (c === 'd') return { ya:'ディャ', yu:'デュ', yo:'ディョ' }[v];
      return R[1] + SMALL[v];
    }
    // w-
    if (c === '') return { wa:'ワ', wi:'ウィ', we:'ウェ', wo:'ウォ' }[v];
    if (c === 'h') return { wa:'ファ', wi:'フィ', we:'フェ', wo:'フォ' }[v];
    const u = c === 'j' ? 'ジュ' : c === 'ch' ? 'チュ' : R[2];
    return u + SMALL[v[1]];
  }
  const TENSE_SET = new Set(['ㄲ','ㄸ','ㅃ','ㅆ','ㅉ']);
  function finalKana(jong, nextCho, small) {
    const nk = nextCho ? consKey(nextCho, false) : null;
    switch (jong) {
      case 'ㄱ': return nk === 'k' || nk === 'g' ? 'ッ' : (small ? 'ㇰ' : 'ク');
      case 'ㄷ': return 'ッ';
      case 'ㅂ': return nk === 'p' || nk === 'b' ? 'ッ' : (small ? 'ㇷ゚' : 'プ');
      case 'ㄴ': case 'ㅇ': return 'ン';
      case 'ㅁ': return small ? 'ㇺ' : 'ム';
      case 'ㄹ': return small ? 'ㇽ' : 'ル';
      default: return '';
    }
  }

  const RULE_NAMES = {
    liaison: '連音化', hdrop: 'ㅎの脱落', aspirate: '激音化', palatal: '口蓋音化',
    final: 'パッチムの代表音', nasal: '鼻音化', liquid: '流音化', tense: '濃音化', ninsert: 'ㄴの添加',
  };

  function convert(text, opts) {
    opts = opts || {};
    const tokens = text.match(/[\uac00-\ud7a3]+|[^\uac00-\ud7a3]+/g) || [];
    let kana = '', pron = '', prevSyl = null, gap = '';
    const units = [], rules = [];
    for (const tk of tokens) {
      if (!isHangul(tk[0])) { gap = tk; kana += tk; pron += tk; units.push({ raw: tk, pron: tk, kana: tk, plain: true }); continue; }
      const { syl, events } = pronounceWord(tk);
      const orig = [...tk];
      // 補助用言「주세요・줘」は前の語と続けて発音するので、有声音のあとでは濁る（해 주세요 → ヘ ジュセヨ）
      const cont = gap === ' ' && prevSyl && ['', 'ㄴ', 'ㄹ', 'ㅁ', 'ㅇ'].includes(prevSyl.jong) && /^(주세요|줘|줘서|줄래)/.test(tk);
      prevSyl = syl[syl.length - 1];
      syl.forEach((s, i) => {
        const first = i === 0 && !cont;
        const prev = syl[i - 1];
        let k = '';
        if (i > 0 && TENSE_SET.has(s.cho) && prev && !prev.jong) k += 'ッ';
        k += syllableKana(consKey(s.cho, first), VOW[s.jung], first);
        k += finalKana(s.jong, syl[i + 1] && syl[i + 1].cho, opts.small);
        const p = compose(s);
        units.push({ raw: orig[i], pron: p, kana: k, changed: p !== orig[i] });
        kana += k; pron += p;
      });
      const pr = syl.map(compose);
      events.forEach(e => {
        rules.push({ rule: e.rule, name: RULE_NAMES[e.rule], before: orig.slice(e.i, e.i + 2).join(''), after: pr.slice(e.i, e.i + 2).join('') });
      });
    }
    return { kana, pron, units, rules };
  }

  const api = { convert, pronounceWord, RULE_NAMES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Ko2Kana = api;
})(this);
