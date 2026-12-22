// 共通ヘルパー: 音声読み上げ・コピー
(function (root) {
  const can = 'speechSynthesis' in root;
  function koVoice() { return speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith('ko')); }
  if (can) speechSynthesis.getVoices();
  function speak(text, rate) {
    if (!can || !text) return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR'; u.rate = rate || 0.85;
    const v = koVoice(); if (v) u.voice = v;
    speechSynthesis.speak(u);
    return true;
  }
  async function copy(text, btn) {
    const old = btn.textContent;
    try { await navigator.clipboard.writeText(text); btn.textContent = 'コピーしました'; }
    catch { btn.textContent = 'コピーできませんでした'; }
    setTimeout(() => { btn.textContent = old; }, 1500);
  }
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  root.Site = { speak, copy, el, canSpeak: can };
})(window);
