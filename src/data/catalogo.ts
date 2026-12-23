/** Transcrição da cotação 2027. Não equivale a validação comercial. */
export type Faixa = {
  /** Sem tamanho aplicável ou correspondência ainda por validar. */
  label: string | null;
  price: number;
  /** Lista europeia independente quando a cotação não estabelece pares. */
  europeus?: string;
  pares?: readonly (readonly [original: number, europeia: number])[];
};

export type Produto = {
  id: string;
  nome: string;
  categoria: string;
  faixas: Faixa[];
};

export type Categoria = {
  id: string;
  num: string;
  nome: string;
  imagem: string;
  legenda: string;
  resumo: string;
};

export const categorias: Categoria[] = [
  {
    id: "calcas",
    num: "01",
    nome: "Calças",
    imagem: "images/calcas.jpg",
    legenda: "Secundária · Calças de uniforme cinzentas",
    resumo: "Cortes escolares em tecido liso, khaki, xadrez e tervira.",
  },
  {
    id: "saias",
    num: "02",
    nome: "Saias",
    imagem: "images/saias.jpg",
    legenda: "Primária · Saias lisas e em xadrez",
    resumo: "Saia, Saia Macacão, xadrez normal e xadrez com pregas.",
  },
  {
    id: "calcotes",
    num: "03",
    nome: "Calções e bermudas",
    imagem: "images/calcotes.jpg",
    legenda: "Calções brancos de Educação Física · Externato Luz do Dia",
    resumo: "Calções escolares, calções de Educação Física e bermudas.",
  },
  {
    id: "camisas",
    num: "04",
    nome: "Camisas",
    imagem: "images/camisas.jpg",
    legenda: "Secundária · Camisas de manga curta e comprida",
    resumo: "Camisa curta e comprida, versões simples e bordadas.",
  },
  {
    id: "treino",
    num: "05",
    nome: "Fatos de treino",
    imagem: "images/treino.jpg",
    legenda: "Primária · Fatos de treino escolares",
    resumo: "Fato de Treino, versão bordada e versão especial bordada.",
  },
  {
    id: "polos",
    num: "06",
    nome: "Polos",
    imagem: "images/polos.jpg",
    legenda: "Creche · Polos com gola em contraste",
    resumo: "Polo escolar simples e com bordado.",
  },
  {
    id: "tshirts",
    num: "07",
    nome: "T-shirts desportivas",
    imagem: "images/tshirts.jpg",
    legenda: "T-shirt branca de Educação Física · Externato Luz do Dia",
    resumo: "T-shirt de Educação Física com bordado.",
  },
  {
    id: "puloveres",
    num: "08",
    nome: "Pulôveres",
    imagem: "images/puloveres.jpg",
    legenda: "Secundária · Pulôveres com decote em V",
    resumo: "Pulôver escolar simples e com bordado.",
  },
  {
    id: "sapatos",
    num: "09",
    nome: "Sapatos",
    imagem: "images/sapatos.jpg",
    legenda: "Sapatos escolares · Fivela e atacadores",
    resumo: "Modelo feminino com tira em T e fivela lateral. Modelo masculino com atacadores. Os preços são iguais para ambos.",
  },
  {
    id: "acessorios",
    num: "10",
    nome: "Acessórios",
    imagem: "images/acessorios.jpg",
    legenda: "Gravata, gorro, cinto e meias de uniforme",
    resumo: "Peças complementares com preço unitário.",
  },
];

// Cada variante tem preços próprios, exceto os dois modelos de sapatos.
const base = ["22–30", "30–34", "36–44"];
const curta = ["22–28", "30–34", "36–44"];
const zg = ["02–05", "06–13", "14–18"];
const camisa = ["4, 5, 6", "1, 12, 14", "16, S, M, L", "XL, 2XL"];
const treino = ["24, 26, 28", "30, 32, 34", "36, 38"];
const polo = ["8, 10, 10", "12, 14, 16", "16, S, M, L", "XL, 2XL"];
// Xadrez e Tervira: a cotação não especifica os tamanhos. Não inferir grupos.
// Preservar a grafia dos grupos de camisas e polos, incluindo o 10 repetido.
function produto(
  id: string,
  nome: string,
  categoria: string,
  tamanhos: string[] | null,
  valores: number[],
): Produto {
  if (tamanhos && tamanhos.length !== valores.length) throw new Error(`Grupos de preço em falta: ${id}`);
  return {
    id,
    nome,
    categoria,
    faixas: valores.map((price, i) => ({ label: tamanhos?.[i] ?? null, price })),
  };
}

function acessorio(id: string, nome: string, valor: number) {
  return produto(id, nome, "acessorios", null, [valor]);
}

