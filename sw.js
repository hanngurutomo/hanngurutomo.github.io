// オフライン対応。VERSION と FILES は tools/build.mjs が書き込む。
// 通信できるときは常に最新版、つながらない・遅いとき(3秒)は保存版を出す。外部サイト(広告など)には触れない。
const VERSION = 'ht-43e4a43b48', FILES = ["/404.html","/about/","/age/age.js","/age/","/assets/app.js","/assets/apple-touch-icon.png","/assets/daily.js","/assets/favicon.svg","/assets/icon-192.png","/assets/icon-512.png","/assets/icon-maskable.png","/assets/site.css","/assets/site.js","/hangul-chart/","/hangul-name/convert.js","/hangul-name/","/","/katakana/","/katakana/ko2kana.js","/manifest.webmanifest","/numbers/","/numbers/numbers.js","/privacy/","/sizes/","/sizes/sizes.js","/travel/cards.js","/travel/","/typing/","/typing/typing.js","/uchiwa/","/uchiwa/phrases.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const saved = () => caches.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request);
    net.catch(() => {});
    try {
      const slow = new Promise(r => setTimeout(r, 3000)).then(saved);
      return (await Promise.race([net, slow])) || await net;
    } catch (err) { return (await saved()) || Response.error(); }
  })());
});
