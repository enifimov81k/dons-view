// Сначала берёт свежую игру с сайта, а без интернета или при медленной связи открывает сохранённую копию
const BOX = 'vzglyad-dona';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(BOX).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'no-cache' })))));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const page = e.request.mode === 'navigate',
    key = page ? './' : e.request;
  e.respondWith(
    caches.open(BOX).then(async (c) => {
      const kept = await c.match(key);
      const load = fetch(page ? new Request(url.href, { cache: 'no-cache' }) : e.request).then((r) => {
        if (r.ok) c.put(key, r.clone());
        return r;
      });
      if (!kept) return load;
      e.waitUntil(load.catch(() => {}));
      if (!page) return kept;
      const late = new Promise((ok) => setTimeout(() => ok(kept), 6000));
      return Promise.race([load.then((r) => (r.ok ? r : kept)).catch(() => kept), late]);
    }),
  );
});