// Cotação 2027, linha «Tamanhos Sapatos». A sequência original reinicia após o 13.
const gruposSapatos = [
  { price: 1300, pares: [[7, 27], [8, 28], [9, 29], [10, 30], [11, 31], [12, 32]] },
  { price: 1500, pares: [[13, 33], [1, 34], [2, 35], [3, 36], [4, 37]] },
  { price: 1580, pares: [[5, 38], [6, 39], [7, 40], [8, 41], [9, 42], [10, 43]] },
] as const;

function sapatos(id: string, nome: string): Produto {
  return {
    id,
    nome,
    categoria: "sapatos",
    faixas: gruposSapatos.map(({ price, pares }) => ({
      price,
      pares,
      label: pares.map(([original]) => original).join(", "),
    })),
  };
}

export const produtos: Produto[] = [
  produto("calca", "Calça", "calcas", base, [800, 900, 1000]),
  produto("calca-khaki", "Calça Khaki", "calcas", zg, [1000, 1100, 1200]),
  produto("calca-xadrez", "Calça Xadrez", "calcas", null, [900, 1000, 1100]),
  produto("calca-tervira", "Calça Tervira", "calcas", null, [550, 600]),

  produto("saia", "Saia", "saias", curta, [700, 800, 900]),
  produto("saia-macacao", "Saia Macacão", "saias", base, [500, 550, 600]),
  produto("saia-xadrez-normal", "Saia Xadrez Normal", "saias", base, [750, 850, 950]),
  produto("saia-xadrez-pregas", "Saia Xadrez Pregas", "saias", base, [1100, 1200, 1300]),
  produto("saia-aplic-zg", "Saia com aplicação ZG", "saias", zg, [800, 900, 1000]),

  produto("calcotes", "Calções", "calcotes", base, [550, 580, 630]),
  produto("calcotes-zg", "Calções ZG", "calcotes", base, [550, 580, 900]),
  produto("calcotes-ef", "Calções de Educação Física", "calcotes", curta, [550, 600, 650]),
  produto("bermuda-zg", "Bermuda ZG", "calcotes", base, [550, 650, 750]),

  produto("camisa-curta", "Camisa curta", "camisas", camisa, [550, 600, 650, 680]),
  produto("camisa-curta-bord", "Camisa curta bordada", "camisas", camisa, [600, 630, 650, 700]),
  produto(
    "camisa-comp",
    "Camisa comprida",
    "camisas",
    ["4, 6, 8", "10, 12, 14", "16, S, M, L", "XL, 2XL"],
    [530, 580, 630, 650],
  ),
  produto(
    "camisa-comp-bord",
    "Camisa comprida bordada",
    "camisas",
    ["4, 5, 6", "1, 12, 14", "16, S, M, L, XL"],
    [630, 680, 700],
  ),

  produto("fato-treino", "Fato de Treino", "treino", treino, [1400, 1500, 1600]),
  produto("fato-treino-bord", "Fato de Treino bordado", "treino", treino, [1400, 1500, 1600]),
  produto("fato-treino-especial", "Fato de Treino Especial bordado", "treino", treino, [1600, 1700, 1800]),

  produto("polo", "Polo", "polos", polo, [430, 450, 480, 530]),
  produto("polo-bord", "Polo bordada", "polos", polo, [550, 580, 600, 650]),
  produto(
    "tshirt-ef",
    "T-shirt de Educação Física bordada",
    "tshirts",
    ["11, 12", "13, 14, 15, 16", "XS, S, M, L até 2XL"],
    [500, 550, 600],
  ),
  produto("plover", "Plover (pulôver)", "puloveres", treino, [900, 950, 1000]),
  produto("plover-bord", "Plover bordado", "puloveres", treino, [1000, 1050, 1100]),
  sapatos("sapatos-femininos", "Sapatos femininos"),
  sapatos("sapatos", "Sapatos masculinos"),

  acessorio("meia", "Meias", 220),
  acessorio("gravata", "Gravata", 220),
  acessorio("gorro", "Gorro", 220),
  acessorio("luvas", "Luvas", 220),
  acessorio("cascol", "Cascol", 220),
  acessorio("cinto-crianca", "Cinto de criança", 220),
  acessorio("cinto-adulto", "Cinto de adulto", 250),
];

export const mt = (v: number) => `${v.toLocaleString("pt-PT")} MT`;

export const faixasDisponiveis = Array.from(
  new Set(
    produtos.flatMap((p) => p.faixas.flatMap((f) => (f.label !== null ? [f.label] : []))),
  ),
);

export const contactos = {
  marca: "Zero Graus Uniformes",
  moradas: ["Estrada N4, Maputo, Moçambique", "Loja do Choupal, Av. de Moçambique, Maputo, Moçambique"],
  cotacao: "Cotação 2027",
  // União dos contactos do cabeçalho e rodapé, sem repetir números.
  telefones: ["84 518 4530", "84 830 4000", "87 830 4000", "86 830 4001", "85 272 8103"],
};
