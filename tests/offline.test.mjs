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
