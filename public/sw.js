// O Vite preenche a versão e a lista de recursos no build.
const cacheName = 'zero-graus-__BUILD__';
const entry = /* entry */ null;
const assets = [/* bundle */];
assets.push('/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png', '/favicon.ico');

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(['/', ...assets]);
    if (entry && !(await (await cache.match('/')).text()).includes(entry)) {
      // O alojamento mudou de versão durante a instalação. Manter o worker anterior.
      await caches.delete(cacheName);
      throw new Error('Versão do catálogo incompatível');
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith('zero-graus-') && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (assets.includes(url.pathname)) {
    event.respondWith(caches.match(url.pathname, { cacheName }).then(hit => hit || fetch(request)));
    return;
  }
  if (request.mode !== 'navigate' || !['/', '/index.html'].includes(url.pathname)) return;

  // Não bloquear a leitura da página enquanto se guarda a nova cópia.
  const network = fetch(request, { cache: 'no-cache' });
  event.waitUntil(network.then(async response => {
    if (response.status === 200 && !response.redirected && response.headers.get('Content-Type')?.includes('text/html')) {
      const copy = response.clone();
      // Não substituir o HTML offline se a nova versão ainda estiver a instalar.
      if (entry && !(await copy.clone().text()).includes(entry)) return;
      const cache = await caches.open(cacheName);
      await cache.put('/', copy);
    }
  }).catch(() => {}));
  event.respondWith((async () => {
    const response = await network.catch(() => null);
    if (response?.ok) return response;
    return (await caches.match('/', { cacheName })) || response || Response.error();
  })());
});
