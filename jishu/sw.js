// 自主学習ノートのサービスワーカー（jishu フォルダの中だけ）
// ページは毎回サーバーに新しい版がないか確かめてから出す。つながらないときだけ前回の内容を出す。
// Apps Script など、ほかのサイトへの通信には手を出さない。
const CACHE = 'jishu-v1';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', ev => {
  ev.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('jishu-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  ev.respondWith((async () => {
    try {
      const res = req.mode === 'navigate'
        ? await fetch(req.url, {cache: 'no-cache', credentials: 'same-origin'})
        : await fetch(req);
      if (res.ok && !new URL(req.url).searchParams.has('check')) {
        const copy = res.clone();
        ev.waitUntil(caches.open(CACHE).then(c => c.put(req, copy)));
      }
      return res;
    } catch (e) {
      const hit = await caches.match(req, {ignoreSearch: true});
      if (hit) return hit;
      throw e;
    }
  })());
});
