// O Vite preenche a versão e a lista de recursos no build.
const cacheName = 'zero-graus-__BUILD__';
const publications = /* publications */ null;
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

// Nunca usar os dados de outra escola nem do catálogo geral para um link.
function escola(slug) {
  return /^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$/.test(slug) &&
    !['admin', 'api', 'index', 'assets', 'prever'].includes(slug);
}

async function publicada(slug) {
  return caches.match(`/escolas/${slug}.json`, { cacheName: publications });
}

async function abrirEscola(request, slug) {
  // A aplicação usa location.pathname para consultar exclusivamente este slug.
  // Recriar a resposta sem o URL e sem os cabeçalhos de compressão da raiz.
  try {
    if (await publicada(slug)) {
      const shell = await caches.match('/', { cacheName });
      if (shell) return new Response(shell.body, { headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow, noarchive',
      }});
    }
  } catch { /* Armazenamento bloqueado: abrir pela rede. */ }
  return fetch(request);
}

// Cada instalação deve reabrir o link escolhido, não a página inicial.
async function manifesto(slug) {
  const dados = await publicada(slug);
  if (!dados) return Response.error();
  const base = await caches.match('/manifest.webmanifest', { cacheName });
  const nome = decodeURIComponent(dados.headers.get('X-Escola') || 'Zero Graus');
  return new Response(JSON.stringify({
    ...await base.json(), name: nome, short_name: nome,
    id: '/' + slug, start_url: '/' + slug, scope: '/' + slug,
  }), { headers: { 'Content-Type': 'application/manifest+json', 'Cache-Control': 'no-store' } });
}

self.addEventListener('message', event => {
  if (event.data !== 'verificar-catalogo' || !event.ports[0]) return;
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    const guardados = new Set((await cache.keys()).map(r => new URL(r.url).pathname));
    event.ports[0].postMessage(['/', ...assets].every(file => guardados.has(file)));
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname === '/manifest.webmanifest' && url.searchParams.has('escola')) {
    const slug = url.searchParams.get('escola');
    if (escola(slug)) event.respondWith(manifesto(slug));
    return;
  }
  if (assets.includes(url.pathname)) {
    event.respondWith(caches.match(url.pathname, { cacheName }).then(hit => hit || fetch(request)));
    return;
  }
  if (request.mode !== 'navigate' || url.searchParams.has('prever')) return;
  const slug = url.pathname.slice(1).replace(/\/$/, '');
  if (escola(slug)) {
    event.respondWith(abrirEscola(request, slug));
    return;
  }
  if (!['/', '/index.html'].includes(url.pathname)) return;

  // Sem ligação, não iniciar sequer um pedido de navegação à rede.
  if (self.navigator?.onLine === false) {
    event.respondWith(caches.match('/', { cacheName }).then(hit => hit || fetch(request)));
    return;
  }
  // Não bloquear a leitura da página enquanto se guarda a nova cópia.
  const network = fetch(request, { cache: 'no-cache',
    signal: typeof AbortSignal !== 'undefined' ? AbortSignal.timeout?.(3000) : undefined,
  });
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
