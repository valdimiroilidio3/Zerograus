// node --experimental-strip-types --test tests/catalogo.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { categorias, produtos, faixasDisponiveis, relatorioValidacao } from '../src/data/catalogo.ts';

const grupos = (id) => produtos.find((p) => p.id === id).faixas;
const precos = (id) => grupos(id).map((f) => f.price);
const tamanhos = (id) => grupos(id).map((f) => f.label);

test('33 referências distintas em 10 categorias, começando por Calças', () => {
  assert.equal(categorias[0].id, 'calcas');
  assert.equal(categorias.length, 10);
  assert.equal(produtos.length, 33);
  assert.equal(new Set(produtos.map((p) => p.id)).size, produtos.length);
  assert.deepEqual(new Set(produtos.map((p) => p.categoria)), new Set(categorias.map((c) => c.id)));
});

test('as variantes partilham tamanhos sem trocar preços', () => {
  assert.deepEqual(tamanhos('calcotes'), tamanhos('calcotes-zg'));
  assert.deepEqual(precos('calcotes'), [550, 580, 630]);
  assert.deepEqual(precos('calcotes-zg'), [550, 580, 900]);
  assert.deepEqual(tamanhos('calcotes-ef'), ['22–28', '30–34', '36–44']);
  assert.deepEqual(precos('calcotes-ef'), [550, 600, 650]);
  assert.deepEqual(tamanhos('camisa-curta'), tamanhos('camisa-curta-bord'));
  assert.deepEqual(precos('camisa-curta-bord'), [600, 630, 650, 700]);
  assert.deepEqual(precos('camisa-curta'), [550, 600, 650, 680]);
});

test('a transcrição conserva ambiguidades sem publicar preços de associação incerta', () => {
  assert.equal(tamanhos('camisa-curta')[1], '1, 12, 14');
  assert.equal(tamanhos('polo')[0], '8, 10, 10');
  assert.ok(!faixasDisponiveis.includes('8, 10, 10'));
  assert.ok(!faixasDisponiveis.includes('1.º grupo'));
  assert.equal(relatorioValidacao.length, 18);
  for (const p of produtos) {
    if (['calca-xadrez', 'calca-tervira'].includes(p.id) || ['polos', 'acessorios'].includes(p.categoria)) {
      assert.ok(p.pendencia);
      assert.ok(p.faixas.every((f) => f.price === null));
    }
  }
});
