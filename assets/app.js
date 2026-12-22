// 全ページ共通: オフライン対応・ホーム画面への追加・広告枠の表示確認
(function () {
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {});
  // 広告枠は掲載を始めるまで非表示。#ads をつけて開くと配置だけ確認できる
  if (location.hash === '#ads') document.querySelectorAll('.ad').forEach(a => { a.hidden = false; a.classList.add('preview'); });
  const box = document.getElementById('install'); if (!box) return;
  const btn = document.getElementById('installBtn'), tip = document.getElementById('installTip');
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) { box.hidden = true; return; }
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (ios) tip.textContent = 'Safariの共有ボタンから「ホーム画面に追加」を選んでください。';
  let ev = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; btn.hidden = false; });
  btn.onclick = async () => { if (!ev) return; ev.prompt(); await ev.userChoice; ev = null; btn.hidden = true; };
  addEventListener('appinstalled', () => { box.hidden = true; });
})();
