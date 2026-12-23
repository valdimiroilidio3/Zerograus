import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const manifest = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));

test('A aplicação abre no catálogo e tem ícones de instalação nas dimensões declaradas', () => {
  assert.equal(manifest.start_url, '/');
  assert.equal(manifest.display, 'standalone');
  for (const size of [192, 512]) {
    const icon = manifest.icons.find(item => item.sizes === `${size}x${size}`);
    const png = readFileSync(`public${icon.src}`);
    assert.equal(png.readUInt32BE(16), size);
    assert.equal(png.readUInt32BE(20), size);
  }
});

test('A cópia offline é atualizada com HTML válido e sobrevive a falhas de rede', async () => {
  const origin = 'https://catalogo.example';
  const listeners = {};
  const saved = new Map();
  let network;
  const cache = {
    addAll: async urls => {
      for (const url of urls) saved.set(url, url === '/' ? 'original' : readFileSync(`public${url}`));
    },
    put: async (url, response) => saved.set(url, await response.text()),
  };
  runInNewContext(readFileSync('public/sw.js', 'utf8'), {
    self: {
      location: { origin }, skipWaiting() {},
      addEventListener: (type, listener) => { listeners[type] = listener; },
    },
    caches: { open: async () => cache, match: async url => new Response(saved.get(url)) },
    fetch: async () => { if (!network) throw new TypeError('offline'); return network.clone(); },
    URL, Response,
  });
  let pending;
  const waitUntil = promise => { pending = promise; };
  listeners.install({ waitUntil });
  await pending;
  for (const icon of manifest.icons) assert.ok(saved.has(icon.src));
  async function abrir() {
    let result;
    listeners.fetch({
      request: { method: 'GET', url: `${origin}/?origem=teste`, mode: 'navigate' },
      waitUntil, respondWith: promise => { result = promise; },
    });
    await pending;
    return (await result).text();
  }
  assert.equal(await abrir(), 'original');
  network = new Response('atualizado', { headers: { 'Content-Type': 'text/html' } });
  assert.equal(await abrir(), 'atualizado');
  network = new Response('erro', { status: 503 });
  assert.equal(await abrir(), 'atualizado');
  network = null;
  assert.equal(await abrir(), 'atualizado');
});

test('O HTML de outra versão nunca substitui a cópia offline; painel e pré-visualização ficam fora', async () => {
  const listeners = {};
  const origin = 'https://catalogo.example';
  const entry = '/assets/index-abc.js';
  const original = `<script src="${entry}"></script>`;
  const files = new Map();
  const worker = readFileSync('public/sw.js', 'utf8')
    .replace('/* bundle */', JSON.stringify(entry))
    .replace('/* entry */ null', JSON.stringify(entry));
  const cache = {
    addAll(urls) { for (const url of urls) files.set(url, url === '/' ? original : 'asset'); },
    match: url => new Response(files.get(url)),
    put: async (url, response) => files.set(url, await response.text()),
  };
  runInNewContext(worker, {
    self: { location: { origin }, skipWaiting() {}, addEventListener: (type, fn) => { listeners[type] = fn; } },
    caches: { open: async () => cache, match: cache.match },
    fetch: async () => new Response('<script src="/assets/index-new.js"></script>', { headers: { 'Content-Type': 'text/html' } }),
    URL, Response,
  });
  let pending;
  const waitUntil = task => { pending = task; };
  listeners.install({ waitUntil });
  await pending;
  assert.ok(files.has(entry));
  const request = (path, respondWith) => listeners.fetch({
    request: { url: origin + path, mode: 'navigate', method: 'GET' }, waitUntil, respondWith,
  });
  request('/?prever', () => assert.fail('Pré-visualização intercetada'));
  request('/admin', () => assert.fail('Admin intercetado'));
  request('/', () => {});
  await pending;
  assert.equal(files.get('/'), original);
});

test('Offline: cada escola abre apenas o seu link guardado, com fotos e manifesto próprios', async () => {
  const origin = 'https://catalogo.example';
  const listeners = {};
  const foto = '/emmanuel/vertical.webp';
  const html = '<script src="/assets/index.js"></script>';
  const escolas = new Map([['/escolas/colegioemanuel.json', 'Colégio Emmanuel']]);
  const worker = readFileSync('public/sw.js', 'utf8')
    .replace('/* bundle */', JSON.stringify(foto))
    .replace('/* publications */ null', '"dados"');
  runInNewContext(worker, {
    self: { location: { origin }, addEventListener: (type, fn) => { listeners[type] = fn; } },
    caches: {
      async match(path, { cacheName }) {
        if (cacheName === 'dados') {
          const nome = escolas.get(path);
          return nome && new Response('dados privados do link', { headers: { 'X-Escola': encodeURIComponent(nome) } });
        }
        if (path === '/') return new Response(html);
        if (path === foto) return new Response('imagem');
        if (path === '/manifest.webmanifest') return Response.json(manifest);
      },
    },
    fetch: async () => { throw new TypeError('offline'); }, URL, Response,
  });
  function abrir(path, mode = 'navigate') {
    let resposta;
    listeners.fetch({ request: { url: origin + path, mode, method: 'GET' },
      respondWith: task => { resposta = task; } });
    return resposta;
  }
  const pagina = await abrir('/colegioemanuel/?origem=partilha');
  assert.equal(await pagina.text(), html);
  assert.equal(pagina.headers.get('Referrer-Policy'), 'no-referrer');
  assert.match(pagina.headers.get('X-Robots-Tag'), /noindex/);
  assert.equal(await (await abrir(foto, 'no-cors')).text(), 'imagem');
  const app = await (await abrir('/manifest.webmanifest?escola=colegioemanuel', 'cors')).json();
  assert.equal(app.name, 'Colégio Emmanuel');
  assert.equal(app.start_url, '/colegioemanuel');
  assert.equal(app.id, app.start_url);
  await assert.rejects(abrir('/outraescola'), /offline/);
  assert.equal(abrir('/admin/'), undefined);
  assert.equal(abrir('/api'), undefined);
  assert.equal(abrir('/colegioemanuel', 'cors'), undefined);
  escolas.clear();
  await assert.rejects(abrir('/colegioemanuel'), /offline/);
});
