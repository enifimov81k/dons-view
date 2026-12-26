// Отдаёт игру из памяти телефона сразу, а свежую версию скачивает в фоне: она откроется в следующий раз
const BOX = 'vzglyad-dona';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(BOX).then((c) => c.addAll(FILES)));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(
    caches.open(BOX).then(async (c) => {
      const kept = await c.match(key);
      const load = fetch(e.request).then((r) => {
        if (r.ok) c.put(key, r.clone());
        return r;
      });
      if (!kept) return load;
      e.waitUntil(load.catch(() => {}));
      return kept;
    }),
  );
});
