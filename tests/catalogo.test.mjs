// node --experimental-strip-types --test tests/catalogo.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { categorias, produtos, faixasDisponiveis } from '../src/data/catalogo.ts';

const grupos = (id) => produtos.find((p) => p.id === id).faixas;
const precos = (id) => grupos(id).map((f) => f.price);
const tamanhos = (id) => grupos(id).map((f) => f.label);

test('34 referências distintas em 10 categorias, começando por Calças', () => {
  assert.equal(categorias[0].id, 'calcas');
  assert.equal(categorias.length, 10);
  assert.equal(produtos.length, 34);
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
  }
  assert.deepEqual(precos('polo'), [430, 450, 480, 530]);
  assert.deepEqual(precos('polo-bord'), [550, 580, 600, 650]);
});

test('acessórios com preços unitários, sem tamanhos', () => {
  const artigos = produtos.filter(p => p.categoria === 'acessorios');
  assert.deepEqual(artigos.map(p => p.id), ['meia', 'gravata', 'gorro', 'luvas', 'cascol', 'cinto-crianca', 'cinto-adulto']);
  for (const artigo of artigos) {
    assert.deepEqual(artigo.faixas, [{ label: null, price: artigo.id === 'cinto-adulto' ? 250 : 220 }]);
  }
});

test('calças com preços visíveis sem presumir tamanhos nem criar filtros', () => {
  assert.deepEqual(precos('calca-xadrez'), [900, 1000, 1100]);
  assert.deepEqual(precos('calca-tervira'), [550, 600]);
  for (const id of ['calca-xadrez', 'calca-tervira']) {
    assert.ok(tamanhos(id).every(label => label === null));
  }
  assert.equal(tamanhos('camisa-curta')[1], '1, 12, 14');
  assert.ok(!faixasDisponiveis.includes(null));
  assert.ok(!faixasDisponiveis.includes('Preço unitário'));
  assert.ok(!faixasDisponiveis.includes('1.º grupo'));
});

test('cotação 2027: valores das restantes referências em MT', () => {
  const tabela = {
    saia: [700, 800, 900],
    'saia-macacao': [500, 550, 600],
    'saia-xadrez-normal': [750, 850, 950],
    'saia-xadrez-pregas': [1100, 1200, 1300],
    'saia-aplic-zg': [800, 900, 1000],
    calca: [800, 900, 1000],
    'calca-khaki': [1000, 1100, 1200],
    'bermuda-zg': [550, 650, 750],
    'camisa-comp': [530, 580, 630, 650],
    'camisa-comp-bord': [630, 680, 700],
    'fato-treino': [1400, 1500, 1600],
    'fato-treino-bord': [1400, 1500, 1600],
    'fato-treino-especial': [1600, 1700, 1800],
    'tshirt-ef': [500, 550, 600],
    plover: [900, 950, 1000],
    'plover-bord': [1000, 1050, 1100],
    sapatos: [1300, 1500, 1580],
  };
  for (const [id, valores] of Object.entries(tabela)) assert.deepEqual(precos(id), valores, id);
});

test('os dois modelos de sapatos têm os mesmos tamanhos e preços', () => {
  const sapatos = produtos.filter(p => p.categoria === 'sapatos');
  assert.deepEqual(sapatos.map(p => p.nome), ['Sapatos femininos', 'Sapatos masculinos']);
  assert.deepEqual(grupos('sapatos-femininos'), grupos('sapatos'));
});

test('cada coluna de sapatos reproduz os pares da cotação de 2027', () => {
  const tabela = [
    [[7, 8, 9, 10, 11, 12], [27, 28, 29, 30, 31, 32]],
    [[13, 1, 2, 3, 4], [33, 34, 35, 36, 37]],
    [[5, 6, 7, 8, 9, 10], [38, 39, 40, 41, 42, 43]],
  ];
  for (const [i, { pares, label }] of grupos('sapatos').entries()) {
    const [originais, europeias] = tabela[i];
    assert.deepEqual(pares.map(([original]) => original), originais);
    assert.deepEqual(pares.map(([, eu]) => eu), europeias);
    assert.equal(label, originais.join(', '));
    assert.ok(faixasDisponiveis.includes(label));
  }
});
