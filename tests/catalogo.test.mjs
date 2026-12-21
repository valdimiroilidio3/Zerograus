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

test('polos com os grupos transcritos e preços independentes', () => {
  for (const id of ['polo', 'polo-bord']) {
    assert.deepEqual(tamanhos(id), ['8, 10, 10', '12, 14, 16', '16, S, M, L', 'XL, 2XL']);
    assert.ok(tamanhos(id).every(label => faixasDisponiveis.includes(label)));
    assert.match(relatorioValidacao.find(p => p.id === id).motivo, /repetição/);
  }
  assert.deepEqual(precos('polo'), [430, 450, 480, 530]);
  assert.deepEqual(precos('polo-bord'), [550, 580, 600, 650]);
});

test('acessórios com preços unitários, sem tamanhos ou pendências', () => {
  const artigos = produtos.filter(p => p.categoria === 'acessorios');
  assert.deepEqual(artigos.map(p => p.id), ['meia', 'gravata', 'gorro', 'luvas', 'cascol', 'cinto-crianca', 'cinto-adulto']);
  for (const artigo of artigos) {
    assert.deepEqual(artigo.faixas, [{ label: null, price: artigo.id === 'cinto-adulto' ? 250 : 220 }]);
    assert.equal(artigo.pendencia, undefined);
  }
});

test('calças com preços visíveis sem presumir tamanhos nem criar filtros', () => {
  assert.deepEqual(precos('calca-xadrez'), [900, 1000, 1100]);
  assert.deepEqual(precos('calca-tervira'), [550, 600]);
  for (const id of ['calca-xadrez', 'calca-tervira']) {
    assert.ok(tamanhos(id).every(label => label === null));
    assert.match(relatorioValidacao.find(p => p.id === id).motivo, /Tamanhos por confirmar/);
  }
  assert.equal(tamanhos('camisa-curta')[1], '1, 12, 14');
  assert.ok(!faixasDisponiveis.includes(null));
  assert.ok(!faixasDisponiveis.includes('Preço unitário'));
  assert.ok(!faixasDisponiveis.includes('1.º grupo'));
});
