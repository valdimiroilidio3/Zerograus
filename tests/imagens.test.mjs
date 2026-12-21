// node --experimental-strip-types --test tests/imagens.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { produtos } from '../src/data/catalogo.ts';
import referencias from '../src/data/referencias.json' with { type: 'json' };

test('cada variante tem uma imagem WebP distinta, descrita e com origem registada', () => {
  const ficheiros = new Set();
  assert.deepEqual(Object.keys(referencias).sort(), produtos.map(p => p.id).sort());
  for (const { id } of produtos) {
    const { alt, origem } = referencias[id];
    assert.ok(alt.trim() && origem.trim(), id);
    const url = new URL(`../src/assets/produtos/${id}.webp`, import.meta.url);
    const imagem = readFileSync(url);
    assert.equal(imagem.toString('ascii', 8, 12), 'WEBP', id);
    ficheiros.add(imagem.toString('base64'));
  }
  assert.equal(ficheiros.size, produtos.length);
});
